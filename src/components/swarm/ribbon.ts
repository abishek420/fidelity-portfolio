// Hero (after josesentis.com): a long curved ribbon of project screens wraps around the camera.
// Far on the right it is small and flat; on the left it bends toward you, large and soft.
// It slides sideways forever (faster as you scroll, draggable), and the name in front of it is
// thick glass: it bends, splits and highlights the ribbon passing behind it.
import { Renderer, Camera, Transform, Program, Mesh, Plane, Texture, RenderTarget, Triangle } from "ogl";

const ribbonVert = /* glsl */ `
attribute vec2 uv; attribute vec3 position;
uniform mat4 viewMatrix; uniform mat4 projectionMatrix;
uniform float uA0; uniform float uA1; uniform vec3 uC; uniform float uR; uniform float uH; uniform float uWave; uniform float uTime;
varying vec2 vUv; varying float vDepth;
void main() {
  vUv = uv;
  float a = mix(uA0, uA1, uv.x);                       // left (near) → right (far)
  vec3 p = uC + vec3(sin(a) * uR, 0.0, cos(a) * uR);
  p.y = (uv.y - 0.5) * uH + sin(uv.x * 9.0 + uTime * 0.6) * uWave;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const ribbonFrag = /* glsl */ `
precision highp float;
uniform sampler2D tAtlas; uniform float uOffset; uniform float uRepeat; uniform float uAspect;
varying vec2 vUv; varying float vDepth;
void main() {
  float u = fract(vUv.x * uRepeat + uOffset);
  vec4 c = texture2D(tAtlas, vec2(u, vUv.y));
  if (c.a < 0.02) discard;
  float fog = smoothstep(7.0, 2.0, vDepth);
  gl_FragColor = vec4(c.rgb * mix(0.72, 1.0, fog), c.a);
}`;
const compVert = /* glsl */ `attribute vec2 position; attribute vec2 uv; varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;
const compFrag = /* glsl */ `
precision highp float;
uniform sampler2D tScene; uniform sampler2D tMask; uniform sampler2D tHeight;
uniform vec2 uPx; uniform vec3 uInk; uniform vec3 uBg; uniform float uDark; uniform vec2 uLight; uniform float uShow;
varying vec2 vUv;
vec4 scene(vec2 uv) {
  // depth of field: the near (left) end of the ribbon is soft
  float r = smoothstep(0.34, 0.0, uv.x) * 7.0 + smoothstep(0.86, 1.0, uv.x) * 1.5;
  vec4 s = texture2D(tScene, uv);
  if (r < 0.5) return s;
  vec4 acc = s;
  for (int i = 0; i < 8; i++) { float a = float(i) * 0.785398; acc += texture2D(tScene, uv + vec2(cos(a), sin(a)) * uPx * r); }
  return acc / 9.0;
}
void main() {
  vec2 uv = vUv;
  float m = texture2D(tMask, uv).r * uShow;
  float hL = texture2D(tHeight, uv - vec2(uPx.x * 2.0, 0.0)).r, hR = texture2D(tHeight, uv + vec2(uPx.x * 2.0, 0.0)).r;
  float hD = texture2D(tHeight, uv - vec2(0.0, uPx.y * 2.0)).r, hU = texture2D(tHeight, uv + vec2(0.0, uPx.y * 2.0)).r;
  vec2 g = vec2(hR - hL, hU - hD);                       // slope of the glass
  vec4 base = scene(uv);
  vec3 col = mix(uBg, base.rgb, base.a);
  if (m > 0.001) {
    vec2 off = -g * 0.09;
    vec4 r = scene(uv + off * 1.15), gg = scene(uv + off), b = scene(uv + off * 0.85);
    vec3 refr = vec3(mix(uBg.r, r.r, r.a), mix(uBg.g, gg.g, gg.a), mix(uBg.b, b.b, b.a));
    vec3 n = normalize(vec3(-g * 7.0, 1.0));
    float spec = pow(max(0.0, dot(n, normalize(vec3(uLight, 0.9)))), 28.0);
    float rim = smoothstep(0.02, 0.22, length(g));
    vec3 glass = refr * mix(1.06, 0.9, uDark) + mix(vec3(0.0), vec3(0.04), uDark);
    glass = mix(glass, uInk, 0.08 + rim * 0.38);             // the letter's edge reads as a dark (or light) line
    glass += spec * 0.85;
    col = mix(col, glass, m);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export type RibbonItem = { src: string; aspect: number };

export class Ribbon {
  private renderer: Renderer;
  private gl: Renderer["gl"];
  private camera: Camera;
  private scene = new Transform();
  private rt: RenderTarget;
  private ribbon: Mesh;
  private comp: Mesh;
  private atlas: Texture;
  private mask: Texture;
  private height: Texture;
  private host: HTMLElement;
  private nameEl: HTMLElement | null;
  private raf = 0;
  private running = false;
  private t0 = performance.now();
  private last = performance.now();
  private offset = 0;
  private vel = 0;
  private lastY = window.scrollY;
  private mouse = [0, 0];
  private mouseS = [0, 0];
  private drag: { x: number; o: number } | null = null;
  private show = 0;
  ready = false;

  constructor(host: HTMLElement, items: RibbonItem[], nameEl: HTMLElement | null) {
    this.host = host; this.nameEl = nameEl;
    this.renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 2), alpha: true, antialias: true });
    this.gl = this.renderer.gl;
    host.appendChild(this.gl.canvas);
    this.camera = new Camera(this.gl, { fov: 42, near: 0.05, far: 50 });
    this.camera.position.set(0, 0, 0);
    this.rt = new RenderTarget(this.gl, { width: 2, height: 2 });
    this.atlas = new Texture(this.gl, { generateMipmaps: false, wrapS: this.gl.CLAMP_TO_EDGE });
    this.mask = new Texture(this.gl, { generateMipmaps: false });
    this.height = new Texture(this.gl, { generateMipmaps: false });
    const geo = new Plane(this.gl, { width: 1, height: 1, widthSegments: 220, heightSegments: 2 });
    this.ribbon = new Mesh(this.gl, { geometry: geo, program: new Program(this.gl, {
      vertex: ribbonVert, fragment: ribbonFrag, transparent: true, cullFace: false,
      uniforms: { tAtlas: { value: this.atlas }, uOffset: { value: 0 }, uRepeat: { value: 2 }, uAspect: { value: 1 },
        uA0: { value: 0 }, uA1: { value: 1 }, uC: { value: [0, 0, -2] }, uR: { value: 2 }, uH: { value: 1 }, uWave: { value: 0.03 }, uTime: { value: 0 } } }) });
    this.ribbon.setParent(this.scene);
    this.comp = new Mesh(this.gl, { geometry: new Triangle(this.gl), program: new Program(this.gl, {
      vertex: compVert, fragment: compFrag,
      uniforms: { tScene: { value: this.rt.texture }, tMask: { value: this.mask }, tHeight: { value: this.height }, uPx: { value: [0.001, 0.001] },
        uInk: { value: [0.07, 0.07, 0.07] }, uBg: { value: [0.93, 0.92, 0.9] }, uDark: { value: 0 }, uLight: { value: [-0.4, 0.6] }, uShow: { value: 0 } } }) });
    this.buildAtlas(items);
    host.addEventListener("pointerdown", this.down);
    window.addEventListener("pointermove", this.move, { passive: true });
    window.addEventListener("pointerup", this.up);
    this.resize();
  }

  private down = (e: PointerEvent) => { if ((e.target as Element).closest("a,button")) return; this.drag = { x: e.clientX, o: this.offset }; };
  private up = () => { this.drag = null; };
  private move = (e: PointerEvent) => {
    this.mouse = [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5];
    if (this.drag) this.offset = this.drag.o - (e.clientX - this.drag.x) / window.innerWidth * 0.35;
  };

  // all five screens side by side on one strip, each at its own ratio, with a gap between
  private async buildAtlas(items: RibbonItem[]) {
    const H = 400, gap = 28;
    const imgs = await Promise.all(items.map((it) => new Promise<HTMLImageElement>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(i); i.src = it.src; })));
    const widths = items.map((it) => Math.round(H * it.aspect));
    const W = widths.reduce((a, b) => a + b + gap, 0);
    const k = Math.min(1, 4096 / W);                  // keep every screen's ratio, even when scaled down
    const c = document.createElement("canvas"); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const ctx = c.getContext("2d")!;
    let x = (gap / 2) * k;
    imgs.forEach((im, i) => {
      const w = widths[i] * k, h = H * k;
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, 0, w, h, 12 * k); ctx.clip();
      if (im.naturalWidth) ctx.drawImage(im, x, 0, w, h);
      ctx.restore();
      x += w + gap * k;
    });
    this.atlas.image = c;
    this.atlasRatio = c.width / c.height;
    this.layout();
    this.ready = true;
  }
  private atlasRatio = 8;

  // the name as glass: a sharp mask for its body and a blurred copy as its height (bevel)
  buildName() {
    const el = this.nameEl; if (!el) return;
    const W = Math.max(2, this.host.clientWidth), H = Math.max(2, this.host.clientHeight);
    const hr = this.host.getBoundingClientRect(), r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const draw = (blur: number) => {
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.textBaseline = "alphabetic"; ctx.textAlign = "center";
      try { (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing; } catch {}
      const text = (el.textContent || "").toUpperCase();
      const m = ctx.measureText(text);
      const cx = r.left - hr.left + r.width / 2 - parseFloat(cs.paddingRight || "0") / 2;
      const cy = r.top - hr.top + r.height / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      if (blur > 0) {
        // shadow-only draw: works in every browser (no ctx.filter needed)
        ctx.shadowColor = "#fff"; ctx.shadowBlur = blur; ctx.shadowOffsetX = W * 2; ctx.fillStyle = "#fff";
        ctx.fillText(text, cx - W * 2, cy); ctx.fillText(text, cx - W * 2, cy);
      } else { ctx.fillStyle = "#fff"; ctx.fillText(text, cx, cy); }
      return c;
    };
    const size = parseFloat(cs.fontSize);
    this.mask.image = draw(0);
    this.height.image = draw(Math.max(4, size * 0.07));
    this.comp.program.uniforms.uShow.value = 1;
  }

  colors() {
    const css = getComputedStyle(document.documentElement);
    const rgb = (v: string) => { const x = v.trim().replace("#", ""); const n = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    const u = this.comp.program.uniforms;
    u.uBg.value = rgb(css.getPropertyValue("--bg")); u.uInk.value = rgb(css.getPropertyValue("--fg"));
    u.uDark.value = document.documentElement.dataset.theme === "blueprint" ? 1 : 0;
  }

  // shape of the ribbon for this screen: a tight wrap on desktop, a taller, gentler curve on phones
  private layout() {
    const W = this.host.clientWidth, H = this.host.clientHeight, mobile = W < 760;
    const u = this.ribbon.program.uniforms;
    u.uR.value = mobile ? 2.2 : 2.6;
    u.uC.value = mobile ? [-0.35, 0, -2.35] : [-0.6, 0, -2.55];
    u.uA0.value = Math.PI * (mobile ? 1.6 : 1.7);        // near end, left: swings in close to the camera
    u.uA1.value = Math.PI * (mobile ? 0.66 : 0.58);      // far end, right
    u.uH.value = mobile ? 1.5 : 1.12;
    const arc = Math.abs(u.uA0.value - u.uA1.value) * u.uR.value;
    u.uRepeat.value = Math.max(1, (arc / u.uH.value) / this.atlasRatio);
    this.camera.perspective({ aspect: W / Math.max(1, H), fov: mobile ? 56 : 42 });
  }

  resize() {
    const W = Math.max(2, this.host.clientWidth), H = Math.max(2, this.host.clientHeight);
    this.renderer.setSize(W, H);
    this.rt.setSize(W * this.renderer.dpr, H * this.renderer.dpr);
    this.comp.program.uniforms.uPx.value = [1 / W, 1 / H];
    this.layout(); this.colors(); this.buildName();
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    const y = window.scrollY, v = (y - this.lastY) / Math.max(1, window.innerHeight); this.lastY = y;
    this.vel += (v * 2.2 - this.vel) * 0.12;
    if (!this.drag) this.offset += (0.018 + this.vel * 0.6) * dt * 2.2;
    this.mouseS[0] += (this.mouse[0] - this.mouseS[0]) * 0.05; this.mouseS[1] += (this.mouse[1] - this.mouseS[1]) * 0.05;
    const ex = Math.min(1, Math.max(0, y / window.innerHeight));
    // the camera turns a little with the mouse, and walks into the ribbon as you scroll out of the hero
    this.camera.rotation.set(-this.mouseS[1] * 0.06, -this.mouseS[0] * 0.1 - ex * 0.25, 0);
    this.camera.position.set(0, 0, -ex * 1.2);
    const ru = this.ribbon.program.uniforms;
    ru.uOffset.value = this.offset; ru.uTime.value = (now - this.t0) / 1000;
    this.show += ((this.ready ? 1 : 0) - this.show) * 0.06;
    this.comp.program.uniforms.uLight.value = [-0.4 + this.mouseS[0] * 0.8, 0.6 - this.mouseS[1] * 0.8];
    this.renderer.render({ scene: this.scene, camera: this.camera, target: this.rt });
    this.renderer.render({ scene: this.comp });
    if (this.running) this.raf = requestAnimationFrame(this.frame);
  };

  start() { if (this.running) return; this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  still() { this.frame(performance.now()); }
  destroy() {
    this.stop();
    this.host.removeEventListener("pointerdown", this.down);
    window.removeEventListener("pointermove", this.move);
    window.removeEventListener("pointerup", this.up);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext(); this.gl.canvas.remove();
  }
}
