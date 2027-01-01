"use client";
// One visual language for every hero: a sea of fine dots rolling in liquid-glass waves, a glass lens that bends
// the dots around the cursor, then the dots settle into a shape that says what the project is. A hero can have
// several shapes (a short story), loop them, tint through a palette, or follow the page scroll instead of time.
import type React from "react";
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Geometry } from "ogl";

export type Shape = (g: CanvasRenderingContext2D, w: number, h: number) => void;
type Props = { captions?: string[]; shapes: Shape[]; holds?: number[]; loop?: boolean; palette?: string[]; scroll?: boolean; caption?: string; className?: string; density?: number; fixed?: boolean };

const vert = /* glsl */ `
attribute vec2 aFrom; attribute vec2 aTo; attribute float aR; attribute float aHot;
uniform float uT; uniform float uK; uniform float uWave; uniform vec2 uMouse; uniform float uAsp; uniform float uDpr; uniform float uSize;
varying float vA; varying float vHot; varying float vLens;
vec2 wave(vec2 p){ float w = sin(p.x*3.1 + uT*.9)*.06 + sin(p.y*4.3 - uT*.7)*.05 + sin((p.x+p.y)*6. + uT*1.3)*.025; return vec2(p.x, p.y + w); }
void main(){
  vec2 a = mix(aFrom, wave(aFrom), uWave);
  float k = smoothstep(aR*.4, aR*.4 + .6, uK); k = k*k*(3.-2.*k);
  vec2 p = mix(a, aTo, k);
  p += vec2(sin(uT*.8 + aR*50.), cos(uT*.7 + aR*70.)) * .0025;   // a calm breath, never a wriggle
  vec2 d = p - uMouse; float r = length(d); float lens = exp(-r*r*16.);
  p += normalize(d + 1e-5) * lens * .06;
  gl_Position = vec4(p.x/uAsp, p.y, 0., 1.);
  gl_PointSize = uSize * uDpr * (aHot > .5 ? 1.6 : 1.) * (1. + lens*1.4);
  vA = .5 + .5*k + lens*.4; vHot = aHot*k; vLens = lens;
}`;
const frag = /* glsl */ `
precision highp float; uniform vec3 uFg; uniform vec3 uAc; varying float vA; varying float vHot; varying float vLens;
void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
  gl_FragColor = vec4(mix(uFg, uAc, clamp(vHot + vLens*.7, 0., 1.)), vA * smoothstep(.5, .15, d)); }`;

const hex = (v: string) => { const x = v.trim().replace("#", ""), k = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16); return [((k >> 16) & 255) / 255, ((k >> 8) & 255) / 255, (k & 255) / 255]; };

export function DotHero({ captions, shapes, holds = [], loop = false, palette, scroll = false, caption, className = "", density = 1, fixed = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!, html = document.documentElement;
    const still = html.dataset.motion === "off" || html.dataset.recruiter === "on";
    const mob = innerWidth < 760, N = Math.round((mob ? 42000 : 90000) * density);
    const renderer = new Renderer({ dpr: Math.min(2, devicePixelRatio), alpha: true, antialias: false, premultipliedAlpha: false });
    const gl = renderer.gl; el.appendChild(gl.canvas); gl.clearColor(0, 0, 0, 0);
    const from = new Float32Array(N * 2), to = new Float32Array(N * 2), rr = new Float32Array(N), hot = new Float32Array(N);
    for (let i = 0; i < N; i++) { rr[i] = Math.random(); hot[i] = Math.random() < 0.1 ? 1 : 0; }
    const geometry = new Geometry(gl, { aFrom: { size: 2, data: from }, aTo: { size: 2, data: to }, aR: { size: 1, data: rr }, aHot: { size: 1, data: hot } });
    const cs = getComputedStyle(html);
    const program = new Program(gl, { vertex: vert, fragment: frag, transparent: true, depthTest: false,
      uniforms: { uT: { value: 0 }, uK: { value: still ? 1 : 0 }, uWave: { value: 1 }, uMouse: { value: [9, 9] }, uAsp: { value: 1 }, uDpr: { value: renderer.dpr }, uSize: { value: mob ? 1.9 : 1.7 },
        uFg: { value: hex(cs.getPropertyValue("--fg")) }, uAc: { value: hex(cs.getPropertyValue("--accent")) } } });
    const mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });
    let asp = 1, targets: Float32Array[] = [];
    // sample every shape into N target positions (in clip space, x scaled by aspect)
    const sample = () => {
      const W = el.clientWidth, H = el.clientHeight; asp = W / Math.max(1, H);
      const sw = Math.max(60, Math.round(W / 2)), sh = Math.max(60, Math.round(H / 2));
      targets = shapes.map((fn) => {
        const o = document.createElement("canvas"); o.width = sw; o.height = sh; const g = o.getContext("2d", { willReadFrequently: true })!;
        g.fillStyle = "#000"; g.strokeStyle = "#000"; fn(g, sw, sh);
        const d = g.getImageData(0, 0, sw, sh).data, pts: number[] = [];
        for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3] > 100) pts.push(x, y);
        const t = new Float32Array(N * 2);
        for (let i = 0; i < N; i++) {
          if (!pts.length) { t[i * 2] = 0; t[i * 2 + 1] = 0; continue; }
          const k = ((Math.random() * pts.length) / 2 | 0) * 2;
          t[i * 2] = ((pts[k] + Math.random()) / sw * 2 - 1) * asp; t[i * 2 + 1] = -((pts[k + 1] + Math.random()) / sh * 2 - 1);
        }
        return t;
      });
      const side = Math.ceil(Math.sqrt(N));
      for (let i = 0; i < N; i++) { from[i * 2] = ((i % side) / side * 2.3 - 1.15) * asp; from[i * 2 + 1] = (Math.floor(i / side) / side) * 2.3 - 1.15; }
    };
    const size = () => { renderer.setSize(el.clientWidth, el.clientHeight); sample(); program.uniforms.uAsp.value = asp; if (stage === 99) { from.set(targets[0]); to.set(targets[shapes.length - 1]); geometry.attributes.aFrom.needsUpdate = true; geometry.attributes.aTo.needsUpdate = true; } else stage = -1; };
    let stage = -1, stageT = 0, raf = 0;
    const setStage = (s: number) => {
      if (s === stage) return;
      if (stage >= 0) { from.set(targets[stage]); program.uniforms.uWave.value = 0; } else program.uniforms.uWave.value = 1;
      to.set(targets[s]); geometry.attributes.aFrom.needsUpdate = true; geometry.attributes.aTo.needsUpdate = true;
      stage = s; stageT = performance.now();
      const cap = el.querySelector<HTMLElement>(".dot-cap"); if (cap && captions?.[s]) { cap.textContent = captions[s]; cap.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" }); }
    };
    size();
    const ro = new ResizeObserver(() => { size(); }); ro.observe(el);
    let tx = 9, ty = 9, mx = 9, my = 9; const t0 = performance.now();
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width * 2 - 1) * asp; ty = -((e.clientY - r.top) / r.height * 2 - 1); };
    const pal = palette?.map(hex);
    const loopFn = (now: number) => {
      const t = Math.max(0, (now - t0) / 1000), u = program.uniforms;
      mx += (tx - mx) * 0.08; my += (ty - my) * 0.08; u.uT.value = t; u.uMouse.value = [mx, my];
      if (scroll && shapes.length > 1) {
        // intro: waves → first shape; then the page scroll drives first shape → last shape
        if (stage < 0) setStage(0);
        const el2 = (now - stageT) / 1000;
        if (stage === 0 && (el2 > 3.6 || still)) { from.set(targets[0]); to.set(targets[shapes.length - 1]); geometry.attributes.aFrom.needsUpdate = true; geometry.attributes.aTo.needsUpdate = true; u.uWave.value = 0; stage = 99; }
        if (stage === 0) u.uK.value = still ? 1 : Math.min(1, Math.max(0, (el2 - 0.6) / 2.4));
        else { const max = Math.max(1, document.documentElement.scrollHeight - innerHeight); const p = Math.min(1, scrollY / (max * 0.7)); u.uK.value = p * p * (3 - 2 * p) * 1.4; }
      } else {
        if (stage < 0) setStage(0);
        const el2 = (now - stageT) / 1000, hold = holds[stage] ?? 3;
        u.uK.value = still ? 1 : Math.min(1, Math.max(0, (el2 - (stage === 0 ? 1.2 : 0.2)) / 2.4));
        if (!still && el2 > hold + 2.6 && (stage < shapes.length - 1 || loop)) setStage((stage + 1) % shapes.length);
      }
      if (pal && pal.length) { const c = (((t / 3) % pal.length) + pal.length) % pal.length, i = Math.floor(c) % pal.length, f = c - i, a = pal[i], b = pal[(i + 1) % pal.length]; u.uAc.value = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
      renderer.render({ scene: mesh }); raf = requestAnimationFrame(loopFn);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(loopFn); } else { cancelAnimationFrame(raf); raf = 0; } }); io.observe(el);
    addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); gl.getExtension("WEBGL_lose_context")?.loseContext(); gl.canvas.remove(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={host} className={`hx-stage dot-hero${fixed ? " fixed" : ""} ${className}`} aria-hidden="true">{caption ? <p className="mono hx-xn-cap">{caption}</p> : null}{captions ? <p className="dot-cap">{captions[0]}</p> : null}</div>;
}

/* ---------- Shapes ---------- */
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill = true) => { g.beginPath(); g.roundRect(x, y, w, h, r); fill ? g.fill() : g.stroke(); };
/** Fit a design box (bw × bh) centred in the upper part of the hero. */
const fitBox = (w: number, h: number, bw: number, bh: number, top = 0.08, bottom = 0.42) => { const aw = w * 0.86, ah = h * (1 - top - bottom), s = Math.min(aw / bw, ah / bh); return { s, x: (w - bw * s) / 2, y: h * top + (ah - bh * s) / 2 }; };

export const shapeBrowserPhone: Shape = (g, w, h) => {
  const { s, x, y } = fitBox(w, h, 1000, 560); g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 7;
  rr(g, 0, 0, 760, 500, 22, false); g.fillRect(0, 0, 760, 52); [30, 62, 94].forEach((cx) => { g.clearRect(cx - 9, 17, 18, 18); });
  g.fillRect(50, 100, 380, 44); g.fillRect(50, 165, 300, 22); g.fillRect(50, 205, 260, 22); rr(g, 50, 255, 170, 54, 27);
  rr(g, 470, 95, 240, 220, 14); [0, 1, 2].forEach((i) => rr(g, 50 + i * 230, 360, 200, 105, 12));
  g.lineWidth = 7; rr(g, 800, 70, 200, 430, 34, false); g.fillRect(860, 92, 80, 10);
  rr(g, 825, 130, 150, 120, 12); g.fillRect(825, 275, 150, 20); g.fillRect(825, 310, 110, 16); rr(g, 825, 350, 150, 60, 12); rr(g, 825, 425, 150, 50, 12);
  g.restore();
};
export const shapeX: Shape = (g, w, h) => {
  const { s, x, y } = fitBox(w, h, 600, 600); g.save(); g.translate(x, y); g.scale(s, s);
  const A = [[40, 40], [560, 560]], B = [[560, 40], [40, 560]];
  g.lineWidth = 6; g.lineCap = "round";
  [A, B].forEach(([p, q]) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); for (let i = 0; i <= 6; i++) { const t = i / 6; g.beginPath(); g.arc(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, i === 3 ? 30 : 18, 0, 7); g.fill(); } });
  g.restore();
};
export const shapeSources: Shape = (g, w, h) => {
  const { s, x, y } = fitBox(w, h, 1000, 520); g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 15; i++) { const c = i % 5, r = (i / 5) | 0, jx = ((i * 37) % 23) - 11, jy = ((i * 53) % 19) - 9; rr(g, 40 + c * 195 + jx * 3, 30 + r * 175 + jy * 3, 120, 110, 14); }
  g.restore();
};
export const shapePanel: Shape = (g, w, h) => {
  const { s, x, y } = fitBox(w, h, 1000, 520); g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 8;
  rr(g, 330, 0, 340, 520, 26, false); g.fillRect(330, 0, 340, 60); rr(g, 360, 90, 280, 46, 23, false);
  for (let i = 0; i < 6; i++) rr(g, 360 + (i % 2) * 145, 165 + ((i / 2) | 0) * 110, 135, 95, 12);
  g.restore();
};
export const shapePanelCheck: Shape = (g, w, h) => {
  const { s, x, y } = fitBox(w, h, 1000, 520); g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 8;
  rr(g, 330, 0, 340, 520, 26, false); g.fillRect(330, 0, 340, 60);
  g.beginPath(); g.arc(500, 300, 150, 0, 7); g.lineWidth = 14; g.stroke();
  g.lineWidth = 34; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(430, 300); g.lineTo(485, 355); g.lineTo(580, 245); g.stroke();
  g.restore();
};
export const shapeKnot: Shape = (g, w, h) => {
  const { s, x, y } = fitBox(w, h, 600, 600); g.save(); g.translate(x + 300 * s, y + 300 * s); g.scale(s, s); g.rotate(Math.PI / 4);
  for (let q = 0; q < 4; q++) { g.save(); g.rotate((q * Math.PI) / 2); for (let j = 0; j < 3; j++) rr(g, -190 + j * 55, -205 + j * 55, 330 - j * 55, 30, 15); g.restore(); }
  g.restore();
};
export const shapeText = (word: string): Shape => (g, w, h) => {
  g.font = `600 ${h * 0.5}px "Manrope Variable", Manrope, sans-serif`; const m = g.measureText(word), sc = Math.min(1, (w * 0.92) / m.width);
  g.save(); g.translate(w / 2, h * 0.42); g.scale(sc, sc); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 0); g.restore();
};
const hand = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number, flip: number) => {
  // a simple open hand reaching sideways: palm + four fingers + thumb
  g.save(); g.translate(cx, cy); g.scale(s * flip, s);
  rr(g, -150, -40, 150, 110, 40);                                  // palm
  [-30, 0, 30, 58].forEach((fy, i) => rr(g, -10, fy - 14, 120 - Math.abs(i - 1.5) * 14, 26, 13)); // fingers
  g.save(); g.rotate(-0.7); rr(g, -60, -80, 90, 26, 13); g.restore();  // thumb
  rr(g, -320, -18, 180, 70, 30);                                   // wrist / arm
  g.restore();
};
export const shapeHands = (gap: number): Shape => (g, w, h) => { const s = Math.min(w / 1100, h / 600); hand(g, w / 2 - gap * s, h * 0.45, s, 1); hand(g, w / 2 + gap * s, h * 0.45 + 30 * s, s, -1); };
