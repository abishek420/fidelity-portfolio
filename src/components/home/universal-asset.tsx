"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useRef, useState } from "react";
import { uaImages, uaStages } from "@/content/home";
import { motionOn } from "@/lib/prefs";

// ghostcrew.ferayna.com's "hold to act", redrawn: the visitor holds to render the plugin from sketch to live.
export function UniversalAsset() {
  const [p, setP] = useState(0);
  const holding = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    if (!motionOn()) setP(1);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const loop = (t: number) => {
    const dt = last.current ? (t - last.current) / 1000 : 0;
    last.current = t;
    setP((v) => {
      const nv = holding.current ? Math.min(1, v + dt / 2.4) : v;
      if (holding.current && nv < 1) raf.current = requestAnimationFrame(loop);
      return nv;
    });
  };
  const start = () => { if (holding.current) return; holding.current = true; last.current = 0; raf.current = requestAnimationFrame(loop); };
  const stop = () => { holding.current = false; cancelAnimationFrame(raf.current); };
  const stage = Math.min(3, Math.floor(p * 4 - 0.0001 < 0 ? 0 : p * 4));
  const live = p >= 1;
  const cur = live ? 3 : stage;

  return (
    <section className="ua" data-grid="sweep" aria-labelledby="ua-title" style={{ ["--p" as string]: p }}>
      <div className="ua-copy">
        <p className="mono label">04 · PRODUCT I BUILT</p>
        <h2 id="ua-title" className="h2" data-fx="lines">Universal Asset</h2>
        <p className="ua-line" data-fx="rise">A Figma plugin that searches stock images across sources and keeps each licence attached to its layer.</p>
        <p className="ua-note" aria-live="polite">{uaStages[cur].note}</p>
        <div className="ua-actions">
          <button type="button" className="btn btn-accent ua-hold" data-live={live}
            onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
            onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); start(); } }}
            onKeyUp={stop}>
            {live ? "Rendered ✓" : p > 0 ? "Keep holding…" : "Hold to render"}
            <i style={{ transform: `scaleX(${p})` }} aria-hidden="true" />
          </button>
          <button type="button" className="mono ua-skip" onClick={() => setP(1)}>SKIP TO LIVE</button>
          <a className="link" href={withBasePath("/work/universal-asset")}>Read the case study →</a>
        </div>
      </div>
      <div className="ua-stage" data-stage={uaStages[cur].key}>
        <figure className="ua-screen">
          <img className="ua-img ua-search" src={uaImages.search} alt="Universal Asset search panel inside Figma" loading="lazy" />
          <img className="ua-img ua-inserted" src={uaImages.inserted} alt="An image inserted with its licence attached" loading="lazy" />
          <i className="ua-scan" aria-hidden="true" />
        </figure>
        <ol className="ua-steps mono">
          {uaStages.map((s, i) => <li key={s.key} data-on={i <= cur && (p > 0 || i === 0)}>{s.label}</li>)}
        </ol>
      </div>
    </section>
  );
}
