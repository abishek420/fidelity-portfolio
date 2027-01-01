// The particle field: ~12,000 dots that flow from one shape to the next.
// Shapes are sampled from your real images, logos and text, so the dots always draw the actual work (lo-fi),
// then the real thing renders on top (hi-fi) and the dots release into a calm grid around it.
import { Renderer, Program, Geometry, Mesh } from "ogl";

export type Rect = { x: number; y: number; w: number; h: number };
export type Shape = { pos: Float32Array; col: Float32Array; size: Float32Array; alpha: Float32Array };

const vert = /* glsl */ `
attribute vec2 aFrom; attribute vec2 aTo; attribute vec3 aCFrom; attribute vec3 aCTo;
attribute float aSFrom; attribute float aSTo; attribute float aAFrom; attribute float aATo; attribute float aSeed;
uniform vec2 uRes; uniform vec2 uMouse; uniform float uMorph; uniform float uTime; uniform float uDpr; uniform float uVel;
varying vec3 vC; varying float vA;
void main() {
  float m = clamp(uMorph * 1.6 - aSeed * 0.6, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec2 p = mix(aFrom, aTo, m);
  float tr = sin(m * 3.14159);
  p += vec2(sin(aSeed * 47.0 + uTime * 1.3), cos(aSeed * 31.0 + uTime * 1.1)) * tr * 70.0;
  p += vec2(sin(uTime * 0.7 + aSeed * 6.283), cos(uTime * 0.6 + aSeed * 6.283)) * 1.4;
  p.y += sin(p.x * 0.012 + uTime * 2.0) * uVel * 10.0;
  vec2 d = p - uMouse; float r = length(d);
  float f = exp(-(r * r) / (2.0 * 95.0 * 95.0));
  p += (d / max(r, 1.0)) * f * 46.0;
  vec2 clip = (p / uRes) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = mix(aSFrom, aSTo, m) * uDpr * (1.0 + f * 0.6);
  vC = mix(aCFrom, aCTo, m);
  vA = mix(aAFrom, aATo, m);
}`;
const frag = /* glsl */ `
precision mediump float;
varying vec3 vC; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(vC, vA * smoothstep(0.25, 0.12, d)); }`;

const cache = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(src: string) {
  if (!cache.has(src)) cache.set(src, new Promise((res, rej) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = rej; i.src = src; }));
  return cache.get(src)!;
}

export class Field {
  readonly n: number;
  private renderer: Renderer;
  private gl: Renderer["gl"];
  private mesh: Mesh;
  private geo: Geometry;
  private cur: Shape;
  private next: Shape;
  private morph = 1;
  private morphFrom = 0;
  private morphDur = 1.1;
  private raf = 0;
  private running = false;
  private mouse = [-9999, -9999];
  private mouseS = [-9999, -9999];
  private vel = 0;
  private lastY = 0;
  private t0 = performance.now();
  ink: [number, number, number] = [0.07, 0.07, 0.07];
  inkAlpha = 0.4;

  constructor(host: HTMLElement) {
    this.n = window.innerWidth < 900 ? 5000 : 12000;
    this.renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr: Math.min(window.devicePixelRatio, 2), antialias: false });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    host.appendChild(this.gl.canvas);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.cur = this.grid([]);
    this.next = this.cur;
    const seed = new Float32Array(this.n).map(() => Math.random());
    this.geo = new Geometry(this.gl, {
      aFrom: { size: 2, data: this.cur.pos.slice() }, aTo: { size: 2, data: this.cur.pos.slice() },
      aCFrom: { size: 3, data: this.cur.col.slice() }, aCTo: { size: 3, data: this.cur.col.slice() },
      aSFrom: { size: 1, data: this.cur.size.slice() }, aSTo: { size: 1, data: this.cur.size.slice() },
      aAFrom: { size: 1, data: new Float32Array(this.n) }, aATo: { size: 1, data: this.cur.alpha.slice() },
      aSeed: { size: 1, data: seed },
    });
    const program = new Program(this.gl, { vertex: vert, fragment: frag, transparent: true, depthTest: false,
      uniforms: { uRes: { value: [window.innerWidth, window.innerHeight] }, uMouse: { value: [-9999, -9999] }, uMorph: { value: 0 }, uTime: { value: 0 }, uDpr: { value: this.renderer.dpr }, uVel: { value: 0 } } });
    this.mesh = new Mesh(this.gl, { mode: this.gl.POINTS, geometry: this.geo, program });
    this.morph = 0; this.morphFrom = performance.now(); this.morphDur = 1.6;
  }

  /** A calm grid across the screen that keeps clear of the given rectangles. */
  grid(avoid: Rect[], gap = window.innerWidth < 900 ? 22 : 26): Shape {
    const W = window.innerWidth, H = window.innerHeight, pts: number[] = [];
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
      if (!avoid.some((r) => x > r.x - 18 && x < r.x + r.w + 18 && y > r.y - 18 && y < r.y + r.h + 18)) pts.push(x, y);
    }
    const s = this.blank();
    const m = pts.length / 2;
    for (let i = 0; i < this.n; i++) {
      const k = i % Math.max(1, m);
      s.pos[i * 2] = pts[k * 2] ?? Math.random() * W; s.pos[i * 2 + 1] = pts[k * 2 + 1] ?? Math.random() * H;
      s.col.set(this.ink, i * 3); s.size[i] = 2.2; s.alpha[i] = i < m ? this.inkAlpha : 0;
    }
    return s;
  }

  private blank(): Shape { return { pos: new Float32Array(this.n * 2), col: new Float32Array(this.n * 3), size: new Float32Array(this.n), alpha: new Float32Array(this.n) }; }

  /** Dots that draw a source (image, logo row or text) inside rect, keeping its proportions; spare dots go to the grid. */
  sample(source: CanvasImageSource, sw: number, sh: number, rect: Rect, opts: { color?: boolean; tint?: [number, number, number]; fit?: "contain" | "top"; density?: number; avoid?: Rect[]; size?: number } = {}): Shape {
    if (rect.w < 4 || rect.h < 4 || !sw || !sh) return this.grid(opts.avoid ?? []);
    const fit = opts.fit ?? "contain";
    let dw = rect.w, dh = rect.h, sx = 0, sy = 0, cw = sw, ch = sh;
    if (fit === "contain") { const s = Math.min(rect.w / sw, rect.h / sh); dw = sw * s; dh = sh * s; }
    else { ch = Math.min(sh, sw * (rect.h / rect.w)); }
    const ox = rect.x + (rect.w - dw) / 2, oy = rect.y + (rect.h - dh) / 2;
    const scale = Math.min(1, 360 / Math.max(dw, dh));
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(dw * scale)); c.height = Math.max(2, Math.round(dh * scale));
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(source, sx, sy, cw, ch, 0, 0, c.width, c.height);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let mean = 0;
    for (let i = 0; i < data.length; i += 4) mean += (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
    mean /= data.length / 4;
    const darkBg = mean < 0.45;
    const w: number[] = [], idx: number[] = [];
    let total = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      if (data[i + 3] < 40) continue;
      const l = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
      const xr = x + 1 < c.width ? (data[i + 4] * 0.299 + data[i + 5] * 0.587 + data[i + 6] * 0.114) / 255 : l;
      const yd = y + 1 < c.height ? (data[i + c.width * 4] * 0.299 + data[i + c.width * 4 + 1] * 0.587 + data[i + c.width * 4 + 2] * 0.114) / 255 : l;
      const edge = Math.min(1, (Math.abs(l - xr) + Math.abs(l - yd)) * 3);
      const ink = darkBg ? l : 1 - l;
      const v = 0.04 + ink * 0.7 + edge * 0.9;
      total += v; w.push(total); idx.push(i);
    }
    const s = this.grid([rect, ...(opts.avoid ?? [])]);
    const use = Math.min(this.n, Math.round((opts.density ?? 1) * Math.min(this.n * 0.78, (dw * dh) / 26)));
    for (let k = 0; k < use; k++) {
      const r = Math.random() * total;
      let lo = 0, hi = w.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (w[mid] < r) lo = mid + 1; else hi = mid; }
      const i = idx[lo], px = (i / 4) % c.width, py = Math.floor(i / 4 / c.width);
      s.pos[k * 2] = ox + (px + Math.random()) / scale; s.pos[k * 2 + 1] = oy + (py + Math.random()) / scale;
      if (opts.tint) s.col.set(opts.tint, k * 3);
      else if (opts.color !== false) { s.col[k * 3] = data[i] / 255; s.col[k * 3 + 1] = data[i + 1] / 255; s.col[k * 3 + 2] = data[i + 2] / 255; }
      else s.col.set(this.ink, k * 3);
      s.size[k] = opts.size ?? 3.2; s.alpha[k] = 0.95;
    }
    // Grid dots fill the rest, so the field stays whole.
    const spare = this.grid([rect, ...(opts.avoid ?? [])]);
    for (let k = use; k < this.n; k++) {
      const j = k - use;
      s.pos[k * 2] = spare.pos[j * 2]; s.pos[k * 2 + 1] = spare.pos[j * 2 + 1];
      s.col.set(this.ink, k * 3); s.size[k] = 2.2; s.alpha[k] = spare.alpha[j];
    }
    return s;
  }

  /** Text drawn into rect (used for the name). */
  text(str: string, rect: Rect, font: string, tint?: [number, number, number]): Shape {
    const c = document.createElement("canvas");
    c.width = Math.round(rect.w); c.height = Math.round(rect.h);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#000"; ctx.textBaseline = "alphabetic"; ctx.font = font;
    const m = ctx.measureText(str);
    ctx.fillText(str, 0, Math.round(rect.h * 0.82));
    void m;
    return this.sample(c, c.width, c.height, rect, { color: false, tint, fit: "contain", density: 1.6, size: 2.8 });
  }

  /** Flow from wherever the dots are now into a new shape. */
  to(shape: Shape, dur = 1.1) {
    const g = this.geo.attributes, now = performance.now();
    const m = this.progress(now);
    const from = this.blank();
    for (let i = 0; i < this.n; i++) {
      const seed = (g.aSeed.data as Float32Array)[i];
      let t = Math.min(1, Math.max(0, m * 1.6 - seed * 0.6)); t = t * t * (3 - 2 * t);
      for (let a = 0; a < 2; a++) from.pos[i * 2 + a] = this.cur.pos[i * 2 + a] + (this.next.pos[i * 2 + a] - this.cur.pos[i * 2 + a]) * t;
      for (let a = 0; a < 3; a++) from.col[i * 3 + a] = this.cur.col[i * 3 + a] + (this.next.col[i * 3 + a] - this.cur.col[i * 3 + a]) * t;
      from.size[i] = this.cur.size[i] + (this.next.size[i] - this.cur.size[i]) * t;
      from.alpha[i] = this.cur.alpha[i] + (this.next.alpha[i] - this.cur.alpha[i]) * t;
    }
    this.cur = from; this.next = shape;
    const set = (k: string, v: Float32Array) => { g[k].data = v; g[k].needsUpdate = true; };
    set("aFrom", from.pos); set("aTo", shape.pos); set("aCFrom", from.col); set("aCTo", shape.col);
    set("aSFrom", from.size); set("aSTo", shape.size); set("aAFrom", from.alpha); set("aATo", shape.alpha);
    this.morph = 0; this.morphFrom = now; this.morphDur = dur;
    if (!this.running) { this.morph = 1; this.cur = shape; this.draw(now); }
  }

  private progress(now: number) { return Math.min(1, (now - this.morphFrom) / (this.morphDur * 1000)); }

  setMouse(x: number, y: number) { this.mouse = [x, y]; }
  resize() { this.renderer.setSize(window.innerWidth, window.innerHeight); this.mesh.program.uniforms.uRes.value = [window.innerWidth, window.innerHeight]; if (!this.running) this.draw(performance.now()); }

  start() { if (this.running) return; this.running = true; const loop = () => { this.draw(performance.now()); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.mouseS = [-9999, -9999]; this.morphFrom = 0; this.draw(performance.now()); }

  private draw(now: number) {
    const u = this.mesh.program.uniforms;
    const y = window.scrollY; this.vel += ((y - this.lastY) * 0.04 - this.vel) * 0.1; this.lastY = y;
    this.mouseS[0] += (this.mouse[0] - this.mouseS[0]) * 0.15; this.mouseS[1] += (this.mouse[1] - this.mouseS[1]) * 0.15;
    u.uMorph.value = this.running ? this.progress(now) : 1;
    u.uTime.value = (now - this.t0) / 1000; u.uMouse.value = this.running ? this.mouseS : [-9999, -9999];
    u.uVel.value = Math.max(-2, Math.min(2, this.vel));
    this.renderer.render({ scene: this.mesh });
  }

  destroy() { cancelAnimationFrame(this.raf); this.gl.getExtension("WEBGL_lose_context")?.loseContext(); this.gl.canvas.remove(); }
}
