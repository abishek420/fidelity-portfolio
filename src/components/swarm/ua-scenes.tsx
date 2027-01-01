"use client";
import { withBasePath } from "@/lib/base-path";
import type React from "react";
import { ctaFor } from "@/content/cases";
import type { CSSProperties, ReactNode } from "react";
import { UA, uaTiles, uaChapters, uaShots, uaBadges, uaPains, uaRivals, uaCaseStudy, uaDemo } from "@/content/ua";

type P = { scene: number; rendered: number; isStatic: boolean; base: number; shot: number; badge: number; onChapter: (ci: number) => void };
const B = (parts: readonly string[]): ReactNode => parts.map((t, i) => (i % 2 ? <b key={i}>{t}</b> : <span key={i}>{t}</span>));
const Tag = ({ n, label }: { n: string; label: string }) => <p className="mono label" data-keep>04 · SELECTED WORK · 02 / 05 · <span className="uas-ink">UNIVERSAL ASSET</span> · {n} {label}</p>;

const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
  const t = e.currentTarget, b = t.getBoundingClientRect();
  t.style.setProperty("--tx", ((e.clientX - b.left) / b.width - 0.5).toFixed(3));
  t.style.setProperty("--ty", ((e.clientY - b.top) / b.height - 0.5).toFixed(3));
};
const untilt = (e: React.PointerEvent<HTMLDivElement>) => { e.currentTarget.style.setProperty("--tx", "0"); e.currentTarget.style.setProperty("--ty", "0"); };

export function UAScenes({ scene, rendered, isStatic, base, shot, badge, onChapter }: P) {
  const at = (k: number) => ({ "data-scene": base + k, "data-active": scene === base + k, "data-rendered": isStatic || rendered === base + k });
  const cur = uaShots[shot];
  const chapter = uaChapters[cur.ci];
  const placed = cur.ci >= 2, licensed = cur.ci >= 3;
  return (
    <>
      {/* intro · say what it is before anything spins: a Figma plugin, 15 sources, licence on the layer */}
      <section className="sw-scene uas uai" {...at(-1)} aria-labelledby="uai-h">
        <Tag n="00" label="WHAT IT IS" />
        <div className="uai-bar lg" aria-hidden="true">
          <span className="uai-tools"><i /><i /><i /><i /></span>
          <span className="mono uai-path"><span>Plugins</span> <b>›</b> <span className="uai-type">Universal Asset</span><i className="uai-caret" /></span>
          <span className="mono uai-run">▶ Run</span>
        </div>
        <img fetchPriority="low" decoding="async" className="uai-icon" data-src={`${UA}/logo-icon-sm.webp`} alt="" />
        <h2 id="uai-h" className="uai-h">
          <span className="uai-l"><span style={{ "--w": 0 } as CSSProperties}>A</span> <span style={{ "--w": 1 } as CSSProperties}><b>Figma</b></span> <span style={{ "--w": 2 } as CSSProperties}>plugin.</span></span>
          <span className="uai-l"><span>15 stock sources. One panel.</span></span>
          <span className="uai-l"><span>The <em>licence</em> stays on the layer.</span></span>
        </h2>
        <div className="uai-layer mono" aria-hidden="true">
          <span>▢</span><span>Hero image</span><b className="uai-state" />
        </div>
        <ul className="kw uai-kw">
          <li className="mono">Figma · desktop &amp; web</li><li className="mono">Designed + built by me</li><li className="mono">AI-assisted build</li>
        </ul>
      </section>

      {/* A · the swirl: every stock site, scattered */}
      <section className="sw-scene uas uas-swirl" {...at(0)} aria-labelledby="uas-swirl-h">
        <Tag n="A" label="INTRO" />
        <div className="uas-helix" aria-hidden="true">
          <div className="uas-helix-spin">
            {uaTiles.map((src, i) => (
              <div key={src} className="uas-tile" style={{ "--a": `${i * 45}deg`, "--y": i - uaTiles.length / 2 } as CSSProperties} onPointerMove={tilt} onPointerLeave={untilt}>
                <div className="uas-tile-in">
                  <img fetchPriority="low" data-src={src} alt="" loading="lazy" decoding="async" />
                  <i className="uas-sheen" /><i className="uas-sweep" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <p id="uas-swirl-h" className="uas-swirl-line" data-keep><b>Millions of assets.</b> Scattered across a dozen sites.</p>
      </section>

      {/* B · the turn: it was never a search problem */}
      <section className="sw-scene uas uas-turn" {...at(1)} aria-labelledby="uas-title">
        <Tag n="B" label="PROBLEM" />
        <h2 id="uas-title" className="uas-title" data-keep>UNIVERSAL ASSET</h2>
        <ul className="kw uas-kw" data-keep><li className="mono">Figma plugin</li><li className="mono">15 sources</li><li className="mono">Licence on the layer</li></ul>
        <div className="uas-turn-lines" data-keep>
          <p className="uas-turn-1">Designers don&apos;t have a search problem.</p>
          <p className="uas-turn-2">They have a <em>licence</em> problem.<b className="uas-badge" data-b={uaBadges[badge]}>{uaBadges[badge]}</b></p>
        </div>
        <div className="uas-pains" data-keep>
          <p className="mono uas-eyebrow">Sound familiar?</p>
          {uaPains.map(([h, t], i) => (
            <article key={h} className="uas-pain" style={{ "--i": i } as CSSProperties}>
              <small className="mono">0{i + 1}</small><h3>{h}</h3>
            </article>
          ))}
        </div>
      </section>

      {/* C · the product, screen by screen; each change melts through the dot sketch */}
      <section className="sw-scene uas uas-demo" {...at(2)} data-placed={placed} data-licensed={licensed} aria-labelledby="uas-demo-h">
        <div className="uas-demo-text" data-keep>
          <Tag n="C" label="PRODUCT" />
          <p className="mono uas-ink">{chapter.n} / {chapter.label.toUpperCase()}</p>
          <h3 id="uas-demo-h" key={chapter.key} className="uas-demo-h">{B(chapter.title)}</h3>
          <ol className="uas-chapters">
            {uaChapters.map((c, i) => {
              const fill = i < cur.ci ? 1 : i > cur.ci ? 0 : 1;
              return (
                <li key={c.key} data-on={i <= cur.ci} style={{ "--fill": fill } as CSSProperties}>
                  <button type="button" onClick={() => onChapter(i)}><span className="mono">{c.n}</span>{c.label}</button>
                </li>
              );
            })}
          </ol>
          <p className="mono uas-hint" aria-hidden="true"><i />SCROLL · {String(cur.ci + 1).padStart(2, "0")} / {String(uaChapters.length).padStart(2, "0")}</p>
        </div>
        <div className="uas-board" data-keep aria-hidden="true">
          <span className="uas-board-bar mono"><i /><i /><i />Design canvas / Landing experience</span>
          <div className="uas-page">
            <div className="uas-page-copy">
              <small className="mono">NORTHWIND / THE DAILY RITUAL</small>
              <strong>Slow mornings,<br />better tea.</strong>
              <p>A little space to pause.<br />A moment to make your own.</p>
              <span className="uas-page-btn">Explore the collection</span>
            </div>
            <div className="uas-slot">
              <img fetchPriority="low" loading="lazy" decoding="async" data-src={`${UA}/tea-window.webp`} alt="" />
              <i className="uas-wm" />
              <b className="uas-layer-tag mono">{licensed ? "Licensed · Shutterstock 1001" : "PREVIEW – not licensed"}</b>
            </div>
          </div>
        </div>
        <figure className="uas-panel" data-keep>
          <img fetchPriority="low" className="uas-screen" loading="lazy" decoding="async" data-src={cur.src} alt={`Universal Asset plugin: ${cur.cap}`} />
          <figcaption className="mono" key={cur.cap}>{String(shot + 1).padStart(2, "0")} · {cur.cap}</figcaption>
        </figure>
      </section>

      {/* D · proof, then the close */}
      <section className="sw-scene uas uas-proof" {...at(3)} aria-labelledby="uas-proof-h">
        <Tag n="D" label="PROOF" />
        <p id="uas-proof-h" className="uas-proof-h" data-keep>Four plugins solve search.<br /><em>Only one tracks the licence.</em></p>
        <div className="uas-rivals" data-keep>
          {uaRivals.map(([n, d], i) => (
            <article key={n} className="uas-rival" style={{ "--i": i } as CSSProperties}>
              <small className="mono">0{i + 1}</small><h4>{n}</h4><p>{d}</p><span className="uas-strike mono">No licence on the layer</span>
            </article>
          ))}
          <article className="uas-win">
            <img fetchPriority="low" decoding="async" className="uas-icon" data-src={`${UA}/logo-icon-sm.webp`} alt="" />
            <h4>Universal Asset</h4>
            <ul><li><b>15</b> sources</li><li><b>1</b> panel</li><li>Licence <b>on the layer</b></li></ul>
          </article>
        </div>
        <div className="uas-final" data-keep>
          <p className="uas-final-h">Licences that <strong>travel</strong> with the layer.</p>
        </div>
      </section>
      {/* exit · the whole product in one line, then it packs itself away */}
      <section className="sw-scene uas uao" {...at(4)} aria-labelledby="uao-h">
        <Tag n="E" label="RECAP" />
        <h2 id="uao-h" className="uao-h">Universal Asset</h2>
        <ol className="uao-flow mono">
          {["Search", "Filter", "Preview", "Insert", "Hand off"].map((w, i) => <li key={w} style={{ "--i": i } as CSSProperties}>{w}</li>)}
          <li className="uao-done" style={{ "--i": 5 } as CSSProperties}>✓ Licensed</li>
        </ol>
        <p className="uao-stamp mono">SHIPPED · 420 × 640 PANEL · DESIGNED + BUILT</p>
        <div className="uas-ctas">
          <a className="btn lg lg-accent" href={withBasePath(uaCaseStudy)}>{ctaFor(uaCaseStudy, "↗")}</a>
          <a className="btn lg" href={withBasePath(uaDemo)}>Try it live ↗</a>
        </div>
      </section>
    </>
  );
}
