"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flagships } from "@/content/home";
import { Frame } from "@/components/frame";
import { motionOn } from "@/lib/prefs";

// vandanar.design's pinned carousel, redrawn: each step de-renders the outgoing frame and renders the next.
export function Flagships() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    let ctx: gsap.Context | null = null;
    const build = () => {
      ctx?.revert(); ctx = null;
      const el = root.current;
      if (!el) return;
      el.dataset.pinned = "false";
      if (!motionOn() || window.matchMedia("(max-width: 900px)").matches) return;
      el.dataset.pinned = "true";
      ctx = gsap.context(() => {
        const slides = gsap.utils.toArray<HTMLElement>(".fl-slide", el);
        const fills = gsap.utils.toArray<HTMLElement>(".fl-tab i", el);
        const n = slides.length;
        gsap.set(slides, { autoAlpha: 0 }); gsap.set(slides[0], { autoAlpha: 1 });
        gsap.set(".fl-slide .frame-final", { clipPath: "inset(0 100% 0 0)" });
        gsap.set(slides[0].querySelector(".frame-final"), { clipPath: "inset(0 0% 0 0)" });
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: `+=${n * 100}%`, scrub: 1, pin: ".fl-pin",
          snap: { snapTo: 1 / (n - 1), duration: 0.5, ease: "power2.inOut" } } });
        slides.forEach((s, i) => {
          const img = s.querySelector(".frame img.frame-final"), tall = s.dataset.tall === "true";
          if (tall) tl.to(s.querySelectorAll(".frame img"), { objectPosition: "center 60%", ease: "none", duration: 1 }, i);
          tl.fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, i);
          if (i < n - 1) {
            const next = slides[i + 1];
            tl.to(img, { clipPath: "inset(0 0 0 100%)", duration: 0.35, ease: "power3.in" }, i + 0.65)
              .to(s.querySelectorAll(".fl-text > *"), { y: -24, autoAlpha: 0, duration: 0.25, stagger: 0.03 }, i + 0.65)
              .set(s, { autoAlpha: 0 }, i + 1)
              .set(next, { autoAlpha: 1 }, i + 1)
              .fromTo(next.querySelectorAll(".fl-text > *"), { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, stagger: 0.04, ease: "expo.out" }, i + 1)
              .fromTo(next.querySelector(".frame-final"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.45, ease: "power2.inOut" }, i + 1.05);
          }
        });
      }, el);
      ScrollTrigger.refresh();
    };
    build();
    const on = () => build();
    window.addEventListener("fx:prefs", on);
    return () => { window.removeEventListener("fx:prefs", on); ctx?.revert(); };
  }, []);

  return (
    <section ref={root} id="work" className="fl" data-grid="quiet" aria-labelledby="fl-title">
      <div className="fl-pin">
        <div className="fl-head">
          <h2 id="fl-title" className="mono label">03 · SELECTED WORK</h2>
          <ol className="fl-tabs mono" aria-hidden="true">
            {flagships.map((f) => <li key={f.n} className="fl-tab"><span>{f.n} {f.title.toUpperCase()}</span><i /></li>)}
          </ol>
        </div>
        <div className="fl-stage">
          {flagships.map((f) => (
            <article key={f.n} className="fl-slide" data-tall={f.tall ? "true" : "false"} aria-labelledby={`fl-${f.n}`}>
              <div className="fl-text">
                <p className="mono muted">{f.n} / 04 · {f.client.toUpperCase()}</p>
                <h3 id={`fl-${f.n}`} className="fl-title">{f.title}</h3>
                <p className="mono accent-ink">{f.kind.toUpperCase()}</p>
                <p className="fl-line">{f.line}</p>
                <ul className="chips">{f.chips.map((c) => <li key={c} className="mono">{c}</li>)}</ul>
                <a className="link" href={withBasePath(f.href)}>View case study →</a>
              </div>
              <a href={withBasePath(f.href)} className="fl-media" aria-label={`Open ${f.title} case study`}>
                <Frame src={f.image} alt={`${f.title}: ${f.kind}`} label={f.frame} ratio="16 / 10" fx={false} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
