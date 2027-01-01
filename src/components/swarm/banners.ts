// Hero stage: your four flagship screens hang like cloth banners, pinned at the top and moving in a soft wind.
// They are drawn as a halftone sketch (lo-fi); a round lens follows the cursor and shows the real render inside it (hi-fi).
import { Renderer, Camera, Transform, Program, Mesh, Plane, Texture } from "ogl";

const vert = /* glsl */ `
attribute vec3 position; attribute vec2 uv;
uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix; uniform mat3 normalMatrix;
uniform float uTime; uniform float uSeed; uniform float uWind; uniform float uGust;
varying vec2 vUv; varying vec3 vNormal;
vec3 cloth(vec3 p, vec2 t) {
  float a = 1.0 - t.y;                       // 0 at the pinned top edge, 1 at the hem
  float w = uTime * 1.4 + uSeed * 6.0;
  p.z += sin(p.x * 3.2 + w) * 0.055 * a + sin(p.y * 4.5 - w * 1.2 + p.x) * 0.045 * a * a;
  p.z += (uWind * 0.35 + uGust * 0.25) * a * a;
  p.x += sin(w * 0.7 + p.y * 2.0) * 0.03 * a * a + uWind * 0.08 * a * a;
  p.y -= a * a * 0.02 + abs(sin(p.x * 2.0 + w)) * 0.015 * a;
  return p;
}
void main() {
  vUv = uv;
  vec3 p = cloth(position, uv);
  float e = 0.01;
  vec3 px = cloth(position + vec3(e, 0.0, 0.0), uv + vec2(e / 1.25, 0.0));
  vec3 py = cloth(position + vec3(0.0, e, 0.0), uv + vec2(0.0, e));
  vNormal = normalize(normalMatrix * normalize(cross(px - p, py - p)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const frag = /* glsl */ `
precision highp float;
uniform sampler2D tMap; uniform vec2 uMouse; uniform float uLens; uniform float uDpr; uniform float uAlpha;
uniform vec3 uBg; uniform vec3 uInk; uniform vec3 uAccent; uniform float uDark;
varying vec2 vUv; varying vec3 vNormal;
void main() {
  vec3 src = texture2D(tMap, vUv).rgb;
  float shade = clamp(0.55 + 0.6 * dot(normalize(vNormal), normalize(vec3(-0.4, 0.6, 0.9))), 0.35, 1.15);
  // halftone: one dot per cell, sized by how much ink sits underneath
  float cell = 6.5 * uDpr;
  vec2 fc = gl_FragCoord.xy;
  vec2 c = (floor(fc / cell) + 0.5) * cell;
  float lum = dot(src, vec3(0.299, 0.587, 0.114));
  float ink = mix(1.0 - lum, lum, uDark);
  ink = clamp(ink * 1.05 + (1.0 - shade) * 0.55, 0.0, 1.0);
  float r = cell * 0.5 * (0.12 + ink * 0.9);
  float d = smoothstep(r, r - 1.2 * uDpr, distance(fc, c));
  vec3 cloth = mix(uBg, uInk, mix(0.05, 0.09, uDark)) * mix(0.92, 1.04, shade);
  vec3 lofi = mix(cloth, uInk, d * mix(0.92, 1.0, uDark));
  // the render lens
  float m = distance(fc, uMouse);
  float inside = smoothstep(uLens, uLens - 1.5 * uDpr, m);
  vec3 hifi = src * shade;
  vec3 col = mix(lofi, hifi, inside);
  float ring = 1.0 - smoothstep(0.0, 1.4 * uDpr, abs(m - uLens));
  col = mix(col, uAccent, ring * step(1.0, uLens));
  gl_FragColor = vec4(col, uAlpha);
}`;

type Banner = { mesh: Mesh; s: number };

export class Banners {
  private renderer: Renderer;
  private gl: Renderer["gl"];
  private camera: Camera;
  private scene = new Transform();
  private banners: Banner[] = [];
  private raf = 0;
  private running = false;
  private t0 = performance.now();
  private host: HTMLElement;
  private mouse = [-1, -1];
  private lens = [0, 0];
  private lensR = 0;
  private hover = false;
  private wind = 0;
  private gust = 0;
  private lastX = 0;
  private cycleAt = performance.now() + 3600;
  private tween = 1;
  private shift = 0;
  private uniforms: Record<string, { value: unknown }>;

  constructor(host: HTMLElement, srcs: string[]) {
    this.host = host;
    this.renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 2), alpha: true, antialias: true, premultipliedAlpha: false });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    host.appendChild(this.gl.canvas);
    this.camera = new Camera(this.gl, { fov: 30 });
    this.camera.position.set(0, 0, 3.5);
    this.uniforms = {
      uMouse: { value: [-999, -999] }, uLens: { value: 0 }, uDpr: { value: this.renderer.dpr },
      uBg: { value: [0.93, 0.92, 0.9] }, uInk: { value: [0.07, 0.07, 0.07] }, uAccent: { value: [1, 0.3, 0.11] }, uDark: { value: 0 },
      uTime: { value: 0 }, uWind: { value: 0 }, uGust: { value: 0 },
    };
    this.colors();
    const geo = new Plane(this.gl, { width: 1.25, height: 1, widthSegments: 40, heightSegments: 32 });
    srcs.forEach((src, i) => {
      const tex = new Texture(this.gl, { generateMipmaps: false });
      const img = new Image(); img.onload = () => { tex.image = img; }; img.src = src;
      const program = new Program(this.gl, {
        vertex: vert, fragment: frag, transparent: true, cullFace: false,
        uniforms: { ...this.uniforms, tMap: { value: tex }, uSeed: { value: i * 1.7 }, uAlpha: { value: 1 } },
      });
      const mesh = new Mesh(this.gl, { geometry: geo, program });
      mesh.setParent(this.scene);
      this.banners.push({ mesh, s: i });
    });
    this.resize();
  }

  colors() {
    const css = getComputedStyle(document.documentElement);
    const rgb = (v: string) => { const x = v.trim().replace("#", ""); const n = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    this.uniforms.uBg.value = rgb(css.getPropertyValue("--bg"));
    this.uniforms.uInk.value = rgb(css.getPropertyValue("--fg"));
    this.uniforms.uAccent.value = rgb(css.getPropertyValue("--accent"));
    this.uniforms.uDark.value = document.documentElement.dataset.theme === "blueprint" ? 1 : 0;
  }

  resize() {
    const r = this.host.getBoundingClientRect();
    this.renderer.setSize(Math.max(1, r.width), Math.max(1, r.height));
    this.camera.perspective({ aspect: r.width / Math.max(1, r.height) });
    // keep the stack the same size on screen whatever the box
    const fit = Math.min(1, (r.width / Math.max(1, r.height)) / 1.15);
    this.scene.scale.set(fit);
    this.scene.position.set(0.42 * fit, -0.22 * fit, 0);
  }

  /** pointer in client coords; null when it leaves the stage */
  pointer(x: number | null, y = 0) {
    if (x === null) { this.hover = false; return; }
    const r = this.host.getBoundingClientRect();
    this.hover = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    this.mouse = [x - r.left, y - r.top];
    const dx = x - this.lastX; this.lastX = x;
    this.gust = Math.max(-1.5, Math.min(1.5, this.gust + dx * 0.004));
  }

  // slot k (0 = front): fanned up and to the left, further back each step
  private place(b: Banner) {
    const s = b.s, out = Math.max(0, -s);                // s < 0: the front banner leaving
    const k = Math.max(0, s);
    b.mesh.position.set(-0.34 * k + out * 1.6, 0.17 * k + out * 0.5, -0.55 * k + out * 0.9);
    b.mesh.rotation.set(0.05 - out * 0.3, -0.32 + k * 0.04, 0.05 * k - out * 0.4);
    const p = b.mesh.program.uniforms.uAlpha;
    p.value = s < 0 ? 1 + s : s > 3 ? Math.max(0, 4 - s) : 1;
    b.mesh.visible = p.value > 0.01;
  }

  private draw(now: number) {
    const t = (now - this.t0) / 1000;
    const r = this.host.getBoundingClientRect(), dpr = this.renderer.dpr;
    // the lens wanders on its own until the cursor arrives
    const goal = this.hover ? this.mouse : [r.width * (0.52 + Math.sin(t * 0.5) * 0.22), r.height * (0.48 + Math.sin(t * 0.37 + 1) * 0.2)];
    this.lens[0] += (goal[0] - this.lens[0]) * 0.12; this.lens[1] += (goal[1] - this.lens[1]) * 0.12;
    const R = Math.min(r.width, r.height) * (this.hover ? 0.2 : 0.15);
    this.lensR += (R - this.lensR) * 0.1;
    this.uniforms.uMouse.value = [this.lens[0] * dpr, (r.height - this.lens[1]) * dpr];
    this.uniforms.uLens.value = this.lensR * dpr;
    this.gust *= 0.94;
    this.wind += ((this.hover ? (this.mouse[0] / r.width - 0.5) : Math.sin(t * 0.3) * 0.3) - this.wind) * 0.03;
    this.uniforms.uTime.value = t; this.uniforms.uWind.value = this.wind; this.uniforms.uGust.value = this.gust;
    // every few seconds the front banner lifts away and rejoins at the back
    if (now > this.cycleAt && this.tween >= 1) { this.tween = 0; this.cycleAt = now + 4400; }
    if (this.tween < 1) { this.tween = Math.min(1, this.tween + 0.011); if (this.tween >= 1) this.shift++; }
    const f = this.tween >= 1 ? 0 : this.tween < 0.5 ? 4 * this.tween ** 3 : 1 - (-2 * this.tween + 2) ** 3 / 2;
    const n = this.banners.length;
    this.banners.forEach((b, i) => {
      const base = (((i - this.shift) % n) + n) % n;
      if (base === 0 && f > 0) b.s = f < 0.6 ? -f / 0.6 : n - (f - 0.6) / 0.4;
      else b.s = base - f;
    });
    this.banners.forEach((b) => this.place(b));
    // back first, so the front banner draws over the rest
    this.scene.children.sort((a, b) => a.position.z - b.position.z);
    this.renderer.render({ scene: this.scene, camera: this.camera, sort: false });
  }

  start() { if (this.running) return; this.running = true; const loop = () => { this.draw(performance.now()); if (this.running) this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  still() { this.draw(performance.now()); }
  destroy() { this.stop(); this.gl.getExtension("WEBGL_lose_context")?.loseContext(); this.gl.canvas.remove(); }
}
