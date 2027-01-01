"use client";
// Creative hero: the word CREATIVE condenses out of orange vapour (our Vapor Type build), then stays still;
// hovering stirs it into mist that settles back.
import { useEffect, useRef } from "react";
import { VaporType } from "./vapor-type";

export function CreativeHero() {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = h.current, html = document.documentElement;
    if (!el || html.dataset.motion === "off" || html.dataset.recruiter === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const v = new VaporType(el, { mode: "once", delay: 500, vapor: "rgb(255,77,28)", maxGrains: 26000 });
    if (!v.ok) { v.destroy(); return; }
    return () => v.destroy();
  }, []);
  return (
    <header className="crh crh-vapor">
      <h1 ref={h} className="crh-word">Creative</h1>
      <div className="crh-sub">
        <p className="mono">CAMPAIGNS · EDM · SOCIAL · OOH</p>
        <p>Four campaign stories. Each one: the idea, then the work.</p>
        <p className="mono">SCROLL ↓</p>
      </div>
    </header>
  );
}
