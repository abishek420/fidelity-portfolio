"use client";
// Sticky back-to-top: a small glass button bottom-right on every page (desktop and phone). It shows once you have
// scrolled about a screen. The homepage moves by snapping scenes, so it asks the homepage to glide to the top.
import { useEffect, useState } from "react";

export function BackToTop() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => { raf = 0; setOn(window.scrollY > window.innerHeight * 0.8); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);
  const top = () => {
    const ev = new Event("fx:top", { cancelable: true });
    if (!window.dispatchEvent(ev)) return; // the homepage handled it
    const l = (window as unknown as { __lenis?: { scrollTo: (y: number) => void } }).__lenis;
    if (l) l.scrollTo(0); else window.scrollTo({ top: 0, behavior: "smooth" });
    (document.getElementById("main") as HTMLElement | null)?.focus({ preventScroll: true });
  };
  return (
    <button type="button" className="btt lg" data-on={on || undefined} onClick={top} aria-label="Back to top" tabIndex={on ? 0 : -1}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
    </button>
  );
}
