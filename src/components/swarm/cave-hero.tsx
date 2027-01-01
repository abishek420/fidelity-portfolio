"use client";
import { withBasePath } from "@/lib/base-path";
// Home hero — "Cinematic depth" (recipe: uberdesigner "alpha-project").
// A flight down an ice cave drawn in WebGL from 60 rendered frames, each with a depth map, so the cave shifts in 3D
// under the mouse. Each scroll / swipe / arrow key glides the camera to the next of three moments:
//   1. name + line + button  →  2. "I work between systems and stories."  →  3. glass cards + "Product design."
// After moment 3 the page moves on to the next section.
// Lag-free rules: frames load lazily (frame 0 first, then small batches), textures upload only when the frame
// changes, the loop runs only while something is moving, the glass copies redraw only while the cards show,
// and nothing runs while the hero is off screen.
import { useEffect, useRef, type MutableRefObject } from "react";

export type HeroApi = { can: (dir: number) => boolean; go: (dir: number) => void };

const FRAMES = 60;
const src = (i: number) => withBasePath(`/hero/cave/cave-${String(i * 2).padStart(3, "0")}.jpg`);
const dep = (i: number) => withBasePath(`/hero/cave/depth-${String(i * 2).padStart(3, "0")}.webp`);
const STOPS = [0, 0.52, 1]; // the three moments, in scroll progress
const TIMING = {
  hero: { exit: [0.16, 0.28] as const },
  mid: { enter: [0.36, 0.48] as const, exit: [0.6, 0.7] as const },
  cards: { enter: [0.76, 0.88] as const },
  final: { enter: [0.82, 0.94] as const },
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ss = (t: number) => t * t * (3 - 2 * t);
const inv = (a: number, b: number, v: number) => clamp((v - a) / (b - a || 1));
function stateOf(p: number, t: { enter?: readonly [number, number]; exit?: readonly [number, number] }) {
  let o = 1, y = 0;
  if (t.enter && p < t.enter[1]) { const k = ss(inv(t.enter[0], t.enter[1], p)); o = k; y = lerp(24, 0, k); }
  else if (t.exit && p > t.exit[0]) { const k = ss(inv(t.exit[0], t.exit[1], p)); o = 1 - k; y = lerp(0, -16, k); }
  return { o, y };
}

function Words({ line, start }: { line: string; start: number }) {
  return <>{line.split(" ").map((w, i) => <span key={i} data-word style={{ ["--i" as string]: start + i }}>{w}{" "}</span>)}</>;
}
function Block({ k, one, two, h1, children }: { k: string; one: string; two: string; h1?: boolean; children?: React.ReactNode }) {
  const H = h1 ? "h1" : "h2", n1 = one.split(" ").length;
  return (
    <section className={`cv-block cv-${k}`} data-block={k}>
      <H className="cv-h" id={h1 ? "sw-name" : undefined}>
        <span className="cv-l1"><Words line={one} start={0} /></span>
        <span className="cv-l2 serif"><Words line={two} start={n1} /></span>
      </H>
      <div className="cv-detail" data-detail>{children}</div>
    </section>
  );
}

export function CaveHero({ active, ready, still, api, name }: {
  active: boolean; ready: boolean; still: boolean; api: MutableRefObject<HeroApi | null>; name: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const stop = useRef(0);
  const kick = useRef<() => void>(() => {});
  const activeRef = useRef(active); activeRef.current = active;

  // three moments, stepped by the home page's scroll engine
  useEffect(() => {
    api.current = {
      can: (d) => !still && (d > 0 ? stop.current < STOPS.length - 1 : stop.current > 0),
      go: (d) => { stop.current = clamp(stop.current + d, 0, STOPS.length - 1); kick.current(); },
    };
    return () => { api.current = null; };
  }, [api, still]);

  // header + particles go dark-friendly while the hero is on screen
  useEffect(() => {
    const h = document.documentElement;
    if (active) h.dataset.heroDark = "1"; else delete h.dataset.heroDark;
    return () => { delete h.dataset.heroDark; };
  }, [active]);
  // static layouts (recruiter / motion off): the hero is just the first frame, header stays as normal

  // intro: name and copy reveal once the loader hands over
  useEffect(() => {
    const el = root.current; if (!el) return;
    if (still || (ready && active)) el.dataset.intro = "1";
  }, [ready, active, still]);

  useEffect(() => {
    const el = root.current; if (!el || still) return;
    const host = el.querySelector<HTMLDivElement>(".cv-cave")!;
    const c = document.createElement("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "A flight through an ice cave");
    host.appendChild(c);
    const gl = c.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    if (!gl) { el.dataset.nogl = "1"; return; }
    const VS = "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
    const FS = `precision highp float;uniform sampler2D uColor,uDepth;uniform vec2 uPointer,uStrength,uCover;varying vec2 vUv;
void main(){vec2 uv=(vUv-.5)*uCover+.5;float d=texture2D(uDepth,uv).r;vec2 q=clamp(uv+uPointer*uStrength*(d-.5)*2.,vec2(.008),vec2(.992));gl_FragColor=texture2D(uColor,q);}`;
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n);
    const uP = U("uPointer"), uS = U("uStrength"), uC = U("uCover");
    gl.uniform1i(U("uColor"), 0); gl.uniform1i(U("uDepth"), 1); gl.uniform2f(uS, 0.0144, 0.0108);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const mk = () => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    const tC = mk(), tD = mk();

    // ---- frame loading: frame 0, then 1–8, then batches of 4 ----
    const frames: ({ c: HTMLImageElement; d: HTMLImageElement } | null | undefined)[] = new Array(FRAMES);
    const load = (i: number) => {
      if (frames[i] !== undefined) return Promise.resolve();
      frames[i] = null;
      const a = new Image(), d = new Image(); a.decoding = d.decoding = "async"; a.src = src(i); d.src = dep(i);
      return Promise.all([a.decode(), d.decode()]).then(() => { frames[i] = { c: a, d }; if (Math.abs(i - want) < 4) kick.current(); })
        .catch(() => { frames[i] = null; });
    };
    let dead = false, want = 0;
    (async () => {
      await load(0); el.dataset.loaded = "1"; kick.current();
      await Promise.all(Array.from({ length: 8 }, (_, k) => load(k + 1)));
      for (let s = 9; s < FRAMES && !dead; s += 4) {
        await Promise.all(Array.from({ length: 4 }, (_, k) => s + k < FRAMES ? load(s + k) : Promise.resolve()));
        await new Promise((r) => setTimeout(r, 20));
      }
    })();
    const nearest = (i: number) => { for (let k = 0; k < FRAMES; k++) { for (const j of [i - k, i + k]) if (j >= 0 && j < FRAMES && frames[j]) return j; } return -1; };

    // ---- loop state ----
    const blocks = { hero: el.querySelector<HTMLElement>(".cv-hero")!, mid: el.querySelector<HTMLElement>(".cv-mid")!, final: el.querySelector<HTMLElement>(".cv-final")!, cards: el.querySelector<HTMLElement>(".cv-cards")! };
    const words = { mid: Array.from(blocks.mid.querySelectorAll<HTMLElement>("[data-word]")), final: Array.from(blocks.final.querySelectorAll<HTMLElement>("[data-word]")) };
    const det = { mid: blocks.mid.querySelector<HTMLElement>("[data-detail]")!, final: blocks.final.querySelector<HTMLElement>("[data-detail]")! };
    const glass = Array.from(el.querySelectorAll<HTMLCanvasElement>("canvas[data-blur]"));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prog = 0, shown = -1, raf = 0, last = 0, ptr = [0, 0], tgt = [0, 0];
    const dots = Array.from(el.querySelectorAll<HTMLElement>(".cv-dots i"));

    const size = () => { const d = Math.min(devicePixelRatio, 2), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; shown = -1; } };
    const style = (e: HTMLElement, s: { o: number; y: number }) => { e.style.opacity = String(s.o); e.style.transform = `translate3d(0,${s.y}px,0)`; e.style.visibility = s.o > 0.002 ? "visible" : "hidden"; };
    const reveal = (k: "mid" | "final", p: number) => {
      const t = TIMING[k].enter, local = inv(t[0], t[1], p), n = words[k].length;
      words[k].forEach((w, i) => w.style.setProperty("--reveal", String(clamp((local - (i / n) * 0.58) / 0.34))));
      det[k].style.setProperty("--detail", String(clamp((local - 0.62) / 0.38)));
    };
    const drawGlass = () => {
      const s = c.getBoundingClientRect(), k = c.width / s.width;
      for (const g of glass) {
        const host = g.parentElement!, r = host.getBoundingClientRect();
        if (!r.width || getComputedStyle(blocks.cards).visibility === "hidden") continue;
        const blur = Number(g.dataset.blur), pad = blur * 2, cw = r.width + pad * 2, ch = r.height + pad * 2;
        const w = Math.max(1, Math.round(cw * k)), h = Math.max(1, Math.round(ch * k));
        if (g.width !== w || g.height !== h) { g.width = w; g.height = h; Object.assign(g.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${cw}px`, height: `${ch}px` }); }
        const x = g.getContext("2d")!; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
        x.filter = `blur(${blur * k}px)`; x.drawImage(c, -(r.left - s.left - pad) * k, -(r.top - s.top - pad) * k); x.filter = "none";
      }
    };
    const frame = (now: number) => {
      raf = 0; if (!activeRef.current) return;
      const dt = clamp(now - (last || now), 0, 100); last = now;
      const kk = (f: number) => 1 - Math.pow(1 - f, dt / 16.67);
      const target = STOPS[stop.current];
      prog = Math.abs(target - prog) < 0.0005 ? target : lerp(prog, target, kk(0.045));
      if (!reduce) { ptr[0] = lerp(ptr[0], tgt[0], kk(0.055)); ptr[1] = lerp(ptr[1], tgt[1], kk(0.055)); }
      size();
      want = Math.round(prog * (FRAMES - 1)); if (frames[want] === undefined) load(want);
      const i = nearest(want);
      if (i >= 0 && c.width) {
        if (i !== shown) {
          const f = frames[i]!;
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tC); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f.c);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tD); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f.d);
          shown = i;
        }
        const view = c.width / c.height, img = 16 / 9;
        gl.uniform2f(uC, view > img ? 1 : view / img, view > img ? img / view : 1);
        gl.uniform2f(uP, ptr[0], ptr[1]); gl.viewport(0, 0, c.width, c.height); gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      style(blocks.hero, stateOf(prog, TIMING.hero)); style(blocks.mid, stateOf(prog, TIMING.mid));
      style(blocks.cards, stateOf(prog, TIMING.cards)); style(blocks.final, stateOf(prog, TIMING.final));
      reveal("mid", prog); reveal("final", prog);
      if (glass.length && prog > 0.7) drawGlass();
      dots.forEach((d, j) => d.toggleAttribute("data-on", j === stop.current));
      const moving = prog !== target || Math.abs(ptr[0] - tgt[0]) > 0.001 || Math.abs(ptr[1] - tgt[1]) > 0.001 || i !== want;
      if (moving) raf = requestAnimationFrame(frame);
    };
    kick.current = () => { if (!raf && activeRef.current) { last = 0; raf = requestAnimationFrame(frame); } };
    const move = (e: PointerEvent) => { tgt = [(e.clientX / innerWidth - 0.5) * 2, (0.5 - e.clientY / innerHeight) * 2]; kick.current(); };
    const out = () => { tgt = [0, 0]; kick.current(); };
    addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("mouseleave", out);
    const ro = new ResizeObserver(() => { shown = -1; kick.current(); }); ro.observe(host);
    kick.current();
    return () => {
      dead = true; delete el.dataset.loaded; cancelAnimationFrame(raf); kick.current = () => {}; ro.disconnect();
      removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", out);
      gl.getExtension("WEBGL_lose_context")?.loseContext(); c.remove();
    };
  }, [still]);

  // resume drawing when the hero comes back on screen
  useEffect(() => { if (active) kick.current(); }, [active]);

  const toWork = (e: React.MouseEvent) => { e.preventDefault(); window.scrollTo({ top: window.innerHeight * 1.5, behavior: "smooth" }); };
  return (
    <div ref={root} className="cv" data-keep>
      <div className="cv-cave"><img className="cv-poster" src={src(0)} alt="" fetchPriority="high" /></div>
      <div className="cv-shade" aria-hidden="true" />
      <div className="cv-content">
        <div className="cv-cards">
          <article className="cv-card cv-card-a"><canvas data-blur="24" /><div><h3>Enterprise UX</h3><p>Banking, telco and design systems. 4.5+ years.</p></div></article>
          <article className="cv-card cv-card-b"><canvas data-blur="24" /><div><h3>Recognition</h3><p>Finalist, The MARKies 2026.</p></div></article>
        </div>
        <Block k="hero" one={name} two="Design with business impact." h1>
          <p>Senior Product Designer, India. Designing complex digital products, systems and experiences with clarity.</p>
          <a className="btn lg lg-accent cv-btn" href="#work" onClick={toWork}>Explore selected work</a>
        </Block>
        <Block k="mid" one="I work between" two="systems and stories.">
          <p>Enterprise UX, fintech and design systems, from messy problem to shipped product.</p>
        </Block>
        <Block k="final" one="Product design." two="Human perspective.">
          <p>Keep scrolling for the work.</p>
        </Block>
      </div>
      <p className="cv-dots" aria-hidden="true"><i data-on /><i /><i /></p>
    </div>
  );
}
