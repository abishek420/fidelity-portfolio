"use client";
import { withBasePath } from "@/lib/base-path";
// Creative: four campaigns, one clean screen each, stacking like moisez.com. Each screen: name + one line,
// one panel of the work (every image shown once), labelled key points and one proof line. EDMs open in a viewer.
import type React from "react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CreativeHero } from "./creative-hero";
import { useHashLanding } from "./fx";
import { Pic } from "@/components/pic";

const VIDEO = withBasePath("/projects/citi-creative/EDM%20Video%20Citi%20SG%20-%20EDM%20Warmest%20Greetings%20from%20Citi%20ULTIMA%20.mp4");
type Tile = { src: string; a: number; edm?: string; video?: boolean; label?: string };
type Card = { id: string; n: string; client: string; line: string; tiles: Tile[]; keys: [string, string][]; proof?: string; look?: string; steps: string[] };
const k = (i: number) => ({ "--k": i }) as React.CSSProperties;
const P = (n: string) => withBasePath(`/home/${n}.webp`);
const CH: Card[] = [
  { id: "smrt", n: "01", client: "Citi × SMRT · Rush Hour Run", line: "Gamified acquisition campaign for the Citi SMRT Credit Card.", look: "phones",
    tiles: ["smrt-animate-start", "smrt-instructions", "smrt-animate-start-1", "smrt-map-fullscreen-girlbike"].map((n) => ({ src: P(n), a: 0.46 })),
    keys: [["Platform", "Public, browser-based mobile web game. No app install"], ["Channels", "Meta, TikTok, Citi-owned channels, OOH and DOOH at MRT stations"], ["Objective", "Commuter engagement and card discovery for a 20-year Citi × SMRT partnership"], ["My role", "Visual design, prototyping, execution quality, creative consistency"]],
    steps: ["Overview", "Results & recognition"], proof: "GOLD · Best Use of Gamification, Loyalty & Engagement Awards 2026 · FINALIST · MARKies 2026 · 13,000+ game starts and 3,500+ reward claims in month one" },
  { id: "citi", n: "02", client: "Citi Singapore", line: "Premium banking campaign across EDM, motion and key visuals.",
    tiles: [{ src: P("edm-greetings"), a: 0.62, edm: "Festive gifting EDM", label: "01 · Relationship" }, { src: P("edm-altitude"), a: 0.62, edm: "Premium dining EDM · Altitude on Plates", label: "02 · Experience" }, { src: P("campaign-1"), a: 1, label: "03 · Investment" }, { src: P("campaign-2"), a: 1, label: "04 · Wealth First" }],
    keys: [["Platform", "Email marketing (EDM), motion EDM, campaign key visuals"], ["Audience", "Citi ULTIMA and premium cardmembers"], ["Objective", "Engagement across four value moments: relationship, experience, investment, wealth"], ["My role", "Campaign visual design, EDM design, motion EDM"]],
    steps: ["Four value moments", "Motion EDM & design thinking"], proof: "4 VALUE MOMENTS · 3 EDMs INCLUDING MOTION · 2 CAMPAIGN KEY VISUALS · ONE PREMIUM VISUAL LANGUAGE" },
  { id: "viewqwest", n: "03", client: "ViewQwest", line: "Full-funnel lead generation campaign built around Singapore’s F1 season.",
    tiles: [["vq-tofu", "01 · Everyday connectivity"], ["vq-performance", "02 · Performance maximiser"], ["vq-retarget", "03 · A reason to upgrade"], ["vq-benefits", "04 · Everyday benefits"]].map(([n, label]) => ({ src: P(n), a: 1, label })),
    keys: [["Platform", "Digital performance ads and landing page lead form"], ["Funnel", "Awareness → Retargeting → Landing page lead capture"], ["Product", "3Gbps and 10Gbps fibre broadband"], ["My role", "Campaign creative for every funnel stage, linked to a landing page UX audit"]],
    steps: ["Funnel creatives", "Strategy & UX connection"], proof: "4 CREATIVES · EACH MAPPED TO A FUNNEL STAGE · F1 SEASON AS THE CAMPAIGN HOOK" },
  { id: "udb", n: "04", client: "Union Digital Bank", line: "Out-of-home acquisition campaign for a digital bank.", look: "ooh",
    tiles: [{ src: P("udb-billboard"), a: 0.563 }, { src: P("udb-approach"), a: 2.925 }, { src: P("udb-approach-2"), a: 2.925 }],
    keys: [["Platform", "Billboard and pole banners (OOH)"], ["Objective", "Digital account acquisition through QR-led, glanceable messaging"], ["Format", "3 executions, one banking visual language"], ["My role", "OOH key visual design"]],
    steps: ["Overview"], proof: "BIG NUMBER FIRST · ONE LINE OF SUPPORT · ONE ACTION: SCAN TO OPEN AN ACCOUNT" },
];

function Viewer({ src, cap, onClose }: { src: string; cap: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.documentElement.style.overflow = "hidden"; box.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => { removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
  }, [onClose]);
  return createPortal(
    <div className="cr-view" role="dialog" aria-modal="true" aria-label={cap} onClick={onClose}>
      <div className="cr-view-bar mono" onClick={(e) => e.stopPropagation()}><span>{cap} · SCROLL TO READ</span><button type="button" className="btn lg" onClick={onClose}>Close ✕</button></div>
      <div ref={box} className="cr-view-scroll" tabIndex={-1} data-lenis-prevent onClick={(e) => e.stopPropagation()}><img src={src} alt={cap} /></div>
    </div>, document.body
  );
}

const Num = ({ v, l }: { v: string; l: string }) => <li><b>{v}</b><span className="mono">{l}</span></li>;
function Detail({ id }: { id: string }) {
  if (id === "smrt") return (
    <div className="crs-d crs-d-smrt">
      <ul className="crs-stats"><Num v="18,000+" l="page views" /><Num v="13,000+" l="game starts" /><Num v="3,500+" l="reward claims" /><Num v="2,500+" l="replays" /><Num v="<30%" l="bounce rate" /></ul>
      <p className="crs-note mono">First month after launch, 4 September 2025 · engagement actions, not unique players</p>
      <div className="crs-cols">
        <div><h3>How it plays</h3><p>A 60-second arcade run across the MRT map. Players collect reward icons to reach 100 points, and replays unlock further rewards. Previewed at Ang Mo Kio MRT Station, part of the “Take Your Savings Places” campaign.</p></div>
        <div><h3>Recognition</h3><p><b>Gold</b> · Best Use of Gamification, Loyalty &amp; Engagement Awards 2026 (Citi Singapore and Xerago).</p><p><b>Finalist</b> · Most Creative – Gamification Campaign, MARKies Awards Singapore 2026.</p></div>
      </div>
    </div>
  );
  if (id === "citi") return (
    <div className="crs-d crs-d-split">
      <figure className="crs-tile crs-d-media" style={{ aspectRatio: "0.66" }}><video src={VIDEO} muted loop playsInline preload="none" aria-label="Citi ULTIMA motion EDM" /><figcaption className="mono">Motion EDM · Warmest greetings</figcaption></figure>
      <div className="crs-d-text">
        <h3>One brand, four expressions</h3>
        <p>Each value moment gets its own mood, while typography, layout and tone keep every piece unmistakably Citi.</p>
        <h3>Design thinking behind every piece</h3>
        <ol className="crs-list">{["Audience and occasion", "Emotional hook", "Visual world", "Message hierarchy", "Customer action"].map((t, i) => <li key={t}><span className="mono">0{i + 1}</span>{t}</li>)}</ol>
      </div>
    </div>
  );
  if (id === "viewqwest") return (
    <div className="crs-d crs-d-split">
      <div className="crs-d-text">
        <h3>Campaign strategy</h3>
        <ol className="crs-list">{[["Awareness", "F1 season hook builds attention"], ["Retargeting", "3Gbps offer gives a reason to act"], ["Landing page", "Lead form captures intent"]].map(([a, b], i) => <li key={a}><span className="mono">0{i + 1}</span><b>{a}</b> · {b}</li>)}</ol>
        <h3>Connected to product UX</h3>
        <p>The campaign hands off to a landing page reworked after a UX audit: offer journey, lead generation flow and conversion optimisation.</p>
        <Link href="/work/viewquest-fnl" className="btn lg">See the Fibernet Lite UX case study →</Link>
      </div>
      <figure className="crs-tile crs-d-media" style={{ aspectRatio: "1.6" }}><Pic src={P("vq-fnl")} alt="ViewQwest Fibernet Lite landing page" loading="lazy" /><figcaption className="mono">Landing page · Fibernet Lite</figcaption></figure>
    </div>
  );
  return null;
}

export function CreativePage() {
  const root = useRef<HTMLDivElement>(null);
  const [edm, setEdm] = useState<null | { src: string; cap: string }>(null);
  useHashLanding();
  // the motion EDM plays only while it is on screen
  useEffect(() => {
    const vids = root.current!.querySelectorAll("video");
    const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target as HTMLVideoElement; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.25 });
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);
  // stack: every card is one screen tall and pins under the header; the next slides over it while the one beneath
  // shrinks and dims a little (desktop, motion on)
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.motion === "off" || html.dataset.recruiter === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 761) return;
    const el = root.current!; el.classList.add("crs-live");
    const cards = [...el.querySelectorAll<HTMLElement>(".crs-card")];
    const items = cards.map((c, i) => {
      const gap = c.nextElementSibling?.classList.contains("crs-gap") ? (c.nextElementSibling as HTMLElement) : null;
      const row = c.querySelector<HTMLElement>(".crs-panels")!;
      return { c, next: cards[i + 1] || null, gap, row, n: row.children.length, tabs: [...c.querySelectorAll<HTMLElement>(".crs-steps li")], x: 0, p: 0, on: -1 };
    });
    let raf = 0, idle = 0;
    // panels follow the scroll position through the gap after each card; the card beneath shrinks and dims as the next arrives
    const frame = () => {
      raf = 0; let moving = false; const H = innerHeight;
      for (const it of items) {
        if (it.next) { const q = Math.min(1, Math.max(0, (H - it.next.getBoundingClientRect().top) / (H - 64))); it.c.style.transform = q ? `scale(${1 - 0.05 * q})` : ""; it.c.style.setProperty("--dim", String(0.5 * q)); }
        if (!it.gap) continue;
        const r = it.gap.getBoundingClientRect();
        it.p = Math.min(1, Math.max(0, (H - r.top) / r.height));
        const target = -it.p * (it.n - 1) * (it.row.parentElement!.offsetWidth + 40);
        it.x += (target - it.x) * 0.2; if (Math.abs(target - it.x) < 0.5) it.x = target; else moving = true;
        it.row.style.transform = `translate3d(${it.x.toFixed(1)}px,0,0)`;
        const a = Math.round(it.p * (it.n - 1));
        if (a !== it.on) { it.on = a; it.tabs.forEach((t, j) => (t.dataset.on = j === a ? "true" : "")); }
      }
      if (moving) raf = requestAnimationFrame(frame);
    };
    // when scrolling rests between two panels, settle on the nearest one
    const settle = () => {
      for (const it of items) {
        if (!it.gap || it.p <= 0.04 || it.p >= 0.96) continue;
        const k = Math.round(it.p * (it.n - 1)) / (it.n - 1);
        window.scrollTo({ top: scrollY + (k - it.p) * it.gap.offsetHeight, behavior: "smooth" }); break;
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); clearTimeout(idle); idle = window.setTimeout(settle, 220); };
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    frame();
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); clearTimeout(idle); el.classList.remove("crs-live"); items.forEach((it) => { it.c.style.transform = ""; it.row.style.transform = ""; }); };
  }, []);
  return (
    <div ref={root} className="pg cr">
      <CreativeHero />
      <div className="crs" aria-label="Campaigns">
        {CH.map((c, i) => (
          <article key={c.id} id={c.id} className="crs-card" style={k(i)}>
            <header className="crs-top"><span className="mono">{c.n}</span><h2>{c.client}</h2><p>{c.line}</p></header>
            <div className="crs-track">
              <div className="crs-panels">
                <div className="crs-panel crs-panel-main">
                  <div className={`crs-stage${c.look ? ` crs-${c.look}` : ""}`} style={{ gridTemplateColumns: c.tiles.map((t) => `${t.a}fr`).join(" ") }}>
                    {c.tiles.map((t, j) => (
                      <figure key={t.src} className="crs-tile" style={{ aspectRatio: String(t.a) }}>
                        <Pic src={t.src} alt={`${c.client}: ${t.label || `work ${j + 1}`}`} loading={i ? "lazy" : "eager"} />
                        {t.label ? <figcaption className="mono crs-label">{t.label}</figcaption> : null}
                        {t.edm ? <button type="button" className="btn lg lg-accent crs-edm" onClick={() => setEdm({ src: t.src, cap: t.edm! })}>View full EDM ↗</button> : null}
                      </figure>
                    ))}
                  </div>
                  <dl className="crs-keys">{c.keys.map(([a, b]) => <div key={a}><dt className="mono">{a}</dt><dd>{b}</dd></div>)}</dl>
                  {c.proof ? <p className="crs-proof mono">{c.proof}</p> : null}
                </div>
                {c.steps.length > 1 ? <div className="crs-panel"><Detail id={c.id} /></div> : null}
              </div>
            </div>
            {c.steps.length > 1 ? <ol className="crs-steps mono" aria-hidden="true">{c.steps.map((t, j) => <li key={t} data-on={j === 0 || undefined}><span>0{j + 1}</span>{t}</li>)}</ol> : null}
          </article>
        )).flatMap((el, i) => (CH[i].steps.length > 1 ? [el, <div key={`gap-${i}`} className="crs-gap" aria-hidden="true" style={{ height: `${(CH[i].steps.length - 1) * 100}svh` }} />] : [el]))}
      </div>
      <Link href="/work" className="crs-bar"><span>See the product design case studies</span><i aria-hidden="true">→</i></Link>
      {edm && <Viewer src={edm.src} cap={edm.cap} onClose={() => setEdm(null)} />}
    </div>
  );
}
