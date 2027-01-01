"use client";
// The homepage image hover (the picture melts back into its dot sketch around the cursor), on every page.
import { useEffect } from "react";
import { Liquid } from "@/components/swarm/liquid";

const SEL = "[data-liquid] img, .wk3-card > img, .cr-four img, .cr-pair img, .cr-gal img, .cr-udb img, .cr-phones img";
export function LiquidHover() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const html = document.documentElement;
    if (html.dataset.motion === "off" || html.dataset.recruiter === "on") return;
    const liquid = new Liquid();
    const over = (e: PointerEvent) => { const img = (e.target as Element).closest?.(SEL) as HTMLImageElement | null; if (img) { liquid.move(e.clientX, e.clientY); liquid.enter(img); } };
    const out = (e: PointerEvent) => { if ((e.target as Element).closest?.(SEL)) liquid.leave(); };
    const move = (e: PointerEvent) => liquid.move(e.clientX, e.clientY);
    document.addEventListener("pointerover", over); document.addEventListener("pointerout", out); addEventListener("pointermove", move, { passive: true });
    return () => { document.removeEventListener("pointerover", over); document.removeEventListener("pointerout", out); removeEventListener("pointermove", move); liquid.destroy(); };
  }, []);
  return null;
}
