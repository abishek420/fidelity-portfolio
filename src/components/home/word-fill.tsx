"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionOn } from "@/lib/prefs";

// vandanar.design's scroll-filled paragraph: words go from faint to full as you read down.
export function WordFill({ text }: { text: string }) {
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!el.current || !motionOn()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".wf-w", { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el.current, start: "top 80%", end: "bottom 45%", scrub: true } });
    }, el);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);
  return (
    <p ref={el} className="word-fill">
      {text.split(" ").map((w, i) => <span key={i} className="wf-w">{w} </span>)}
    </p>
  );
}
