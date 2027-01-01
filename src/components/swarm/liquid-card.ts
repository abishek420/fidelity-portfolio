// Liquid hover for the hero's project cards (our own build, after React Bits "Liquid Chrome": its ripple
// simulation and studio-light reflections, applied to the project image instead of drawing chrome over it).
// One WebGL2 canvas moves to whichever card is hovered: the image shows in full colour and ripples like liquid
// under the cursor, with soft chrome highlights along the waves; a click sends a ring across before opening.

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

export class LiquidCard {
  ok = false;
  private c = document.createElement("canvas");
  private gl: WebGL2RenderingContext | null;
  private sim!: Prog; private draw!: Prog;
  private vao: WebGLVertexArrayObject | null = null;
  private tg: { t: WebGLTexture; f: WebGLFramebuffer }[] = [];
  private cur = 0; private gw = 1; private gh = 1;
  private img: WebGLTexture | null = null; private cover = [0, 0, 1, 1];
  private card: HTMLElement | null = null; private src = "";
  private strokes: { ax: number; ay: number; bx: number; by: number; s: number; r: number }[] = [];
  private last: { x: number; y: number } | null = null;
  private alpha = 0; private alphaT = 0; private energy = 0; private raf = 0; private prev = 0; private acc = 0;

  constructor() {
    this.c.className = "cf-liquid"; this.c.setAttribute("aria-hidden", "true");
    const gl = (this.gl = this.c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }));
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;
    const sim = this.link(SIM), draw = this.link(DRAW);
    if (!sim || !draw) return;
    this.sim = sim; this.draw = draw; this.vao = gl.createVertexArray();
    this.img = gl.createTexture();
    this.c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.ok = false; cancelAnimationFrame(this.raf); this.c.remove(); });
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

  /** Move onto a card (on hover). */
  attach(card: HTMLElement, im: HTMLImageElement) {
    if (!this.ok) return;
    const gl = this.gl!;
    const w = card.clientWidth, h = card.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    this.c.width = Math.round(w * d); this.c.height = Math.round(h * d);
    const gw = Math.max(16, Math.round(w / 3)), gh = Math.max(16, Math.round(h / 3));
    if (gw !== this.gw || gh !== this.gh || !this.tg.length) {
      this.tg.forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); });
      this.gw = gw; this.gh = gh; this.tg = [this.target(gw, gh), this.target(gw, gh)];
    } else this.tg.forEach((x) => { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (this.src !== im.currentSrc && im.complete && im.naturalWidth) {
      gl.bindTexture(gl.TEXTURE_2D, this.img);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      this.src = im.currentSrc;
    }
    // object-fit: cover, anchored to the top (as the <img> is)
    const ia = im.naturalWidth / im.naturalHeight, ca = w / h;
    this.cover = ia > ca ? [(1 - ca / ia) / 2, 0, ca / ia, 1] : [0, 0, 1, ia / ca];
    this.card = card; card.insertBefore(this.c, card.querySelector(".cf-name"));
    this.last = null; this.strokes = []; this.alphaT = 1; this.energy = 1;
    this.kick();
  }

  detach() { this.alphaT = 0; this.last = null; this.kick(); }

  private grid(e: PointerEvent) {
    const r = this.c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * this.gw, y: (1 - (e.clientY - r.top) / r.height) * this.gh };
  }
  move(e: PointerEvent) {
    if (!this.ok || !this.card) return;
    const p = this.grid(e);
    if (this.last) {
      const t = Math.hypot(p.x - this.last.x, p.y - this.last.y);
      if (t > 0.25) this.push({ ax: this.last.x, ay: this.last.y, bx: p.x, by: p.y, s: -Math.min(0.5, 0.05 + t * 0.05), r: 3.2 });
    } else this.push({ ax: p.x, ay: p.y, bx: p.x, by: p.y, s: -0.7, r: 4 });   // a soft splash where the cursor enters
    this.last = p;
  }
  splash(e: PointerEvent) { if (!this.ok || !this.card) return; const p = this.grid(e); this.push({ ax: p.x, ay: p.y, bx: p.x, by: p.y, s: -2.2, r: 6 }); }
  private push(s: LiquidCard["strokes"][number]) { this.strokes.push(s); if (this.strokes.length > 6) this.strokes.shift(); this.energy = 1; this.kick(); }

  private kick() { if (!this.raf && this.ok) { this.prev = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  private frame = (now: number) => {
    this.raf = 0; const gl = this.gl!; if (!this.ok) return;
    const dt = Math.min(0.05, (now - this.prev) / 1000); this.prev = now;
    this.alpha += (this.alphaT - this.alpha) * (1 - Math.pow(0.0005, dt));
    gl.bindVertexArray(this.vao);
    // simulation at a fixed 120 steps a second
    this.acc += dt; const steps = Math.min(4, Math.floor(this.acc * 120)); this.acc -= steps / 120;
    if (steps) {
      gl.useProgram(this.sim.p); gl.viewport(0, 0, this.gw, this.gh);
      gl.uniform2f(this.sim.u.uSize, this.gw, this.gh); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.sim.u.uState, 0);
      for (let i = 0; i < steps; i++) {
        const s = i === 0 ? this.strokes.shift() : undefined;
        if (s) { gl.uniform4f(this.sim.u.uStroke, s.ax, s.ay, s.bx, s.by); gl.uniform2f(this.sim.u.uImpulse, s.s, s.r); }
        else gl.uniform2f(this.sim.u.uImpulse, 0, 1);
        gl.bindTexture(gl.TEXTURE_2D, this.tg[this.cur].t); gl.bindFramebuffer(gl.FRAMEBUFFER, this.tg[1 - this.cur].f);
        gl.drawArrays(gl.TRIANGLES, 0, 3); this.cur = 1 - this.cur;
      }
      this.energy *= Math.pow(0.985, steps);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.c.width, this.c.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.draw.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.img); gl.uniform1i(this.draw.u.uImg, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tg[this.cur].t); gl.uniform1i(this.draw.u.uState, 1);
    gl.uniform2f(this.draw.u.uGrid, this.gw, this.gh); gl.uniform2f(this.draw.u.uRes, this.c.width, this.c.height);
    gl.uniform4f(this.draw.u.uCover, this.cover[0], this.cover[1], this.cover[2], this.cover[3]); gl.uniform1f(this.draw.u.uAlpha, this.alpha);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.alphaT === 0 && this.alpha < 0.01) { this.alpha = 0; this.c.remove(); this.card = null; return; }   // faded out: park
    const settled = this.alphaT > 0 && Math.abs(this.alpha - 1) < 0.01 && this.energy < 0.003 && !this.strokes.length;
    if (!settled) this.raf = requestAnimationFrame(this.frame);                 // calm water: stop drawing until the cursor moves
  };

  destroy() { cancelAnimationFrame(this.raf); this.ok = false; this.c.remove(); this.gl?.getExtension("WEBGL_lose_context")?.loseContext(); }
}
