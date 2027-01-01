"use client";
import { withBasePath } from "@/lib/base-path";
import Link from "next/link";
import { ctaFor } from "@/content/cases";
import { LazyVideo } from "@/components/lazy-video";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RP } from "react";
import { beforeAfter, creative, recognition } from "@/content/more";

type S = { scene: number; rendered: number; isStatic: boolean; index: number };
const at = ({ scene, rendered, isStatic, index }: S) => ({ "data-scene": index, "data-active": scene === index, "data-rendered": isStatic || rendered === index });

/* 04 · Before → After, one scene per project: drag the render line across the redesign */
export function BeforeAfter(p: S & { k: number; n: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const c = beforeAfter[p.k];
  useEffect(() => {
    if (p.scene !== p.index) return;
    const el = frame.current; if (!el) return;
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => {
      if (now - last.current > 2200) el.style.setProperty("--x", (0.5 + Math.sin((now - t0) / 1500) * 0.38).toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [p.scene, p.index]);
  const move = (e: RP<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)).toFixed(4));
    last.current = performance.now();
  };
  return (
    <section className="sw-scene ba" {...at(p)} aria-labelledby={`ba-h-${c.key}`}>
      <div className="ba-text" data-keep>
        <p className="mono label">05 · BEFORE → AFTER{p.n > 1 ? ` · ${String(p.k + 1).padStart(2, "0")} / ${String(p.n).padStart(2, "0")}` : ""}</p>
        <h2 id={`ba-h-${c.key}`} className="ba-h">{c.title}</h2>
        <ul className="kw">{c.kws.map((k) => <li key={k} className="mono">{k}</li>)}</ul>
        <a className="btn lg lg-accent" href={withBasePath(c.href)}>{ctaFor(c.href)}</a>
      </div>
      <div ref={frame} className="ba-frame" data-keep onPointerMove={move} onPointerDown={move} style={{ "--x": 0.5 } as CSSProperties}>
        <div className="ba-after">
          {c.video ? <LazyVideo src={c.video} on={p.scene === p.index} label={`${c.tab}, after the redesign`} /> : <img fetchPriority="low" decoding="async" data-src={c.after!} alt={`${c.tab}, after the redesign`} />}
        </div>
        <div className="ba-before"><img fetchPriority="low" loading="lazy" decoding="async" data-src={c.before} alt={`${c.tab}, before the redesign`} /></div>
        <span className="ba-tag mono ba-tag-b">BEFORE</span>
        <span className="ba-tag mono ba-tag-a">AFTER</span>
        <div className="ba-line-x" aria-hidden="true"><i className="ba-knob lg">⟷</i></div>
      </div>
    </section>
  );
}

/* 05 · Creative: every asset at its own ratio, nothing overlaps */
export function Creative(p: S) {
  const vid = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = vid.current; if (!v) return;
    if (p.scene === p.index || p.isStatic) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }, [p.scene, p.index, p.isStatic]);
  const tile = (src: string, cap: string, cls = "", i = 0) => (
    <figure key={src} className={`cre-tile ${cls}`} data-liquid style={{ "--i": i } as CSSProperties}>
      <Link href={`/creative#${/vq|viewq/i.test(src + cap) ? "viewqwest" : /udb|union/i.test(src + cap) ? "udb" : "citi"}`} aria-label={`${cap} — see the story`}>
        <img fetchPriority="low" data-src={src} alt={cap} loading="lazy" decoding="async" />
      </Link>
      <figcaption className="mono">{cap}</figcaption>
    </figure>
  );
  return (
    <section className="sw-scene cre" {...at(p)} aria-labelledby="cre-h">
      <header className="cre-head" data-keep>
        <p className="mono label">06 · CREATIVE</p>
        <h2 id="cre-h" className="cre-h">Campaigns · EDMs · <span className="serif">Ads</span></h2>
        <Link href="/creative" className="btn lg lg-accent cre-go">See the creative stories →</Link>
      </header>
      <div className="cre-grid" data-keep>
        <figure className="cre-tile cre-edm" style={{ "--i": 0 } as CSSProperties}>
          <div className="cre-scroll"><img fetchPriority="low" decoding="async" data-src={creative.edm.src} alt={creative.edm.cap} loading="lazy" /></div>
          <figcaption className="mono">{creative.edm.cap} · SCROLLING</figcaption>
        </figure>
        <figure className="cre-tile cre-video" style={{ "--i": 1 } as CSSProperties}>
          <video ref={vid} src={creative.video.src} muted loop playsInline preload="none" />
          <figcaption className="mono">{creative.video.cap}</figcaption>
        </figure>
        <div className="cre-right">
          <div className="cre-row">{creative.squares.map((s, i) => tile(s.src, s.cap, "cre-sq", i + 2))}</div>
          <div className="cre-row cre-row2">{tile(creative.wide.src, creative.wide.cap, "cre-wide", 5)}{tile(creative.last.src, creative.last.cap, "cre-sq", 6)}</div>
        </div>
      </div>
    </section>
  );
}

/* 05 · Recognition */
export function Recognition(p: S) {
  const [front, setFront] = useState(2);
  useEffect(() => {
    if (p.scene !== p.index) return;
    const id = window.setInterval(() => setFront((f) => (f + 1) % recognition.phones.length), 2400);
    return () => clearInterval(id);
  }, [p.scene, p.index]);
  return (
    <section className="sw-scene rec" {...at(p)} aria-labelledby="rec-h">
      <div className="rec-text" data-keep>
        <p className="mono label">07 · RECOGNITION</p>
        <a className="rec-badge glass" href={withBasePath(recognition.href)} target="_blank" rel="noreferrer">
          <span className="mono">{recognition.status.toUpperCase()} · 2026</span>
          <b>{recognition.award}</b>
        </a>
        <h2 id="rec-h" className="rec-h">{recognition.category}</h2>
        <p className="rec-line"><b>{recognition.project}</b>. {recognition.role}</p>
      </div>
      <div className="rec-phones" data-keep aria-label="Citi SMRT Card game screens">
        {recognition.phones.map((src, i) => (
          <figure key={src} className="rec-phone" data-on={i === front} style={{ "--i": i } as CSSProperties}>
            <img fetchPriority="low" decoding="async" data-src={src} alt="" loading="lazy" />
          </figure>
        ))}
      </div>
    </section>
  );
}
