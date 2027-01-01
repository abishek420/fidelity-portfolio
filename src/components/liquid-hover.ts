// Liquid hover for images across the site (same engine as the hero cards' liquid-card.ts). One shared WebGL2
// canvas, fixed on screen, slides onto whichever content image is under the cursor and follows it each frame
// (so scrolling, sticky cards and hover transforms stay aligned). It draws that image in colour, rippling like
// liquid with soft chrome highlights, clipped to whatever part of the image is actually visible.
// Desktop with a mouse, motion on, not recruiter mode. Skips logos, icons, small images, header/menu, dialogs,
// the hero carousel (it has its own) and anything marked data-no-liquid.

const VERT = `#version 300 es
const vec2 C[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
void main(){ gl_Position = vec4(C[gl_VertexID], 0.0, 1.0); }`;

// wave equation on a small grid (height in r, previous height in g)
const SIM = `#version 300 es
precision highp float;
uniform sampler2D uState; uniform vec2 uSize; uniform vec4 uStroke; uniform vec2 uImpulse;
out vec4 o;
float seg(vec2 p, vec2 a, vec2 b){ vec2 ab=b-a; float t=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-4),0.0,1.0); return length(p-a-ab*t); }
void main(){
  vec2 tx = 1.0/uSize, uv = gl_FragCoord.xy*tx;
  vec2 s = texture(uState, uv).rg;
  vec2 n = texture(uState, uv-vec2(tx.x,0.0)).rg + texture(uState, uv+vec2(tx.x,0.0)).rg + texture(uState, uv-vec2(0.0,tx.y)).rg + texture(uState, uv+vec2(0.0,tx.y)).rg - 4.0*s;
  float v = s.r + (s.r - s.g)*0.982 + 0.3*n.r + 0.08*(n.r - n.g);
  v *= 0.992;
  if (uImpulse.x != 0.0) { float d = seg(gl_FragCoord.xy, uStroke.xy, uStroke.zw)/uImpulse.y; v += uImpulse.x*exp(-d*d); }
  o = vec4(v, s.r, 0.0, 1.0);
}`;

// the image, refracted by the wave slope, lit by a soft studio light
const DRAW = `#version 300 es
precision highp float;
uniform sampler2D uImg; uniform sampler2D uState; uniform vec2 uGrid; uniform vec4 uCover; uniform float uAlpha;
out vec4 o;
uniform vec2 uRes;
float h(vec2 uv){ return texture(uState, uv).r; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 tx = 1.0/uGrid;
  vec2 slope = vec2(h(uv+vec2(tx.x,0.0)) - h(uv-vec2(tx.x,0.0)), h(uv+vec2(0.0,tx.y)) - h(uv-vec2(0.0,tx.y))) * 0.5;
  slope *= 7.0;                                                              // grid slope -> visible waves
  float steep = length(slope);
  slope *= 1.4 * tanh(steep / 1.4) / max(steep, 1e-6);
  vec2 iuv = vec2(uv.x, 1.0 - uv.y) - slope * vec2(0.022, -0.022);           // refraction
  iuv = uCover.xy + iuv * uCover.zw;                                         // object-fit: cover, top
  vec3 col = texture(uImg, clamp(iuv, 0.0, 1.0)).rgb;
  vec3 n = normalize(vec3(-slope * 2.2, 1.0));
  vec3 l = normalize(vec3(-0.45, 0.6, 0.66));
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);
  float rim = smoothstep(0.02, 0.35, steep);
  col += vec3(1.0, 0.98, 0.95) * spec * 0.55 * rim;                          // chrome highlight on the crests
  col *= 1.0 - 0.18 * clamp(dot(n.xy, vec2(0.6, -0.7)), 0.0, 1.0) * rim;     // shade on the far side
  o = vec4(col * uAlpha, uAlpha);
}`;

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Tex = { t: WebGLTexture; w: number; h: number };

// only preview thumbnails that lead to a project get the ripple; case-study and campaign content stays still
const ALLOW = ".wk3-card, .wk2-card, .sw-stage, .nx-card";
const SKIP = "header, nav, .sw-head, .sw-menu, [role=dialog], .cr-viewer, .cf-card, .sw-logos, .ab2-logos, .lg-logos, [data-no-liquid], .btt, footer";

export class LiquidHover {
  ok = false;
  private c = document.createElement("canvas");
  private gl: WebGL2RenderingContext | null;
  private sim!: Prog; private draw!: Prog;
  private vao: WebGLVertexArrayObject | null = null;
  private tg: { t: WebGLTexture; f: WebGLFramebuffer }[] = [];
  private cur = 0; private gw = 0; private gh = 0;
  private img: HTMLImageElement | null = null; private tex: Tex | null = null; private cover = [0, 0, 1, 1]; private crop: HTMLCanvasElement | null = null; private settle = 0;
  private strokes: { ax: number; ay: number; bx: number; by: number; s: number; r: number }[] = [];
  private last: { x: number; y: number } | null = null; private pt = { x: -1, y: -1 };
  private alpha = 0; private alphaT = 0; private energy = 0; private raf = 0; private prev = 0; private acc = 0; private pick = 0;
  private rect = { x: 0, y: 0, w: 0, h: 0 };

  constructor() {
    this.c.className = "liquid-layer"; this.c.setAttribute("aria-hidden", "true");
    const gl = (this.gl = this.c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }));
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;
    const sim = this.link(SIM), draw = this.link(DRAW); if (!sim || !draw) return;
    this.sim = sim; this.draw = draw; this.vao = gl.createVertexArray();
    this.c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.destroy(); });
    document.body.appendChild(this.c);
    addEventListener("pointermove", this.move, { passive: true });
    addEventListener("pointerdown", this.down, { passive: true });
    addEventListener("scroll", this.onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", this.out);
    this.ok = true;
  }

  private link(fs: string): Prog | null {
    const gl = this.gl!;
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return null;
    const p = gl.createProgram()!; gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u: Prog["u"] = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); if (a) u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  private target(w: number, h: number) {
    const gl = this.gl!, t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.HALF_FLOAT, null);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f };
  }
  private grid(w: number, h: number) {
    const gl = this.gl!, gw = Math.max(16, Math.min(320, Math.round(w / 3))), gh = Math.max(16, Math.min(320, Math.round(h / 3)));
    if (gw === this.gw && gh === this.gh && this.tg.length) { this.tg.forEach((x) => { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return; }
    this.tg.forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); });
    this.gw = gw; this.gh = gh; this.tg = [this.target(gw, gh), this.target(gw, gh)];
  }
  private eligible(el: Element): el is HTMLImageElement {
    if (!(el instanceof HTMLImageElement) || !el.complete || !el.naturalWidth) return false;
    const r = el.getBoundingClientRect(); if (r.width < 150 || r.height < 100) return false;
    if (!el.closest(ALLOW) || /\.svg(\?|$)/i.test(el.currentSrc || el.src) || el.closest(SKIP)) return false;
    const cs = getComputedStyle(el); return cs.visibility !== "hidden" && +cs.opacity > 0.3;
  }
  private find(x: number, y: number): HTMLImageElement | null {
    const stack = document.elementsFromPoint(x, y);
    for (let i = 0; i < Math.min(8, stack.length); i++) {
      const el = stack[i]; if (el === this.c) continue;
      if (this.eligible(el)) return el;
      if (el.closest(SKIP)) return null;
      const st = getComputedStyle(el); if (st.position === "fixed" && !el.contains(stack[i + 1] || null)) return null;
    }
    return null;
  }

  // what is actually visible of the image: its box cut by every ancestor that clips overflow, and the screen
  private visible(im: HTMLImageElement) {
    const r = im.getBoundingClientRect();
    let L = r.left, T = r.top, R = r.right, B = r.bottom, radius = getComputedStyle(im).borderRadius;
    for (let e = im.parentElement, n = 0; e && e !== document.body && n < 8; e = e.parentElement, n++) {
      const st = getComputedStyle(e);
      if (st.overflow !== "visible" || st.overflowX !== "visible" || st.overflowY !== "visible" || st.clipPath !== "none") {
        const q = e.getBoundingClientRect(); L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom);
        if (radius === "0px" && n < 3 && st.borderRadius !== "0px") radius = st.borderRadius;
      }
    }
    L = Math.max(L, 0); T = Math.max(T, 0); R = Math.min(R, innerWidth); B = Math.min(B, innerHeight);
    return { r, L, T, R, B, radius, ok: R - L > 2 && B - T > 2 };
  }
  // copy exactly the visible part of the picture, at screen resolution, honouring object-fit / object-position
  private attach(im: HTMLImageElement) {
    const v = this.visible(im); if (!v.ok || !im.naturalWidth) return;
    const gl = this.gl!, d = Math.min(devicePixelRatio || 1, 2), cs = getComputedStyle(im), r = v.r;
    const nw = im.naturalWidth, nh = im.naturalHeight, fit = cs.objectFit;
    const pos = cs.objectPosition.split(" ").map((x) => (x.endsWith("%") ? parseFloat(x) / 100 : 0.5));
    let sx = r.width / nw, sy = r.height / nh;                                     // fill
    if (fit === "cover") sx = sy = Math.max(r.width / nw, r.height / nh);
    else if (fit === "contain") sx = sy = Math.min(r.width / nw, r.height / nh);
    else if (fit === "none") sx = sy = 1;
    const ox = (r.width - nw * sx) * (pos[0] ?? 0.5), oy = (r.height - nh * sy) * (pos[1] ?? 0.5);
    const W = v.R - v.L, H = v.B - v.T;
    const k = Math.min(1, 4096 / Math.max(W * d, H * d));
    const cw = Math.max(1, Math.round(W * d * k)), ch = Math.max(1, Math.round(H * d * k));
    const crop = (this.crop ||= document.createElement("canvas")); crop.width = cw; crop.height = ch;
    const x = crop.getContext("2d")!; x.clearRect(0, 0, cw, ch); x.imageSmoothingQuality = "high";
    try { x.drawImage(im, (v.L - r.left - ox) / sx, (v.T - r.top - oy) / sy, W / sx, H / sy, 0, 0, cw, ch); } catch { return; }
    if (!this.tex) this.tex = { t: gl.createTexture()!, w: cw, h: ch };
    gl.bindTexture(gl.TEXTURE_2D, this.tex.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, crop);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((kk) => gl.texParameteri(gl.TEXTURE_2D, kk, gl.CLAMP_TO_EDGE));
    this.cover = [0, 0, 1, 1];
    // the canvas sits exactly on the visible part
    this.c.width = cw; this.c.height = ch;
    const st = this.c.style; st.width = `${W}px`; st.height = `${H}px`; st.transform = `translate3d(${v.L}px, ${v.T}px, 0)`;
    const whole = Math.abs(v.L - r.left) < 1 && Math.abs(v.T - r.top) < 1 && Math.abs(v.R - r.right) < 1 && Math.abs(v.B - r.bottom) < 1;
    st.clipPath = whole && v.radius !== "0px" ? `inset(0 round ${v.radius})` : "none";
    this.rect = { x: v.L, y: v.T, w: W, h: H };
    this.img = im; this.grid(W, H);
    this.last = null; this.strokes = []; this.alpha = 0; this.alphaT = 1; this.energy = 1; this.c.style.opacity = "1";
  }
  // has the visible part moved or resized since we copied it? (scroll, sticky cards, layout changes)
  private moved() {
    const v = this.visible(this.img!); if (!v.ok) return 2;
    const d = Math.abs(v.L - this.rect.x) + Math.abs(v.T - this.rect.y) + Math.abs(v.R - v.L - this.rect.w) + Math.abs(v.B - v.T - this.rect.h);
    return d > 1.5 ? 1 : 0;
  }

  private toGrid(x: number, y: number) { return { x: ((x - this.rect.x) / this.rect.w) * this.gw, y: (1 - (y - this.rect.y) / this.rect.h) * this.gh }; }
  private move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    this.pt = { x: e.clientX, y: e.clientY };
    const now = performance.now();
    if (now - this.pick > 60 || !this.img) {                                     // re-check what is under the cursor ~16×/s
      this.pick = now; const im = this.find(e.clientX, e.clientY);
      if (im !== this.img) { if (im) this.attach(im); else { this.alphaT = 0; this.img = null; } }
    }
    if (this.img) {
      const p = this.toGrid(e.clientX, e.clientY);
      if (this.last) { const t = Math.hypot(p.x - this.last.x, p.y - this.last.y); if (t > 0.25) this.push({ ax: this.last.x, ay: this.last.y, bx: p.x, by: p.y, s: -Math.min(0.5, 0.05 + t * 0.05), r: 3.2 }); }
      else this.push({ ax: p.x, ay: p.y, bx: p.x, by: p.y, s: -0.7, r: 4 });
      this.last = p;
    }
    this.kick();
  };
  private down = (e: PointerEvent) => { if (!this.img || e.pointerType !== "mouse") return; const p = this.toGrid(e.clientX, e.clientY); this.push({ ax: p.x, ay: p.y, bx: p.x, by: p.y, s: -2.2, r: 6 }); };
  private onScroll = () => { if (this.img || this.alpha > 0) { this.pick = 0; this.kick(); } };
  private out = () => { this.alphaT = 0; this.img = null; this.kick(); };
  private push(s: LiquidHover["strokes"][number]) { this.strokes.push(s); if (this.strokes.length > 6) this.strokes.shift(); this.energy = 1; }

  private kick() { if (!this.raf && this.ok) { this.prev = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  private frame = (now: number) => {
    this.raf = 0; if (!this.ok) return; const gl = this.gl!;
    const dt = Math.min(0.05, (now - this.prev) / 1000); this.prev = now;
    // after a scroll, the image under the cursor may have changed or moved
    if (this.pick === 0 && this.pt.x >= 0) { this.pick = now; const im = this.find(this.pt.x, this.pt.y); if (im !== this.img) { if (im) this.attach(im); else { this.alphaT = 0; this.img = null; } } }
    if (this.img) {
      const m = this.moved();
      if (m === 2) { this.alphaT = 0; this.img = null; }
      else if (m === 1) { this.alpha = 0; this.c.style.opacity = "0"; if (!this.settle) this.settle = now; this.rect = { x: -1e4, y: 0, w: 0, h: 0 }; const v = this.visible(this.img); this.rect = { x: v.L, y: v.T, w: v.R - v.L, h: v.B - v.T }; this.settle = now; }
      else if (this.settle && now - this.settle > 120) { this.settle = 0; const im = this.img; this.img = null; this.attach(im); }
    }
    this.alpha += (this.alphaT - this.alpha) * (1 - Math.pow(0.0005, dt));
    if (!this.tex || !this.tg.length) return;
    if (this.settle) { this.raf = requestAnimationFrame(this.frame); return; }   // waiting for the picture to stop moving
    gl.bindVertexArray(this.vao);
    this.acc += dt; const steps = Math.min(4, Math.floor(this.acc * 120)); this.acc -= steps / 120;
    if (steps) {
      gl.useProgram(this.sim.p); gl.viewport(0, 0, this.gw, this.gh);
      gl.uniform2f(this.sim.u.uSize, this.gw, this.gh); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.sim.u.uState, 0);
      for (let i = 0; i < steps; i++) {
        const s = i === 0 ? this.strokes.shift() : undefined;
        if (s) { gl.uniform4f(this.sim.u.uStroke, s.ax, s.ay, s.bx, s.by); gl.uniform2f(this.sim.u.uImpulse, s.s, s.r); } else gl.uniform2f(this.sim.u.uImpulse, 0, 1);
        gl.bindTexture(gl.TEXTURE_2D, this.tg[this.cur].t); gl.bindFramebuffer(gl.FRAMEBUFFER, this.tg[1 - this.cur].f);
        gl.drawArrays(gl.TRIANGLES, 0, 3); this.cur = 1 - this.cur;
      }
      this.energy *= Math.pow(0.985, steps);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.c.width, this.c.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.draw.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex.t); gl.uniform1i(this.draw.u.uImg, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tg[this.cur].t); gl.uniform1i(this.draw.u.uState, 1);
    gl.uniform2f(this.draw.u.uGrid, this.gw, this.gh); gl.uniform2f(this.draw.u.uRes, this.c.width, this.c.height);
    gl.uniform4f(this.draw.u.uCover, this.cover[0], this.cover[1], this.cover[2], this.cover[3]); gl.uniform1f(this.draw.u.uAlpha, this.alpha);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.alphaT === 0 && this.alpha < 0.01) { this.alpha = 0; this.c.style.opacity = "0"; return; }
    const calm = this.alphaT > 0 && Math.abs(this.alpha - 1) < 0.01 && this.energy < 0.003 && !this.strokes.length;
    if (!calm) this.raf = requestAnimationFrame(this.frame);
  };

  destroy() {
    this.ok = false; cancelAnimationFrame(this.raf);
    removeEventListener("pointermove", this.move); removeEventListener("pointerdown", this.down); removeEventListener("scroll", this.onScroll);
    document.documentElement.removeEventListener("pointerleave", this.out);
    this.c.remove(); this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
