"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionOn } from "@/lib/prefs";

type Item = { title: string; tag: string; image: string; href: string };

// eugenetkv.com's reel, sideways: the strip moves with the scroll; the frame nearest the centre renders.
export function CreativeStrip({ items }: { items: Item[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let ctx: gsap.Context | null = null;
    const build = () => {
      ctx?.revert(); ctx = null;
      const el = wrap.current;
      if (!el || !motionOn() || window.matchMedia("(max-width: 900px)").matches) return;
      ctx = gsap.context(() => {
        const track = el.querySelector<HTMLElement>(".cs-track")!;
        const cards = gsap.utils.toArray<HTMLElement>(".cs-card", el);
        const dist = () => track.scrollWidth - el.clientWidth;
        gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: el, start: "center center", end: () => `+=${dist()}`, scrub: 1, pin: true, invalidateOnRefresh: true,
          onUpdate: () => {
            const mid = window.innerWidth / 2;
            cards.forEach((c) => { const r = c.getBoundingClientRect(); c.dataset.center = String(Math.abs(r.left + r.width / 2 - mid) < r.width * 0.6); });
          } } });
      }, el);
      ScrollTrigger.refresh();
    };
    build();
    const on = () => build();
    window.addEventListener("fx:prefs", on);
    return () => { window.removeEventListener("fx:prefs", on); ctx?.revert(); };
  }, []);
  return (
    <div ref={wrap} className="cs">
      <ul className="cs-track">
        {items.map((c, i) => (
          <li key={c.title} className="cs-card" data-center={i === 0}>
            <a href={withBasePath(c.href)}>
              <img src={c.image} alt={`${c.title}, ${c.tag}`} loading="lazy" />
              <span className="mono"><b>{c.title}</b> · {c.tag.toUpperCase()}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
