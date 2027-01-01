"use client";
// "How I work" as a turning drum (our own build, after React Bits Pro "3D Text Reveal"): the principles sit on a
// 3D cylinder that turns as the section scrolls past — no holding the page. The principle facing you is crisp and
// its description shows beside it; the others tilt away round the curve. Plain list for motion off / recruiter mode.
import { useEffect, useRef, useState } from "react";

export function HowDrum({ items }: { items: readonly (readonly [string, string])[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const n = items.length, STEP = 24; // degrees between faces

  useEffect(() => {
    const el = root.current; if (!el) return;
    const sec = el.closest("section") as HTMLElement | null; if (!sec) return;
    const drum = el.querySelector<HTMLElement>(".hd-drum")!;
    const faces = Array.from(el.querySelectorAll<HTMLElement>(".hd-face"));
    let raf = 0, seen = false, cur = -1, shown = 0;
    const html = document.documentElement;
    const still = () => html.dataset.motion === "off" || html.dataset.recruiter === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const place = () => {
      raf = 0; if (!seen) return;
      // the heading + drum stay on screen while the (tall) section scrolls past; that scroll turns the drum
      const r = sec.getBoundingClientRect(), pin = (el.closest(".ab2-ethos-pin") as HTMLElement | null)?.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(el.closest(".ab2-ethos-pin") ?? el).top) || 0;
      const travel = Math.max(1, r.height - (pin?.height ?? 0));
      const p = Math.min(1, Math.max(0, (top - r.top) / travel));
      const a = p * (n - 1) * STEP;
      if (Math.abs(a - cur) > 0.01) {
        cur = a; drum.style.transform = `rotateX(${a.toFixed(2)}deg)`;
        faces.forEach((f, i) => {
          const d = Math.abs(i * STEP - a), o = Math.max(0, 1 - d / (STEP * 2.6));
          f.style.opacity = (0.08 + 0.92 * o * o).toFixed(3);
          f.dataset.on = d < STEP / 2 ? "1" : "";
        });
        const k = Math.round(p * (n - 1)); if (k !== shown) { shown = k; setIdx(k); }
      }
      raf = requestAnimationFrame(place);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting && !still(); if (seen && !raf) raf = requestAnimationFrame(place); });
    io.observe(sec);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [n]);

  return (
    <div ref={root} className="hd">
      <div className="hd-stage" aria-hidden="true">
        <div className="hd-drum">
          {items.map(([t], i) => (
            <p key={t} className="hd-face" style={{ transform: `rotateX(${-i * STEP}deg) translateZ(var(--hd-r))` }}>{t}</p>
          ))}
        </div>
      </div>
      <div className="hd-side" aria-hidden="true">
        <p className="mono hd-n"><b>{String(idx + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}</p>
        <p className="hd-d" key={idx}>{items[idx][1]}</p>
      </div>
      {/* the real list: read by screen readers, shown when motion is off or in recruiter mode */}
      <ol className="hd-list">
        {items.map(([t, d], k) => <li key={t}><span className="mono">0{k + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
      </ol>
    </div>
  );
}
