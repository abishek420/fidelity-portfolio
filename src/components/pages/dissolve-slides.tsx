"use client";
// Case-study slides, after the reference video: a single bright spark appears, a soft cloud of smoke blooms out of
// it until it fills the frame, then the smoke clears from the middle outward and the slide is revealed. Leaving a
// slide, smoke billows back over it. Desktop: pinned and scroll-driven. Phones: no pinning — each slide plays the
// same reveal as it scrolls into view (one shared WebGL canvas moves to the slide being revealed).
import { useEffect, useRef, useState } from "react";
import { useOgl, type Ogl } from "@/lib/use-ogl";
import { scramble } from "@/lib/scramble";

const vert = `attribute vec2 position; attribute vec2 uv; varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 0., 1.); }`;
const frag = `precision highp float;
uniform sampler2D uTex; uniform float uP; uniform float uE; uniform float uT; uniform vec2 uRes; uniform vec2 uImg; uniform vec3 uBg; uniform float uLight; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(.8,.6,-.6,.8); for(int i=0;i<6;i++){ v += a*n(p); p = m*p*2.03; a *= .5; } return v; }
void main(){
  float ca = uRes.x/uRes.y, ia = uImg.x/uImg.y; vec2 uv = vUv;
  vec2 s = ca > ia ? vec2(ca/ia, 1.) : vec2(1., ia/ca); vec2 iuv = (uv - .5) * s + .5;
  float inside = step(0., iuv.x) * step(iuv.x, 1.) * step(0., iuv.y) * step(iuv.y, 1.);
  vec2 q = (uv - .5) * vec2(ca, 1.);
  // smoke: billowing clouds that drift slowly
  vec2 w = vec2(fbm(q*2.2 + uT*.05), fbm(q*2.2 + 4.1 - uT*.04));
  float cloud = fbm(q*2.6 + w*1.6 + uT*.03);
  float r = length(q * vec2(.8, 1.1));
  // enter (uP 0→1): spark → smoke bloom fills the frame → clears from the middle out
  float bloom = smoothstep(0.08, .55, uP), clear = smoothstep(.45, 1., uP);
  float reach = bloom * 1.25 - r - (cloud - .5) * .55;
  float smokeIn = smoothstep(0., .25, reach);
  float hole = clear * 1.35 - r - (cloud - .5) * .6;
  float revealed = smoothstep(0., .2, hole);
  // leave (uE 0→1): smoke rolls back in from the left edge and covers the slide
  float back = smoothstep(0., .3, (uE * 1.7 - .25 - uv.x) * ca + (cloud - .5) * .7) * step(.001, uE);
  float smoke = max(smokeIn * (1. - revealed), back) * inside;
  float show = revealed * (1. - back) * inside;
  vec3 img = texture2D(uTex, iuv).rgb;
  vec3 smokeCol = mix(uBg, vec3(uLight), .35 + cloud * .55);
  float dens = smoke * (.55 + cloud * .6);
  vec3 col = mix(uBg, img, show);
  col = mix(col, smokeCol, clamp(dens * (1. - show * .6), 0., 1.));
  // the spark
  float spark = exp(-dot(q, q) * 900.) * (1. - smoothstep(.05, .35, uP)) * step(.001, uP);
  col += vec3(1.) * spark * 1.6 + vec3(1.,.95,.85) * exp(-dot(q,q)*60.) * .25 * (1. - smoothstep(.05, .45, uP)) * step(.001, uP);
  col += (h(uv * uRes + uT) - .5) * .04 * dens;   // grain in the smoke
  gl_FragColor = vec4(col, 1.);
}`;

const still = () => document.documentElement.dataset.motion === "off" || document.documentElement.dataset.recruiter === "on";
const hex = (v: string) => { const x = v.trim().replace("#", ""), k = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16); return [((k >> 16) & 255) / 255, ((k >> 8) & 255) / 255, (k & 255) / 255]; };

function makeGL(o: Ogl, host: HTMLElement, items: string[]) {
  const { Renderer, Program, Mesh, Triangle, Texture } = o;
  const renderer = new Renderer({ dpr: Math.min(1.5, devicePixelRatio), antialias: false });
  const gl = renderer.gl; host.appendChild(gl.canvas);
  const texs = items.map(() => new Texture(gl, { generateMipmaps: false })), sizes: [number, number][] = items.map(() => [16, 9]);
  items.forEach((src, i) => { const im = new Image(); im.decoding = "async"; im.src = src; im.onload = () => { texs[i].image = im; sizes[i] = [im.naturalWidth, im.naturalHeight]; }; });
  const html = document.documentElement, bg = hex(getComputedStyle(html).getPropertyValue("--bg"));
  const prog = new Program(gl, { vertex: vert, fragment: frag, uniforms: { uTex: { value: texs[0] }, uP: { value: 0 }, uE: { value: 0 }, uT: { value: 0 }, uRes: { value: [1, 1] }, uImg: { value: [16, 9] }, uBg: { value: bg }, uLight: { value: bg[0] > 0.5 ? 0.35 : 0.82 } } });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program: prog });
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (w < 2 || h < 2) return; renderer.setSize(w, h); prog.uniforms.uRes.value = [w * renderer.dpr, h * renderer.dpr]; };
  size();
  const mo = new MutationObserver(() => { const b = hex(getComputedStyle(html).getPropertyValue("--bg")); prog.uniforms.uBg.value = b; prog.uniforms.uLight.value = b[0] > 0.5 ? 0.35 : 0.82; });
  mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
  const draw = (i: number, p: number, e: number, t: number) => { if (!texs[i].image) return; const u = prog.uniforms; u.uTex.value = texs[i]; u.uImg.value = sizes[i]; u.uP.value = p; u.uE.value = e; u.uT.value = t; renderer.render({ scene: mesh }); };
  const move = (to: HTMLElement) => { to.appendChild(gl.canvas); host = to; size(); };
  const kill = () => { mo.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); gl.canvas.remove(); };
  return { draw, size, move, kill };
}

/* ---------- Desktop: pinned, scroll-driven ---------- */
function Pinned({ items, names }: { items: string[]; names: string[] }) {
  const run = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null), ttl = useRef<HTMLHeadingElement>(null);
  const [act, setAct] = useState(0);
  const n = items.length;
  const ogl = useOgl();
  useEffect(() => {
    if (!host.current || !ogl) return;
    const g = makeGL(ogl, host.current, items); let raf = 0, last = -1, since = performance.now(); const t0 = performance.now();
    const loop = (now: number) => {
      const rn = run.current; if (!rn) return;
      const len = rn.offsetHeight - innerHeight, f = Math.max(0, Math.min(1, (scrollY - rn.offsetTop) / Math.max(1, len))) * (n - 1);
      const i = Math.min(n - 1, Math.floor(f + 0.25)), d = f - i; // each slide: reveal on arrival, smoke rolls in late in its segment
      if (i !== last) { last = i; since = now; setAct(i); if (ttl.current) scramble(ttl.current, names[i], 520); }
      const intro = Math.min(1, (now - since) / 2600);
      g.draw(i, intro, Math.max(0, Math.min(1, (d - 0.35) / 0.4)), (now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(loop); } else { cancelAnimationFrame(raf); raf = 0; } }); io.observe(run.current!);
    const ro = new ResizeObserver(() => g.size()); ro.observe(host.current);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); g.kill(); };
  }, [items, names, n, ogl]);
  const jump = (i: number) => {
    const rn = run.current!, y = rn.offsetTop + (i / Math.max(1, n - 1)) * (rn.offsetHeight - innerHeight);
    const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis; if (l) l.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: "smooth" });
  };
  return (
    <div ref={run} className="dz-run" style={{ height: `${n * 95 + 5}vh` }}>
      <div className="dz-stage">
        <div className="dz-copy"><p className="mono">{String(act + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</p><h3 ref={ttl}>{names[0]}</h3></div>
        <div ref={host} className="dz-canvas" role="img" aria-label={names[act]} />
        <ol className="dz-nav mono">{names.map((nm, i) => <li key={nm} data-on={i === act}><button type="button" onClick={() => jump(i)}>{nm}</button></li>)}</ol>
      </div>
    </div>
  );
}

/* ---------- Phones / tablets: stacked; each slide plays the reveal as it enters ---------- */
function Stacked({ items, names }: { items: string[]; names: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const ogl = useOgl();
  useEffect(() => {
    if (!ogl) return;
    const boxes = Array.from(root.current!.querySelectorAll<HTMLElement>(".dz-card-box"));
    if (!boxes.length) return;
    const g = makeGL(ogl, boxes[0], items); let raf = 0, cur = -1, t0 = 0;
    const play = (i: number) => {
      if (boxes[cur]) boxes[cur].dataset.done = "true";
      cur = i; g.move(boxes[i]); t0 = performance.now(); cancelAnimationFrame(raf);
      const loop = (now: number) => { const t = (now - t0) / 1000, p = Math.min(1, t / 2.6); g.draw(i, p, 0, t); if (p < 1) raf = requestAnimationFrame(loop); else boxes[i].dataset.done = "true"; };
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { const i = boxes.indexOf(e.target as HTMLElement); if (e.isIntersecting && boxes[i].dataset.done !== "true" && i !== cur) play(i); }), { threshold: 0.5 });
    boxes.forEach((b) => io.observe(b));
    return () => { cancelAnimationFrame(raf); io.disconnect(); g.kill(); };
  }, [items, ogl]);
  return (
    <div ref={root} className="dz-list">
      {items.map((s, i) => (
        <figure key={s} className="dz-card">
          <figcaption><span className="mono">{String(i + 1).padStart(2, "0")}</span>{names[i]}</figcaption>
          <div className="dz-card-box"><img src={s} alt={names[i]} loading="lazy" /></div>
        </figure>
      ))}
    </div>
  );
}

export function DissolveSlides({ items, names }: { items: string[]; names: string[] }) {
  const [mode, setMode] = useState<"pin" | "list" | "static" | null>(null);
  useEffect(() => {
    const pick = () => setMode(still() ? "static" : innerWidth < 900 || innerHeight < 560 ? "list" : "pin");
    pick(); addEventListener("resize", pick); return () => removeEventListener("resize", pick);
  }, []);
  if (!mode) return <div className="dz-list" />;
  if (mode === "pin") return <Pinned items={items} names={names} />;
  if (mode === "list") return <Stacked items={items} names={names} />;
  return <div className="dz-list">{items.map((s, i) => <figure key={s} className="dz-card"><figcaption><span className="mono">{String(i + 1).padStart(2, "0")}</span>{names[i]}</figcaption><img src={s} alt={names[i]} loading="lazy" /></figure>)}</div>;
}
