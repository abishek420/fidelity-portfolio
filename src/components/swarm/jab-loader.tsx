"use client";
// Loader: the Jab mark. The body and foot gather as 3D blocks, the orange bar punches in,
// the finished mark holds while a sheen sweeps across it, then it flies into the header logo.
// Same job as the old loader: it waits for the hero's images and fonts, then hands over to the hero.
import { useEffect, useRef } from "react";
import { pieces } from "@/content/pieces";
import { drawJab as drawJs, readLook, HOLD, FLY } from "./jab-draw";
const drawJab = drawJs as unknown as (c: CanvasRenderingContext2D, w: number, h: number, t: number, look: unknown, o: { fly: number; to: { s: number; x: number; y: number } | null; idle: number }) => void;

type CB = { onRender: () => void; onDone: () => void };

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const io = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

export function JabLoader(cb: CB) {
  const root = useRef<HTMLDivElement>(null), ground = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLElement>(null), phase = useRef<HTMLSpanElement>(null), hud = useRef<HTMLDivElement>(null);
  const cbs = useRef(cb); cbs.current = cb;

  useEffect(() => {
    const el = root.current, cv = canvas.current, c = cv?.getContext("2d");
    if (!el || !cv || !c) return;
    const html = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = window.innerWidth < 760;
    const maxWait = phone ? 3 : 5;                       // seconds it may idle on the finished mark while images load

    // ready = fonts + the hero's project images (the same check the old loader made)
    let got = 0; const need = pieces.length + 1;
    document.fonts.ready.then(() => { got++; });
    pieces.forEach((pc) => { const i = new Image(); i.onload = i.onerror = () => { got++; }; i.src = pc.src; });

    let raf = 0, last = 0, t = still ? HOLD + 0.16 : 0, idle = 0, rest = still ? 0.7 : 0, fly = -1, W = 0, H = 0;
    let logo: HTMLElement | null = null, to: { s: number; x: number; y: number } | null = null, skipped = false, done = false;
    const size = () => {
      const d = Math.min(phone ? 1.5 : 2, window.devicePixelRatio || 1);   // sharp, without filling a phone's full pixel count
      W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
    };
    const launch = () => {
      fly = 0; el.dataset.leaving = "true";
      html.dataset.boot = "done";
      try { sessionStorage.setItem("fx-booted", "1"); } catch {}
      window.dispatchEvent(new Event("fx:booted"));
      logo = still ? null : document.querySelector<HTMLElement>(".sw-logo");
      const r = logo?.getBoundingClientRect();
      if (logo && r && r.width && r.bottom > 0 && r.top < H) {        // the mark is 193 × 160 units: fit it in the logo's box
        to = { s: Math.min(r.width / 193, r.height / 160), x: r.left + r.width / 2, y: r.top + r.height / 2 };
        logo.style.opacity = "0";
      } else logo = null;
      cbs.current.onRender();
    };
    const end = () => {
      if (done) return; done = true;
      if (logo) logo.style.opacity = "";
      el.style.display = "none";
      cbs.current.onDone();
    };
    size();
    const look = readLook(el);
    const frame = (now: number) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;     // a slow frame never drags the loader out
      t += skipped && fly < 0 && t < HOLD ? dt * 6 : dt;              // Skip plays the rest fast, with no jump
      if (fly < 0) {
        const loaded = got >= need;
        if (rest > 0 && !skipped) rest -= dt;                          // reduced motion: a still mark for a moment
        else if (t > HOLD + 0.15 && !loaded && !skipped && idle < maxWait) idle += still ? 0 : dt;
        else if (t > HOLD + 0.15 || (skipped && t >= HOLD)) launch();
      } else fly = Math.min(1, fly + dt / FLY);
      const f = Math.max(0, fly);
      c.clearRect(0, 0, W, H);
      c.globalAlpha = to ? 1 : 1 - io(f);
      drawJab(c, W, H, t, look, { fly: f, to, idle });
      c.globalAlpha = 1;
      if (ground.current) ground.current.style.opacity = String(1 - io(seg(f, 0.05, 0.8)));
      if (hud.current) hud.current.style.opacity = String(1 - io(seg(f, 0, 0.4)));
      if (count.current) count.current.textContent = String(Math.round(fly >= 0 ? 100 : Math.min(99, 100 * seg(t, 0, HOLD + 0.15)))).padStart(3, "0");
      if (phase.current) phase.current.textContent = fly >= 0 || t > 2.1 ? "LAUNCH" : t > 1.3 ? "JAB" : "BLOCKS";
      if (fly >= 1) end(); else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onSkip = () => { skipped = true; };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skipped = true; };
    window.addEventListener("resize", size); window.addEventListener("keydown", onKey); window.addEventListener("fx:skip-boot", onSkip);
    return () => {
      cancelAnimationFrame(raf); if (logo) logo.style.opacity = "";
      window.removeEventListener("resize", size); window.removeEventListener("keydown", onKey); window.removeEventListener("fx:skip-boot", onSkip);
    };
  }, []);

  return (
    <div ref={root} className="jload" aria-hidden="true">
      <div ref={ground} className="jload-ground" />
      <canvas ref={canvas} className="jload-cv" />
      <div ref={hud}>
        <div className="aload-hud mono">
          <span>A — ABISHEK · PORTFOLIO 2026</span>
          <span ref={phase} className="accent-ink">BLOCKS</span>
          <b ref={count}>000</b>
        </div>
        <button type="button" className="aload-skip mono" onClick={() => window.dispatchEvent(new Event("fx:skip-boot"))}>SKIP →</button>
      </div>
    </div>
  );
}
