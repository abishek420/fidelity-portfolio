"use client";
// Xerago hero: a calm sea of fine dots rolls in liquid waves; a glass lens follows the cursor and bends the dots
// under it; then the sea gathers into glowing nodes, links into a node graph and settles as the Xerago "X".
// One idea: scattered data → a connected system. All in one WebGL points draw.
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Geometry } from "ogl";

const vert = /* glsl */ `
attribute vec3 aGrid; attribute vec3 aGraph; attribute float aR; attribute float aNode;
uniform float uT; uniform float uM; uniform vec2 uMouse; uniform float uAsp; uniform float uScale; uniform float uDpr;
varying float vA; varying float vN; varying float vLens;
void main(){
  vec3 g = aGrid;
  float w = sin(g.x*3.1 + uT*.9)*.08 + sin(g.y*4.3 - uT*.7)*.06 + sin((g.x+g.y)*6. + uT*1.3)*.03;
  vec3 a = vec3(g.x, g.y + w*.6, w);
  vec3 b = aGraph; b.x *= min(1., 1.15/uAsp); b.z += sin(uT*1.2 + aR*40.)*.015;
  float m = smoothstep(aR*.35, aR*.35 + .65, uM);
  vec3 p = mix(a, b, m);
  vec2 q = vec2(p.x*uAsp, p.y);
  vec2 d = q - uMouse; float r = length(d);
  float lens = exp(-r*r*14.);
  q += normalize(d + 1e-5) * lens * .07;                 // glass lens: push dots outward like refraction
  float persp = 1./(1. + p.z*1.4);
  gl_Position = vec4(q.x/uAsp*uScale*persp, q.y*uScale*persp, 0., 1.);
  gl_PointSize = (aNode > .5 ? 3.6 : 2.1) * uDpr * (1. + lens*1.6) * persp;
  vA = .45 + .55*m*(aNode > .5 ? 1. : .7) + lens*.5; vN = aNode*m; vLens = lens;
}`;
const frag = /* glsl */ `
precision highp float; uniform vec3 uFg; uniform vec3 uAc; varying float vA; varying float vN; varying float vLens;
void main(){ vec2 c = gl_PointCoord - .5; float d = length(c); if (d > .5) discard;
  vec3 col = mix(uFg, uAc, clamp(vN + vLens*.6, 0., 1.)); gl_FragColor = vec4(col, vA * smoothstep(.5, .1, d)); }`;

function graph() {
  // the X as two node chains, plus satellites linked to it — a little node-based system
  const nodes: [number, number][] = [], edges: [number, number][] = [];
  const chain = (x0: number, y0: number, x1: number, y1: number, n: number) => { const s = nodes.length; for (let i = 0; i < n; i++) { const t = i / (n - 1); nodes.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); if (i) edges.push([s + i - 1, s + i]); } return s; };
  const a = chain(-0.62, -0.62, 0.62, 0.62, 9), b = chain(-0.62, 0.62, 0.62, -0.62, 9);
  edges.push([a + 4, b + 4]);
  const sats: [number, number, number][] = [[-0.95, 0.05, a + 2], [0.95, -0.05, a + 6], [0.05, 0.9, b + 2], [-0.05, -0.9, b + 6], [-0.9, 0.7, b], [0.9, -0.7, b + 8], [0.85, 0.75, a + 8], [-0.85, -0.75, a]];
  sats.forEach(([x, y, to]) => { nodes.push([x, y]); edges.push([nodes.length - 1, to]); });
  return { nodes, edges };
}

export function XeragoNodes() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!, html = document.documentElement;
    const still = html.dataset.motion === "off" || html.dataset.recruiter === "on";
    const mob = innerWidth < 760, N = mob ? 100000 : 180000;
    const renderer = new Renderer({ dpr: Math.min(2, devicePixelRatio), alpha: true, antialias: false, premultipliedAlpha: false });
    const gl = renderer.gl; el.appendChild(gl.canvas); gl.clearColor(0, 0, 0, 0);
    const { nodes, edges } = graph();
    const lens = edges.map(([i, j]) => Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1])), total = lens.reduce((s, v) => s + v, 0);
    const grid = new Float32Array(N * 3), gr = new Float32Array(N * 3), rr = new Float32Array(N), nd = new Float32Array(N);
    const side = Math.ceil(Math.sqrt(N));
    for (let i = 0; i < N; i++) {
      grid[i * 3] = ((i % side) / side) * 2.6 - 1.3 + (Math.random() - 0.5) * 0.004; grid[i * 3 + 1] = (Math.floor(i / side) / side) * 2.2 - 1.1; grid[i * 3 + 2] = 0;
      rr[i] = Math.random();
      let x: number, y: number;
      if (i % 9 === 0) { const n = nodes[(Math.random() * nodes.length) | 0], a = Math.random() * 6.283, r = Math.abs(Math.random() + Math.random() - 1) * 0.035; x = n[0] + Math.cos(a) * r; y = n[1] + Math.sin(a) * r; nd[i] = 1; }
      else { let k = Math.random() * total, e = 0; while (k > lens[e]) { k -= lens[e]; e++; } const [p, q] = edges[Math.min(e, edges.length - 1)], t = Math.random(), j = (Math.random() - 0.5) * 0.012; x = nodes[p][0] + (nodes[q][0] - nodes[p][0]) * t + j; y = nodes[p][1] + (nodes[q][1] - nodes[p][1]) * t + j; }
      gr[i * 3] = x; gr[i * 3 + 1] = y; gr[i * 3 + 2] = (Math.random() - 0.5) * 0.04;
    }
    const geometry = new Geometry(gl, { aGrid: { size: 3, data: grid }, aGraph: { size: 3, data: gr }, aR: { size: 1, data: rr }, aNode: { size: 1, data: nd } });
    const hex = (v: string) => { const x = v.trim().replace("#", ""), k = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16); return [((k >> 16) & 255) / 255, ((k >> 8) & 255) / 255, (k & 255) / 255]; };
    const cs = getComputedStyle(html);
    const program = new Program(gl, { vertex: vert, fragment: frag, transparent: true, depthTest: false,
      uniforms: { uT: { value: 0 }, uM: { value: still ? 1 : 0 }, uMouse: { value: [9, 9] }, uAsp: { value: 1 }, uScale: { value: 0.8 }, uDpr: { value: renderer.dpr }, uFg: { value: hex(cs.getPropertyValue("--fg")) }, uAc: { value: hex(cs.getPropertyValue("--accent")) } } });
    const mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });
    const size = () => { renderer.setSize(el.clientWidth, el.clientHeight); const asp = el.clientWidth / el.clientHeight; program.uniforms.uAsp.value = asp; program.uniforms.uScale.value = asp < 1 ? 0.74 : Math.min(0.82, 0.62 + asp * 0.06); };
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    let tx = 9, ty = 9, mx = 9, my = 9, raf = 0; const t0 = performance.now();
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width * 2 - 1) * (r.width / r.height); ty = -((e.clientY - r.top) / r.height * 2 - 1); };
    const loop = (now: number) => {
      const t = (now - t0) / 1000; mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
      const u = program.uniforms; u.uT.value = t; u.uMouse.value = [mx, my];
      if (!still) u.uM.value = Math.min(1, Math.max(0, (t - 1.6) / 3.2)); // waves first, then the graph forms
      renderer.render({ scene: mesh }); raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(loop); } else { cancelAnimationFrame(raf); raf = 0; } }); io.observe(el);
    addEventListener("pointermove", move, { passive: true });
    if (still) renderer.render({ scene: mesh });
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); gl.getExtension("WEBGL_lose_context")?.loseContext(); gl.canvas.remove(); };
  }, []);
  return <div ref={host} className="hx-stage hx-xn" aria-hidden="true"><p className="mono hx-xn-cap">SCATTERED DATA → ONE CONNECTED SYSTEM</p></div>;
}
