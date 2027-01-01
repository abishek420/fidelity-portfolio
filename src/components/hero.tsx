"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { site } from "@/content/site";
import { motionOn, whenBooted } from "@/lib/prefs";

const headline = ["I", "design", "complex", "products,", "and", "show", "the", "system", "behind", "them."];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fill = el.querySelector<HTMLElement>(".hero-fill");
    const sel = el.querySelector<HTMLElement>(".hero-sel");
    const words = el.querySelectorAll<HTMLElement>(".hero-headline .w");
    const st1 = el.querySelector<HTMLElement>(".hero-st1");
    const st2 = el.querySelector<HTMLElement>(".hero-st2");
    const finalState = () => {
      gsap.set(fill, { clipPath: "inset(-10% -2% -10% -2%)" });
      gsap.set(sel, { autoAlpha: 0 }); gsap.set(words, { yPercent: 0, autoAlpha: 1 });
      gsap.set(st1, { autoAlpha: 0 }); gsap.set(st2, { autoAlpha: 1 });
      el.dataset.rendered = "true";
    };
    if (!motionOn()) { finalState(); return; }
    gsap.set(words, { yPercent: 110, autoAlpha: 0 });
    let tl: gsap.core.Timeline | null = null;
    const stop = whenBooted(() => {
      tl = gsap.timeline({ delay: 0.15, onComplete: () => { el.dataset.rendered = "true"; } })
        .to(words, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: "expo.out", stagger: 0.05 }, 0)
        .to(fill, { clipPath: "inset(-10% -2% -10% -2%)", duration: 1.1, ease: "power2.inOut" }, 0.5)
        .to(sel, { autoAlpha: 0, scale: 1.04, duration: 0.4, ease: "power3.in" }, 1.45)
        .to(st1, { autoAlpha: 0, duration: 0.3 }, 1.5)
        .to(st2, { autoAlpha: 1, duration: 0.3 }, 1.6);
    });
    return () => { stop(); tl?.kill(); };
  }, []);

  return (
    <section ref={root} className="hero" data-grid="bend" aria-labelledby="hero-title">
      <p className="mono label hero-frame">01 · ▢ FRAME / HERO / 1440 · <span className="accent-ink hero-status"><span className="hero-st1">RENDERING 62%</span><span className="hero-st2">RENDERED 100%</span></span></p>
      <div className="hero-name-wrap">
        <div className="hero-redline" aria-hidden="true"><i /><b /><span className="mono">H1 · {site.name.toUpperCase()} · 0.86 / −5%</span><b /><i /></div>
        <h1 id="hero-title" className="hero-name">
          <span className="hero-outline" aria-hidden="true">{site.name}</span>
          <span className="hero-fill">{site.name}</span>
          <span className="hero-sel" aria-hidden="true"><i /><i /><i /><i /><span className="mono">WIREFRAME · FILL 0%</span></span>
        </h1>
      </div>
      <p className="hero-headline">
        {headline.map((w, i) => (
          <span key={i}><span className="wm"><span className={w === "system" ? "w serif" : "w"}>{w}</span></span>{i < headline.length - 1 ? " " : ""}</span>
        ))}
      </p>
      <dl className="hero-meta">
        <div><dt className="mono">ROLE</dt><dd>{site.role}</dd></div>
        <div><dt className="mono">EXPERIENCE</dt><dd>4.5+ years</dd></div>
        <div><dt className="mono">FOCUS</dt><dd>Enterprise UX, SaaS, digital banking</dd></div>
        <div><dt className="mono">RECOGNITION</dt><dd>MARKies 2026 finalist</dd></div>
      </dl>
      <a href="#work" className="mono hero-scroll">SCROLL TO RENDER ↓</a>
    </section>
  );
}
