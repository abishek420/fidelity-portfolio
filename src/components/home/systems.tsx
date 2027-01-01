"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { systemTiles } from "@/content/home";
import { motionOn } from "@/lib/prefs";

// ennisz.com's idea in Fidelity's language: dots assemble into the real Citi HK components, which then render.
export function Systems() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    let ctx: gsap.Context | null = null;
    const build = () => {
      ctx?.revert(); ctx = null;
      const el = root.current;
      if (!el || !motionOn() || window.matchMedia("(max-width: 900px)").matches) return;
      ctx = gsap.context(() => {
        const tiles = gsap.utils.toArray<HTMLElement>(".sys-tile", el);
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "+=180%", scrub: 1, pin: ".sys-pin" } });
        tiles.forEach((t) => {
          tl.fromTo(t, { x: gsap.utils.random(-260, 260), y: gsap.utils.random(-220, 220), scale: 0.06, borderRadius: "50%", backgroundColor: "var(--fg)" },
            { x: 0, y: 0, scale: 1, borderRadius: "0%", backgroundColor: "transparent", ease: "power3.out", duration: 1 }, gsap.utils.random(0, 0.35));
        });
        tl.fromTo(".sys-tile img", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", duration: 0.8, stagger: 0.04 }, 1.1);
        tl.fromTo(".sys-n", { textContent: 12 }, { textContent: 53, snap: { textContent: 1 }, ease: "none", duration: 1 }, 1.1);
        tl.to({}, { duration: 0.3 });
      }, el);
      ScrollTrigger.refresh();
    };
    build();
    const on = () => build();
    window.addEventListener("fx:prefs", on);
    return () => { window.removeEventListener("fx:prefs", on); ctx?.revert(); };
  }, []);

  return (
    <section ref={root} className="sys" data-grid="assemble" aria-labelledby="sys-title">
      <div className="sys-pin">
        <div className="sys-copy">
          <p className="mono label">02 · THE SYSTEM</p>
          <h2 id="sys-title" className="h2">A system,<br />not <span className="serif">screens.</span></h2>
          <p className="sys-line"><span className="sys-n">53</span> components across 11 families carry every Citi Hong Kong journey, from Citigold to card offers.</p>
        </div>
        <div className="sys-grid" aria-hidden="true">
          {systemTiles.map((src) => (
            <div key={src} className="sys-tile"><img src={src} alt="" loading="lazy" decoding="async" /></div>
          ))}
        </div>
      </div>
    </section>
  );
}
