"use client";
// Chaos → System. Real UI pieces from your projects float scattered, tilted and grey (lo-fi).
// The cursor is a system brush: what it touches snaps into a clean grid, renders in colour,
// and shows its spacing redlines. Left alone, pieces slowly drift back to chaos (entropy).
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { pieces } from "@/content/pieces";

type Slot = { x: number; y: number; w: number; h: number };
type Chaos = { x: number; y: number; r: number; s: number };
const GUT = 16;

// a tidy skyline layout: wide strips span two columns, everything else one
function layout(W: number, H: number, cols: number, list: readonly { w: number; h: number }[]) {
  for (let scale = 1; scale > 0.3; scale -= 0.04) {
    const cw = ((W - GUT * (cols - 1)) / cols) * scale;
    const used = cw * cols + GUT * (cols - 1), ox = (W - used) / 2;
    const top = new Array(cols).fill(0), slots: Slot[] = [], below: [number, number][] = [];
    const lastIn: number[] = new Array(cols).fill(-1);
    list.forEach((p, i) => {
      const span = p.w / p.h > 2.6 && cols > 1 ? 2 : 1;
      let best = 0, bestY = Infinity;
      for (let c = 0; c + span <= cols; c++) { const y = Math.max(...top.slice(c, c + span)); if (y < bestY - 0.5) { bestY = y; best = c; } }
      const w = cw * span + GUT * (span - 1), h = w * (p.h / p.w);
      slots.push({ x: ox + best * (cw + GUT), y: bestY, w, h });
      for (let c = best; c < best + span; c++) { if (lastIn[c] >= 0 && Math.abs(top[c] - bestY) < 1) below.push([lastIn[c], i]); lastIn[c] = i; top[c] = bestY + h + GUT; }
    });
    const total = Math.max(...top) - GUT;
    if (total <= H) { const oy = (H - total) / 2; slots.forEach((s) => (s.y += oy)); return { slots, below: below.filter((v, k, a) => a.findIndex((q) => q[0] === v[0] && q[1] === v[1]) === k) }; }
  }
  return { slots: list.map(() => ({ x: 0, y: 0, w: 10, h: 10 })), below: [] as [number, number][] };
}
const rand = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function SystemHero({ active, show, isStatic }: { active: boolean; show: boolean; isStatic: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const lines = useRef<(HTMLElement | null)[]>([]);
  const brushEl = useRef<HTMLDivElement>(null);
  const meterEl = useRef<HTMLSpanElement>(null);
  const pctEl = useRef<HTMLSpanElement>(null);
  const [geo, setGeo] = useState<{ slots: Slot[]; below: [number, number][]; chaos: Chaos[]; W: number; H: number } | null>(null);
  const [focus, setFocus] = useState(-1);
  const [shipped, setShipped] = useState(false);
  const list = useRef(pieces.slice(0, 16));

  // measure the stage and work out both states
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const measure = () => {
      const W = el.clientWidth, H = el.clientHeight, mobile = W < 520;
      const use = pieces.slice(0, mobile ? 10 : 16); list.current = use;
      const { slots, below } = layout(W, H, mobile ? 2 : 4, use);
      const chaos = use.map((_, i) => ({ x: W * (0.05 + rand(i, 1) * 0.9), y: H * (0.06 + rand(i, 2) * 0.88), r: (rand(i, 3) - 0.5) * 56, s: 0.55 + rand(i, 4) * 0.5 }));
      setGeo({ slots, below, chaos, W, H });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the brush loop
  useEffect(() => {
    if (!geo || !show) return;
    const { slots, chaos, below } = geo;
    const n = slots.length, o = new Array(n).fill(isStatic ? 1 : 0), touched = new Array(n).fill(0);
    if (isStatic) { paint(1); return; }
    let raf = 0, px = -1e4, py = -1e4, lastMove = 0, lockUntil = 0, wasShipped = false, f = -1;
    const t0 = performance.now();
    const ptr = (e: PointerEvent) => {
      const r = stage.current?.getBoundingClientRect(); if (!r) return;
      px = e.clientX - r.left; py = e.clientY - r.top;
      if (px > -60 && py > -60 && px < r.width + 60 && py < r.height + 60) lastMove = performance.now();
    };
    window.addEventListener("pointermove", ptr, { passive: true });
    window.addEventListener("pointerdown", ptr, { passive: true });
    function pose(i: number, e: number) {
      const s = slots[i], c = chaos[i];
      const cx = c.x - s.w / 2, cy = c.y - s.h / 2;
      return { x: cx + (s.x - cx) * e, y: cy + (s.y - cy) * e, r: c.r * (1 - e), s: c.s + (1 - c.s) * e };
    }
    function paint(force?: number) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const v = force ?? o[i]; sum += v;
        const e = v * v * (3 - 2 * v), p = pose(i, e), el = els.current[i];
        if (!el) continue;
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.r}deg) scale(${p.s})`;
        el.style.setProperty("--o", e.toFixed(3));
        el.style.zIndex = String(Math.round(e * 10) + (i % 5));
      }
      below.forEach(([a, b], k) => { const l = lines.current[k]; if (l) l.dataset.on = String((force ?? Math.min(o[a], o[b])) > 0.93); });
      const pct = Math.round((sum / n) * 100);
      if (meterEl.current) meterEl.current.style.setProperty("--p", String(pct / 100));
      if (pctEl.current) pctEl.current.textContent = String(pct).padStart(2, "0");
      return pct;
    }
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const auto = now - lastMove > 2400;
      let bx = px, by = py;
      if (auto) { bx = geo.W * (0.5 + Math.sin(t * 0.55) * 0.42); by = geo.H * (0.5 + Math.sin(t * 0.9 + 1.3) * 0.4); }
      if (brushEl.current) { brushEl.current.style.transform = `translate3d(${bx}px, ${by}px, 0)`; brushEl.current.dataset.auto = String(auto); }
      const R = geo.W < 520 ? 90 : 130;
      let near = -1, nd = Infinity;
      for (let i = 0; i < n; i++) {
        const p = pose(i, o[i] * o[i] * (3 - 2 * o[i])), s = slots[i];
        const cx = p.x + s.w / 2, cy = p.y + s.h / 2;
        const d = Math.hypot(bx - cx, by - cy) - Math.min(s.w, s.h) * 0.35 * p.s;
        const ds = Math.hypot(bx - (s.x + s.w / 2), by - (s.y + s.h / 2)) - Math.min(s.w, s.h) * 0.35;
        if (Math.min(d, ds) < R) touched[i] = now;
        if (d < nd) { nd = d; near = i; }
        const target = now < lockUntil || now - touched[i] < 2800 ? 1 : 0;
        o[i] += (target - o[i]) * (target ? 0.075 : 0.01);
      }
      const pct = paint();
      if (pct >= 99 && !wasShipped) { wasShipped = true; lockUntil = now + 6000; setShipped(true); }
      if (wasShipped && now > lockUntil && pct < 90) { wasShipped = false; setShipped(false); }
      const nf = nd < 40 && !auto ? near : -1; if (nf !== f) { f = nf; setFocus(nf); }
      raf = requestAnimationFrame(tick);
    };
    if (active) raf = requestAnimationFrame(tick); else paint();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", ptr); window.removeEventListener("pointerdown", ptr); };
  }, [geo, active, show, isStatic]);

  const fp = geo && focus >= 0 ? geo.slots[focus] : null;
  return (
    <figure className="sys" data-show={show} data-shipped={shipped} data-keep aria-label="Interactive: UI pieces from Citi HK and Universal Asset snap into an ordered system wherever your cursor passes">
      <div ref={stage} className="sys-stage" data-wire="STAGE · 16 COMPONENTS">
        {geo?.slots.map((s, i) => {
          const p = list.current[i];
          return (
            <div key={p.src} ref={(el) => { els.current[i] = el; }} className="sys-piece" style={{ width: s.w, height: s.h, "--d": `${i * 45}ms` } as CSSProperties}>
              <img src={p.src} alt="" draggable={false} />
            </div>
          );
        })}
        {geo?.below.map(([a, b], k) => {
          const A = geo.slots[a], B = geo.slots[b];
          const x = Math.max(A.x, B.x) + Math.min(A.w, B.w) / 2;
          return <i key={k} ref={(el) => { lines.current[k] = el; }} className="sys-gap mono" style={{ left: x, top: A.y + A.h, height: GUT }}><b>{GUT}</b></i>;
        })}
        {fp && geo ? (
          <div className="sys-select mono" style={{ left: fp.x, top: fp.y, width: fp.w, height: fp.h }}>
            <span>{list.current[focus].name} · {Math.round(fp.w)}×{Math.round(fp.h)}</span>
          </div>
        ) : null}
        <div ref={brushEl} className="sys-brush" aria-hidden="true"><span className="mono">SYSTEM BRUSH</span></div>
      </div>
      <figcaption className="sys-meter mono">
        <span>SYSTEM</span>
        <span ref={meterEl} className="sys-bar"><i /></span>
        <span><span ref={pctEl}>00</span>% {shipped ? <b className="accent-ink">· SHIPPED ✓</b> : "ORDERED"}</span>
        <span className="sys-hint">{shipped ? "IT DRIFTS BACK. ENTROPY IS REAL." : "MOVE TO BRING ORDER"}</span>
      </figcaption>
    </figure>
  );
}
