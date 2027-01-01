// Silk lettering (our own build, after the idea of React Bits Pro "Mesh Lettering"): the headline is drawn as a sheet
// of silk — a slow breeze keeps it rippling, satin highlights run along the folds, the pointer breathes on it and a
// click puffs it. The real <h1> stays in the page (layout, selection, screen readers); its letters are hidden and a
// canvas laid over it draws the silk. One small WebGL quad; it pauses off screen.

const VS = "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
varying vec2 vUv;
uniform sampler2D uMask; uniform vec2 uRes; uniform float uT, uGust, uPuff, uDark;
uniform vec2 uPtr, uPuffAt; uniform vec3 uBase, uSheen, uShade;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float height(vec2 q){
  vec2 w = q * vec2(1.6, 2.4) + vec2(uT * 0.32, sin(uT * 0.21) * 0.3);          // the breeze, left to right
  float h = noise(w) * 0.6 + noise(w * 2.1 + 3.7 - uT * 0.11) * 0.28 + noise(w * 4.3 - 1.3) * 0.12;
  h += sin(q.x * 3.1 - uT * 1.05 + noise(q * 1.3) * 2.2) * 0.22;                  // long swells
  vec2 a = vec2(uRes.x / uRes.y, 1.0);
  float d = length((q - uPtr) * a); h += uGust * 0.4 * exp(-d * d * 9.0);          // the pointer's breath
  float e = length((q - uPuffAt) * a); h -= uPuff * 0.9 * exp(-e * e * 6.0) * (0.6 + 0.4 * sin(e * 22.0 - uT * 9.0)); // a click's puff
  return h;
}
void main(){
  vec2 q = vUv, px = 1.0 / uRes;
  float h = height(q), hx = height(q + vec2(px.x * 3.0, 0.0)), hy = height(q + vec2(0.0, px.y * 3.0));
  vec3 n = normalize(vec3((h - hx) * 42.0, (h - hy) * 42.0, 1.0));
  float m = texture2D(uMask, q + n.xy * 0.011).a;                                    // the letters billow a little
  if (m < 0.003) { gl_FragColor = vec4(0.0); return; }
  vec3 L = normalize(vec3(-0.55, 0.62, 0.75)), V = vec3(0.0, 0.0, 1.0);
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(max(dot(reflect(-L, n), V), 0.0), 12.0);
  float graze = 1.0 - n.z;
  vec3 c = mix(uShade, uBase, 0.25 + 0.75 * diff);                                   // folds: shade in the troughs
  c += uSheen * (spec * 1.3 + graze * 2.2);                                         // satin streaks + shot-silk edge
  c = mix(c, uBase, uDark * 0.0);
  gl_FragColor = vec4(c * m, m);
}`;

export class SilkText {
  private c = document.createElement("canvas");
  private gl: WebGLRenderingContext | null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tex: WebGLTexture | null = null;
  private raf = 0; private t0 = performance.now(); private last = 0;
  private ptr = [0.5, 0.5]; private ptrT = [0.5, 0.5]; private gust = 0; private gustT = 0; private puff = 0; private puffAt = [0.5, 0.5];
  private on = true; private seen = true; private pad = 0;
  private ro: ResizeObserver; private io: IntersectionObserver;
  ok = false;

  constructor(private el: HTMLElement, private paper: () => boolean) {
    this.c.className = "silk-canvas"; this.c.setAttribute("aria-hidden", "true");
    el.appendChild(this.c);
    this.gl = this.c.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(el);
    this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.kick(); }); this.io.observe(el);
    const gl = this.gl; if (!gl) return;
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["uMask", "uRes", "uT", "uGust", "uPuff", "uDark", "uPtr", "uPuffAt", "uBase", "uSheen", "uShade"].forEach((k) => (this.u[k] = gl.getUniformLocation(pr, k)));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.ok = true; el.classList.add("silk-on");
    this.c.addEventListener("webglcontextlost", this.lost);
    window.addEventListener("pointermove", this.move, { passive: true });
    el.addEventListener("pointerdown", this.down);
    document.fonts.ready.then(() => this.layout());
    this.layout();
  }

  // draw the letters exactly where the real heading draws them, into the mask texture
  private layout() {
    const gl = this.gl; if (!gl || !this.tex) return;
    const cs = getComputedStyle(this.el), fs = parseFloat(cs.fontSize);
    const r = this.el.getBoundingClientRect(); if (!r.width) return;
    const pad = (this.pad = Math.round(fs * 0.18)), d = Math.min(devicePixelRatio, 1.75);
    const W = r.width + pad * 2, H = r.height + pad * 2;
    Object.assign(this.c.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${W}px`, height: `${H}px` });
    this.c.width = Math.round(W * d); this.c.height = Math.round(H * d);
    const m = document.createElement("canvas"); m.width = this.c.width; m.height = this.c.height;
    const x = m.getContext("2d")!; x.scale(d, d);
    x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    (x as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing;
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic";
    const text = cs.textTransform === "uppercase" ? (this.el.textContent || "").toUpperCase() : (this.el.textContent || "");
    const mt = x.measureText(text), lh = parseFloat(cs.lineHeight) || fs;
    const asc = mt.fontBoundingBoxAscent ?? fs * 0.9, desc = mt.fontBoundingBoxDescent ?? fs * 0.22;
    const base = pad + (r.height - lh) / 2 + (lh - (asc + desc)) / 2 + asc;   // same baseline as the DOM line box
    x.fillText(text, W / 2, base);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
    this.kick();
  }

  private move = (e: PointerEvent) => {
    const r = this.c.getBoundingClientRect(); if (!r.width) return;
    const u = (e.clientX - r.left) / r.width, v = 1 - (e.clientY - r.top) / r.height;
    const inside = u > -0.05 && u < 1.05 && v > -0.2 && v < 1.2;
    this.ptrT = [u, v]; this.gustT = inside ? 1 : 0; this.kick();
  };
  private down = (e: PointerEvent) => {
    const r = this.c.getBoundingClientRect();
    this.puffAt = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; this.puff = 1; this.kick();
  };
  private lost = (e: Event) => { e.preventDefault(); this.ok = false; cancelAnimationFrame(this.raf); this.raf = 0; this.el.classList.remove("silk-on"); this.c.style.display = "none"; };
  setActive(on: boolean) { this.on = on; this.kick(); }
  private kick() { if (!this.raf && this.on && this.seen && this.ok) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }

  private frame = (now: number) => {
    this.raf = 0; if (!this.on || !this.seen || document.hidden) return;
    const gl = this.gl!, dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    const k = (f: number) => 1 - Math.pow(1 - f, dt * 60);
    this.ptr[0] += (this.ptrT[0] - this.ptr[0]) * k(0.12); this.ptr[1] += (this.ptrT[1] - this.ptr[1]) * k(0.12);
    this.gust += (this.gustT - this.gust) * k(0.05); this.puff *= Math.pow(0.18, dt);
    const paper = this.paper();
    // Paper: charcoal silk with soft grey sheen · Charcoal: pale silk with a warm white sheen
    const base = paper ? [0.11, 0.105, 0.1] : [0.93, 0.92, 0.89];
    const shade = paper ? [0.02, 0.02, 0.02] : [0.42, 0.41, 0.39];
    const sheen = paper ? [0.4, 0.38, 0.36] : [0.2, 0.19, 0.16];
    gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(this.u.uMask, 0); gl.uniform2f(this.u.uRes, this.c.width, this.c.height);
    gl.uniform1f(this.u.uT, (now - this.t0) / 1000); gl.uniform1f(this.u.uGust, this.gust); gl.uniform1f(this.u.uPuff, this.puff);
    gl.uniform1f(this.u.uDark, paper ? 0 : 1);
    gl.uniform2f(this.u.uPtr, this.ptr[0], this.ptr[1]); gl.uniform2f(this.u.uPuffAt, this.puffAt[0], this.puffAt[1]);
    gl.uniform3fv(this.u.uBase, base); gl.uniform3fv(this.u.uSheen, sheen); gl.uniform3fv(this.u.uShade, shade);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    this.raf = requestAnimationFrame(this.frame);
  };

  destroy() {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect();
    window.removeEventListener("pointermove", this.move); this.el.removeEventListener("pointerdown", this.down);
    this.c.removeEventListener("webglcontextlost", this.lost);
    this.el.classList.remove("silk-on"); this.gl?.getExtension("WEBGL_lose_context")?.loseContext(); this.c.remove();
  }
}
