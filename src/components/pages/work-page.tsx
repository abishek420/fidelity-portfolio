"use client";
import { withBasePath } from "@/lib/base-path";
// Work, after psychoactive.co.nz/work: a sticky column with the headline, filters and a numbered index that
// follows your scroll; on the right, large staggered cards — one unique image or film per project.
// Product work and creative campaigns live together; the archive keeps its pixelating cursor preview.
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import gsap from "gsap";
import { archive, archiveHref } from "@/content/archive";
import { scramble } from "@/lib/scramble";
import { tick as sfx } from "@/lib/sfx";
import { Pic } from "@/components/pic";

const FILTERS = ["All", "Case study", "Redesign", "Creative", "Banking", "Enterprise"] as const;
type Item = { id: string; a: number; kind?: string; href: string; title: string; sub: string; tags: string[]; chips: string[]; img: string; pos?: string; video?: string };
const ITEMS: Item[] = [
  { id: "citi-hk", a: 1.6, href: "/work/hong-kong-website-revamp", title: "Citi Hong Kong", sub: "Digital banking revamp · Citi", tags: ["Redesign", "Banking", "Enterprise"], chips: ["53 components", "Enterprise banking UX", "Dev-ready handoff"], img: withBasePath("/hero/shots/citi.webp") },
  { id: "ua", a: 1.78, href: "/work/universal-asset", title: "Universal Asset", sub: "Figma plugin · designed + built", tags: ["Case study", "Product"], chips: ["15 stock sources", "Licence on the layer"], img: withBasePath("/hero/shots/ua.webp") },
  { id: "mo", a: 1.6, href: "/work/media-optimizer", title: "Media Optimizer", sub: "Enterprise migration · sole UX", tags: ["Case study", "Enterprise", "Product"], chips: ["77 → 5 tracking rules (sample)", "9-step flow", "Safe rollback"], img: withBasePath("/home/mo.webp") },
  { id: "qiib", a: 1.6, href: "/work/qiib-digital-banking", title: "QIIB Digital Banking", sub: "UX audit + redesign · Qatar", tags: ["Case study", "Banking"], chips: ["Card discovery", "Arabic RTL"], img: withBasePath("/home/qiib-after.webp") },
  { id: "citi-cr", a: 1, href: "/creative#citi", title: "Citi ULTIMA campaigns", sub: "EDM · motion · campaign creative", tags: ["Creative", "Banking"], chips: ["Four moments of value", "Motion EDM"], img: withBasePath("/home/campaign-2.webp"), pos: "center 30%" },
  { id: "vq-fnl", a: 1.6, href: "/work/viewquest-fnl", title: "ViewQwest Fibernet Lite", sub: "B2B conversion strategy · Singapore", tags: ["Case study", "Web"], chips: ["SME funnel audit", "5-field lead form"], img: withBasePath("/home/vq-fnl.webp") },
  { id: "vq-cr", a: 1, href: "/creative#viewqwest", title: "ViewQwest F1 campaign", sub: "Social · retargeting funnel", tags: ["Creative"], chips: ["3 moments of intent", "3Gbps offer"], img: withBasePath("/home/vq-tofu.webp") },
  { id: "xerago", a: 1.6, href: "/work/xerago-ai-website-revamp", title: "Xerago.ai", sub: "Website revamp · UX strategy + IA", tags: ["Redesign", "Web"], chips: ["AI messaging", "Responsive revamp"], img: withBasePath("/home/xerago-before.webp"), video: withBasePath("/home/xerago-after.mp4") },
  { id: "udb-cr", a: 2.92, href: "/creative#udb", title: "Union Digital Bank", sub: "Billboard · pole banners · OOH", tags: ["Creative", "Banking"], chips: ["Savings · QR · convenience"], img: withBasePath("/home/udb-approach.webp") },
];

const goTo = (y: number) => { const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis; if (l) l.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" }); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function WorkPage() {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const [act, setAct] = useState(0);
  const run = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shown = ITEMS.filter((p) => f === "All" || p.tags.includes(f));
  const n = shown.length;
  const pick = (next: (typeof FILTERS)[number]) => { if (next === f) return; sfx(1.1); setF(next); setAct(0); if (run.current && window.scrollY > run.current.offsetTop) goTo(run.current.offsetTop - 2); };

  useEffect(() => {
    const el = run.current!, st = stage.current!;
    const cards = Array.from(st.querySelectorAll<HTMLElement>(".wk3-card"));
    const html = document.documentElement;
    if (html.dataset.motion === "off" || html.dataset.recruiter === "on") return;
    let last = -1;
    const lay = () => {
      const W = st.clientWidth, H = st.clientHeight, mob = W < 700;
      const len = el.offsetHeight - innerHeight, p = clamp((scrollY - el.offsetTop) / Math.max(1, len), 0, 1) * (n - 1);
      const cy = mob ? -H * 0.07 : -H * 0.04;
      cards.forEach((c, i) => {
        // every card keeps its image's own shape, fitted inside the stage — nothing is cropped
        const a = Number(c.dataset.a) || 1.6, bw = W * (mob ? 0.92 : 0.72), bh = H * (mob ? 0.42 : 0.6);
        const cw = Math.min(bw, bh * a), ch = cw / a;
        c.style.width = cw + "px"; c.style.height = ch + "px";
        const d = i - p; let x = 0, y = cy, s = 1, o = 1, z = 10;
        const sk = mob ? 0.42 : 0.3, sw = cw * sk, sh = ch * sk;
        if (d > 0) { const t = Math.min(d, 1); x = t * (W / 2 - sw / 2 - (mob ? 12 : 16)); y = cy + t * (H / 2 - sh / 2 - (mob ? 34 : 40) - cy); s = 1 - t * (1 - sk); o = d > 1 ? clamp(2 - d, 0, 1) : 1; z = 20 - Math.round(d); if (d > 1) { y += (d - 1) * 80; } }
        else if (d < 0) { const t = Math.min(-d, 1.5); y = cy - t * H * 0.45; s = 1 - t * 0.25; o = clamp(1 + d * 1.3, 0, 1); x = -t * W * 0.04; z = 9; }
        c.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${s})`;
        c.style.opacity = String(o); c.style.zIndex = String(z); c.style.pointerEvents = Math.abs(d) < 0.5 || (d > 0.5 && d < 1.2) ? "auto" : "none";
        c.dataset.small = String(d > 0.5);
      });
      const a = clamp(Math.round(p), 0, n - 1);
      if (a !== last) { last = a; setAct(a); const b = cards[a]?.querySelector<HTMLElement>(".wk3-cap b"); if (b) scramble(b, shown[a].title, 480); }
    };
    let raf = 0; const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(lay); };
    lay(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    // settle on the nearest project once scrolling stops
    let t = 0; const settle = () => { clearTimeout(t); t = window.setTimeout(() => {
      const len = el.offsetHeight - innerHeight, rel = scrollY - el.offsetTop; if (rel < 0 || rel > len) return;
      const step = len / Math.max(1, n - 1), target = el.offsetTop + Math.round(rel / step) * step; if (Math.abs(target - scrollY) > 4) goTo(target);
    }, 180); };
    addEventListener("scroll", settle, { passive: true });
    const vio = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target as HTMLVideoElement; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }));
    st.querySelectorAll("video").forEach((v) => vio.observe(v));
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); removeEventListener("scroll", settle); clearTimeout(t); vio.disconnect(); };
  }, [f]); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = (i: number) => { const el = run.current!; goTo(el.offsetTop + (i / Math.max(1, n - 1)) * (el.offsetHeight - innerHeight)); };
  const cur = shown[act] || shown[0];

  return (
    <div className="pg wk3">
      <div className="wk3-grid">
        <aside className="wk2-side wk3-side">
          <p className="mono wk2-kicker">SELECTED WORK · 2021 — 2026</p>
          <h1 className="wk2-h">Complex products, <span className="serif">made clear.</span></h1>
          <div className="wk-filters" role="toolbar" aria-label="Filter projects">
            {FILTERS.map((x) => <button key={x} type="button" className="lg" aria-pressed={f === x} onClick={() => pick(x)}>{x}</button>)}
          </div>
          <ol className="wk2-index" aria-label="Projects">
            {shown.map((p, k) => (
              <li key={p.id} data-on={act === k}>
                <button type="button" onClick={() => jump(k)}><span className="mono">{String(k + 1).padStart(2, "0")}</span><b>{p.title}</b><i className="mono">{p.tags[0] === "Case study" ? "CASE" : p.tags[0] === "Redesign" ? "REDESIGN" : "CREATIVE"}</i></button>
              </li>
            ))}
          </ol>
        </aside>
        <div ref={run} className="wk3-run" style={{ height: `${Math.max(1, n) * 85 + 15}vh` }}>
          <div ref={stage} className="wk3-stage">
            {shown.map((p, i) => (
              <Link key={f + p.id} href={p.href} className="wk3-card" data-i={i} data-a={p.a} aria-label={`${p.title} — ${p.sub}`}>
                {p.video ? <video src={p.video} poster={p.img} muted loop playsInline preload="none" /> : <Pic src={p.img} alt="" loading={i < 4 ? "eager" : "lazy"} fetchPriority={i < 2 ? "high" : "auto"} decoding="async" style={{ objectPosition: p.pos }} />}
                <span className="wk2-chips">{p.chips.map((c) => <span key={c} className="mono">{c}</span>)}</span>
                <span className="mono wk2-go">{p.tags.includes("Creative") ? "VIEW STORY" : p.tags.includes("Redesign") ? "VIEW REDESIGN" : "VIEW CASE STUDY"} →</span>
                <span className="wk3-cap"><span className="mono wk3-type" data-t={p.tags[0]}>{p.tags[0]}</span><b>{p.title}</b><span className="mono">{p.sub}</span></span>
              </Link>
            ))}
            <p className="mono wk3-count" aria-live="polite">{String(act + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {cur?.title}</p>
          </div>
        </div>
      </div>
      <ArchiveList />
    </div>
  );
}

function ArchiveList() {
  const card = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(-1);
  const pos = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
  useEffect(() => {
    if (on < 0) return;
    let raf = 0;
    const tick = () => { const p = pos.current; p.cx += (p.x - p.cx) * 0.16; p.cy += (p.y - p.cy) * 0.16; if (card.current) card.current.style.transform = `translate(${p.cx}px, ${p.cy}px) translate(-50%, -50%)`; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const c = cv.current, ctx = c?.getContext("2d"); const img = new Image(); img.src = archive[on].image; let alive = true;
    img.decode().catch(() => {}).then(() => {
      if (!alive || !c || !ctx) return;
      const W = c.width, H = c.height, k = Math.max(W / img.naturalWidth, H / img.naturalHeight), sw = W / k, sh = H / k;
      const tmp = document.createElement("canvas"), t = tmp.getContext("2d")!;
      [32, 16, 8, 4, 2, 1].forEach((s, i) => window.setTimeout(() => { if (!alive) return; tmp.width = Math.max(1, W / s); tmp.height = Math.max(1, H / s); t.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, tmp.width, tmp.height); ctx.imageSmoothingEnabled = s === 1; ctx.drawImage(tmp, 0, 0, W, H); }, i * 55));
    });
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [on]);
  const move = (e: MouseEvent) => { pos.current.x = e.clientX; pos.current.y = e.clientY; };
  return (
    <section className="wk-arch" onMouseMove={move} onMouseLeave={() => setOn(-1)} aria-labelledby="wk-arch-h">
      <div className="wk-arch-head">
        <p className="mono">ARCHIVE · EARLIER WORK</p>
        <h2 id="wk-arch-h" data-fx="lines">Archive</h2>
        <a className="btn lg" href={withBasePath(archiveHref)} target="_blank" rel="noreferrer">Behance ↗</a>
      </div>
      <ol className="wk-arch-list">
        {archive.map((a, i) => (
          <li key={a.number} data-on={on === i}>
            <a href={withBasePath(a.href)} target="_blank" rel="noreferrer" onMouseEnter={(e) => { if (on < 0) { pos.current.cx = e.clientX; pos.current.cy = e.clientY; } setOn(i); }}>
              <span className="mono">{a.number}</span><span className="wk-arch-t">{a.title}</span><span className="mono">{a.category}</span><span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ol>
      <div ref={card} className="wk-arch-card" data-show={on >= 0} aria-hidden="true"><canvas ref={cv} width={360} height={270} /></div>
    </section>
  );
}
