"use client";
// Loader: your "A" is drawn the way a designer draws it.
// PEN: anchor points click in one by one and the path strokes between them.
// POINTS: the particle field pours into the letter.  RENDER: it fills solid, with a liquid-glass sheen.
// LAUNCH: the crossbar stretches into a scan line that sweeps down and renders the site,
// while the A flies up to become the mark in the header.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { A_OUTER, A_INNER, A_PATH } from "./a-mark";
import { pieces } from "@/content/pieces";

const seg = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const PTS = [...A_OUTER, ...A_INNER];
const WORD = (p: number) => (p < 0.3 ? "PEN" : p < 0.55 ? "POINTS" : p < 0.8 ? "RENDER" : "LAUNCH");

type CB = { onShape: (r: DOMRect) => void; onRelease: () => void; onType: () => void; onRender: () => void; onDone: () => void };

export function ALoader(cb: CB) {
  const [p, setP] = useState(0);
  const [fly, setFly] = useState<CSSProperties | null>(null);
  const [leaving, setLeaving] = useState(false);
  const mark = useRef<HTMLDivElement>(null);
  const fired = useRef<Record<string, boolean>>({});
  const cbs = useRef(cb); cbs.current = cb;

  useEffect(() => {
    let loaded = 0; const need = pieces.length + 1;
    document.fonts.ready.then(() => { loaded++; });
    pieces.forEach((pc) => { const i = new Image(); i.onload = i.onerror = () => { loaded++; }; i.src = pc.src; });
    const once = (k: string, fn: () => void) => { if (!fired.current[k]) { fired.current[k] = true; fn(); } };
    const t0 = performance.now(); let raf = 0, shown = 0;
    // phones: the same intro, played in well under half the time, and it never waits long for images
    const phone = window.innerWidth < 760, dur = phone ? 1700 : 4200, cap = phone ? 3000 : 8000;
    const finish = () => once("done", () => {
      once("type", () => cbs.current.onType()); once("render", () => cbs.current.onRender());
      setLeaving(true);
      document.documentElement.dataset.boot = "done";
      try { sessionStorage.setItem("fx-booted", "1"); } catch {}
      window.dispatchEvent(new Event("fx:booted"));
      window.setTimeout(() => cbs.current.onDone(), phone ? 380 : 650);
    });
    const tick = (now: number) => {
      const time = (now - t0) / dur, load = loaded / need;
      const goal = Math.min(time, load >= 1 || now - t0 > cap ? 1 : 0.76 + load * 0.04);
      shown += (goal - shown) * (phone ? 0.18 : 0.1); if (goal >= 1 && shown > 0.996) shown = 1;
      setP(shown);
      if (shown > 0.3) once("shape", () => { const r = mark.current?.querySelector("svg")?.getBoundingClientRect(); if (r) cbs.current.onShape(r); });
      if (shown > 0.6) once("release", () => cbs.current.onRelease());
      if (shown > 0.8) once("fly", () => {
        const from = mark.current?.getBoundingClientRect(), to = document.querySelector(".sw-logo")?.getBoundingClientRect();
        if (from && to) setFly({ transform: `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${to.top + to.height / 2 - (from.top + from.height / 2)}px) scale(${to.height / from.height})` });
      });
      if (shown > 0.86) once("type", () => cbs.current.onType());
      if (shown > 0.93) once("render", () => cbs.current.onRender());
      if (shown >= 1) { finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const skip = () => { cancelAnimationFrame(raf); setP(1); finish(); };
    window.addEventListener("fx:skip-boot", skip);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("fx:skip-boot", skip); };
  }, []);

  const pen = seg(p, 0.02, 0.3), dots = seg(p, 0.3, 0.55), fill = seg(p, 0.55, 0.78), launch = seg(p, 0.8, 1);
  const k = Math.min(PTS.length - 1, Math.floor(pen * PTS.length));
  const cur = PTS[k];
  return (
    <div className="aload" data-leaving={leaving} aria-hidden="true" style={{ "--pen": pen, "--dots": dots, "--fill": fill, "--launch": launch } as CSSProperties}>
      <div ref={mark} className="aload-mark" style={fly ?? undefined}>
        <svg viewBox="-6 -6 112 112">
          <defs>
            <pattern id="aload-ht" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r="0.9" fill="var(--fg)" /></pattern>
            <linearGradient id="aload-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset={0.35 + fill * 0.3} stopColor="#fff" stopOpacity=".55" />
              <stop offset={0.42 + fill * 0.3} stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={A_PATH} fillRule="evenodd" fill="url(#aload-ht)" style={{ opacity: dots * (1 - fill) }} />
          <path d={A_PATH} fillRule="evenodd" className="aload-solid" style={{ opacity: fill }} />
          <path d={A_PATH} fillRule="evenodd" fill="url(#aload-sheen)" style={{ opacity: fill * (1 - launch) }} />
          <path d={A_PATH} fill="none" className="aload-stroke" pathLength={1} style={{ strokeDashoffset: 1 - pen, opacity: 1 - fill }} />
          {PTS.map(([x, y], i) => (
            <rect key={i} x={x - 1.8} y={y - 1.8} width="3.6" height="3.6" className="aload-anchor" data-on={i <= k && pen > 0} data-now={i === k && pen < 1} style={{ opacity: (1 - fill) * (i <= k && pen > 0 ? 1 : 0) }} />
          ))}
          {pen > 0 && pen < 1 ? <g className="aload-pen" transform={`translate(${cur[0]} ${cur[1]})`}><path d="M0 0 L5 13 L2.5 12 L0 16 L-2.5 12 L-5 13 Z" transform="rotate(-25) translate(0 2)" /></g> : null}
          {pen > 0 && pen < 1 ? <text x={cur[0] + 6} y={cur[1] - 4} className="aload-coord">{`x ${cur[0]}  y ${cur[1]}`}</text> : null}
        </svg>
      </div>
      <i className="aload-bar" style={{ top: `calc(50% + min(26vh, 30vw) * 0.54 + ${launch * 100}vh)`, transform: `scaleX(${seg(launch, 0, 0.25)})`, opacity: launch > 0 && launch < 1 ? 1 : 0 }} />
      <div className="aload-hud mono">
        <span>A — ABISHEK · PORTFOLIO 2026</span>
        <span className="accent-ink">{WORD(p)}</span>
        <b>{String(Math.round(p * 100)).padStart(3, "0")}</b>
      </div>
      <button type="button" className="aload-skip mono" onClick={() => window.dispatchEvent(new Event("fx:skip-boot"))}>SKIP →</button>
    </div>
  );
}
