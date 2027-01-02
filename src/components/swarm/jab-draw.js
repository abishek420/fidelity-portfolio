// Jab mark: the drawing for the loader (your 3D "A" from three extruded pieces), on a plain 2D canvas.
// From your jab-loader package; the React part lives in jab-loader.tsx.
/* ---------- the mark as real extruded solids, from the logo's own points ---------- */
const CX = 102.5, CY = 100, DEPTH = 34, BEVEL = 2.2, VIEW = 820, R = Math.PI / 180;

const roundCorners = (P, r) => P.flatMap((p, i) => {
  if (p[2]) return [[p[0], p[1]]];
  const to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * r) / l, p[1] + ((q[1] - p[1]) * r) / l]; };
  const s = to(P[(i + P.length - 1) % P.length]), e = to(P[(i + 1) % P.length]);
  return [0, 1, 2, 3, 4, 5].map((k) => { const u = k / 5, v = 1 - u; return [v * v * s[0] + 2 * u * v * p[0] + u * u * e[0], v * v * s[1] + 2 * u * v * p[1] + u * u * e[1]]; });
});
const inset = (P, d) => P.map((p, i) => {
  const n = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; };
  const a = n(P[(i + P.length - 1) % P.length], p), b = n(p, P[(i + 1) % P.length]), k = 1 + a[0] * b[0] + a[1] * b[1];
  return [p[0] - ((a[0] + b[0]) / k) * d, p[1] - ((a[1] + b[1]) / k) * d, p[2]];
});
const solid = (pts, c) => {
  const Q = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? [...pts].reverse() : pts;
  const mid = (p) => [p[0] - CX, p[1] - CY];
  return { P: roundCorners(Q, 2.4).map(mid), I: roundCorners(inset(Q, BEVEL), 1.6).map(mid), c: mid(c) };
};
export const SOLIDS = {
  body: solid([[80, 20], [6, 180], [48, 180], [95.31, 77.7, 1], [101.1, 97], [145.1, 97], [122, 20]], [80, 90]),
  foot: solid([[115.5, 145], [159.5, 145], [170, 180], [126, 180]], [143, 162]),
  bar: solid([[92.78, 107], [199, 107], [186.05, 135], [79.83, 135]], [139, 121]),
};

const rot = ([x, y, z], [rx, ry, rz]) => {
  let c = Math.cos(rz), s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(ry); s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c];
  return [x, y, z];
};
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const css = (a, o = 1) => `rgba(${a.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${o})`;
const WHITE = [255, 255, 255], BLACK = [0, 0, 0];
const LIGHT = [-0.5, -0.62, 0.6].map((v) => v / Math.hypot(0.5, 0.62, 0.6));
const HALF = ((h) => h.map((v) => v / Math.hypot(...h)))([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);
const seen = (Q) => Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);

function drawSolid(c, S, o) {
  const h = o.depth / 2, b = Math.min(BEVEL, h), n = S.P.length, { col, lit, deep } = o.ink;
  const dir = (v) => rot(rot(v, o.turn), o.world);
  const pr = (x, y, z) => {
    const q = rot([x - S.c[0], y - S.c[1], z], o.turn);
    const p = rot([q[0] + S.c[0] + o.pos[0], q[1] + S.c[1] + o.pos[1], q[2] + o.pos[2]], o.world);
    const k = (VIEW / Math.max(60, VIEW - p[2])) * o.s;
    return [o.x + p[0] * k, o.y + p[1] * k, p[2]];
  };
  const shade = (v) => {
    const d = Math.max(0, v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2]), sp = Math.max(0, v[0] * HALF[0] + v[1] * HALF[1] + v[2] * HALF[2]) ** 26;
    return mix(mix(mix(deep, lit, Math.min(1, 0.16 + d * 1.25)), WHITE, sp * 0.28), col, o.flat);
  };
  const fill = (P, f, w) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = f; c.fill(); if (w) { c.strokeStyle = f; c.lineWidth = w; c.stroke(); } };
  const F = S.P.map((p) => pr(p[0], p[1], h - b)), B = S.P.map((p) => pr(p[0], p[1], -h)), T = S.I.map((p) => pr(p[0], p[1], h));
  const faces = [];
  c.save(); c.globalAlpha *= o.alpha ?? 1; c.lineJoin = 'round';
  if (o.depth > 0.05) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, x = S.P[j][0] - S.P[i][0], y = S.P[j][1] - S.P[i][1], l = Math.hypot(x, y);
    if (l < 1e-6) continue;
    const nx = y / l, ny = -x / l;
    faces.push({ Q: [B[i], B[j], F[j], F[i]], n: [nx, ny, 0] }, { Q: [F[i], F[j], T[j], T[i]], n: [nx * 0.707, ny * 0.707, 0.707] });
  }
  faces.forEach((f) => { f.z = f.Q.reduce((s, p) => s + p[2], 0) / 4; });
  faces.sort((a, d) => a.z - d.z).forEach((f) => { if (seen(f.Q) > 0) fill(f.Q, css(shade(dir(f.n))), 0.8); });
  const front = seen(T) > 0, cap = front ? T : B, a = shade(dir([0, 0, front ? 1 : -1]));
  const xs = cap.map((p) => p[0]), ys = cap.map((p) => p[1]);
  const g = c.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  g.addColorStop(0, css(mix(mix(a, WHITE, 0.1), a, o.flat))); g.addColorStop(1, css(mix(mix(a, deep, 0.24), a, o.flat)));
  fill(cap, g, Math.min(0.6, o.s * 0.3));
  if (front && Math.abs(o.sweep) < 1) {
    const w = 104 * o.s, sx = o.x + o.sweep * 162 * o.s, m = c.createLinearGradient(sx - w / 2, o.y - w * 0.2, sx + w / 2, o.y + w * 0.2);
    m.addColorStop(0, css(WHITE, 0)); m.addColorStop(0.5, css(WHITE, 0.5 * (1 - Math.abs(o.sweep) ** 4))); m.addColorStop(1, css(WHITE, 0));
    fill(cap, m);
  }
  c.restore();
}

/* ---------- the move: a pure function of time ---------- */
const clamp = (x) => Math.max(0, Math.min(1, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const io = (x) => x * x * x * (x * (x * 6 - 15) + 10), out = (x) => 1 - (1 - x) ** 4;
export const HIT = 1.5, HOLD = 2.9, FLY = 0.7;                    // seconds: the punch, the 3D hold, the flight to the header
const REST = [7 * R, -24 * R, 0];                                 // the angle the 3D mark rests at

/** One frame. t: seconds. fly: 0..1 flight to `to` ({x, y, s}, or null to fade). idle: seconds spent waiting. */
export function drawJab(c, W, H, t, look, { fly = 0, to = null, idle = 0 } = {}) {
  const u = Math.min(H / 1080, W / 1300), a = t - HIT, k = io(fly), ink = look.ink, acc = look.acc;
  const kick = a > 0 ? Math.exp(-a * 5.2) * Math.sin(a * 13) : 0, coil = io(seg(t, 0.95, 1.38)) * (1 - io(seg(t, 1.38, 1.56)));
  const turn = io(seg(t, 0, 1.5)), face = io(seg(t, 1.72, HOLD)), sway = Math.sin(idle * 1.4) * 5 * R * Math.min(1, idle);
  const home = to ? [0, 0, 0] : REST;
  const world = [
    lerp((lerp(lerp(20, 9, turn), 7, face) + kick * 5 + coil * 4) * R, home[0], k),
    lerp((lerp(lerp(-64, -33, turn), -24, face) - kick * 5 * (1 - face) - coil * 6) * R + sway, home[1], k),
    lerp(-7, 0, io(seg(t, 0, 2.2))) * R,
  ];
  const s0 = lerp(3.75, 3.35, io(seg(t, 0, 1.6))) * (1 + kick * 0.03) * u;
  const s = to ? s0 * (to.s / s0) ** k : s0 * (1 + 0.06 * k), x = to ? lerp(W / 2, to.x, k) : W / 2, y = to ? lerp(H / 2, to.y, k) : H / 2;
  const view = { world, s, x, y, depth: to ? DEPTH * (1 - io(seg(fly, 0.45, 1))) : DEPTH, flat: to ? io(seg(fly, 0.5, 1)) : 0, sweep: lerp(-1.05, 1.05, io(seg(t, 2.05, 3.05))) };

  // the studio: a pool of light, warmed for a moment by the hit
  const room = 1 - io(seg(fly, 0, 0.75));
  const pool = (px, py, r, sq, col, o) => { if (o <= 0) return; c.save(); c.translate(px, py); c.scale(1, sq); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, css(col, o * (1 - i / 8) ** 2)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
  const big = Math.max(W, H), w = io(seg(t, 0, HOLD));
  pool(W * (0.36 + 0.14 * w), H * 0.44, big * (0.5 + 0.1 * w), 0.8, WHITE, (look.dark ? 0.15 : 0.5) * room);
  if (a > -0.12) pool(W / 2, H / 2, big * 0.42, 0.75, acc.col, 0.2 * room * (a < 0.1 ? io((a + 0.12) / 0.22) : Math.exp(-(a - 0.1) * 1.5)));
  pool(W / 2, H / 2 + 390 * u, 560 * u, 0.13, BLACK, (look.dark ? 0.6 : 0.2) * room);

  const k1 = 1 - out(seg(t, -0.35, 1.3)), k2 = 1 - out(seg(t, -0.25, 1.42)), calm = 1 - k;
  const body = { ...view, ink, pos: [-150 * k1, -26 * k1, 210 * k1 - kick * 14 * calm], turn: [34 * R * k1, -150 * R * k1, -26 * R * k1] };
  const foot = { ...view, ink, pos: [210 * k2, 74 * k2, 120 * k2 - kick * 10 * calm], turn: [-60 * R * k2, 190 * R * k2, 40 * R * k2] };
  const barAt = (v) => {
    const q = (m, n) => clamp((v - m) / (n - m)), wind = io(q(0.55, 1.3)), go = q(1.3, HIT), g = go * go * (3 - 2 * go) * 0.35 + go ** 3 * 0.65, d = v - HIT, r = 1 - io(q(-0.3, 1.3));
    const z = v < HIT ? lerp(lerp(-215, -430, wind), 74, g) : 74 * Math.exp(-d * 4.4) * Math.cos(d * 5.2) * (1 - io(q(2.3, 2.8)));
    return { ...view, ink: acc, pos: [lerp(lerp(-95, -70, wind), 0, g), lerp(-58, 0, Math.max(wind * 0.5, g)), z], turn: [-200 * R * r, 0, 24 * R * r] };
  };
  const bar = barAt(t);
  const Bar = () => {
    if (t > 1.3 && t < 1.62) for (let i = 12; i > 0; i--) drawSolid(c, SOLIDS.bar, { ...barAt(t - i * 0.0042), alpha: 0.075 * (1 - i / 14) + 0.01 });
    drawSolid(c, SOLIDS.bar, bar);
  };
  const Foot = () => drawSolid(c, SOLIDS.foot, foot), Body = () => drawSolid(c, SOLIDS.body, body);
  (t < HIT - 0.03 ? [Bar, Foot, Body] : bar.pos[2] > 20 ? [Body, Foot, Bar] : [Body, Bar, Foot]).forEach((f) => f());

  if (a > 0 && a < 1.1) for (let i = 0; i < 34; i++) {             // slivers knocked loose by the hit
    const r = (n) => { let v = Math.imul(i * 7 + n + 11, 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; return ((v ^ (v >>> 13)) >>> 0) / 4294967296; };
    const p = a / (0.55 + r(1) * 0.5); if (p >= 1) continue;
    const d = (1 - Math.exp(-a * 5)) * (130 + r(2) * 430) * u, th = -0.95 + r(3) * 1.9 + (r(4) < 0.26 ? Math.PI : 0), l = (10 + r(5) * 26) * (1 - p * 0.7) * u, m = (2 + r(6) * 4) * u;
    c.save(); c.globalAlpha *= (1 - p) ** 1.4 * room; c.translate(x + s * 30 + Math.cos(th) * d * 1.25, y + s * 18 + Math.sin(th) * d * 0.8 + a * a * 60 * u); c.rotate(th);
    c.fillStyle = css(i % 4 ? acc.col : ink.col); c.beginPath(); c.moveTo(-l, m / 2); c.lineTo(-l + m, -m / 2); c.lineTo(l, -m / 2); c.lineTo(l - m, m / 2); c.fill(); c.restore();
  }
}

/** Reads the theme's colors and grows the lit and shaded tones from them. */
export function readLook(el) {
  const cs = getComputedStyle(el), probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (name, back) => { probe.clearRect(0, 0, 1, 1); probe.fillStyle = back; probe.fillStyle = cs.getPropertyValue(name).trim() || back; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const lum = (v) => (v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11) / 255, fg = rgb('--fg', '#ededeb'), ac = rgb('--accent', '#ff6a3d'), dark = lum(rgb('--bg', '#121212')) < 0.5;
  return { dark, ink: dark ? { col: fg, lit: fg, deep: [27, 26, 25] } : { col: fg, lit: mix(fg, WHITE, 0.24), deep: [4, 4, 4] }, acc: { col: ac, lit: ac, deep: mix(ac, BLACK, 0.66) } };
}

