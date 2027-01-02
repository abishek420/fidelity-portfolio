"use client";
import { withBasePath } from "@/lib/base-path";
import Link from "next/link";
// About, after psychoactive.co.nz/about: a huge staggered title over smoke, a paragraph that lights
// up as you read, who I've worked with, a definition card, story + numbers, career, ethos, skills, FAQ.
import type React from "react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { LitText, useReveal } from "./fx";
import { skills, howIWork } from "@/content/pages";
import { site } from "@/content/site";
import { scramble } from "@/lib/scramble";
import { tick, setSound, soundOn } from "@/lib/sfx";
import { Smoke } from "./smoke";
import { HowDrum } from "./how-drum";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(SplitText, ScrollTrigger);

const CLIENTS = [["Citi", withBasePath("/hero/clients/Citi.webp")], ["ViewQwest", withBasePath("/hero/clients/Viewquest.webp")], ["Xerago", withBasePath("/hero/clients/Xerago.webp")], ["QIIB", withBasePath("/hero/clients/QIIB.webp")], ["Lyca", withBasePath("/hero/clients/Lyca.webp")], ["Ujjivan", withBasePath("/hero/clients/Ujjivan.webp")], ["Lakmē Academy", withBasePath("/hero/clients/Lakme.webp")], ["Velammal", withBasePath("/hero/clients/Velammal.webp")]] as const;
type Ch = { t: string; when: string; big: string; pts: string[]; stat?: [string, string] };
const CHAPTERS: Ch[] = [
  { t: "Where I started", when: "2017 — 2021", big: "I learned to build before I designed.", pts: ["Computer Science degree, Madha Engineering College", "Learned how software is built, end to end", "Learned what makes a design easy — or hard — to build"] },
  { t: "The switch", when: "2021 — 2024", big: "From writing code to designing the experience.", pts: ["Web developer → UI/UX designer at RVM Digital", "Redesigned online shopping journeys"], stat: ["+33%", "purchase uplift my checkout UX contributed to"] },
  { t: "Design + build", when: "2024 — 2025", big: "Designing screens and shipping them, side by side.", pts: ["UI designer and web developer at GNXTACE", "Responsive products for real clients"] },
  { t: "What I do now", when: "2025 — today", big: "Big, complex products — made simple.", pts: ["Media Optimizer: one guided flow for a messy enterprise task", "Universal Asset: a Figma plugin for 15 stock libraries", "Banking work for Citi and QIIB; a MARKies 2026 finalist"], stat: ["77 → 5", "tracking rules, consolidated in a sample implementation"] },
  { t: "What's next", when: "2026 →", big: "A senior product design role on a team that ships.", pts: ["Enterprise tools, fintech, platforms", "Based in Chennai · open to remote and relocation"] },
];
const FAQ = [
  ["What roles are you looking for?", "Senior product designer roles on complex products: enterprise tools, fintech and banking, internal platforms, design systems."],
  ["Where are you based? Remote?", "Chennai, India. Open to remote, hybrid, and relocation for the right team."],
  ["What does your process look like?", "Frame the problem, map the complexity into flows and states, explore several directions, shape a reusable system, validate against real requirements, then hand off documented and build-ready."],
  ["Can you work with developers?", "I started as a front-end developer, so I design with states, edge cases and build constraints in mind, and I can prototype in code when it helps."],
  ["Which tools do you use?", "Figma and FigJam daily; Photoshop and Illustrator for campaign work; HTML, CSS and JavaScript; AI tools like ChatGPT and Claude for research and prototyping."],
] as const;

function Faq() {
  const [open, setOpen] = useState(-1);
  const ans = useRef<(HTMLParagraphElement | null)[]>([]);
  return (
    <ul className="ab2-faq">
      {FAQ.map(([q, a], i) => (
        <li key={q} data-open={open === i} data-rv>
          <button type="button" aria-expanded={open === i} onClick={() => { const n = open === i ? -1 : i; setOpen(n); tick(1); if (n === i) requestAnimationFrame(() => ans.current[i] && scramble(ans.current[i]!, a, 700)); }}>
            <span className="mono">0{i + 1}</span><span>{q}</span><i aria-hidden="true" />
          </button>
          <div className="ab2-ans"><div><p ref={(el) => { ans.current[i] = el; }}>{a}</p></div></div>
        </li>
      ))}
    </ul>
  );
}

export function AboutPage() {
  const root = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState(0);
  useReveal(root);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAct(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-45% 0px -45% 0px" });
    root.current!.querySelectorAll(".ab2-ch").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.motion === "off" || html.dataset.recruiter === "on") return;
    const hero = root.current!.querySelector<HTMLElement>(".ab2-hero")!;
    const lines = hero.querySelectorAll<HTMLElement>(".ab2-h > span");
    const split = SplitText.create(lines, { type: "chars" });
    // letters arrive out of the smoke: scattered, blurred and scaled, then lock into place (with ticks)
    const tl = gsap.timeline({ delay: 0.45 });
    tl.from(split.chars, { opacity: 0, filter: "blur(18px)", scale: 1.8, x: () => gsap.utils.random(-120, 120), y: () => gsap.utils.random(-80, 80), rotate: () => gsap.utils.random(-25, 25),
      duration: 1.5, ease: "expo.out", stagger: { each: 0.05, from: "random" }, onStart: () => { for (let i = 0; i < 8; i++) setTimeout(() => tick(0.7 + i * 0.12), i * 90); } })
      .from(".ab2-sub > *", { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.1 }, "-=0.7");
    // the title leans toward the cursor
    const qx = gsap.quickTo(".ab2-h", "rotationY", { duration: 1, ease: "power3" }), qy = gsap.quickTo(".ab2-h", "rotationX", { duration: 1, ease: "power3" });
    const lean = (e: PointerEvent) => { qx((e.clientX / innerWidth - 0.5) * 10); qy(-(e.clientY / innerHeight - 0.5) * 8); };
    addEventListener("pointermove", lean, { passive: true });
    // on scroll the two lines slide apart and the smoke clears into the story
    const st = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
    st.to(lines[0], { xPercent: -22, ease: "none" }, 0).to(lines[1], { xPercent: 18, ease: "none" }, 0)
      .to(".ab2-h", { autoAlpha: 0.15, ease: "none" }, 0).to(".smoke", { opacity: 0, scale: 1.15, ease: "none" }, 0);
    return () => { tl.kill(); st.scrollTrigger?.kill(); st.kill(); removeEventListener("pointermove", lean); split.revert(); };
  }, []);

  return (
    <div ref={root} className="pg ab2">
      <section className="ab2-hero">
        <Smoke />
        <h1 className="ab2-h"><span>Product</span><span className="serif">designer.</span></h1>
        <div className="ab2-sub">
          <p className="mono">ABISHEK · CHENNAI, INDIA</p>
          <p>Enterprise UX, fintech and design systems. Calm interfaces for complicated work.</p>
          <button type="button" className="mono ab2-snd" onClick={() => { setSound(!soundOn()); tick(1.3); }}>♪ SOUND FOR THE FULL INTRO</button>
        </div>
      </section>

      <section className="ab2-intro">
        <p className="mono label" data-scr>01 · IN ONE LINE</p>
        <LitText className="ab2-lit" strong={["clear", "simple", "trust"]}
          text="I take big, complicated products and make them clear, simple and easy to trust — for the people who use them and the teams who build them." />
      </section>

      <section className="ab2-story" aria-label="My story">
        <ol className="ab2-rail mono" aria-hidden="true">
          {CHAPTERS.map((c, i) => <li key={c.t} data-on={act === i}><span>0{i + 1}</span>{c.t}</li>)}
          <i style={{ "--p": (act + 1) / CHAPTERS.length } as React.CSSProperties} />
        </ol>
        <div className="ab2-chapters">
          {CHAPTERS.map((c, i) => (
            <article key={c.t} className="ab2-ch" data-i={i}>
              <p className="mono ab2-when" data-rv>CHAPTER 0{i + 1} · {c.when}</p>
              <h2 data-rv>{c.big}</h2>
              <ul>{c.pts.map((p, j) => <li key={p} data-rv style={{ "--k": j + 1 } as React.CSSProperties}>{p}</li>)}</ul>
              {c.stat ? <p className="ab2-stat" data-rv><b>{c.stat[0]}</b><span className="mono">{c.stat[1]}</span></p> : null}
              {i === CHAPTERS.length - 1 ? <div className="ab2-ctas" data-rv><a className="btn lg lg-accent" href={`mailto:${site.email}`}>Email me</a><Link className="btn lg" href="/work">See the work →</Link></div> : null}
            </article>
          ))}
        </div>
      </section>

      <section className="ab2-clients" aria-label="Brands I've designed for">
        <p className="mono label" data-scr>02 · DESIGNED FOR</p>
        <ul>{CLIENTS.map(([n, s], k) => <li key={n} data-rv data-tall={n === "QIIB" || n === "Velammal" || undefined} style={{ "--k": k } as React.CSSProperties}><img src={s} alt={n} /></li>)}</ul>
      </section>

      <section className="ab2-ethos">
        <div className="ab2-ethos-pin">
        <div className="ab2-ethos-head">
          <p className="mono label" data-scr>03 · HOW I WORK</p>
          <h2>How I <span className="serif">work.</span></h2>
        </div>
        <HowDrum items={howIWork} />
        </div>
      </section>

      <section className="ab2-skills">
        <p className="mono label" data-scr>04 · TOOLKIT</p>
        <div>
          {skills.map(([g, list]) => (
            <div key={g} data-rv><h3 className="mono">{g}</h3><ul>{list.map((s) => <li key={s}>{s}</li>)}</ul></div>
          ))}
        </div>
      </section>

      <section className="ab2-faq-wrap">
        <div>
          <p className="mono label" data-scr>05 · FAQ</p>
          <h2>The basics, <span className="serif">answered.</span></h2>
          <a className="btn lg lg-accent" href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <Faq />
      </section>
    </div>
  );
}
