// Liquid de-render on hover: around the cursor the image melts like liquid and dissolves
// back into its lo-fi dot sketch (the Fidelity "De-render" verb), with a thin accent edge.
// One small WebGL canvas, reused, laid exactly over whichever image is hovered.
import { Renderer, Program, Mesh, Triangle, Texture } from "ogl";

const vert = /* glsl */ `attribute vec2 position; attribute vec2 uv; varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;
const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tMap; uniform vec2 uBox; uniform vec2 uImg; uniform vec2 uPos; uniform float uCover;
uniform vec2 uMouse; uniform vec2 uVel; uniform float uHover; uniform float uTime; uniform float uRadius;
uniform vec3 uBg; uniform vec3 uInk; uniform vec3 uAccent;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }
// box pixel -> image uv, honouring object-fit contain / cover and object-position
vec2 toImg(vec2 px){
  float s = uCover > 0.5 ? max(uBox.x/uImg.x, uBox.y/uImg.y) : min(uBox.x/uImg.x, uBox.y/uImg.y);
  vec2 size = uImg * s; vec2 off = (uBox - size) * uPos;
  vec2 uv = (px - off) / size;
  return vec2(uv.x, 1.0 - uv.y);
}
void main(){
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uBox;
  vec2 m = uMouse * uBox;
  float d = distance(px, m) / min(uBox.x, uBox.y);
  float n = fbm(px / 90.0 + uTime * 0.25);
  float R = uHover * (uRadius + length(uVel) * 0.6);
  float edge = d - R + (n - 0.5) * 0.16 * uHover;          // < 0: dissolved
  // liquid: pull pixels toward the cursor and smear them with the cursor's motion
  float pull = smoothstep(R + 0.22, R - 0.02, d) * uHover;
  vec2 warp = (-(px - m) * 0.28 + uVel * 120.0 + vec2(n - 0.5, fbm(px / 70.0 - uTime * 0.3) - 0.5) * 22.0) * pull;
  vec2 uvR = toImg(px + warp * 1.08), uvG = toImg(px + warp), uvB = toImg(px + warp * 0.92);
  vec2 uv0 = toImg(px);
  if (uv0.x < 0.0 || uv0.y < 0.0 || uv0.x > 1.0 || uv0.y > 1.0) { gl_FragColor = vec4(0.0); return; }
  vec3 img = vec3(texture2D(tMap, uvR).r, texture2D(tMap, uvG).g, texture2D(tMap, uvB).b);
  // the lo-fi sketch: a halftone dot for every 9px cell, sized by the ink underneath
  float cell = 7.0; vec2 c = (floor(px / cell) + 0.5) * cell;
  vec3 src = texture2D(tMap, toImg(c)).rgb; float lum = dot(src, vec3(0.299, 0.587, 0.114));
  float bgDark = step(dot(uBg, vec3(0.333)), 0.5);
  float ink = mix(1.0 - lum, lum, bgDark);
  float dotR = cell * 0.5 * clamp(0.18 + ink * 0.95, 0.0, 1.0);
  float dotA = smoothstep(dotR, dotR - 1.2, distance(px, c));
  vec3 lofi = mix(uBg, mix(uInk, src, 0.35), dotA);
  float k = smoothstep(-0.012, 0.012, edge);                 // 0 inside the hole, 1 outside
  vec3 col = mix(lofi, img, k);
  col = mix(col, uAccent, (1.0 - smoothstep(0.0, 0.007, abs(edge))) * uHover);   // render edge
  gl_FragColor = vec4(col, 1.0);
}`;

export class Liquid {
  private canvas: HTMLCanvasElement;
  private renderer: Renderer;
  private program: Program;
  private mesh: Mesh;
  private tex: Texture;
  private target: HTMLImageElement | null = null;
  private hover = 0;
  private goal = 0;
  private mouse = [0.5, 0.5];
  private mouseS = [0.5, 0.5];
  private vel = [0, 0];
  private raf = 0;
  private t0 = performance.now();
  private swapping: { next: HTMLImageElement; mid: () => void; swapped: boolean } | null = null;
  private speed = 0.09;

  constructor() {
    this.renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 2), alpha: true, premultipliedAlpha: false });
    const gl = this.renderer.gl;
    this.canvas = gl.canvas as HTMLCanvasElement;
    this.canvas.className = "sw-liquid";
    this.canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(this.canvas);
    this.tex = new Texture(gl, { generateMipmaps: false });
    this.program = new Program(gl, { vertex: vert, fragment: frag, transparent: true, uniforms: {
      tMap: { value: this.tex }, uBox: { value: [1, 1] }, uImg: { value: [1, 1] }, uPos: { value: [0.5, 0.5] }, uCover: { value: 0 },
      uMouse: { value: [0.5, 0.5] }, uVel: { value: [0, 0] }, uHover: { value: 0 }, uTime: { value: 0 }, uRadius: { value: 0.17 },
      uBg: { value: [0.93, 0.92, 0.9] }, uInk: { value: [0.07, 0.07, 0.07] }, uAccent: { value: [1, 0.3, 0.11] } } });
    this.mesh = new Mesh(gl, { geometry: new Triangle(gl), program: this.program });
  }

  private colors() {
    const css = getComputedStyle(document.documentElement);
    const rgb = (v: string) => { const x = v.trim().replace("#", ""); const n = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    const u = this.program.uniforms;
    u.uBg.value = rgb(css.getPropertyValue("--bg")); u.uInk.value = rgb(css.getPropertyValue("--fg")); u.uAccent.value = rgb(css.getPropertyValue("--accent"));
  }

  enter(img: HTMLImageElement) {
    if (this.swapping) return;
    if (!img.complete || !img.naturalWidth) return;
    if (this.target !== img) { this.target = img; this.tex.image = img; this.tex.needsUpdate = true; this.hover = 0; }
    this.colors();
    this.goal = 1;
    this.canvas.style.opacity = "1";
    this.loop();
  }
  leave() { if (!this.swapping) this.goal = 0; }

  /** Melt the whole image into its dot sketch, change to the next image underneath, then render it back. */
  swap(img: HTMLImageElement, next: string, mid: () => void) {
    if (this.swapping || !img.naturalWidth) { mid(); return; }
    const n = new Image(); n.src = next;
    n.decode().catch(() => {}).then(() => {
      this.target = img; this.tex.image = img; this.tex.needsUpdate = true; this.hover = 0;
      this.colors();
      this.swapping = { next: n, mid, swapped: false };
      this.mouse = [0.5, 0.55]; this.mouseS = [0.5, 0.55]; this.vel = [0, 0];
      this.program.uniforms.uRadius.value = 1.15; this.speed = 0.075;
      this.goal = 1; this.canvas.style.opacity = "1"; this.loop();
    });
  }
  move(x: number, y: number) {
    if (!this.target || this.swapping) return;
    const r = this.target.getBoundingClientRect();
    const nx = (x - r.left) / r.width, ny = (y - r.top) / r.height;
    this.mouse = [nx, ny];
  }

  private loop() {
    if (this.raf) return;
    const tick = () => {
      this.raf = 0;
      const img = this.target; if (!img) return;
      const r = img.getBoundingClientRect();
      const nw = this.swapping?.swapped ? this.swapping.next.naturalWidth : img.naturalWidth, nh = this.swapping?.swapped ? this.swapping.next.naturalHeight : img.naturalHeight;
      this.hover += (this.goal - this.hover) * this.speed;
      const sw = this.swapping;
      if (sw && !sw.swapped && this.hover > 0.96) { sw.swapped = true; this.tex.image = sw.next; this.tex.needsUpdate = true; sw.mid(); this.goal = 0; }
      const px = this.mouseS[0], py = this.mouseS[1];
      this.mouseS[0] += (this.mouse[0] - this.mouseS[0]) * 0.2; this.mouseS[1] += (this.mouse[1] - this.mouseS[1]) * 0.2;
      this.vel[0] += ((this.mouseS[0] - px) - this.vel[0]) * 0.2; this.vel[1] += ((this.mouseS[1] - py) - this.vel[1]) * 0.2;
      Object.assign(this.canvas.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      this.renderer.setSize(r.width, r.height);
      const cs = getComputedStyle(img), pos = cs.objectPosition.split(" ").map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
      const u = this.program.uniforms;
      u.uBox.value = [r.width, r.height]; u.uImg.value = [nw, nh];
      u.uCover.value = cs.objectFit === "cover" ? 1 : 0; u.uPos.value = [pos[0] ?? 0.5, pos[1] ?? 0.5];
      u.uMouse.value = this.mouseS; u.uVel.value = [this.vel[0] * 3, this.vel[1] * 3]; u.uHover.value = this.hover;
      u.uTime.value = (performance.now() - this.t0) / 1000;
      this.renderer.render({ scene: this.mesh });
      if (this.goal === 0 && this.hover < 0.01) {
        this.canvas.style.opacity = "0";
        if (sw) { this.swapping = null; this.program.uniforms.uRadius.value = 0.17; this.speed = 0.09; this.target = null; }
        return;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  destroy() { cancelAnimationFrame(this.raf); this.renderer.gl.getExtension("WEBGL_lose_context")?.loseContext(); this.canvas.remove(); }
}
