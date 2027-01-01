"use client";
// The loader is the hero being built. Dots scatter, the 12-column grid draws, wireframe boxes appear
// exactly where the real elements will sit, the dots fill the name, then a scan line renders it all.
// Progress follows real loading (fonts + hero images), with a short minimum so the story reads.
import { useEffect, useRef, useState } from "react";
import { pieces } from "@/content/pieces";

type Box = { x: number; y: number; w: number; h: number; label: string };
const seg = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const WORDS = ["SCATTER", "GRID", "WIREFRAME", "TYPE", "RENDER"];

export function Compile({ onType, onRender, onDone }: { onType: () => void; onRender: () => void; onDone: () => void }) {
  const [p, setP] = useState(0);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [leaving, setLeaving] = useState(false);
  const fired = useRef({ type: false, render: false, done: false });
  const cb = useRef({ onType, onRender, onDone }); cb.current = { onType, onRender, onDone };

  useEffect(() => {
    const read = () => setBoxes(Array.from(document.querySelectorAll<HTMLElement>(".sw-hero [data-wire]")).map((el) => {
      const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, label: el.dataset.wire || "" };
    }));
    requestAnimationFrame(read);
    // real loading: fonts and the hero pieces
    let loaded = 0; const need = pieces.length + 1;
    document.fonts.ready.then(() => { loaded++; });
    pieces.forEach((pc) => { const i = new Image(); i.onload = i.onerror = () => { loaded++; }; i.src = pc.src; });
    const t0 = performance.now(); let raf = 0, shown = 0;
    const finish = () => {
      if (fired.current.done) return; fired.current.done = true;
      if (!fired.current.type) { fired.current.type = true; cb.current.onType(); }
      if (!fired.current.render) { fired.current.render = true; cb.current.onRender(); }
      setLeaving(true);
      const root = document.documentElement;
      root.dataset.boot = "done";
      try { sessionStorage.setItem("fx-booted", "1"); } catch {}
      window.dispatchEvent(new Event("fx:booted"));
      window.setTimeout(() => cb.current.onDone(), 500);
    };
    const tick = (now: number) => {
      const time = (now - t0) / 3400, load = loaded / need;
      const goal = Math.min(time, load >= 1 || now - t0 > 7000 ? 1 : 0.84 + load * 0.1);
      shown += (goal - shown) * 0.12; if (goal >= 1 && shown > 0.995) shown = 1;
      setP(shown);
      if (shown > 0.52 && !fired.current.type) { fired.current.type = true; cb.current.onType(); }
      if (shown > 0.9 && !fired.current.render) { fired.current.render = true; cb.current.onRender(); }
      if (shown >= 1) { finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const skip = () => { cancelAnimationFrame(raf); setP(1); finish(); };
    window.addEventListener("fx:skip-boot", skip);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("fx:skip-boot", skip); };
  }, []);

  const word = WORDS[Math.min(4, Math.floor(p * 5.2))];
  const g = seg(p, 0.04, 0.28), scan = seg(p, 0.84, 1);
  return (
    <div className="cmp" data-leaving={leaving} aria-hidden="true" style={{ "--scan": scan } as React.CSSProperties}>
      <div className="cmp-grid">{Array.from({ length: 13 }, (_, i) => <i key={i} style={{ transform: `scaleY(${seg(g, i * 0.04, i * 0.04 + 0.5)})` }} />)}</div>
      {boxes.map((b, i) => {
        const a = seg(p, 0.26 + i * 0.035, 0.42 + i * 0.035), fill = seg(p, 0.5, 0.78) * (1 - scan);
        return (
          <div key={i} className="cmp-box" style={{ left: b.x, top: b.y, width: b.w, height: b.h, clipPath: `inset(0 ${100 - a * 100}% 0 0)`, opacity: 1 - seg(p, 0.86 + (b.y / Math.max(1, window.innerHeight)) * 0.1, 0.99) }}>
            <i className="cmp-dots" style={{ opacity: fill }} />
            <span className="mono">{b.label}</span>
            <em className="mono">{Math.round(b.w)}×{Math.round(b.h)}</em>
          </div>
        );
      })}
      <i className="cmp-scan" style={{ top: `${scan * 100}%`, opacity: scan > 0 && scan < 1 ? 1 : 0 }} />
      <div className="cmp-hud mono">
        <span>COMPILING abishek.portfolio</span>
        <b>{String(Math.round(p * 100)).padStart(3, "0")}</b>
        <span className="accent-ink">{word}</span>
      </div>
      <button type="button" className="cmp-skip mono" onClick={() => window.dispatchEvent(new Event("fx:skip-boot"))}>SKIP →</button>
    </div>
  );
}
