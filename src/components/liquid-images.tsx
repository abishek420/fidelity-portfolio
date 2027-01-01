"use client";
// Mounts the site-wide liquid image hover (liquid-hover.ts) on desktops with a mouse, motion on, not recruiter mode.
// It follows the motion / recruiter switches live.
import { useEffect } from "react";
import { LiquidHover } from "./liquid-hover";

export function LiquidImages() {
  useEffect(() => {
    let l: LiquidHover | null = null;
    const sync = () => {
      const html = document.documentElement;
      const want = html.dataset.motion !== "off" && html.dataset.recruiter !== "on" && innerWidth >= 760 && matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (want && !l) { l = new LiquidHover(); if (!l.ok) { l.destroy(); l = null; } }
      else if (!want && l) { l.destroy(); l = null; }
    };
    const t = window.setTimeout(sync, 1200);                                     // after first paint, off the critical path
    const mo = new MutationObserver(sync); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion", "data-recruiter"] });
    addEventListener("resize", sync);
    return () => { clearTimeout(t); mo.disconnect(); removeEventListener("resize", sync); l?.destroy(); };
  }, []);
  return null;
}
