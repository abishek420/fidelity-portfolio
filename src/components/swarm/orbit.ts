// Orbit: project screens moving in 3D around a title, passing in front of it and behind it,
// with depth blur and fade. Two shapes: "sphere" (hero, after studio-finity's Selected work)
// and "ring" (Recognition, screens on a tilted arc around the title).
// Plain DOM + manual perspective, so images stay sharp and the title can sit between depth layers.

export type OrbitOpts = {
  shape: "sphere" | "ring" | "tunnel" | "spiral";
  radius: () => { x: number; y: number; z: number }; // px
  size: () => number;                               // panel width in px
  speed: number;                                    // radians per second
  tilt?: number;                                    // ring tilt (radians)
  titleZ?: number;                                  // z-index of the title layer
  focus?: number;                                   // z (0..1 of radius) that is sharpest
  aspect?: number;                                  // panel height / width
  drop?: number;                                    // px: front of the ring sits lower than the back
};

export class Orbit {
  private els: HTMLElement[];
  private host: HTMLElement;
  private o: OrbitOpts;
  private pts: { x: number; y: number; z: number }[];
  private raf = 0;
  private t0 = performance.now();
  private angle = 0;
  private boost = 0;
  private mouse = [0, 0];
  private mouseS = [0, 0];
  private drag: { x: number; a: number } | null = null;
  private lastY = window.scrollY;
  private running = false;
  extra = 0;                 // set from outside (e.g. scroll exit progress 0..1)
  get spin() { return this.angle; }   // current rotation (read by the galaxy behind the hero)
  front = -1;                // index nearest the camera (read by the page)
  onFront?: (i: number) => void;

  constructor(host: HTMLElement, opts: OrbitOpts) {
    this.host = host; this.o = opts;
    this.els = Array.from(host.querySelectorAll<HTMLElement>("[data-orbit-item]"));
    const n = this.els.length;
    this.pts = this.els.map((_, i) => {
      if (opts.shape === "ring") { const a = (i / n) * Math.PI * 2; return { x: Math.cos(a), y: 0, z: Math.sin(a) }; }
      if (opts.shape === "tunnel") { const a = (i / n) * Math.PI * 2, ys = [-0.62, 0.38, -0.1, 0.66, -0.42, 0.18, 0.55, -0.7, 0.05, -0.3, 0.72, -0.55, 0.3, -0.05]; const r = i % 2 ? 1 : 0.86; return { x: Math.sin(a) * r, y: ys[(i * 5) % 14], z: Math.cos(a) * r }; }
      // Fibonacci sphere, squashed a little so panels stay off the poles
      const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
      return { x: Math.cos(th) * r, y: y * 0.78, z: Math.sin(th) * r };
    });
    host.addEventListener("pointerdown", this.down);
    window.addEventListener("pointermove", this.move, { passive: true });
    window.addEventListener("pointerup", this.up);
  }

  private down = (e: PointerEvent) => { if ((e.target as Element).closest("a,button")) return; this.drag = { x: e.clientX, a: this.angle }; };
  private up = () => { this.drag = null; };
  private move = (e: PointerEvent) => {
    this.mouse = [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5];
    if (this.drag) this.angle = this.drag.a + (e.clientX - this.drag.x) * 0.006;
  };

  /** rotate so item i comes to the front */
  bring(i: number) {
    const p = this.pts[i];
    const cur = Math.atan2(p.x, p.z) + this.angle;
    let d = -cur; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.boost += d * 2.2;
  }

  // spiral: the screens ride a wide corkscrew around the title — they circle it, passing in front of the
  // letters and behind them, while slowly rising; at the top they fade out and come back in at the bottom.
  // radius() here is a share of the hero: x = half-width of the spiral, y = half its height, z = its depth.
  private spiralT = 0;
  private emerge = 1; private emergeTo = 1; private follow = false;
  /** 0 = gathered in the galaxy core, 1 = out on the spiral (animates; instant skips the motion) */
  setEmerge(to: number, instant = false, follow = false) { this.emergeTo = to; this.follow = follow; if (instant) this.emerge = to; if (!this.running) this.still(); }
  get emerged() { return this.emergeTo; }
  private spiral(dt: number) {
    const R = this.o.radius(), size = this.o.size(), ex = this.extra;
    const W = this.host.clientWidth, H = this.host.clientHeight, cx = W / 2, cy = H * 0.54;  // a little low: clear of the header
    const rx = R.x * W, ry = R.y * H, rz = R.z * W, C = rz * 3.4;            // C: camera distance
    const n = this.els.length, turns = n <= 8 ? 1.15 : 2.15;          // one screen per project: a looser coil
    this.spiralT += dt * 0.016;                                               // how fast the screens rise
    // follow: eased toward the scroll (scrub); otherwise a steady 2.6 s journey
    if (this.follow) this.emerge += (this.emergeTo - this.emerge) * (1 - Math.pow(0.0009, dt));
    else this.emerge += Math.sign(this.emergeTo - this.emerge) * Math.min(Math.abs(this.emergeTo - this.emerge), dt / 2.6);
    const yaw = this.angle + this.mouseS[0] * 0.35, pitch = 0.2 + this.mouseS[1] * 0.12;
    let best = -Infinity, bi = -1;
    // the title block (role line, name, tags, button): cards crossing in front of it turn glassy
    const tEl = this.host.querySelector<HTMLElement>("[data-orbit-title]");
    const hr = this.host.getBoundingClientRect();
    const tb = Array.from(tEl?.children ?? []).reduce((b, c) => { const r = (c as HTMLElement).getBoundingClientRect(); return r.width ? { l: Math.min(b.l, r.left), r: Math.max(b.r, r.right), t: Math.min(b.t, r.top), b: Math.max(b.b, r.bottom) } : b; }, { l: 1e9, r: -1e9, t: 1e9, b: -1e9 });
    const bx = (tb.l + tb.r) / 2 - hr.left, by = (tb.t + tb.b) / 2 - hr.top, bw = Math.max(1, (tb.r - tb.l) / 2), bh = Math.max(1, (tb.b - tb.t) / 2);
    this.els.forEach((el, i) => {
      const ph = (((i / n + this.spiralT) % 1) + 1) % 1;                    // 0 bottom → 1 top
      // emerging: each card leaves the core in turn and unwinds outward along the spiral to its place
      // pulled into the galaxy: each card starts far out on the disc and swirls inward along the arms,
      // turning with the galaxy, until it settles into its slow orbit around the name
      const lo = Math.min(1, Math.max(0, (this.emerge - (i / n) * 0.4) / 0.6));
      const le = lo * lo * (3 - 2 * lo), out = 1 - Math.pow(1 - lo, 2.2);
      const spread = 3.1 - 2.1 * out;                                         // far out on the disc → its orbit
      const th = ph * turns * Math.PI * 2 + yaw + (1 - le) * Math.PI * 2.2;   // swirling inward with the galaxy
      const x = Math.sin(th) * rx * spread, z = Math.cos(th) * rz * spread;
      const y = ((0.5 - ph) * 2 * ry) * (0.35 + 0.65 * out) - z * pitch;      // flat on the disc at first, then the spiral rises
      const grow = 1 + ex * 1.4;
      const k = (C / Math.max(C * 0.3, C - z * grow)) * (1 + ex * 0.5);
      const a = parseFloat(el.dataset.aspect || "1.6");
      let pw = size * Math.min(1.25, Math.max(0.6, Math.sqrt(a / 1.6))) * k * (0.35 + 0.65 * out), phh = pw / a;
      const cap = W < 760 ? W * 0.32 : W * 0.26;
      if (pw > cap) { phh *= cap / pw; pw = cap; }
      const depth = (Math.max(-rz, Math.min(z, rz)) / rz + 1) / 2;           // 0 back → 1 front
      const ends = Math.min(1, ph / 0.14, (1 - ph) / 0.14);                     // fade in at the bottom, out at the top
      el.style.width = `${pw.toFixed(1)}px`; el.style.height = `${phh.toFixed(1)}px`;
      el.style.transform = `translate3d(${(cx + x * k * grow - pw / 2).toFixed(1)}px, ${(cy + y * k * grow - phh / 2).toFixed(1)}px, 0) perspective(${(pw * 2.6).toFixed(0)}px) rotateY(${(-Math.sin(th) * 42).toFixed(1)}deg)`;
      // (no CSS blur: it is expensive to redraw every frame — depth comes from size and dimming)
      // crossing in front of the name: the card turns glassy so the letters stay readable
      const sx = cx + x * k * grow, sy = cy + y * k * grow;
      const overName = z > 0 ? Math.exp(-Math.pow(Math.max(0, Math.abs(sx - bx) - bw * 0.8) / (bw * 0.3), 2)) * Math.exp(-Math.pow(Math.max(0, Math.abs(sy - by) - bh * 0.6) / (bh * 0.4), 2)) * Math.min(1, z / rz + 0.4) : 0;
      el.style.opacity = (Math.max(0, ends) * Math.min(1, lo / 0.25) * (0.3 + Math.max(0, Math.min(1, depth)) * 0.7) * (1 - overName * 0.8) * (1 - Math.max(0, ex - 0.55) * 2.2)).toFixed(3);
      el.style.zIndex = String((this.o.titleZ ?? 100) + Math.round(Math.max(-1, Math.min(1, z / rz)) * 50));
      if (z > best && ends > 0.5) { best = z; bi = i; }
    });
    if (bi !== this.front) { this.front = bi; this.onFront?.(bi); }
  }

  // tunnel: the camera stands inside a ring of screens (studio-finity). Far screens sit behind the title,
  // near ones sweep past the edges, large and soft. Each card keeps its own ratio (data-aspect).
  private tunnel(dt: number) {
    const R = this.o.radius(), size = this.o.size(), ex = this.extra;
    const W = this.host.clientWidth, H = this.host.clientHeight, cx = W / 2, cy = H / 2;
    const D = R.z * (1.02 - ex * 0.6);            // ring centre depth; scrolling walks the camera through it
    const F = Math.max(W * 0.95, H * 0.62);       // focal length
    const yaw = this.angle + this.mouseS[0] * 0.3, pitch = this.mouseS[1] * 0.12;
    let best = Infinity, bi = -1;
    void dt;
    this.pts.forEach((p, i) => {
      const th = Math.atan2(p.x, p.z) + yaw, rr = Math.hypot(p.x, p.z);
      const x = Math.sin(th) * R.x * rr, z = -D + Math.cos(th) * R.z * rr, y = p.y * R.y + z * pitch;
      const d = -z, el = this.els[i];
      if (d < R.z * 0.12) { el.style.opacity = "0"; return; }
      const k = F / d, a = parseFloat(el.dataset.aspect || "1.6");
      const w = size * Math.min(1.25, Math.max(0.55, Math.sqrt(a / 1.6))), h = w / a;
      const blur = (d < D ? Math.max(0, (D - d) / R.z - 0.25) * 10 : Math.max(0, (d - D) / R.z - 0.55) * 5) + ex * 5;
      const near = Math.min(1, Math.max(0, (d - D * 0.68) / (D * 0.2))), far = Math.min(1, Math.max(0.4, 1.7 - d / (R.z * 1.5)));
      let pw = w * k, ph = h * k;
      const cap = Math.min(W * 0.3, H * 0.42 * a, W < 760 ? W * 0.62 : 1e9);
      if (pw > cap) { ph *= cap / pw; pw = cap; }
      el.style.width = `${pw.toFixed(1)}px`; el.style.height = `${ph.toFixed(1)}px`;
      el.style.transform = `translate3d(${(cx + x * k - pw / 2).toFixed(1)}px, ${(cy + y * k - ph / 2).toFixed(1)}px, 0) perspective(${(pw * 2.4).toFixed(0)}px) rotateY(${((-Math.sin(th) * 38)).toFixed(1)}deg)`;
      el.style.filter = blur > 0.4 ? `blur(${Math.min(14, blur).toFixed(1)}px)` : "none";
      el.style.opacity = (near * far * (1 - Math.max(0, ex - 0.6) * 2.2)).toFixed(3);
      el.style.zIndex = String(Math.round(2000 - d));
      if (Math.abs(d - D) < best && Math.abs(x) < R.x * 0.5) { best = Math.abs(d - D); bi = i; }
    });
    const t = this.host.querySelector<HTMLElement>("[data-orbit-title]");
    if (t) t.style.zIndex = String(Math.round(2000 - D));
    if (bi !== this.front) { this.front = bi; this.onFront?.(bi); }
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.t0) / 1000); this.t0 = now;
    const y = window.scrollY, v = y - this.lastY; this.lastY = y;
    if (!this.drag) this.angle += (this.o.speed + Math.max(-0.8, Math.min(0.8, v * 0.0018))) * dt + this.boost * dt * 3;
    this.boost *= 1 - Math.min(1, dt * 3);
    this.mouseS[0] += (this.mouse[0] - this.mouseS[0]) * 0.06; this.mouseS[1] += (this.mouse[1] - this.mouseS[1]) * 0.06;
    if (this.o.shape === "tunnel") { this.tunnel(dt); if (this.running) this.raf = requestAnimationFrame(this.frame); return; }
    if (this.o.shape === "spiral") { this.spiral(dt); if (this.running) this.raf = requestAnimationFrame(this.frame); return; }
    const R = this.o.radius(), size = this.o.size(), ex = this.extra;
    const W = this.host.clientWidth, H = this.host.clientHeight, cx = W / 2, cy = H / 2;
    const cam = Math.max(R.x, R.z) * 2.6;
    const tilt = (this.o.tilt ?? -0.22) + this.mouseS[1] * 0.25;
    const yaw = this.angle + this.mouseS[0] * 0.35;
    const cs = Math.cos(yaw), sn = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    let best = -Infinity, bi = -1;
    this.pts.forEach((p, i) => {
      // rotate around Y, then tilt around X
      let x = p.x * cs + p.z * sn, z = -p.x * sn + p.z * cs, yy = p.y;
      const y2 = yy * ct - z * st; z = yy * st + z * ct; yy = y2;
      const grow = 1 + ex * 1.6;
      const X = x * R.x * grow, Y = yy * R.y * grow, Z = z * R.z * grow + ex * cam * 0.9;
      const k = Math.min(1.35, cam / Math.max(40, cam - Z));
      // studio-finity keeps the middle readable: near panels drift outward, away from the title
      const push = z > 0 ? 1 + z * (this.o.shape === "sphere" ? 0.35 : 0.12) : 1;
      const el = this.els[i];
      const focus = (this.o.focus ?? 0.35) * R.z;
      const blur = Math.max(0, Math.abs(Z - focus) / R.z - 0.45) * 7 + ex * 6;
      const alpha = Math.min(1, Math.max(0, 0.25 + (z + 1) * 0.45)) * (1 - Math.max(0, ex - 0.55) * 2.2);
      el.style.transform = `translate3d(${cx + X * k * push - size / 2}px, ${cy + Y * k * push + (this.o.drop ?? 0) * (z + 1) - (size * (this.o.aspect ?? 0.75)) / 2}px, 0) scale(${k}) perspective(900px) rotateY(${(-x * 28).toFixed(1)}deg)`;
      el.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none";
      el.style.opacity = alpha.toFixed(3);
      el.style.zIndex = String((this.o.titleZ ?? 100) + Math.round(z * 50));
      el.style.width = `${size}px`;
      if (z > best) { best = z; bi = i; }
    });
    if (bi !== this.front) { this.front = bi; this.onFront?.(bi); }
    if (this.running) this.raf = requestAnimationFrame(this.frame);
  };

  start() { if (this.running) return; this.running = true; this.t0 = performance.now(); this.raf = requestAnimationFrame(this.frame); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  still() { this.frame(performance.now()); }
  destroy() {
    this.stop();
    this.host.removeEventListener("pointerdown", this.down);
    window.removeEventListener("pointermove", this.move);
    window.removeEventListener("pointerup", this.up);
  }
}
