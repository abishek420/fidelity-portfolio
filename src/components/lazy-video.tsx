"use client";
// A muted looping video that downloads nothing until it is needed: it starts loading when it comes near the screen
// (or when `on` turns true, for the homepage's fixed scenes), plays while visible and pauses when it leaves.
import { useEffect, useRef } from "react";

export function LazyVideo({ src, on, className, label }: { src: string; on?: boolean; className?: string; label?: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const load = () => { const el = v.current; if (el && !el.src) { el.src = src; el.load(); } };
  useEffect(() => {
    const html = document.documentElement;
    if (on === undefined || html.dataset.motion === "off" || html.dataset.recruiter === "on") {
      const el = v.current!;
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); el.play().catch(() => {}); } else el.pause(); }, { rootMargin: "300px 0px" });
      io.observe(el); return () => io.disconnect();
    }
    const el = v.current!;
    if (on) { load(); el.play().catch(() => {}); } else el.pause();
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  return <video ref={v} className={className} muted loop playsInline preload="none" aria-label={label} />;
}
