"use client";
// Shared page motion: reveal-on-view, scroll-lit text, decode-on-view labels.
import type React from "react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scramble } from "@/lib/scramble";
gsap.registerPlugin(ScrollTrigger);

const still = () => document.documentElement.dataset.motion === "off" || document.documentElement.dataset.recruiter === "on";

/** Marks [data-rv] children as data-in when they enter; [data-scr] text decodes once. */
export function useReveal(root: React.RefObject<HTMLElement | null>, dep?: unknown) {
  useEffect(() => {
    const el = root.current; if (!el) return;
    const items = el.querySelectorAll<HTMLElement>("[data-rv]:not([data-in]), [data-scr]:not([data-in])");
    if (still()) { items.forEach((i) => (i.dataset.in = "true")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const t = e.target as HTMLElement; t.dataset.in = "true";
      if (t.dataset.scr !== undefined) scramble(t, undefined, 640);
      io.unobserve(t);
    }), { rootMargin: "0px 0px -12% 0px" });
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [root, dep]);
}

/** A paragraph whose words light up as it scrolls through the screen. */
export function LitText({ text, className = "", strong = [] }: { text: string; className?: string; strong?: string[] }) {
  const p = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = p.current; if (!el) return;
    const ws = el.querySelectorAll("span");
    if (still()) { ws.forEach((w) => w.classList.add("on")); return; }
    const st = ScrollTrigger.create({ trigger: el, start: "top 82%", end: "bottom 45%", scrub: true,
      onUpdate: (s) => { const n = Math.round(s.progress * ws.length); ws.forEach((w, i) => w.classList.toggle("on", i < n)); } });
    return () => st.kill();
  }, []);
  const S = new Set(strong);
  return <p ref={p} className={`lit ${className}`}>{text.split(" ").map((w, k) => <span key={k} data-strong={S.has(w.replace(/[.,]$/, "")) || undefined}>{w} </span>)}</p>;
}

/** Land exactly on #section when arriving from another page: re-aim while images above it load, stop if the visitor scrolls. */
export function useHashLanding() {
  useEffect(() => {
    let stop = false; const ids: number[] = [];
    const aim = () => {
      const id = decodeURIComponent(location.hash.slice(1)); if (!id || stop) return;
      const el = document.getElementById(id); if (!el) return;
      const y = el.getBoundingClientRect().top + scrollY - 24;
      const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (l) l.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    };
    const halt = () => { stop = true; };
    const run = () => { stop = false; [60, 250, 600, 1100, 1700, 2500].forEach((t) => ids.push(window.setTimeout(aim, t))); };
    run();
    addEventListener("hashchange", run); addEventListener("wheel", halt, { passive: true }); addEventListener("touchmove", halt, { passive: true }); addEventListener("keydown", halt);
    return () => { ids.forEach(clearTimeout); removeEventListener("hashchange", run); removeEventListener("wheel", halt); removeEventListener("touchmove", halt); removeEventListener("keydown", halt); };
  }, []);
}
