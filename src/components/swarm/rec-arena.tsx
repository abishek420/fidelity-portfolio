"use client";
import { withBasePath } from "@/lib/base-path";
import Link from "next/link";
// Recognition arena (after psychoactive + griflan): smoky charcoal space, a crosshair HUD with
// Singapore's coordinates, a curved grid floor, and the Citi SMRT game screens on a tilted ring
// around a title that decodes itself. Drag to spin; click a screen to bring it forward.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Orbit } from "./orbit";
import { recognition } from "@/content/more";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/";
function Decode({ text, run, className }: { text: string; run: boolean; className?: string }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!run) { setOut(text.replace(/[^\s]/g, "·")); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1100);
      setOut(text.split("").map((ch, i) => (ch === " " || i / text.length < p ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, text]);
  return <span className={className} aria-label={text}>{out}</span>;
}

export function RecArena({ scene, rendered, isStatic, index }: { scene: number; rendered: number; isStatic: boolean; index: number }) {
  const ring = useRef<HTMLDivElement>(null);
  const orbit = useRef<Orbit | null>(null);
  const [front, setFront] = useState(0);
  const active = scene === index, on = isStatic || rendered === index;
  useEffect(() => {
    const el = ring.current; if (!el) return;
    const mobile = () => window.innerWidth < 760;
    const o = new Orbit(el, {
      shape: "ring", speed: 0.22, tilt: -0.42, titleZ: 100, focus: 1, aspect: 1130 / 520, drop: 0,
      radius: () => mobile() ? { x: window.innerWidth * 0.46, y: window.innerWidth * 0.5, z: window.innerWidth * 0.4 } : { x: Math.min(680, window.innerWidth * 0.44), y: Math.min(460, window.innerHeight * 0.44), z: Math.min(420, window.innerWidth * 0.28) },
      size: () => mobile() ? window.innerWidth * 0.15 : Math.min(118, window.innerWidth * 0.075),
    });
    o.onFront = setFront; orbit.current = o; o.still();
    return () => { o.destroy(); orbit.current = null; };
  }, []);
  useEffect(() => { const o = orbit.current; if (!o) return; if (active) o.start(); else o.stop(); }, [active]);
  return (
    <section className="sw-scene arena" data-scene={index} data-active={active} data-rendered={on} aria-labelledby="arena-h">
      <div className="arena-smoke" aria-hidden="true"><i /><i /><i /></div>
      <div className="arena-floor" aria-hidden="true" />
      <svg className="arena-cross" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="96" />
        {Array.from({ length: 72 }, (_, i) => <line key={i} x1="100" y1="4" x2="100" y2={i % 6 ? 7 : 11} transform={`rotate(${i * 5} 100 100)`} />)}
        <line x1="0" y1="100" x2="200" y2="100" className="arena-axis" /><line x1="100" y1="0" x2="100" y2="200" className="arena-axis" />
      </svg>
      <p className="mono arena-hud arena-tl">07 · RECOGNITION</p>
      <p className="mono arena-hud arena-tr">1.3521° N · 103.8198° E</p>
      <p className="mono arena-hud arena-bl">SINGAPORE · 2026</p>
      <p className="mono arena-hud arena-br">{String(front + 1).padStart(2, "0")} / {String(recognition.phones.length).padStart(2, "0")} SCREENS</p>

      <div ref={ring} className="arena-ring" data-keep>
        {recognition.phones.map((src, i) => (
          <figure key={src} className="arena-phone" data-orbit-item data-front={i === front} onClick={() => orbit.current?.bring(i)}>
            <img data-src={src} alt={`Citi SMRT Card game, screen ${i + 1}`} loading="lazy" draggable={false} />
          </figure>
        ))}
        <div className="arena-title">
          <p className="mono arena-kicker"><span className="arena-dot" />FINALIST</p>
          <h2 id="arena-h" className="arena-h"><Decode text="MARKIES 2026" run={on} /></h2>
          <ul className="arena-chips">
            <li className="lg">Most Creative</li><li className="lg">Gamification</li><li className="lg">Citi SMRT Card</li>
          </ul>
        </div>
      </div>

      <aside className="arena-story" data-keep>
        <p className="mono">CITI × SMRT · RUSH HOUR RUN</p>
        <dl>
          <div><dt>What</dt><dd>A 60-second mobile game: ride the MRT map and collect 100 reward points.</dd></div>
          <div><dt>Why</dt><dd>Celebrating 20 years of Citi × SMRT, and turning the commute into Citi SMRT Card applications.</dd></div>
          <div><dt>Shortlisted</dt><dd>One of 7 finalists for Most Creative Gamification Campaign at the MARKies 2026.</dd></div>
        </dl>
        <Link href="/creative#smrt" className="btn lg">Read the story →</Link>
      </aside>

      <a className="arena-ticker lg" href={withBasePath(recognition.href)} target="_blank" rel="noreferrer" aria-label="MARKies Awards Singapore 2026 finalists">
        <span className="mono" style={{ "--d": "28s" } as CSSProperties}>
          {Array.from({ length: 3 }, (_, k) => <b key={k}>★ FINALIST — MARKIES AWARDS SINGAPORE 2026 — MOST CREATIVE — GAMIFICATION CAMPAIGN — CITI SMRT CARD — VISUAL DESIGN · PROTOTYPING&nbsp;&nbsp;</b>)}
        </span>
      </a>
    </section>
  );
}
