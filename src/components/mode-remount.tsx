"use client";
// Switching recruiter mode (or motion) rebuilds the page in the new mode instead of leaving animations half-running:
// every component re-initialises cleanly, with no browser reload, and the reader stays on the section they were on.
// It also keeps muted loop videos playing in the plain modes, where scroll-driven players are switched off.
import { useEffect, useRef, useState } from "react";

const isStatic = () => { const h = document.documentElement; return h.dataset.motion === "off" || h.dataset.recruiter === "on"; };

type Anchor = { scene: number | null; text: string | null; off: number };

function capture(): Anchor {
  // the homepage scene on screen, or the first heading at/under the top of the screen
  const sc = document.querySelector<HTMLElement>('[data-scene][data-active="true"]');
  if (sc && !isStatic()) return { scene: +sc.dataset.scene!, text: null, off: 0 };
  const hs = [...document.querySelectorAll<HTMLElement>("main h1, main h2, main h3, [data-scene] h1, [data-scene] h2")];
  let best: HTMLElement | null = null;
  for (const h of hs) { const r = h.getBoundingClientRect(); if (!r.width) continue; if (r.bottom > 70) { best = h; break; } }
  if (!best) return { scene: null, text: null, off: 0 };
  const s = best.closest<HTMLElement>("[data-scene]");
  return { scene: s ? +s.dataset.scene! : null, text: (best.textContent || "").trim().slice(0, 60), off: Math.max(0, best.getBoundingClientRect().top) };
}

function restore(a: Anchor) {
  if (a.text) {
    const h = [...document.querySelectorAll<HTMLElement>("main h1, main h2, main h3, [data-scene] h1, [data-scene] h2")].find((x) => (x.textContent || "").trim().slice(0, 60) === a.text);
    if (h && isStatic()) { window.scrollTo(0, h.getBoundingClientRect().top + scrollY - Math.min(a.off, 160)); return; }
    if (h && !h.closest("[data-scene]")) { window.scrollTo(0, h.getBoundingClientRect().top + scrollY - Math.min(a.off, 160)); return; }
  }
  if (a.scene !== null) window.dispatchEvent(new CustomEvent("fx:goto", { detail: a.scene }));
}

export function ModeRemount({ children }: { children: React.ReactNode }) {
  const [key, setKey] = useState(0);
  const pending = useRef<Anchor | null>(null);
  const last = useRef("");
  useEffect(() => {
    const h = document.documentElement;
    last.current = `${h.dataset.motion}|${h.dataset.recruiter}`;
    const mo = new MutationObserver(() => {
      const now = `${h.dataset.motion}|${h.dataset.recruiter}`;
      if (now === last.current) return;
      // capture where the reader is, as laid out in the mode being left
      const prev = h.dataset.recruiter, prevM = h.dataset.motion;
      const [m, r] = last.current.split("|"); h.dataset.motion = m; h.dataset.recruiter = r;
      pending.current = capture();
      h.dataset.motion = prevM; h.dataset.recruiter = prev;
      last.current = now;
      setKey((k) => k + 1);
    });
    mo.observe(h, { attributes: true, attributeFilter: ["data-motion", "data-recruiter"] });
    return () => mo.disconnect();
  }, []);
  useEffect(() => {
    if (!key || !pending.current) return;
    const a = pending.current; pending.current = null;
    // let the rebuilt page lay out (fonts, images with fixed ratios) before jumping back to the same section
    const t1 = window.setTimeout(() => restore(a), 120), t2 = window.setTimeout(() => restore(a), 700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [key]);

  // plain modes: muted loop videos play while on screen (their animated players are off there)
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement; if (!isStatic()) return;
      if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
    }), { rootMargin: "200px 0px" });
    const watch = () => document.querySelectorAll<HTMLVideoElement>("video[loop]").forEach((v) => { if (!v.dataset.ioWatched) { v.dataset.ioWatched = "1"; io.observe(v); } });
    watch();
    const mo = new MutationObserver(watch); mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [key]);

  return <div key={key} style={{ display: "contents" }}>{children}</div>;
}
