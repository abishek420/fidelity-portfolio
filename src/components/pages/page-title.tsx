"use client";
// Big page titles: letters rise one by one out of a mask, then a thin rule draws under them.
import type React from "react";
import { useEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(SplitText, ScrollTrigger);

export function PageTitle({ kicker, children, aside }: { kicker: string; children: string; aside?: ReactNode }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = h.current; if (!el || document.documentElement.dataset.motion === "off") return;
    const split = SplitText.create(el, { type: "chars", mask: "chars" });
    const tl = gsap.timeline({ delay: 0.55 });
    tl.from(split.chars, { yPercent: 115, rotate: 6, duration: 1, ease: "expo.out", stagger: 0.045 })
      .from(".pt-rule", { scaleX: 0, transformOrigin: "left", duration: 1.1, ease: "power3.inOut" }, "<0.2")
      .from(".pt-kicker, .pt-aside", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.08 }, "<0.3");
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts.ready.then(refresh);
    const ids = [700, 1600, 3000].map((t) => window.setTimeout(refresh, t));
    document.querySelectorAll("img").forEach((im) => { if (!im.complete) im.addEventListener("load", refresh, { once: true }); });
    return () => { tl.kill(); split.revert(); window.removeEventListener("load", refresh); ids.forEach(clearTimeout); };
  }, []);
  return (
    <header className="pt">
      <p className="mono pt-kicker">{kicker}</p>
      <div className="pt-row">
        <h1 ref={h} className="pt-h" style={{ "--len": children.length } as React.CSSProperties}>{children}</h1>
        {aside ? <div className="pt-aside">{aside}</div> : null}
      </div>
      <i className="pt-rule" aria-hidden="true" />
    </header>
  );
}
