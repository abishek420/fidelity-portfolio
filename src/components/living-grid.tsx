"use client";
import { useEffect, useRef } from "react";
import { Renderer, Program, Geometry, Mesh } from "ogl";
import { motionOn, getPref } from "@/lib/prefs";

const vertex = /* glsl */ `
attribute vec2 position;
attribute float seed;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uTime;
uniform float uReveal;
uniform float uVel;
uniform float uScroll;
uniform float uDpr;
varying float vA;
void main() {
  vec2 p = position;
  float h = uRes.y + 48.0;
  p.y = mod(p.y - uScroll * 0.18, h) - 24.0;
  vec2 d = p - uMouse;
  float r = length(d);
  float f = exp(-(r * r) / (2.0 * 150.0 * 150.0));
  p += (d / max(r, 0.001)) * f * 30.0;
  p.y += sin(p.x * 0.018 + uTime * 1.6) * uVel * 7.0;
  p += vec2(sin(uTime * 0.6 + seed * 6.28), cos(uTime * 0.5 + seed * 6.28)) * 0.8;
  vec2 clip = (p / uRes) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  float col = position.x / uRes.x;
  float rev = clamp((uReveal * 1.5) - col * 0.5 - seed * 0.25, 0.0, 1.0);
  vA = rev * (0.45 + 0.55 * f);
  gl_PointSize = (1.5 + f * 1.8) * uDpr;
}`;

const fragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform float uAlpha;
varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  if (dot(c, c) > 0.25) discard;
  gl_FragColor = vec4(uColor, vA * uAlpha);
}`;

function readColor(): { rgb: [number, number, number]; a: number } {
  const css = getComputedStyle(document.documentElement);
  const hex = css.getPropertyValue("--dot").trim() || "#111111";
  const a = parseFloat(css.getPropertyValue("--dot-alpha")) || 0.3;
  const v = hex.replace("#", "");
  const n = parseInt(v.length === 3 ? v.split("").map((x) => x + x).join("") : v, 16);
  return { rgb: [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], a };
}

export function LivingGrid() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: Renderer;
    try {
      renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr: Math.min(window.devicePixelRatio, 1.5), antialias: false });
    } catch { return; }
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    el.appendChild(gl.canvas);

    const program = new Program(gl, {
      vertex, fragment, transparent: true, depthTest: false,
      uniforms: {
        uRes: { value: [1, 1] }, uMouse: { value: [-9999, -9999] }, uTime: { value: 0 }, uReveal: { value: 0 },
        uVel: { value: 0 }, uScroll: { value: 0 }, uDpr: { value: renderer.dpr }, uColor: { value: [0, 0, 0] }, uAlpha: { value: 0.3 },
      },
    });
    let mesh: Mesh | null = null;

    const build = () => {
      const w = window.innerWidth, h = window.innerHeight, gap = w < 700 ? 20 : 24;
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [w, h];
      const pos: number[] = [], seed: number[] = [];
      for (let y = 0; y < h + 48; y += gap) for (let x = gap / 2; x < w; x += gap) {
        pos.push(x, y); seed.push(((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1);
      }
      const geometry = new Geometry(gl, { position: { size: 2, data: new Float32Array(pos) }, seed: { size: 1, data: new Float32Array(seed) } });
      mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });
    };
    let baseAlpha = 0.3, alphaNow = 0.3;
    const colour = () => { const c = readColor(); program.uniforms.uColor.value = c.rgb; baseAlpha = c.a; };
    build(); colour();

    let mx = -9999, my = -9999, cx = -9999, cy = -9999, lastY = window.scrollY, vel = 0, raf = 0, visible = true;
    const booted = () => document.documentElement.dataset.boot !== "pending";
    const reveal = { v: booted() ? 1 : 0, start: Infinity };
    const onBooted = () => { reveal.start = performance.now(); };
    if (!booted()) window.addEventListener("fx:booted", onBooted, { once: true });

    const draw = (t: number) => {
      const u = program.uniforms;
      const y = window.scrollY;
      vel += ((y - lastY) * 0.05 - vel) * 0.1; lastY = y;
      const root = document.documentElement, st = root.dataset.gridState;
      const drain = parseFloat(root.style.getPropertyValue("--drain")) || 0;
      const target = baseAlpha * (st === "quiet" ? 0.5 : 1) * (1 - drain);
      alphaNow += (target - alphaNow) * 0.08; u.uAlpha.value = alphaNow;
      const tx = st === "quiet" ? -9999 : mx, ty = st === "quiet" ? -9999 : my;
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      u.uMouse.value = [cx, cy]; u.uScroll.value = y; u.uVel.value = Math.max(-3, Math.min(3, vel)); u.uTime.value = t / 1000;
      if (reveal.v < 1) reveal.v = Math.max(0, Math.min(1, (t - reveal.start) / 1600));
      u.uReveal.value = reveal.v;
      if (mesh) renderer.render({ scene: mesh });
    };
    const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (getPref("recruiter") === "on") return;
      if (motionOn() && visible) raf = requestAnimationFrame(loop);
      else { reveal.v = 1; mx = my = cx = cy = -9999; vel = 0; alphaNow = baseAlpha; draw(0); }
    };
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const onResize = () => { build(); if (!motionOn()) draw(0); };
    const onVis = () => { visible = !document.hidden; sync(); };
    const onPrefs = () => { colour(); sync(); };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("fx:prefs", onPrefs);
    document.addEventListener("visibilitychange", onVis);
    sync();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("fx:prefs", onPrefs);
      window.removeEventListener("fx:booted", onBooted);
      document.removeEventListener("visibilitychange", onVis);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      gl.canvas.remove();
    };
  }, []);

  return <div ref={host} className="living-grid" aria-hidden="true" />;
}
