// The Reel: one WebGL space. A camera travels through frames of your work, floating in the living grid.
// Each frame keeps its image's own shape (never cropped); very tall pages scroll inside a 16:10 window.
import { Renderer, Camera, Transform, Plane, Program, Mesh, Texture, Geometry } from "ogl";

export type ReelRect = { x: number; y: number; w: number; h: number; index: number; visible: boolean };

const FOV = 35, D = 5, GAP = 11;

const frameVert = /* glsl */ `
attribute vec3 position; attribute vec2 uv;
uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// Wireframe = edge lines + dot screen in theme ink; final = the image. uRender sweeps one into the other.
const frameFrag = /* glsl */ `
precision highp float;
uniform sampler2D tMap; uniform float uLoaded; uniform float uRender; uniform float uWin; uniform float uOff;
uniform vec2 uTexel; uniform vec3 uInk; uniform vec3 uBg; uniform vec3 uAccent; uniform float uAlpha;
uniform float uBackdrop; uniform vec2 uCover;
varying vec2 vUv;
float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
vec2 st(vec2 uv) { return vec2(uv.x, 1.0 - uOff - (1.0 - uv.y) * uWin); }
void main() {
  if (uBackdrop > 0.5) {
    vec2 uv = (vUv - 0.5) * uCover + 0.5;
    vec3 c = texture2D(tMap, st(uv), 6.0).rgb;
    vec3 g = mix(uBg, vec3(lum(c)) * 0.5 + uBg * 0.5, 0.55);
    gl_FragColor = vec4(g, uAlpha * uLoaded);
    return;
  }
  vec2 s = st(vUv);
  vec3 c = texture2D(tMap, s).rgb;
  float gx = lum(texture2D(tMap, s + vec2(uTexel.x, 0.0)).rgb) - lum(texture2D(tMap, s - vec2(uTexel.x, 0.0)).rgb);
  float gy = lum(texture2D(tMap, s + vec2(0.0, uTexel.y)).rgb) - lum(texture2D(tMap, s - vec2(0.0, uTexel.y)).rgb);
  float edge = clamp(length(vec2(gx, gy)) * 4.0, 0.0, 1.0);
  vec2 cell = fract(gl_FragCoord.xy / 9.0) - 0.5;
  float dotm = step(length(cell), 0.16) * (1.0 - lum(c)) * 0.55;
  vec3 wire = mix(uBg, uInk, clamp(edge * 0.85 + dotm, 0.0, 0.9));
  wire = mix(uBg, wire, uLoaded);
  float sweep = smoothstep(uRender - 0.015, uRender + 0.015, vUv.x);
  vec3 col = mix(mix(c, uBg, 1.0 - uLoaded), wire, sweep);
  float line = (1.0 - smoothstep(0.0, 0.004, abs(vUv.x - uRender))) * step(0.001, uRender) * step(uRender, 0.999);
  col = mix(col, uAccent, line);
  float border = 1.0 - step(0.003, vUv.x) * step(vUv.x, 0.997) * step(0.004, vUv.y) * step(vUv.y, 0.996);
  col = mix(col, uInk * 0.6 + uBg * 0.4, border * 0.6);
  gl_FragColor = vec4(col, uAlpha);
}`;

const dotVert = /* glsl */ `
attribute vec3 position; attribute float seed;
uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix;
uniform vec2 uMouse; uniform float uTime; uniform float uDpr; uniform float uSize; uniform float uVel;
varying float vA;
void main() {
  vec3 p = position;
  p.x += sin(uTime * 0.3 + seed * 6.283) * 0.09;
  p.y += cos(uTime * 0.27 + seed * 6.283) * 0.09 + sin(p.x * 0.6 + uTime) * uVel * 0.12;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 d = ndc - uMouse;
  float f = exp(-dot(d, d) * 14.0);
  ndc += (d / max(length(d), 0.0001)) * f * 0.06;
  clip.xy = ndc * clip.w;
  gl_Position = clip;
  float depth = -mv.z;
  gl_PointSize = uSize * uDpr * (1.0 + f * 1.4) / max(depth, 0.5);
  vA = smoothstep(42.0, 6.0, depth) * smoothstep(0.4, 2.0, depth) * (0.55 + 0.45 * f);
}`;
const dotFrag = /* glsl */ `
precision mediump float;
uniform vec3 uColor; uniform float uAlpha; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uColor, vA * uAlpha); }`;

type FrameObj = { group: Transform; main: Mesh; back: Mesh; aspect: number; tall: boolean; x: number; y: number; z: number; off: number; dir: number };

function hex(v: string): [number, number, number] {
  const h = v.trim().replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class ReelScene {
  private renderer: Renderer;
  private gl: Renderer["gl"];
  private camera: Camera;
  private scene = new Transform();
  private frames: FrameObj[] = [];
  private dots: Mesh;
  private target = 0;
  private p = 0;
  private raf = 0;
  private mouse = [9, 9];
  private mouseS = [9, 9];
  private vel = 0;
  private lastP = 0;
  private running = false;
  private t0 = performance.now();
  private visW = 5;
  private shift = 0;
  private lift = 0;
  private colors = { ink: [0, 0, 0] as [number, number, number], bg: [1, 1, 1] as [number, number, number], accent: [1, 0.3, 0.1] as [number, number, number], dot: [0, 0, 0] as [number, number, number], dotA: 0.4 };

  constructor(private host: HTMLElement, private srcs: string[], private onRect: (r: ReelRect) => void) {
    this.renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 1.75), alpha: true, antialias: true, premultipliedAlpha: false });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    host.appendChild(this.gl.canvas);
    this.camera = new Camera(this.gl, { fov: FOV, near: 0.1, far: 80 });
    this.readColors();

    srcs.forEach((src, i) => this.addFrame(src, i));
    const lastZ = -(srcs.length - 1) * GAP;
    const N = window.innerWidth < 900 ? 1400 : 2600, pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20; pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = lastZ - 24 + Math.random() * (Math.abs(lastZ) + 44); seed[i] = Math.random();
    }
    const dotProgram = new Program(this.gl, { vertex: dotVert, fragment: dotFrag, transparent: true, depthTest: true, depthWrite: false,
      uniforms: { uMouse: { value: [9, 9] }, uTime: { value: 0 }, uDpr: { value: this.renderer.dpr }, uSize: { value: 9 }, uVel: { value: 0 }, uColor: { value: this.colors.dot }, uAlpha: { value: this.colors.dotA } } });
    this.dots = new Mesh(this.gl, { mode: this.gl.POINTS, geometry: new Geometry(this.gl, { position: { size: 3, data: pos }, seed: { size: 1, data: seed } }), program: dotProgram });
    this.dots.setParent(this.scene);
    this.resize();
  }

  private stopPos(k: number) {
    const n = this.frames.length;
    if (k <= 0) return { x: 0, y: 0, z: this.frames[0].z + D + 9 };
    if (k > n) { const l = this.frames[n - 1]; return { x: l.x * 0.3, y: 0, z: l.z + D - 10 }; }
    const f = this.frames[k - 1];
    return { x: f.x + this.shift, y: f.y - this.lift, z: f.z + D };
  }

  private addFrame(src: string, i: number) {
    const gl = this.gl;
    const tex = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, magFilter: gl.LINEAR, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE });
    const uniforms = (backdrop: number) => ({
      tMap: { value: tex }, uLoaded: { value: 0 }, uRender: { value: 0 }, uWin: { value: 1 }, uOff: { value: 0 }, uTexel: { value: [0.001, 0.001] },
      uInk: { value: this.colors.ink }, uBg: { value: this.colors.bg }, uAccent: { value: this.colors.accent }, uAlpha: { value: 1 }, uBackdrop: { value: backdrop }, uCover: { value: [1, 1] },
    });
    const geo = new Plane(gl);
    const main = new Mesh(gl, { geometry: geo, program: new Program(gl, { vertex: frameVert, fragment: frameFrag, uniforms: uniforms(0), transparent: true, cullFace: false }) });
    const back = new Mesh(gl, { geometry: geo, program: new Program(gl, { vertex: frameVert, fragment: frameFrag, uniforms: uniforms(1), transparent: true, cullFace: false, depthWrite: false }) });
    const group = new Transform();
    back.setParent(group); main.setParent(group); back.position.z = -0.06;
    group.setParent(this.scene);
    const dir = i % 2 === 0 ? -1 : 1;
    const f: FrameObj = { group, main, back, aspect: 1.6, tall: false, x: dir * 1.6, y: (i % 3 - 1) * 0.25, z: -i * GAP, off: 0, dir };
    group.position.set(f.x, f.y, f.z);
    this.frames.push(f);

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const max = 4096, s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      tex.image = c;
      f.aspect = c.width / c.height; f.tall = c.height / c.width > 1.7;
      for (const m of [main, back]) { m.program.uniforms.uTexel.value = [1.5 / c.width, 1.5 / c.height]; }
      this.layout();
      this.fadeLoaded(f);
    };
    img.src = src;
  }

  private fadeLoaded(f: FrameObj) {
    const start = performance.now();
    const step = () => {
      const v = Math.min(1, (performance.now() - start) / 600);
      f.main.program.uniforms.uLoaded.value = v; f.back.program.uniforms.uLoaded.value = v;
      if (v < 1) requestAnimationFrame(step);
      if (!this.running) this.draw();
    };
    step();
  }

  private layout() {
    const visH = 2 * D * Math.tan((FOV * Math.PI) / 360), visW = visH * this.camera.aspect;
    const small = window.innerWidth < 900;
    const maxW = visW * (small ? 0.86 : 0.5), maxH = visH * (small ? 0.36 : 0.6);
    this.visW = visW; this.shift = small ? 0 : visW * 0.09; this.lift = small ? visH * 0.16 : 0;
    for (const f of this.frames) {
      let w: number, h: number;
      if (f.tall) { w = Math.min(maxW, maxH * 1.6); h = w / 1.6; f.main.program.uniforms.uWin.value = (h / w) * f.aspect; }
      else { w = Math.min(maxW, maxH * f.aspect); h = w / f.aspect; f.main.program.uniforms.uWin.value = 1; }
      f.main.scale.set(w, h, 1);
      const bw = Math.max(w, maxW * 1.12), bh = Math.max(h, maxH * 1.1);
      f.back.scale.set(bw, bh, 1);
      const ba = bw / bh, ia = f.tall ? 1.6 : f.aspect;
      f.back.program.uniforms.uCover.value = ba > ia ? [1, ia / ba] : [ba / ia, 1];
      f.back.program.uniforms.uWin.value = f.main.program.uniforms.uWin.value;
      f.x = small ? 0 : f.dir * Math.min(1.6, visW * 0.12);
      if (small) f.y = 0;
      f.group.position.y = f.y;
      f.group.position.x = f.x;
    }
  }

  readColors() {
    const css = getComputedStyle(document.documentElement);
    this.colors.ink = hex(css.getPropertyValue("--fg") || "#111"); this.colors.bg = hex(css.getPropertyValue("--bg") || "#eee");
    this.colors.accent = hex(css.getPropertyValue("--accent") || "#f50"); this.colors.dot = hex(css.getPropertyValue("--dot") || "#111");
    this.colors.dotA = Math.min(0.85, (parseFloat(css.getPropertyValue("--dot-alpha")) || 0.34) * 2);
    for (const f of this.frames) for (const m of [f.main, f.back]) {
      m.program.uniforms.uInk.value = this.colors.ink; m.program.uniforms.uBg.value = this.colors.bg; m.program.uniforms.uAccent.value = this.colors.accent;
    }
    if (this.dots) { this.dots.program.uniforms.uColor.value = this.colors.dot; this.dots.program.uniforms.uAlpha.value = this.colors.dotA; }
    if (!this.running) this.draw();
  }

  resize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.camera.perspective({ aspect: window.innerWidth / window.innerHeight });
    this.layout();
    if (!this.running) this.draw();
  }

  setTarget(p: number) { this.target = p; if (!this.running) { this.p = p; this.draw(); } }
  setMouse(x: number, y: number) { this.mouse = [(x / window.innerWidth) * 2 - 1, -((y / window.innerHeight) * 2 - 1)]; }

  start() { if (this.running) return; this.running = true; const loop = () => { this.tick(); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.p = this.target; this.mouseS = [9, 9]; this.draw(); }

  private tick() {
    this.p += (this.target - this.p) * 0.075;
    this.vel += ((this.p - this.lastP) * 40 - this.vel) * 0.1; this.lastP = this.p;
    this.mouseS[0] += (this.mouse[0] - this.mouseS[0]) * 0.1; this.mouseS[1] += (this.mouse[1] - this.mouseS[1]) * 0.1;
    this.draw();
  }

  private draw() {
    if (!this.frames.length || !this.dots) return;
    const n = this.frames.length, p = Math.max(0, Math.min(n + 1, this.p));
    const k = Math.floor(p), fr = p - k, e = fr * fr * (3 - 2 * fr);
    const a = this.stopPos(k), b = this.stopPos(Math.min(n + 1, k + 1));
    const cx = a.x + (b.x - a.x) * e, cy = a.y + (b.y - a.y) * e, cz = a.z + (b.z - a.z) * e;
    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt([cx * 0.85, cy * 0.85, cz - 10]);
    const t = (performance.now() - this.t0) / 1000;
    let best = { i: -1, d: 9 };
    this.frames.forEach((f, i) => {
      const d = Math.abs(p - (i + 1));
      if (d < best.d) best = { i, d };
      const r = 1 - Math.min(1, Math.max(0, (d - 0.12) / 0.45));
      const render = r * r * (3 - 2 * r);
      f.main.program.uniforms.uRender.value = render;
      f.group.rotation.y = f.dir * 0.42 * Math.min(1, d);
      f.group.rotation.x = 0.05 * Math.min(1, d);
      const enter = Math.min(1, Math.max(0, (p - 0.2) / 0.5));
      f.main.program.uniforms.uAlpha.value = enter;
      f.back.program.uniforms.uAlpha.value = (0.15 + 0.5 * render) * enter;
      if (f.tall) {
        const win = f.main.program.uniforms.uWin.value as number, room = Math.max(0, 1 - win);
        const target = render > 0.95 ? room * (0.5 - 0.5 * Math.cos(t * 0.22)) : 0;
        f.off += (target - f.off) * 0.04;
        f.main.program.uniforms.uOff.value = f.off; f.back.program.uniforms.uOff.value = f.off;
      }
    });
    const du = this.dots.program.uniforms;
    du.uTime.value = t; du.uMouse.value = this.mouseS; du.uVel.value = Math.max(-2, Math.min(2, this.vel));
    this.renderer.render({ scene: this.scene, camera: this.camera });

    // Report the active frame's on-screen box so the HUD can draw brackets and a link exactly around it.
    const cur = best.i >= 0 ? this.frames[best.i] : null;
    if (cur) {
      const hw = cur.main.scale.x / 2, hh = cur.main.scale.y / 2;
      const pts = [[-hw, -hh], [hw, hh], [-hw, hh], [hw, -hh]].map(([x, y]) => {
        const v = [cur.group.position.x + x * Math.cos(cur.group.rotation.y), cur.group.position.y + y, cur.group.position.z - x * Math.sin(cur.group.rotation.y)];
        return this.project(v);
      });
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      this.onRect({ x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), index: best.i, visible: best.d < 0.35 });
    } else this.onRect({ x: 0, y: 0, w: 0, h: 0, index: -1, visible: false });
  }

  private project(v: number[]) {
    const m = this.camera.projectionViewMatrix as unknown as number[];
    const x = v[0], y = v[1], z = v[2];
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [((cx / cw) * 0.5 + 0.5) * window.innerWidth, (1 - ((cy / cw) * 0.5 + 0.5)) * window.innerHeight];
  }

  destroy() {
    cancelAnimationFrame(this.raf); this.running = false;
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.gl.canvas.remove();
  }
}
