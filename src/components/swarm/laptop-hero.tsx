"use client";
import { withBasePath } from "@/lib/base-path";
// Home hero: a premium laptop drawn in CSS 3D (no model files, so it stays light).
// INTRO (once): your six project screens fan out in a curved row, drift, gather into one stack and drop into
// the laptop, which turns to face you while its lid opens; the screen lights up and your name rises behind it.
// THEN: each scroll / swipe / arrow key moves one project on the screen (01 → 06), after 06 the page moves on.
// On the screen the photo ripples and glows orange under the mouse (recipe: uberdesigner "dj-zak").
// Everything animated is transform / opacity / clip only, and nothing runs while the hero is off screen.
import { useCallback, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";

export const PROJECTS = [
  { src: withBasePath("/hero/laptop/citi.webp"), name: "Citi Hong Kong", type: "Website redesign", href: "/work/hong-kong-website-revamp" },
  { src: withBasePath("/hero/laptop/ua.webp"), name: "Universal Asset", type: "Case study · Figma plugin", href: "/work/universal-asset" },
  { src: withBasePath("/hero/laptop/qiib.webp"), name: "QIIB", type: "Case study · UX audit + redesign", href: "/work/qiib-digital-banking" },
  { src: withBasePath("/hero/laptop/vq.webp"), name: "ViewQwest Fibernet Lite", type: "Case study · Conversion", href: "/work/viewquest-fnl" },
  { src: withBasePath("/hero/laptop/mo.webp"), name: "Media Optimizer", type: "Case study · Enterprise product", href: "/work/media-optimizer" },
  { src: withBasePath("/hero/laptop/xerago.webp"), name: "Xerago.ai", type: "Website redesign", href: "/work/xerago-ai-website-revamp" },
] as const;

export type HeroApi = { can: (dir: number) => boolean; go: (dir: number) => void };
const pad = (n: number) => String(n).padStart(2, "0");

export function LaptopHero({ active, ready, still, api, children }: {
  active: boolean; ready: boolean; still: boolean; api: MutableRefObject<HeroApi | null>; children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLAnchorElement>(null);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"wait" | "intro" | "done">(still ? "done" : "wait");
  const anims = useRef<Animation[]>([]);
  const ripple = useRef<Ripple | null>(null);
  const idxRef = useRef(0); idxRef.current = idx;
  const phaseRef = useRef(phase); phaseRef.current = phase;

  const finish = useCallback(() => {
    anims.current.forEach((a) => { try { a.finish(); } catch {} });
  }, []);

  // ---- intro timeline (WAAPI, compositor-only) ----
  useEffect(() => {
    if (still) { setPhase("done"); return; }
    if (!ready || !active || phaseRef.current !== "wait") return;
    const el = root.current; if (!el) return;
    setPhase("intro");
    const W = innerWidth, H = innerHeight, mob = W < 760;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".lh-card"));
    const cw = mob ? W * 0.3 : Math.min(W * 0.12, 230), gap = mob ? cw * 0.62 : cw * 1.12;
    const E = "cubic-bezier(.2,.75,.15,1)", list: Animation[] = [];
    cards.forEach((c, i) => {
      const k = i - (cards.length - 1) / 2;
      const fan = `translate(-50%,-50%) translate3d(${k * gap}px, ${k * k * (mob ? 4 : 7)}px, ${-k * k * 26}px) rotateY(${-k * 9}deg) rotateZ(${k * 1.6}deg)`;
      const drift = `translate(-50%,-50%) translate3d(${k * gap - W * 0.05}px, ${k * k * (mob ? 4 : 7)}px, ${-k * k * 26}px) rotateY(${-k * 9 + 4}deg) rotateZ(${k * 1.6}deg)`;
      const stack = `translate(-50%,-50%) translate3d(0px, ${-i * 3}px, ${i * 6}px) rotateZ(${(i % 2 ? 1 : -1) * (1 + i * 0.4)}deg)`;
      const drop = `translate(-50%,-50%) translate3d(0px, ${H * 0.16}px, 0px) scale(.5)`;
      list.push(c.animate([
        { transform: "translate(-50%,-50%) translate3d(0,0,0) scale(.2)", opacity: 0, offset: 0 },
        { transform: fan, opacity: 1, offset: 0.26 },
        { transform: drift, opacity: 1, offset: 0.42 },
        { transform: stack, opacity: 1, offset: 0.6 },
        { transform: stack, opacity: 1, offset: 0.66 },
        { transform: drop, opacity: 0, offset: 0.78 },
        { transform: drop, opacity: 0, offset: 1 },
      ], { duration: 3600, delay: i * 45, easing: E, fill: "both" }));
    });
    const q = (s: string) => el.querySelector<HTMLElement>(s);
    const body = q(".lh-body"), stage = q(".lh-stage"), lid = q(".lh-lid"), dark = q(".lh-dark"), name = q(".lh-name"), shadow = q(".lh-shadow");
    if (body) list.push(body.animate([
      { transform: "translateY(14%) rotateX(-20deg) rotateY(-34deg) scale(.82)", offset: 0 },
      { transform: "translateY(14%) rotateX(-20deg) rotateY(-34deg) scale(.82)", offset: 0.58 },
      { transform: "translateY(6%) rotateX(-16deg) rotateY(-22deg) scale(.9)", offset: 0.7 },
      { transform: "translateY(0) rotateX(-8deg) rotateY(0deg) scale(1)", offset: 1 },
    ], { duration: 4300, easing: E, fill: "both" }));
    if (stage) list.push(stage.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1, offset: 0.7 }, { opacity: 1, offset: 1 }], { duration: 4300, fill: "both" }));
    if (lid) list.push(lid.animate([
      { transform: "rotateX(-90deg)", offset: 0 }, { transform: "rotateX(-90deg)", offset: 0.66 },
      { transform: "rotateX(9deg)", offset: 0.93 }, { transform: "rotateX(5deg)", offset: 1 },
    ], { duration: 4300, easing: "cubic-bezier(.3,.6,.2,1)", fill: "both" }));
    if (shadow) list.push(shadow.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.62 }, { opacity: 1, offset: 1 }], { duration: 4300, fill: "both" }));
    if (dark) list.push(dark.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.84 }, { opacity: 0, offset: 1 }], { duration: 4600, fill: "both" }));
    if (name) list.push(name.animate([
      { transform: "translateY(42%)", opacity: 0, offset: 0 }, { transform: "translateY(42%)", opacity: 0, offset: 0.6 },
      { transform: "translateY(0)", opacity: 1, offset: 0.86 }, { transform: "translateY(0)", opacity: 1, offset: 1 },
    ], { duration: 4300, easing: E, fill: "both" }));
    el.querySelectorAll<HTMLElement>(".lh-ui").forEach((u, i) => list.push(u.animate([
      { transform: "translateY(16px)", opacity: 0, offset: 0 }, { transform: "translateY(16px)", opacity: 0, offset: 0.8 },
      { transform: "translateY(0)", opacity: 1, offset: 1 },
    ], { duration: 4500 + i * 120, easing: E, fill: "both" })));
    anims.current = list;
    let left = list.length;
    list.forEach((a) => a.finished.then(() => { if (--left === 0) setPhase("done"); }).catch(() => {}));
    // skip the intro: any click or key fast-forwards it (scroll is handled through api)
    const skip = () => finish();
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    return () => { window.removeEventListener("pointerdown", skip); window.removeEventListener("keydown", skip); };
  }, [ready, active, still, finish]);

  // after the intro, drop the animations so the resting state is plain CSS
  useEffect(() => {
    if (phase !== "done") return;
    anims.current.forEach((a) => { try { a.cancel(); } catch {} }); anims.current = [];
  }, [phase]);

  // ---- scroll stepping (called by the home page engine) ----
  useEffect(() => {
    api.current = {
      can: (dir) => phaseRef.current === "intro" || (phaseRef.current === "done" && (dir > 0 ? idxRef.current < PROJECTS.length - 1 : idxRef.current > 0)),
      go: (dir) => {
        if (phaseRef.current === "intro") { finish(); return; }
        setIdx((i) => Math.max(0, Math.min(PROJECTS.length - 1, i + dir)));
      },
    };
    return () => { api.current = null; };
  }, [api, finish]);

  // ---- orange ripple on the screen (desktop mouse only) ----
  useEffect(() => {
    const host = screen.current; if (!host || still) return;
    if (!matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches) return;
    const r = new Ripple(host); if (!r.ok) return;
    ripple.current = r;
    return () => { r.destroy(); ripple.current = null; };
  }, [still]);
  useEffect(() => { ripple.current?.show(PROJECTS[idx].src); }, [idx]);
  useEffect(() => { ripple.current?.pause(!active); }, [active]);

  const p = PROJECTS[idx];
  return (
    <div ref={root} className="lh" data-phase={phase} data-keep>
      <div className="lh-name-wrap">{children}</div>

      <div className="lh-deck" aria-hidden="true">
        {PROJECTS.map((pr) => <figure key={pr.src} className="lh-card"><img src={pr.src} alt="" decoding="async" draggable={false} /></figure>)}
      </div>

      <div className="lh-stage">
        <div className="lh-shadow" aria-hidden="true" />
        <div className="lh-body">
          <div className="lh-base" aria-hidden="true">
            <div className="lh-keys" /><div className="lh-pad" /><div className="lh-lip" />
          </div>
          <div className="lh-lid">
            <div className="lh-lid-back" aria-hidden="true" />
            <div className="lh-lid-front">
              <a ref={screen} className="lh-screen" href={withBasePath(p.href)} aria-label={`Open ${p.name} case study`}>
                {PROJECTS.map((pr, i) => (
                  <img key={pr.src} src={pr.src} alt={i === idx ? `${pr.name} — ${pr.type}` : ""} data-on={i === idx} data-past={i < idx}
                    decoding="async" draggable={false} />
                ))}
                <span className="lh-glare" aria-hidden="true" />
                <span className="lh-dark" aria-hidden="true" />
              </a>
              <span className="lh-cam" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      <div className="lh-cap lh-ui">
        <p className="mono lh-count"><b>{pad(idx + 1)}</b> / {pad(PROJECTS.length)}</p>
        <p className="lh-pname" key={p.name}>{p.name}</p>
        <p className="mono lh-ptype">{p.type}</p>
        <div className="lh-dots" role="tablist" aria-label="Projects">
          {PROJECTS.map((pr, i) => (
            <button key={pr.src} type="button" role="tab" aria-selected={i === idx} aria-label={pr.name} className="lh-dot" onClick={() => setIdx(i)} />
          ))}
        </div>
        <a className="btn lg lh-open" href={withBasePath(p.href)}>View case ↗</a>
      </div>
      <p className="mono lh-hint lh-ui" aria-hidden="true"><i />{idx < PROJECTS.length - 1 ? "SCROLL · NEXT PROJECT" : "SCROLL · CONTINUE"}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// WebGL ripple over the laptop screen. At rest the canvas is invisible and nothing runs; it fades
// in when the mouse is on the screen and draws only while the ripple is alive.
const VS = "attribute vec2 position;varying vec2 vUv;void main(){vUv=position*.5+.5;gl_Position=vec4(position,0.,1.);}";
const FS = `precision highp float;varying vec2 vUv;uniform sampler2D image;uniform vec2 resolution,imageSize,mouse;uniform vec2 trail[9];uniform float strength,time;
vec2 coverUv(vec2 uv){float rs=resolution.x/resolution.y,is=imageSize.x/imageSize.y;vec2 s=rs<is?vec2(rs/is,1.):vec2(1.,is/rs);return uv*s+vec2((1.-s.x)*.5,(1.-s.y));}
void main(){vec2 uv=vUv;vec2 aspect=vec2(resolution.x/resolution.y,1.);vec2 delta=(uv-mouse)*aspect;float dist=length(delta);
float falloff=smoothstep(.47,0.,dist)*strength;vec2 dir=delta/(dist+.0001);vec2 tangent=vec2(-dir.y,dir.x);
float wave=sin(dist*38.-time*2.15)*falloff;float secondary=sin(dist*19.+time*.7)*falloff;
vec2 disp=dir*(wave*.00525+falloff*.004)+tangent*secondary*.001875;vec2 suv=coverUv(uv+disp);vec2 rgb=dir*(falloff*.0016+abs(wave)*.0012);
vec3 color=vec3(texture2D(image,suv+rgb).r,texture2D(image,suv).g,texture2D(image,suv-rgb).b);
float glow=falloff*(.10+.08*(sin(dist*28.-time*1.5)*.5+.5));float tg=0.;
for(int i=0;i<9;i++){float d=length((uv-trail[i])*aspect);float age=1.-float(i)/9.;float sh=.82+.18*sin(time*2.-float(i)*.72);tg+=(exp(-d*d*145.)*.48+exp(-d*d*420.)*.28)*age*age*sh;}
tg=min(tg,1.35)*strength*smoothstep(.035,.105,dist);
color+=vec3(1.,.30,.11)*glow*1.5;color+=vec3(1.,.30,.11)*tg*.7;color+=vec3(1.,.58,.2)*pow(tg,1.65)*.16;gl_FragColor=vec4(color,1.);}`;

class Ripple {
  ok = false;
  private c = document.createElement("canvas");
  private gl: WebGLRenderingContext | null = null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tex = new Map<string, { t: WebGLTexture; w: number; h: number }>();
  private cur = "";
  private raf = 0; private last = 0; private t0 = performance.now(); private paused = false;
  private m = [0.5, 0.5]; private target = [0.5, 0.5]; private s = 0; private ts = 0;
  private trail = Array.from({ length: 9 }, () => [0.5, 0.5]);
  private ro: ResizeObserver;
  constructor(private host: HTMLElement) {
    this.c.className = "lh-ripple"; host.appendChild(this.c);
    const gl = this.c.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host);
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "position"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["image", "resolution", "imageSize", "mouse", "trail", "strength", "time"].forEach((n) => (this.u[n] = gl.getUniformLocation(pr, n)));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    this.gl = gl; this.ok = true; this.size();
    host.addEventListener("pointermove", this.move); host.addEventListener("pointerleave", this.leave);
  }
  private size() { const r = this.host.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); this.c.width = Math.max(2, Math.round(this.host.clientWidth * d)); this.c.height = Math.max(2, Math.round(this.host.clientHeight * d)); void r; }
  show(src: string) {
    this.cur = src; const gl = this.gl; if (!gl || this.tex.has(src)) return;
    const img = new Image(); img.decoding = "async"; img.src = src;
    img.decode().then(() => {
      const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
      ["TEXTURE_WRAP_S", "TEXTURE_WRAP_T"].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, (gl as never)[k], gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch { return; }
      this.tex.set(src, { t, w: img.naturalWidth, h: img.naturalHeight });
    }).catch(() => {});
  }
  pause(p: boolean) { this.paused = p; if (p) { cancelAnimationFrame(this.raf); this.raf = 0; } }
  private move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = this.host.getBoundingClientRect();
    this.target = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; this.ts = 1;
    if (!this.tex.has(this.cur)) this.show(this.cur);
    this.kick();
  };
  private leave = () => { this.ts = 0; this.kick(); };
  private kick() { if (!this.raf && !this.paused) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  private frame = (now: number) => {
    this.raf = 0; const gl = this.gl!; const T = this.tex.get(this.cur);
    const dt = Math.min(64, now - this.last); this.last = now;
    const k = (a: number) => 1 - Math.pow(1 - a, dt / 16.667);
    this.m[0] += (this.target[0] - this.m[0]) * k(0.075); this.m[1] += (this.target[1] - this.m[1]) * k(0.075);
    this.s += (this.ts - this.s) * k(this.ts > this.s ? 0.07 : 0.028);
    this.trail.forEach((p, i) => { const q = i ? this.trail[i - 1] : this.m, a = k(0.19 - i * 0.009); p[0] += (q[0] - p[0]) * a; p[1] += (q[1] - p[1]) * a; });
    this.host.classList.toggle("lh-rippling", !!T && this.s > 0.02);
    if (T) {
      gl.viewport(0, 0, this.c.width, this.c.height);
      gl.bindTexture(gl.TEXTURE_2D, T.t); gl.uniform1i(this.u.image, 0);
      gl.uniform2f(this.u.resolution, this.c.width, this.c.height); gl.uniform2f(this.u.imageSize, T.w, T.h);
      gl.uniform2f(this.u.mouse, this.m[0], this.m[1]); gl.uniform2fv(this.u.trail, this.trail.flat());
      gl.uniform1f(this.u.strength, this.s); gl.uniform1f(this.u.time, (now - this.t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    if (this.ts === 1 || this.s > 0.002) this.raf = requestAnimationFrame(this.frame);
  };
  destroy() {
    cancelAnimationFrame(this.raf); this.ro.disconnect();
    this.host.removeEventListener("pointermove", this.move); this.host.removeEventListener("pointerleave", this.leave);
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext(); this.c.remove();
  }
}
