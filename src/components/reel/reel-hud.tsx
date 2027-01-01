"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useState } from "react";
import type { ReelProject } from "@/content/reel";
import { site } from "@/content/site";
import { getPref, setPref } from "@/lib/prefs";

// eugenetkv.com's corner HUD: name top-left, controls top-right, index bottom-left, the active project bottom-right.
export function ReelHud({ projects, active, progress, total }: { projects: ReelProject[]; active: number; progress: number; total: number }) {
  const [theme, setTheme] = useState("paper");
  const [clock, setClock] = useState("");
  useEffect(() => {
    setTheme(getPref("theme") || "paper");
    const t = () => setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    t(); const id = setInterval(t, 1000); return () => clearInterval(id);
  }, []);
  const go = (k: number) => window.scrollTo({ top: k * window.innerHeight, behavior: "smooth" });
  const flipTheme = () => { const v = theme === "paper" ? "blueprint" : "paper"; setPref("theme", v); setTheme(v); };
  const recruiter = () => setPref("recruiter", "on");
  const a = active >= 0 ? projects[active] : null;

  return (
    <div className="hud" data-hero={progress < 0.5}>
      <div className="hud-tl mono">
        <a href={withBasePath("/")} onClick={(e) => { e.preventDefault(); go(0); }}>ABISHEK <span className="muted">©26</span></a>
        <span className="muted">SENIOR PRODUCT DESIGNER</span>
        <span className="muted">{clock} IST</span>
      </div>
      <nav className="hud-tr mono" aria-label="Main">
        <a href="#work" onClick={(e) => { e.preventDefault(); go(1); }}>WORK</a>
        <a href={withBasePath("/v1#about")}>ABOUT</a>
        <a href={withBasePath("/v1#archive")}>ARCHIVE</a>
        <a href={`mailto:${site.email}`}>CONTACT</a>
        <button type="button" onClick={flipTheme} aria-label={`Switch to ${theme === "paper" ? "Blueprint (dark)" : "Paper (light)"} theme`}>{theme === "paper" ? "CHARCOAL ◐" : "PAPER ◑"}</button>
        <button type="button" onClick={recruiter}>RECRUITER MODE</button>
        <a className="hud-resume" href={withBasePath("/resume.pdf")}>RESUME ↓</a>
      </nav>
      <ol className="hud-bl mono" id="work" aria-label="Projects">
        {projects.map((p, i) => (
          <li key={p.n} data-on={active === i}>
            <button type="button" onClick={() => go(i + 1)}><span className="muted">{p.n}</span> {p.title.toUpperCase()}</button>
          </li>
        ))}
      </ol>
      <div className="hud-br" aria-live="polite">
        {a ? (
          <>
            <p className="mono accent-ink">{a.n} · {a.tier.toUpperCase()} · {a.kind.toUpperCase()}</p>
            <h2 className="hud-title">{a.title}</h2>
            <p className="hud-line">{a.line}</p>
            <ul className="chips">{a.chips.map((c) => <li key={c} className="mono">{c}</li>)}</ul>
            <a className="link" href={withBasePath(a.href)}>View case study →</a>
          </>
        ) : null}
      </div>
      <div className="hud-progress mono" aria-hidden="true">
        <span>{String(Math.min(total, Math.max(0, Math.round(progress)))).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
        <i><b style={{ transform: `scaleX(${Math.min(1, progress / (total + 1))})` }} /></i>
        <span>{progress < 0.5 ? "SCROLL TO ENTER THE REEL ↓" : progress > total + 0.5 ? "END" : "SCROLL"}</span>
      </div>
    </div>
  );
}
