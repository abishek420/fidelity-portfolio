"use client";
import { withBasePath } from "@/lib/base-path";
// Home hero — "Galaxy". Fine streaks of warm light spiral down into a dark vortex (inspired by Riotters R&D's
// galaxy scene; our own build). Each scroll / swipe / arrow key glides the camera to the next of three moments:
//   1. close on the vortex + name      2. pulling back and rising + "systems and stories"
//   3. straight above, the full spiral galaxy + glass cards
// After moment 3 the page moves on.
// Lag-free: every particle is computed on the graphics card from its id (no buffers, no per-frame JS work),
// the count adapts to the machine, and nothing draws while the hero is off screen or the tab is hidden.
import { useEffect, useRef, type MutableRefObject } from "react";

export type HeroApi = { can: (dir: number) => boolean; go: (dir: number) => void };

const STOPS = [0, 0.52, 1];
const TIMING = {
  hero: { exit: [0.12, 0.26] as const },
  mid: { enter: [0.34, 0.48] as const, exit: [0.62, 0.72] as const },
  cards: { enter: [0.8, 0.92] as const },
  final: { enter: [0.84, 0.96] as const },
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

// ---- camera: three stops, eased between ----
type V3 = [number, number, number];
const CAM: { eye: V3; at: V3; fov: number }[] = [
  { eye: [0, 2.6, 8.2], at: [0, -1.5, 0], fov: 56 },
  { eye: [-3.2, 8.5, 10.5], at: [0, -1.2, 0], fov: 55 },
  { eye: [0, 19.5, 2.2], at: [0, -0.6, 0], fov: 52 },
];
const camAt = (p: number) => {
  const s = p * (CAM.length - 1), i = Math.min(CAM.length - 2, Math.floor(s)), t = ss(s - i), a = CAM[i], b = CAM[i + 1];
  const m = (u: V3, v: V3) => u.map((x, k) => lerp(x, v[k], t)) as V3;
  return { eye: m(a.eye, b.eye), at: m(a.at, b.at), fov: lerp(a.fov, b.fov, t) };
};
function perspective(fov: number, asp: number, n: number, f: number) {
  const q = 1 / Math.tan((fov * Math.PI) / 360), r = 1 / (n - f);
  return new Float32Array([q / asp, 0, 0, 0, 0, q, 0, 0, 0, 0, (f + n) * r, -1, 0, 0, 2 * f * n * r, 0]);
}
function lookAt(e: V3, c: V3) {
  let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = zz, xy = 0, xz = -zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l; // up = +y
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
}

// ---- shaders ----
const VS_STREAK = `#version 300 es
precision highp float;
uniform mat4 uP, uV; uniform float uT, uStreak, uBright, uFade;
out vec4 vC;
const float R = 12.0, H = 1.15, TAU = 6.2831853;
float h(float n){ return fract(sin(n * 12.9898 + 78.233) * 43758.5453); }
vec3 at(float id, float t, out float life, out float near){
  float s0 = h(id), s1 = h(id + 1.7), s2 = h(id + 3.3), s3 = h(id + 5.9), s4 = h(id + 8.1), s5 = h(id + 13.7);
  float p = fract(s0 + t * mix(0.010, 0.026, s1));                 // journey from the rim (0) to the hole (1)
  float r = H * pow(R / H, 1.0 - pow(p, 0.8));                     // equal time per octave: dense near the hole
  r *= 1.0 + (s4 - 0.5) * 0.18;
  float k = log(R / r) / log(R / H);                                // 0 at the rim, 1 at the hole
  float inArm = step(s5, 0.8);                                      // 80% follow an arm, the rest fill the disc
  float arm = floor(s2 * 4.0) * TAU / 4.0;
  float spread = mix(TAU, 2.6 * 0.36 * (0.4 + 0.6 * (1.0 - k)), inArm); // arms tighten toward the core
  float a = mix(s2 * TAU, arm, inArm) + (s3 - 0.5) * spread
          + 1.6 * TAU * k * mix(0.92, 1.08, s4) + 3.4 * pow(H / r, 1.25) + t * 0.035;
  float funnel = -3.4 * pow(H / r, 2.3);                            // a narrow throat into the hole
  float lip = exp(-pow((r - H * 2.0) / (H * 1.5), 2.0));
  float wave = 2.3 * lip * pow(0.5 + 0.5 * sin(a - 0.9), 2.0);      // a soft curling lip behind the hole
  float th = (h(id + 11.3) - 0.5) * (0.05 * r + 0.35 * lip);        // disc thickness, fuller near the lip
  float y = funnel + wave + th;
  life = smoothstep(0.0, 0.12, p) * (1.0 - smoothstep(0.72, 0.93, p)); // fade before the throat: a dark core
  near = pow(H / r, 0.6);
  return vec3(cos(a) * r, y, sin(a) * r);
}
void main(){
  float id = float(gl_VertexID / 2), tail = float(gl_VertexID % 2);
  float life, near;
  vec3 pos = at(id, uT - tail * uStreak * (0.6 + h(id + 2.2)), life, near);
  gl_Position = uP * uV * vec4(pos, 1.0);
  float spark = step(h(id + 9.1), 0.028);
  vec3 cream = mix(vec3(1.0, 0.882, 0.678), vec3(0.96), h(id + 4.4) * 0.58);
  vec3 col = mix(cream, vec3(1.0, 0.36, 0.14), spark);
  float b = mix(0.10, 1.0, near) * (1.0 + spark * 2.2) * life * uBright * uFade * (1.0 - tail);
  vC = vec4(col * b, 1.0);
}`;
const FS = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; void main(){ o = vC; }`;
const VS_STAR = `#version 300 es
precision highp float;
uniform mat4 uP, uV; uniform float uT, uFade, uPx;
out vec4 vC;
float h(float n){ return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
void main(){
  float id = float(gl_VertexID);
  float u = h(id) * 6.2831853, v = acos(2.0 * h(id + 1.3) - 1.0);
  vec3 d = vec3(sin(v) * cos(u), cos(v), sin(v) * sin(u)) * 70.0;
  gl_Position = uP * uV * vec4(d, 1.0);
  float tw = 0.55 + 0.45 * sin(uT * (0.6 + h(id + 2.0) * 1.4) + id);
  float b = pow(h(id + 3.0), 6.0) * tw * uFade;
  gl_PointSize = uPx * (0.8 + 1.4 * h(id + 5.0));
  vC = vec4(vec3(1.0, 0.95, 0.88) * b, 1.0);
}`;
const VS_FULL = `#version 300 es
out vec2 vUv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
const FS_BLUR = `#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec2 uDir; in vec2 vUv; out vec4 o;
void main(){ vec3 c = texture(uTex, vUv).rgb * 0.227;
  c += (texture(uTex, vUv + uDir * 1.38).rgb + texture(uTex, vUv - uDir * 1.38).rgb) * 0.316;
  c += (texture(uTex, vUv + uDir * 3.23).rgb + texture(uTex, vUv - uDir * 3.23).rgb) * 0.070; o = vec4(c, 1.0); }`;
const FS_OUT = `#version 300 es
precision highp float; uniform sampler2D uScene, uBloom; uniform float uExp, uBloomK, uT; in vec2 vUv; out vec4 o;
float n(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 c = texture(uScene, vUv).rgb + texture(uBloom, vUv).rgb * uBloomK;
  c = vec3(1.0) - exp(-c * uExp);                                   // filmic roll-off: highlights glow, never clip
  c = pow(c, vec3(0.96, 1.0, 1.07));                                // a touch warm
  float v = smoothstep(1.25, 0.35, length((vUv - 0.5) * vec2(1.25, 1.0))); c *= mix(0.55, 1.0, v);
  c += (n(gl_FragCoord.xy + fract(uT) * 91.0) - 0.5) / 160.0;       // fine grain: no banding in the dark
  o = vec4(c, 1.0); }`;
const FS_STAR = `#version 300 es
precision highp float; in vec4 vC; out vec4 o;
void main(){ vec2 q = gl_PointCoord - 0.5; o = vC * smoothstep(0.5, 0.1, length(q)); }`;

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

export function GalaxyHero({ active, ready, still, api, name }: {
  active: boolean; ready: boolean; still: boolean; api: MutableRefObject<HeroApi | null>; name: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const stop = useRef(0);
  const kick = useRef<() => void>(() => {});
  const activeRef = useRef(active); activeRef.current = active;
  const readyRef = useRef(ready); readyRef.current = ready;

  useEffect(() => {
    api.current = {
      can: (d) => !still && (d > 0 ? stop.current < STOPS.length - 1 : stop.current > 0),
      go: (d) => { stop.current = clamp(stop.current + d, 0, STOPS.length - 1); kick.current(); },
    };
    return () => { api.current = null; };
  }, [api, still]);

  useEffect(() => {
    const h = document.documentElement;
    if (active) h.dataset.heroDark = "1"; else delete h.dataset.heroDark;
    return () => { delete h.dataset.heroDark; };
  }, [active]);

  useEffect(() => {
    const el = root.current; if (!el) return;
    if (still || (ready && active)) el.dataset.intro = "1";
    if (ready) kick.current();
  }, [ready, active, still]);

  useEffect(() => {
    const el = root.current; if (!el || still) return;
    const host = el.querySelector<HTMLDivElement>(".cv-cave")!;
    const c = document.createElement("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "Light spiralling into a galaxy's core");
    host.appendChild(c);
    const gl = c.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!gl) { el.dataset.nogl = "1"; c.remove(); return; }
    const prog = (vs: string, fs: string) => {
      const mk = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram()!; gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
      const u = (n: string) => gl.getUniformLocation(p, n);
      return { p, u };
    };
    const S = prog(VS_STREAK, FS), T = prog(VS_STAR, FS_STAR), B = prog(VS_FULL, FS_BLUR), O = prog(VS_FULL, FS_OUT);
    const hdr = !!gl.getExtension("EXT_color_buffer_float");
    const tex = (w: number, h: number) => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f, w, h }; };
    let rt: { scene: ReturnType<typeof tex>; a: ReturnType<typeof tex>; b: ReturnType<typeof tex> } | null = null;
    const targets = () => {
      if (rt && rt.scene.w === c.width && rt.scene.h === c.height) return rt;
      if (rt) for (const x of [rt.scene, rt.a, rt.b]) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); }
      const qw = Math.max(1, c.width >> 2), qh = Math.max(1, c.height >> 2);
      rt = { scene: tex(c.width, c.height), a: tex(qw, qh), b: tex(qw, qh) }; return rt;
    };
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE);

    const mobile = matchMedia("(max-width: 759px)").matches;
    let count = mobile ? 26000 : 64000, dprCap = mobile ? 1.5 : 2;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prog_ = 0, raf = 0, last = 0, t0 = performance.now(), ptr = [0, 0], tgt = [0, 0], fade = 0, intro = 0;
    let samples = 0, sum = 0, tuned = false;

    const blocks = { hero: el.querySelector<HTMLElement>(".cv-hero")!, mid: el.querySelector<HTMLElement>(".cv-mid")!, final: el.querySelector<HTMLElement>(".cv-final")!, cards: el.querySelector<HTMLElement>(".cv-cards")! };
    const words = { mid: Array.from(blocks.mid.querySelectorAll<HTMLElement>("[data-word]")), final: Array.from(blocks.final.querySelectorAll<HTMLElement>("[data-word]")) };
    const det = { mid: blocks.mid.querySelector<HTMLElement>("[data-detail]")!, final: blocks.final.querySelector<HTMLElement>("[data-detail]")! };
    const dots = Array.from(el.querySelectorAll<HTMLElement>(".cv-dots i"));
    const style = (e: HTMLElement, s: { o: number; y: number }) => { e.style.opacity = String(s.o); e.style.transform = `translate3d(0,${s.y}px,0)`; e.style.visibility = s.o > 0.002 ? "visible" : "hidden"; };
    const reveal = (k: "mid" | "final", p: number) => {
      const t = TIMING[k].enter, local = inv(t[0], t[1], p), n = words[k].length;
      words[k].forEach((w, i) => w.style.setProperty("--reveal", String(clamp((local - (i / n) * 0.58) / 0.34))));
      det[k].style.setProperty("--detail", String(clamp((local - 0.62) / 0.38)));
    };
    const size = () => { const d = Math.min(devicePixelRatio, dprCap), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } return d; };

    const frame = (now: number) => {
      raf = 0; if (!activeRef.current || document.hidden) return;
      const dt = clamp(now - (last || now), 0, 100); last = now;
      const kk = (f: number) => 1 - Math.pow(1 - f, dt / 16.67);
      // adapt to the machine: if the first ~1.5s is slow, draw fewer streaks at a lower resolution
      if (!tuned && dt > 0) { samples++; sum += dt; if (samples === 90) { tuned = true; if (sum / samples > 22) { count = Math.round(count * 0.5); dprCap = 1; } } }
      const target = STOPS[stop.current];
      prog_ = Math.abs(target - prog_) < 0.0004 ? target : lerp(prog_, target, kk(0.032));
      if (!reduce) { ptr[0] = lerp(ptr[0], tgt[0], kk(0.04)); ptr[1] = lerp(ptr[1], tgt[1], kk(0.04)); }
      if (readyRef.current) { fade = lerp(fade, 1, kk(0.025)); intro = lerp(intro, 1, kk(0.018)); }
      const d = size();
      const cam = camAt(prog_);
      // intro dolly-in from further back, and a gentle orbit under the mouse
      const asp = c.width / c.height, fit = Math.pow(clamp(1.5 / asp, 1, 2.6), 0.62); // tall screens: step back so it fits
      const back = (1 + (1 - intro) * 0.55) * fit;
      let [ex, ey, ez] = cam.eye; ex = cam.at[0] + (ex - cam.at[0]) * back; ey = cam.at[1] + (ey - cam.at[1]) * back; ez = cam.at[2] + (ez - cam.at[2]) * back;
      const yaw = ptr[0] * 0.16, ca = Math.cos(yaw), sa = Math.sin(yaw);
      const rx = ex * ca - ez * sa, rz = ex * sa + ez * ca;
      const V = lookAt([rx, ey + ptr[1] * 0.5, rz], cam.at), P = perspective(cam.fov, c.width / c.height, 0.1, 200);
      const t = (now - t0) / 1000 * (reduce ? 0.25 : 1);
      const R_ = targets();
      gl.bindFramebuffer(gl.FRAMEBUFFER, R_.scene.f); gl.viewport(0, 0, c.width, c.height);
      gl.clearColor(0.006, 0.0055, 0.005, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND);
      gl.useProgram(T.p); gl.uniformMatrix4fv(T.u("uP"), false, P); gl.uniformMatrix4fv(T.u("uV"), false, V);
      gl.uniform1f(T.u("uT"), t); gl.uniform1f(T.u("uFade"), fade); gl.uniform1f(T.u("uPx"), d * 1.2);
      gl.drawArrays(gl.POINTS, 0, mobile ? 1200 : 2600);
      gl.useProgram(S.p); gl.uniformMatrix4fv(S.u("uP"), false, P); gl.uniformMatrix4fv(S.u("uV"), false, V);
      gl.uniform1f(S.u("uT"), t * 18 + 40); gl.uniform1f(S.u("uStreak"), 0.9); gl.uniform1f(S.u("uFade"), fade);
      gl.uniform1f(S.u("uBright"), (mobile ? 0.5 : 0.36) * (64000 / count) ** 0.5 * (d > 1.2 ? 1 : 1.6));
      gl.drawArrays(gl.LINES, 0, count * 2);
      // bloom: quarter size, blurred twice each way
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R_.scene.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R_.a.f);
      gl.blitFramebuffer(0, 0, c.width, c.height, 0, 0, R_.a.w, R_.a.h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      gl.useProgram(B.p); gl.viewport(0, 0, R_.a.w, R_.a.h); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(B.u("uTex"), 0);
      for (let k = 0; k < 2; k++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, R_.b.f); gl.bindTexture(gl.TEXTURE_2D, R_.a.t); gl.uniform2f(B.u("uDir"), (1 + k) / R_.a.w, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, R_.a.f); gl.bindTexture(gl.TEXTURE_2D, R_.b.t); gl.uniform2f(B.u("uDir"), 0, (1 + k) / R_.a.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.useProgram(O.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R_.scene.t); gl.uniform1i(O.u("uScene"), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R_.a.t); gl.uniform1i(O.u("uBloom"), 1);
      gl.uniform1f(O.u("uExp"), lerp(0.72, 1.1, ss(clamp(prog_ * 1.6)))); gl.uniform1f(O.u("uBloomK"), 0.9); gl.uniform1f(O.u("uT"), t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      style(blocks.hero, stateOf(prog_, TIMING.hero)); style(blocks.mid, stateOf(prog_, TIMING.mid));
      style(blocks.cards, stateOf(prog_, TIMING.cards)); style(blocks.final, stateOf(prog_, TIMING.final));
      reveal("mid", prog_); reveal("final", prog_);
      dots.forEach((x, j) => x.toggleAttribute("data-on", j === stop.current));
      if (!el.dataset.loaded) el.dataset.loaded = "1";
      raf = requestAnimationFrame(frame); // the galaxy flows continuously while on screen
    };
    kick.current = () => { if (!raf && activeRef.current && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") tgt = [(e.clientX / innerWidth - 0.5) * 2, (0.5 - e.clientY / innerHeight) * 2]; };
    const out = () => { tgt = [0, 0]; };
    const vis = () => kick.current();
    addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("mouseleave", out);
    document.addEventListener("visibilitychange", vis);
    kick.current();
    return () => {
      cancelAnimationFrame(raf); raf = 0; kick.current = () => {}; delete el.dataset.loaded;
      removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", out); document.removeEventListener("visibilitychange", vis);
      gl.getExtension("WEBGL_lose_context")?.loseContext(); c.remove();
    };
  }, [still]);

  useEffect(() => { if (active) kick.current(); }, [active]);

  const toWork = (e: React.MouseEvent) => { e.preventDefault(); window.scrollTo({ top: window.innerHeight * 1.5, behavior: "smooth" }); };
  return (
    <div ref={root} className="cv gx" data-keep>
      <div className="cv-cave"><img className="cv-poster" src={withBasePath("/hero/galaxy-poster.webp")} alt="" fetchPriority="high" /></div>
      <div className="cv-shade" aria-hidden="true" />
      <div className="cv-content">
        <div className="cv-cards">
          <article className="cv-card cv-card-a"><div><h3>Enterprise UX</h3><p>Banking, telco and design systems. 4.5+ years.</p></div></article>
          <article className="cv-card cv-card-b"><div><h3>Recognition</h3><p>Finalist, The MARKies 2026.</p></div></article>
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
