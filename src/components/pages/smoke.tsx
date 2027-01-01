"use client";
// Live smoke for the About hero (after psychoactive.co.nz/about): layered, domain-warped noise that drifts on
// its own and swirls around the cursor, tinted with the theme's ink and orange. One full-hero WebGL pass.
import { useEffect, useRef } from "react";
import { useOgl } from "@/lib/use-ogl";

const frag = /* glsl */ `
precision highp float;
uniform float uT; uniform vec2 uRes; uniform vec2 uM; uniform vec2 uV; uniform vec3 uBg; uniform vec3 uInk; uniform vec3 uAc; uniform float uFade;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 r = mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ v += a*n(p); p = r*p*2.02; a *= .5; } return v; }
void main(){
  vec2 uv = vUv; vec2 p = (uv - .5) * vec2(uRes.x/uRes.y, 1.) * 2.2;
  vec2 m = (uM - .5) * vec2(uRes.x/uRes.y, 1.) * 2.2;
  vec2 d = p - m; float r = length(d);
  // cursor swirl: rotate space around the pointer, stronger when it moves
  float sw = exp(-r*r*2.2) * (1.2 + length(uV)*30.);
  float a = sw * 2.4; p = m + mat2(cos(a), -sin(a), sin(a), cos(a)) * d - uV * 6. * exp(-r*r*3.);
  float t = uT * .06;
  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, -t*1.3)));
  vec2 w = vec2(fbm(p + 3.*q + vec2(1.7, 9.2) + t*.7), fbm(p + 3.*q + vec2(8.3, 2.8) - t*.5));
  float s = fbm(p + 3.2*w);
  float plume = smoothstep(.35, 1., s) ;
  float warm = smoothstep(.45, .95, w.x) * (.55 + .6*exp(-r*r*1.4));
  vec3 col = mix(uBg, uInk, plume * .38);
  col = mix(col, uAc, warm * .55);
  col += uAc * exp(-r*r*6.) * .12;
  float vig = smoothstep(1.35, .2, length((uv-.5)*vec2(1.2,1.)));
  col = mix(uBg, col, vig * uFade);
  gl_FragColor = vec4(col, 1.);
}`;
const vert = /* glsl */ `attribute vec2 position; attribute vec2 uv; varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 0., 1.); }`;

export function Smoke({ fade = 1 }: { fade?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const fadeRef = useRef(fade); fadeRef.current = fade;
  const ogl = useOgl();
  useEffect(() => {
    if (!ogl) return;
    const { Renderer, Program, Mesh, Triangle } = ogl;
    const el = host.current!, html = document.documentElement;
    const renderer = new Renderer({ dpr: innerWidth < 760 ? 0.6 : Math.min(1.25, devicePixelRatio), alpha: false, antialias: false });
    const gl = renderer.gl; el.appendChild(gl.canvas);
    const hex = (v: string) => { const x = v.trim().replace("#", ""); const k = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16); return [((k >> 16) & 255) / 255, ((k >> 8) & 255) / 255, (k & 255) / 255]; };
    const cs = getComputedStyle(html);
    const program = new Program(gl, { vertex: vert, fragment: frag, uniforms: { uT: { value: 0 }, uRes: { value: [1, 1] }, uM: { value: [0.5, 0.45] }, uV: { value: [0, 0] }, uBg: { value: hex(cs.getPropertyValue("--bg")) }, uInk: { value: hex(cs.getPropertyValue("--fg")) }, uAc: { value: hex(cs.getPropertyValue("--accent")) }, uFade: { value: 1 } } });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const recolour = () => { const c = getComputedStyle(html); program.uniforms.uBg.value = hex(c.getPropertyValue("--bg")); program.uniforms.uInk.value = hex(c.getPropertyValue("--fg")); if (!raf) renderer.render({ scene: mesh }); };
    const themeMo = new MutationObserver(recolour); themeMo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    const size = () => { renderer.setSize(el.clientWidth, el.clientHeight); program.uniforms.uRes.value = [el.clientWidth, el.clientHeight]; };
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    const still = html.dataset.motion === "off" || html.dataset.recruiter === "on";
    let mx = 0.5, my = 0.45, sx = mx, sy = my, vx = 0, vy = 0, raf = 0, vis = true, t0 = performance.now();
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = 1 - (e.clientY - r.top) / r.height; };
    const loop = (now: number) => {
      const px = sx, py = sy; sx += (mx - sx) * 0.08; sy += (my - sy) * 0.08; vx += ((sx - px) - vx) * 0.2; vy += ((sy - py) - vy) * 0.2;
      const u = program.uniforms; u.uT.value = (now - t0) / 1000 + 20; u.uM.value = [sx, sy]; u.uV.value = [vx, vy]; u.uFade.value = fadeRef.current;
      renderer.render({ scene: mesh });
      if (vis && !still) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf && !still) raf = requestAnimationFrame(loop); if (!vis) { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    addEventListener("pointermove", move, { passive: true });
    if (still) loop(performance.now()); else raf = requestAnimationFrame(loop);
    return () => { themeMo.disconnect();  cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); gl.getExtension("WEBGL_lose_context")?.loseContext(); gl.canvas.remove(); };
  }, [ogl]);
  return <div ref={host} className="smoke" aria-hidden="true" />;
}
