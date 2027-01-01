// Vapor type (our own build, after React Bits Pro "Vapor Type"): a heading made of thousands of fine grains.
// A cloud of mist (your orange) sweeps in from the left and condenses into the solid heading (your text colour).
//  mode "once":  condenses once, then the real text is shown, crisp; hovering stirs it into mist that settles back.
//  mode "cycle": phrases condense, hold, then rise away as mist while the next one forms.
// The real element keeps its text for layout, selection and screen readers. One WebGL point cloud; the grains move
// on the graphics card from a few numbers, so JavaScript does almost nothing per frame.

const VS = `
attribute vec2 aT; attribute vec3 aS;
uniform vec2 uRes; uniform float uT, uDur, uMode, uW, uClock, uBreath, uSize;
uniform vec2 uPtr; uniform vec3 uVapor, uText;
varying vec4 vC;
void main(){
  float st = 0.8;
  float local = clamp((uT / uDur) * (1.0 + st) - st * (aT.x / uW) - aS.z * 0.12, 0.0, 1.0);
  vec2 swirl = vec2(sin(uClock * 1.3 + aS.x * 20.0) * 16.0, cos(uClock * 1.1 + aS.y * 17.0) * 12.0);
  vec2 pos; float a; vec3 col; float size = uSize;
  if (uMode < 0.5) {                                   // condense: mist drifts in from the left and gathers
    float e = 1.0 - pow(1.0 - local, 3.0);
    vec2 start = aT + vec2(-uW * 0.32 * (0.35 + aS.x), (aS.y - 0.5) * 120.0 - 46.0 * aS.x);
    pos = mix(start, aT, e) + swirl * (1.0 - e);
    a = smoothstep(0.0, 0.25, local) * (0.55 + 0.45 * e);
    col = mix(uVapor, uText, smoothstep(0.5, 1.0, local));
    size *= (1.0 + (1.0 - e) * 0.7) * mix(1.0, 1.6, smoothstep(0.75, 1.0, local));
  } else if (uMode < 1.5) {                            // dissolve: the word rises away as mist
    float e = local;
    pos = aT + vec2(uW * 0.22 * aS.x * e * e, -(54.0 + 90.0 * aS.y) * e * e) + swirl * e;
    a = 1.0 - smoothstep(0.35, 1.0, e);
    col = mix(uText, uVapor, smoothstep(0.0, 0.45, e));
    size *= 1.0 + e * 0.6;
  } else {                                             // settled (hover): the solid word, stirred by the pointer
    pos = aT; a = 0.0; col = uText;
  }
  vec2 d = pos - uPtr; float f = uBreath * exp(-dot(d, d) / 5200.0);
  pos += normalize(d + 0.001) * f * 26.0 + vec2(swirl.x * 0.4, -10.0) * f;
  col = mix(col, uVapor, f * 0.85);
  if (uMode > 1.5) a = smoothstep(0.08, 0.6, f) * 0.9; else a *= 1.0 - f * 0.25;
  vec2 cp = pos / uRes * 2.0 - 1.0;
  gl_Position = vec4(cp.x, -cp.y, 0.0, 1.0);
  gl_PointSize = size;
  vC = vec4(col * a, a);
}`;
const FS = `precision mediump float; varying vec4 vC;
void main(){ vec2 q = gl_PointCoord - 0.5; float m = 1.0 - smoothstep(0.15, 0.5, length(q)); gl_FragColor = vC * m; }`;

const rgb = (css: string): [number, number, number] => {
  const m = css.match(/[\d.]+/g)?.map(Number) ?? [255, 255, 255];
  return [m[0] / 255, m[1] / 255, m[2] / 255];
};

export type VaporOpts = { mode: "once" | "cycle"; phrases?: string[]; vapor?: string; delay?: number; condense?: number; hold?: number; dissolve?: number; maxGrains?: number };

export class VaporType {
  ok = false;
  private c = document.createElement("canvas");
  private gl: WebGLRenderingContext | null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private bufT: WebGLBuffer | null = null; private bufS: WebGLBuffer | null = null; private n = 0;
  private W = 0; private H = 0; private pad = 0; private d = 1;
  private mode = 0; private t0 = 0; private dur = 1.8; private raf = 0; private clock0 = performance.now();
  private ptr = [-999, -999]; private breath = 0; private breathT = 0; private hovering = false;
  private text: [number, number, number] = [1, 1, 1]; private vapor: [number, number, number];
  private phase: "wait" | "in" | "hold" | "out" | "solid" = "wait"; private i = 0; private timer = 0; private dead = false;
  private io: IntersectionObserver; private ro: ResizeObserver; private mo: MutationObserver;

  constructor(private el: HTMLElement, private o: VaporOpts) {
    this.vapor = rgb(o.vapor ?? "rgb(255,77,28)");
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", (o.phrases?.[0] ?? el.textContent ?? "").trim());
    this.c.className = "vp-canvas"; this.c.setAttribute("aria-hidden", "true"); this.c.style.visibility = "hidden";
    el.classList.add("vp-host"); el.appendChild(this.c);
    this.gl = this.c.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    this.io = new IntersectionObserver(([e]) => { if (e.isIntersecting && this.phase === "wait") this.timer = window.setTimeout(() => this.start(), o.delay ?? 300); });
    this.ro = new ResizeObserver(() => { if (this.phase === "solid" || this.phase === "hold") this.build(); });
    this.mo = new MutationObserver(() => this.readColor());
    const gl = this.gl; if (!gl) return;
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    ["uRes", "uT", "uDur", "uMode", "uW", "uClock", "uBreath", "uSize", "uPtr", "uVapor", "uText"].forEach((k) => (this.u[k] = gl.getUniformLocation(pr, k)));
    this.bufT = gl.createBuffer(); this.bufS = gl.createBuffer();
    const lT = gl.getAttribLocation(pr, "aT"), lS = gl.getAttribLocation(pr, "aS");
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufT); gl.enableVertexAttribArray(lT); gl.vertexAttribPointer(lT, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufS); gl.enableVertexAttribArray(lS); gl.vertexAttribPointer(lS, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.ok = true;
    this.c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.ok = false; this.dead = true; cancelAnimationFrame(this.raf); clearTimeout(this.timer); this.el.classList.remove("vp-hide"); this.c.style.display = "none"; });
    el.classList.add("vp-hide");
    this.io.observe(el); this.ro.observe(el);
    this.mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (o.mode === "once") { el.addEventListener("pointerenter", this.enter); el.addEventListener("pointerleave", this.leave); }
    window.addEventListener("pointermove", this.move, { passive: true });
  }

  private readColor() {
    const had = this.el.classList.contains("vp-hide"); this.el.classList.remove("vp-hide");
    this.text = rgb(getComputedStyle(this.el).color);
    if (had) this.el.classList.add("vp-hide");
  }

  // the grains: sample the text exactly where the element draws it (handles wrapped lines)
  private build() {
    const gl = this.gl; if (!gl) return;
    const el = this.el, cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), r = el.getBoundingClientRect();
    if (!r.width) return;
    this.readColor();
    const pad = (this.pad = Math.round(Math.max(24, fs * 0.6))), d = (this.d = Math.min(devicePixelRatio, 2));
    this.W = r.width + pad * 2; this.H = r.height + pad * 2;
    Object.assign(this.c.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${this.W}px`, height: `${this.H}px`, visibility: "visible" });
    this.c.width = Math.round(this.W * d); this.c.height = Math.round(this.H * d);
    // draw each word at its own place (wrapping), with the element's own font
    const m = document.createElement("canvas"); const S = 1; m.width = Math.ceil(this.W * S); m.height = Math.ceil(this.H * S);
    const x = m.getContext("2d", { willReadFrequently: true })!; x.scale(S, S);
    x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    (x as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing;
    x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
    const asc = x.measureText("Hg").fontBoundingBoxAscent ?? fs * 0.9;
    const range = document.createRange(), walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const upper = cs.textTransform === "uppercase";
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const t = node.textContent || "", re = /\S+/g; let mm: RegExpExecArray | null;
      const pcs = getComputedStyle(node.parentElement!);
      x.font = `${pcs.fontStyle} ${pcs.fontWeight} ${pcs.fontSize} ${pcs.fontFamily}`;
      while ((mm = re.exec(t))) {
        range.setStart(node, mm.index); range.setEnd(node, mm.index + mm[0].length);
        const wr = range.getBoundingClientRect();
        x.fillText(upper ? mm[0].toUpperCase() : mm[0], wr.left - r.left + pad, wr.top - r.top + pad + asc);
      }
    }
    const img = x.getImageData(0, 0, m.width, m.height).data;
    let filled = 0; for (let k = 3; k < img.length; k += 16) if (img[k] > 128) filled++;
    filled *= 4;
    const max = this.o.maxGrains ?? 20000, step = Math.max(1, Math.sqrt(filled / max));
    const T: number[] = [], Sd: number[] = [];
    for (let yy = 0; yy < m.height; yy += step) for (let xx = 0; xx < m.width; xx += step) {
      const px = Math.floor(xx + Math.random() * step), py = Math.floor(yy + Math.random() * step);
      if (px >= m.width || py >= m.height) continue;
      if (img[(py * m.width + px) * 4 + 3] > 128) { T.push(px / S, py / S); Sd.push(Math.random(), Math.random(), Math.random()); }
    }
    this.n = T.length / 2;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufT); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(T), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufS); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Sd), gl.STATIC_DRAW);
    this.grain = Math.max(1.1, step * 1.15);
  }
  private grain = 1.4;

  private start() {
    if (this.dead) return;
    document.fonts.ready.then(() => {
      if (this.dead) return;
      if (this.o.mode === "cycle" && this.o.phrases) this.setText(this.o.phrases[this.i]);
      this.build(); this.go("in");
    });
  }
  private setText(t: string) { const keep = this.c; this.el.textContent = t; this.el.appendChild(keep); }
  private go(p: "in" | "hold" | "out" | "solid") {
    this.phase = p; this.t0 = performance.now();
    const o = this.o;
    if (p === "in") { this.mode = 0; this.dur = o.condense ?? 1.8; this.el.classList.add("vp-hide"); this.c.style.opacity = "1"; }
    if (p === "out") { this.mode = 1; this.dur = o.dissolve ?? 2.0; this.el.classList.add("vp-hide"); this.c.style.opacity = "1"; }
    if (p === "hold" || p === "solid") { this.mode = 2; this.dur = 1; this.el.classList.remove("vp-hide"); this.c.style.transition = "opacity .18s ease"; this.c.style.opacity = "0"; }
    if (p === "hold") this.timer = window.setTimeout(() => this.go("out"), o.hold ?? 2400);
    this.kick();
  }
  private kick() { if (!this.raf && !this.dead && this.ok) this.raf = requestAnimationFrame(this.frame); }

  private enter = () => { if (this.phase !== "solid") return; this.hovering = true; this.breathT = 1; this.c.style.transition = "none"; this.c.style.opacity = "1"; this.kick(); };
  private leave = () => { this.hovering = false; this.breathT = 0; this.kick(); };
  private move = (e: PointerEvent) => {
    const r = this.c.getBoundingClientRect(); this.ptr = [e.clientX - r.left, e.clientY - r.top];
    if (this.hovering) this.kick();
  };

  private frame = (now: number) => {
    this.raf = 0; if (this.dead) return;
    const gl = this.gl!, t = (now - this.t0) / 1000, end = this.dur * 1.12 + 0.05;
    this.breath += (this.breathT - this.breath) * (this.breathT > this.breath ? 0.12 : 0.06);
    // phase changes
    if (this.phase === "in" && t > end) { if (this.o.mode === "cycle") this.go("hold"); else this.go("solid"); return; }
    if (this.phase === "out" && t > end) {
      this.i = (this.i + 1) % (this.o.phrases?.length || 1);
      if (this.o.phrases) this.setText(this.o.phrases[this.i]);
      this.el.setAttribute("aria-label", this.o.phrases?.[this.i] ?? "");
      this.build(); this.go("in"); return;
    }
    if (this.phase === "solid" && !this.hovering && this.breath < 0.01) { this.breath = 0; this.c.style.transition = ""; this.c.style.opacity = "0"; return; }
    gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.u.uRes, this.W, this.H); gl.uniform1f(this.u.uT, t); gl.uniform1f(this.u.uDur, this.dur);
    gl.uniform1f(this.u.uMode, this.mode); gl.uniform1f(this.u.uW, this.W); gl.uniform1f(this.u.uClock, (now - this.clock0) / 1000);
    gl.uniform1f(this.u.uBreath, this.breath); gl.uniform1f(this.u.uSize, this.grain * this.d);
    gl.uniform2f(this.u.uPtr, this.ptr[0], this.ptr[1]);
    gl.uniform3fv(this.u.uVapor, this.vapor); gl.uniform3fv(this.u.uText, this.text);
    gl.drawArrays(gl.POINTS, 0, this.n);
    if (this.phase === "in" || this.phase === "out" || this.breath > 0.01 || this.hovering) this.raf = requestAnimationFrame(this.frame);
  };

  destroy() {
    this.dead = true; cancelAnimationFrame(this.raf); clearTimeout(this.timer);
    this.io.disconnect(); this.ro.disconnect(); this.mo.disconnect();
    window.removeEventListener("pointermove", this.move);
    this.el.removeEventListener("pointerenter", this.enter); this.el.removeEventListener("pointerleave", this.leave);
    this.el.classList.remove("vp-hide", "vp-host"); this.gl?.getExtension("WEBGL_lose_context")?.loseContext(); this.c.remove();
  }
}
