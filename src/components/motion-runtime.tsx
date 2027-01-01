"use client";
// One place that owns smooth scroll and the shared motion verbs, so every section moves the same way.
// Verbs are applied by attribute: data-fx="rise" | "lines" | "draw" | "render" | "assemble", data-count.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { motionOn } from "@/lib/prefs";

gsap.registerPlugin(ScrollTrigger, SplitText);

export function MotionRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    let lenis: Lenis | null = null;
    let ctx: gsap.Context | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);

    const setup = () => {
      ctx?.revert(); ctx = null;
      lenis?.destroy(); lenis = null;
      gsap.ticker.remove(tick);
      if (!motionOn()) {
        root.dataset.fxReady = "static";
        ScrollTrigger.refresh();
        return;
      }
      // The reel drives its own camera from native scroll, so it opts out of smooth scrolling.
      if (!document.querySelector("[data-own-scroll]")) {
        lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
        (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }
      root.dataset.fxReady = "on";

      ctx = gsap.context(() => {
        const at = (el: Element) => ({ trigger: el, start: "top 82%", once: true });
        gsap.utils.toArray<HTMLElement>("[data-fx='rise']").forEach((el) => {
          gsap.from(el, { y: 32, autoAlpha: 0, duration: 0.8, ease: "expo.out", delay: Number(el.dataset.delay || 0), scrollTrigger: at(el) });
        });
        gsap.utils.toArray<HTMLElement>("[data-fx='lines']").forEach((el) => {
          const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "fx-line" });
          gsap.from(split.lines, { yPercent: 110, duration: 0.7, ease: "expo.out", stagger: 0.05, scrollTrigger: at(el) });
        });
        gsap.utils.toArray<HTMLElement>("[data-fx='draw']").forEach((el) => {
          gsap.from(el, { scaleX: 0, transformOrigin: "left center", duration: 0.9, ease: "power2.inOut", scrollTrigger: at(el) });
        });
        gsap.utils.toArray<HTMLElement>("[data-fx='render']").forEach((el) => {
          const fin = el.querySelector(".frame-final");
          if (fin) gsap.fromTo(fin, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power2.inOut", delay: 0.2, scrollTrigger: at(el) });
        });
        gsap.utils.toArray<HTMLElement>("[data-fx='assemble']").forEach((el) => {
          gsap.from(el.children, { scale: 0.2, autoAlpha: 0, y: () => gsap.utils.random(-40, 40), duration: 0.9, ease: "power3.out", stagger: { each: 0.04, from: "random" }, scrollTrigger: at(el) });
        });
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = Number(el.dataset.count), o = { v: Math.round(end / 2) };
          gsap.to(o, { v: end, duration: 1.2, ease: "power2.out", scrollTrigger: at(el), onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
        });
        // The closing drain: columns retract and the dots fade as the page ends.
        const end = document.querySelector("[data-drain]");
        if (end) ScrollTrigger.create({ trigger: end, start: "top 60%", end: "bottom bottom", scrub: true,
          onUpdate: (s) => root.style.setProperty("--drain", s.progress.toFixed(3)),
          onLeaveBack: () => root.style.setProperty("--drain", "0") });
        // Each section names the living grid's state while it is on screen.
        gsap.utils.toArray<HTMLElement>("[data-grid]").forEach((el) => {
          ScrollTrigger.create({ trigger: el, start: "top 50%", end: "bottom 50%",
            onToggle: (s) => { if (s.isActive) root.dataset.gridState = el.dataset.grid; } });
        });
      });
      window.dispatchEvent(new Event("fx:ready"));
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    setup();
    const onPrefs = (e: Event) => { const k = (e as CustomEvent).detail?.key; if (k === "motion" || k === "recruiter") setup(); };
    window.addEventListener("fx:prefs", onPrefs);
    return () => { window.removeEventListener("fx:prefs", onPrefs); ctx?.revert(); lenis?.destroy(); gsap.ticker.remove(tick); };
  }, [pathname]);

  return null;
}
