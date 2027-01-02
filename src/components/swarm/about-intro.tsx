"use client";
import { withBasePath } from "@/lib/base-path";
import Link from "next/link";
import type React from "react";
import { useRef } from "react";
import { useAfterLoad } from "@/lib/after-load";

// Homepage "about me", after josesentis.com/about: the portrait arrives in vertical slices that slide
// and stretch into place (with a slight colour fringe), then drift with the cursor. Beside it, three
// keywords, four short facts and one button.
type P = { scene: number; rendered: number; isStatic: boolean; index: number };
const S = 14;
const OFF = Array.from({ length: S }, (_, i) => [((i * 37) % 11) - 5, 1 + ((i * 53) % 7) / 10, ((i * 29) % 9) - 4]);
const KW = ["Enterprise UX", "Fintech", "Design systems"];
const PTS = [["4.5+", "years designing products"], ["77 → 5", "tracking rules in a sample model"], ["Finalist", "MARKies 2026 with Citi"], ["Chennai", "open to remote"]];

export function AboutIntro({ scene, rendered, isStatic, index }: P) {
  const on = isStatic || rendered === index;
  const late = useAfterLoad();   // the portrait loads after the first screen
  const fig = useRef<HTMLElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = fig.current?.getBoundingClientRect(); if (!r) return;
    fig.current!.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  return (
    <section className="sw-scene ab-intro" data-scene={index} data-active={scene === index} data-rendered={on} aria-labelledby="ab-intro-h" onPointerMove={move}>
      <figure ref={fig} className="ab-fig" aria-label="Portrait of Abishek">
        {OFF.map(([o, s, d], i) => (
          <span key={i} style={{ "--i": i, "--o": `${o * 9}%`, "--s": s, "--d": d, backgroundImage: late ? `url(${withBasePath("/home/abishek-portrait.webp")})` : undefined, backgroundPosition: `${(i / (S - 1)) * 100}% 0` } as React.CSSProperties} />
        ))}
      </figure>
      <div className="ab-copy">
        <p className="mono label">03 · ABOUT ME</p>
        <h2 id="ab-intro-h" className="ab-kw">{KW.map((k, i) => <span key={k} style={{ "--k": i } as React.CSSProperties}>{k}</span>)}</h2>
        <dl className="ab-pts">{PTS.map(([v, l], i) => <div key={v} style={{ "--k": i } as React.CSSProperties}><dt>{v}</dt><dd className="mono">{l}</dd></div>)}</dl>
        <Link href="/about" className="btn lg lg-accent ab-more">More about me →</Link>
      </div>
    </section>
  );
}
