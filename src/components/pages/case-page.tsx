"use client";
import { withBasePath } from "@/lib/base-path";
// One template for every case study: a title that breaks in, the problem in one line, the key facts, one big
// number, then the work — page previews you open and scroll yourself, slides, live embeds — and the next case.
import type React from "react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Block, Case, Page } from "@/content/cases";
import { useReveal } from "./fx";
import { LazyVideo } from "@/components/lazy-video";
import { HEROES, STILL } from "./case-heroes";
import { VaporType } from "./vapor-type";
import { DissolveSlides } from "./dissolve-slides";
import { libs } from "@/content/libs";
import { tick } from "@/lib/sfx";
import { Pic } from "@/components/pic";
gsap.registerPlugin(SplitText, ScrollTrigger);
const k = (i: number) => ({ "--k": i }) as React.CSSProperties;

function PageViewer({ pg, onClose }: { pg: Page; onClose: () => void }) {
  const [mob, setMob] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.documentElement.style.overflow = "hidden"; box.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => { removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
  }, [onClose]);
  useEffect(() => { box.current?.scrollTo(0, 0); }, [mob]);
  return createPortal(
    <div className="cr-view cs-view" role="dialog" aria-modal="true" aria-label={pg.t} onClick={onClose}>
      <div className="cr-view-bar mono" onClick={(e) => e.stopPropagation()}>
        <span>{pg.t} · SCROLL TO READ</span>
        <span className="cs-view-tools">
          {pg.m ? <span className="cs-seg" role="group" aria-label="Device"><button type="button" aria-pressed={!mob} onClick={() => setMob(false)}>Desktop</button><button type="button" aria-pressed={mob} onClick={() => setMob(true)}>Mobile</button></span> : null}
          <button type="button" className="btn lg" onClick={onClose}>Close ✕</button>
        </span>
      </div>
      <div ref={box} className="cr-view-scroll" data-mob={mob} tabIndex={-1} data-lenis-prevent onClick={(e) => e.stopPropagation()}><img src={mob && pg.m ? pg.m : pg.d} alt={`${pg.t} — full page design`} /></div>
    </div>, document.body);
}

function NextCase({ next }: { next: Case }) {
  const run = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null);
  const router = useRouter(); const went = useRef(false);
  useEffect(() => {
    const el = run.current!; let raf = 0;
    const tick2 = () => {
      const len = el.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, (scrollY - el.offsetTop) / Math.max(1, len)));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      el.style.setProperty("--p", String(p));
      if (p >= 0.995 && !went.current && len > innerHeight * 0.4 && document.documentElement.dataset.recruiter !== "on" && document.documentElement.dataset.motion !== "off") { went.current = true; router.push(`/work/${next.slug}`); }
      raf = requestAnimationFrame(tick2);
    };
    raf = requestAnimationFrame(tick2); return () => cancelAnimationFrame(raf);
  }, [next.slug, router]);
  const words = `${next.title} · `.repeat(4);
  return (
    <section ref={run} className="nx-run" aria-label={`Next: ${next.title}`}>
      <div className="nx-stage">
        <p className="mono nx-label">NEXT · {next.type.toUpperCase()}</p>
        <div className="nx-marquee" aria-hidden="true"><span>{words}</span><span>{words}</span></div>
        <Link href={`/work/${next.slug}`} className="nx-card" style={{ aspectRatio: String(next.heroA) }}><Pic src={next.hero} alt={`${next.title} — preview`} /></Link>
        <div className="nx-foot">
          <span className="mono">KEEP SCROLLING TO OPEN</span>
          <span className="nx-bar"><span ref={bar} /></span>
          <Link href={`/work/${next.slug}`} className="btn lg lg-accent">Open now →</Link>
        </div>
        <p className="mono nx-small"><Link href="/work">All work</Link><Link href="/contact">Let’s talk</Link></p>
      </div>
    </section>
  );
}

function Head({ b }: { b: { n: string; h: string; p?: string } }) {
  return <div className="cs-bh" data-rv><span className="mono">{b.n}</span><h2>{b.h}</h2>{b.p ? <p>{b.p}</p> : null}</div>;
}

function Library({ lib }: { lib: string }) {
  const fams = libs[lib] || [];
  const [f, setF] = useState(0), [v, setV] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const fam = fams[f], cur = fam?.v[v];
  const go = (nf: number, nv: number) => {
    const el = stage.current?.querySelector("img");
    const swap = () => { setF(nf); setV(nv); tick(1.1); };
    if (!el || document.documentElement.dataset.motion === "off") return swap();
    gsap.to(el, { opacity: 0, y: -14, scale: 0.98, duration: 0.22, ease: "power2.in", onComplete: () => { swap(); requestAnimationFrame(() => { const n = stage.current?.querySelector("img"); if (n) gsap.fromTo(n, { opacity: 0, y: 18, scale: 1.02 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" }); }); } });
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (!stage.current?.matches(":hover")) return; if (e.key === "ArrowRight") go(f, (v + 1) % fam.v.length); if (e.key === "ArrowLeft") go(f, (v - 1 + fam.v.length) % fam.v.length); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  });
  if (!fam || !cur) return null;
  return (
    <div className="lib" data-rv>
      <ol className="lib-fams" role="tablist" aria-label="Component families">
        {fams.map((x, i) => <li key={x.t}><button type="button" role="tab" aria-selected={i === f} onClick={() => i !== f && go(i, 0)}><span className="mono">{String(i + 1).padStart(2, "0")}</span>{x.t}<i className="mono">{x.v.length}</i></button></li>)}
      </ol>
      <div className="lib-main">
        <div className="lib-head"><div><b>{fam.t}</b><p>{fam.d}</p></div>
          <div className="lib-ctrl"><button type="button" className="btn lg" aria-label="Previous variant" onClick={() => go(f, (v - 1 + fam.v.length) % fam.v.length)}>←</button><span className="mono">{String(v + 1).padStart(2, "0")} / {String(fam.v.length).padStart(2, "0")}</span><button type="button" className="btn lg" aria-label="Next variant" onClick={() => go(f, (v + 1) % fam.v.length)}>→</button></div></div>
        <div ref={stage} className="lib-stage" data-lenis-prevent><img src={cur[0]} width={cur[1]} height={cur[2]} alt={`${fam.t} — ${cur[3]}`} /></div>
        <p className="mono lib-name">{cur[3]}</p>
        <div className="lib-dots">{fam.v.map((x, i) => <button key={x[0]} type="button" aria-label={`Variant ${i + 1}`} aria-pressed={i === v} onClick={() => go(f, i)} />)}</div>
      </div>
    </div>
  );
}

function BlockView({ b, open }: { b: Block; open: (p: Page) => void }) {
  if (b.k === "pages") return (
    <section className="cs-block"><Head b={b} />
      <ul className="cs-pages">{b.items.map((p, i) => (
        <li key={p.d} data-rv style={k(i % 3)}>
          <button type="button" onClick={() => open(p)} aria-label={`Open ${p.t}`}>
            <span className="cs-thumb"><img src={p.d.replace("-d.webp", "-t.webp")} alt="" loading="lazy" width={1200} height={750} /><span className="btn lg lg-accent">Open page ↗</span></span>
            <span className="mono">{String(i + 1).padStart(2, "0")} · {p.e.toUpperCase()}{p.m ? " · DESKTOP + MOBILE" : ""}</span><b>{p.t}</b>
          </button>
        </li>))}</ul>
    </section>);
  if (b.k === "slides") return (
    <section className="cs-block"><Head b={b} />
      <div className="cs-slides">{b.items.map((s, i) => <Pic key={s} src={s} alt={`Slide ${i + 1}`} loading={i < 1 ? "eager" : "lazy"} data-rv />)}</div>
    </section>);
  if (b.k === "embed") return (
    <section className="cs-block"><Head b={b} />
      <div className={`cs-embed${b.tall ? " tall" : ""}${b.src.startsWith("http") ? " ext" : ""}`} data-rv><iframe src={b.src} title={b.h} loading="lazy" allowFullScreen /></div>
      {b.src.startsWith("http") && b.open ? <a className="cs-poster" href={b.open} target="_blank" rel="noreferrer"><img src={b.poster || withBasePath("/home/mo.webp")} alt="" /><span className="btn lg lg-accent">Open the case study ↗</span><span className="mono">Best viewed full screen · {b.count || "interactive"}</span></a> : null}
      {b.open ? <a className="btn lg lg-accent cs-open" href={b.open} target="_blank" rel="noreferrer">Open full screen ↗</a> : null}
    </section>);
  if (b.k === "compare") return (
    <section className="cs-block"><Head b={b} />
      <div className="cs-compare">
        <figure data-rv><Pic src={b.before} alt="Before" loading="lazy" /><figcaption className="mono">BEFORE</figcaption></figure>
        <figure data-rv style={k(1)}><LazyVideo src={b.after} label="After the redesign" /><figcaption className="mono">AFTER</figcaption></figure>
      </div>
    </section>);
  if (b.k === "library") return <section className="cs-block"><Head b={b} /><Library lib={b.lib} /></section>;
  if (b.k === "dissolve") return <section className="cs-block cs-dz"><Head b={b} /><DissolveSlides items={b.items} names={b.names} /></section>;
  return (
    <section className="cs-block"><Head b={b} />
      <ol className="cs-chips">{b.items.map(([t, d], i) => <li key={t} data-rv style={k(i % 4)}><span className="mono">{String(i + 1).padStart(2, "0")}</span><b>{t}</b><span>{d}</span></li>)}</ol>
    </section>);
}

export function CasePage({ c, next }: { c: Case; next: Case }) {
  const root = useRef<HTMLDivElement>(null);
  const [pg, setPg] = useState<Page | null>(null);
  const Hero = HEROES[c.slug];
  useReveal(root);
  // the four title-led heroes: the title condenses out of orange vapour once, then stays still
  useEffect(() => {
    const html = document.documentElement, h1 = root.current?.querySelector<HTMLElement>(".cs-title");
    if (!STILL.has(c.slug) || !h1 || html.dataset.motion === "off" || html.dataset.recruiter === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const v = new VaporType(h1, { mode: "once", delay: 450, vapor: "rgb(255,77,28)" });
    if (!v.ok) { v.destroy(); return; }
    return () => v.destroy();
  }, [c.slug]);
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.motion === "off" || html.dataset.recruiter === "on" || STILL.has(c.slug)) return;
    const el = root.current!;
    const split = SplitText.create(el.querySelector(".cs-title")!, { type: "words,chars" });
    const tl = gsap.timeline({ delay: 0.5 });
    tl.from(split.chars, { opacity: 0, filter: "blur(16px)", scale: 1.6, x: () => gsap.utils.random(-90, 90), y: () => gsap.utils.random(-60, 60), rotate: () => gsap.utils.random(-20, 20), duration: 1.3, ease: "expo.out", stagger: { each: 0.04, from: "random" }, onStart: () => { for (let i = 0; i < 6; i++) setTimeout(() => tick(0.8 + i * 0.12), i * 90); } })
      .from(".cs-kicker, .cs-back", { autoAlpha: 0, y: 14, duration: 0.7, stagger: 0.08 }, "-=0.9");
    tl.delay(1.1);
    const settle = window.setTimeout(() => el.querySelector(".cs-hero")?.classList.add("settled"), 6200);
    const st = gsap.to(".hx-stage", { yPercent: 18, opacity: 0.25, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".cs-hero", start: "top top", end: "bottom top", scrub: true } });
    return () => { clearTimeout(settle); tl.kill(); st.scrollTrigger?.kill(); st.kill(); split.revert(); };
  }, []);
  return (
    <div ref={root} className="pg cs">
      <header className="cs-hero" data-type={c.type} data-shrink={c.shrink || undefined} data-still={STILL.has(c.slug) || undefined}>
        <Hero />
        <div className="cs-hero-copy">
          <Link href="/work" className="mono cs-back">← ALL WORK</Link>
          <p className="mono cs-kicker"><span className="cs-type">{c.type}</span>{c.kicker}</p>
          <h1 className="cs-title" style={{ "--len": c.title.length } as React.CSSProperties}>{c.title}</h1>
        </div>
      </header>
      <div className="cs-intro">
        <p className="cs-line">{c.line}</p>
        <dl className="cs-meta">{c.meta.map(([a, b]) => <div key={a}><dt className="mono">{a}</dt><dd>{b}</dd></div>)}</dl>
        <p className="cs-stat"><b>{c.stat[0]}</b><span className="mono">{c.stat[1]}</span></p>
      </div>
      {c.blocks.map((b, i) => <BlockView key={i} b={b} open={setPg} />)}
      <NextCase next={next} />
      {pg && <PageViewer pg={pg} onClose={() => setPg(null)} />}
    </div>
  );
}
