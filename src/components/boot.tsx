"use client";
import { normalizeRoute } from "@/lib/base-path";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const stages = ["GRID", "TYPE", "FILL", "DETAIL"];
const steps = ["grid.12col", "type.scale", "tokens", "motion.verbs", "case_studies.render"];

export function Boot() {
  const [n, setN] = useState(0);
  const done = useRef(false);
  const path = normalizeRoute(usePathname());
  const own = !(path.startsWith("/v1") || path.startsWith("/reel")); // only the old prototypes use this boot; the site has its own loader and page curtain

  useEffect(() => {
    const root = document.documentElement;
    if (own) return;
    const finish = () => {
      if (done.current) return;
      done.current = true;
      setN(100);
      root.dataset.boot = "leaving";
      try { sessionStorage.setItem("fx-booted", "1"); } catch {}
      window.setTimeout(() => {
        root.dataset.boot = "done";
        window.dispatchEvent(new Event("fx:booted"));
      }, 650);
    };
    if (root.dataset.boot === "done") { done.current = true; return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1600);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick); else window.setTimeout(finish, 250);
    };
    raf = requestAnimationFrame(tick);
    const skip = () => { cancelAnimationFrame(raf); finish(); };
    window.addEventListener("fx:skip-boot", skip);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("fx:skip-boot", skip); };
  }, [own]);

  const stage = Math.min(3, Math.floor(n / 26));
  const doneSteps = Math.floor(n / 20.5);

  if (own) return null;
  return (
    <div className="boot" aria-hidden="true">
      <div className="boot-top">
        <p className="mono">ABISHEK<br /><span className="muted">SENIOR PRODUCT DESIGNER</span></p>
        <button type="button" className="mono btn boot-skip" tabIndex={-1} onClick={() => window.dispatchEvent(new Event("fx:skip-boot"))}>SKIP INTRO →</button>
      </div>
      <ul className="mono boot-log">
        {steps.map((s, i) => (
          <li key={s} data-state={i < doneSteps || n >= 100 ? "done" : i === doneSteps ? "now" : "todo"}>
            <span>{i < doneSteps || n >= 100 ? "✓" : i === doneSteps ? "▸" : "·"}</span>{s}
          </li>
        ))}
      </ul>
      <div className="boot-reg"><i /><i /><i /><i /></div>
      <div className="boot-bottom">
        <div>
          <p className="mono muted">FIDELITY · {stages[stage]}</p>
          <p className="mono boot-n">{String(n).padStart(3, "0")}</p>
        </div>
        <div className="boot-bar-wrap">
          <p className="mono"><span>LO-FI</span><span>HI-FI</span></p>
          <div className="boot-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
        </div>
      </div>
    </div>
  );
}
