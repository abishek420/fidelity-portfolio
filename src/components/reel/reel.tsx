"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reelProjects } from "@/content/reel";
import { site } from "@/content/site";
import { Hero } from "@/components/hero";
import { ReelHud } from "@/components/reel/reel-hud";
import { ReelList } from "@/components/reel/reel-list";
import type { ReelRect, ReelScene } from "@/components/reel/reel-scene";
import { motionOn, whenBooted } from "@/lib/prefs";

gsap.registerPlugin(ScrollTrigger);

export function Reel() {
  const host = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"reel" | "list" | "init">("init");
  const [p, setP] = useState(0);
  const [rect, setRect] = useState<ReelRect>({ x: 0, y: 0, w: 0, h: 0, index: -1, visible: false });
  const n = reelProjects.length;

  useEffect(() => {
    const decide = () => {
      let gl = false;
      try { gl = !!document.createElement("canvas").getContext("webgl2") || !!document.createElement("canvas").getContext("webgl"); } catch {}
      setMode(gl && document.documentElement.dataset.recruiter !== "on" ? "reel" : "list");
    };
    decide();
    window.addEventListener("fx:prefs", decide);
    return () => window.removeEventListener("fx:prefs", decide);
  }, []);

  useEffect(() => {
    if (mode !== "reel" || !host.current) return;
    let scene: ReelScene | null = null, st: ScrollTrigger | null = null, cancelled = false;
    let lastRect = "";
    const onRect = (r: ReelRect) => {
      const key = `${Math.round(r.x)}|${Math.round(r.y)}|${Math.round(r.w)}|${Math.round(r.h)}|${r.index}|${r.visible}`;
      if (key !== lastRect) { lastRect = key; setRect(r); }
    };
    import("@/components/reel/reel-scene").then(({ ReelScene }) => {
      if (cancelled || !host.current) return;
      scene = new ReelScene(host.current, reelProjects.map((r) => r.image), onRect);
      const sync = () => { if (!scene) return; scene.readColors(); if (motionOn() && !document.hidden) scene.start(); else scene.stop(); };
      st = ScrollTrigger.create({
        trigger: spacer.current, start: "top top", end: "bottom bottom",
        snap: motionOn() ? { snapTo: 1 / (n + 1), duration: { min: 0.35, max: 0.9 }, delay: 0.12, ease: "power2.inOut" } : undefined,
        onUpdate: (s) => { const v = s.progress * (n + 1); scene?.setTarget(v); setP(v); },
      });
      const move = (e: PointerEvent) => scene?.setMouse(e.clientX, e.clientY);
      const resize = () => scene?.resize();
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("resize", resize);
      window.addEventListener("fx:prefs", sync);
      document.addEventListener("visibilitychange", sync);
      sync();
      whenBooted(() => ScrollTrigger.refresh());
      cleanup = () => {
        window.removeEventListener("pointermove", move); window.removeEventListener("resize", resize);
        window.removeEventListener("fx:prefs", sync); document.removeEventListener("visibilitychange", sync);
      };
    });
    let cleanup = () => {};
    return () => { cancelled = true; cleanup(); st?.kill(); scene?.destroy(); };
  }, [mode, n]);

  if (mode === "list") return <ReelList />;

  const heroOut = Math.min(1, p * 1.6);
  const endIn = Math.max(0, Math.min(1, (p - n - 0.4) * 1.8));
  const active = rect.visible ? reelProjects[rect.index] : null;

  return (
    <main id="main" tabIndex={-1} className="reel" data-own-scroll>
      <div className="reel-title" aria-hidden="true">
        {reelProjects.map((r, i) => <span key={r.n} data-on={rect.index === i && rect.visible}>{r.title}</span>)}
      </div>
      <div ref={host} className="reel-gl" aria-hidden="true" />
      <div className="reel-hero" style={{ opacity: 1 - heroOut, transform: `translateY(${-heroOut * 40}px) scale(${1 - heroOut * 0.04})`, visibility: heroOut >= 1 ? "hidden" : "visible" }}>
        <Hero />
      </div>
      {active ? (
        <a className="reel-target" href={withBasePath(active.href)} aria-label={`Open the ${active.title} case study`}
          style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}>
          <span className="reel-br"><i /><i /><i /><i /></span>
          <span className="mono reel-frame-label">{active.frame}</span>
          <span className="mono reel-cta">VIEW CASE STUDY →</span>
        </a>
      ) : null}
      <ReelHud projects={reelProjects} active={rect.visible ? rect.index : -1} progress={p} total={n} />
      <section className="reel-end" aria-labelledby="reel-end-title" style={{ opacity: endIn, visibility: endIn <= 0 ? "hidden" : "visible", transform: `translateY(${(1 - endIn) * 40}px)` }}>
        <p className="mono label">END OF REEL · {String(n).padStart(2, "0")} PROJECTS</p>
        <h2 id="reel-end-title" className="close-title">Let’s build the next system.</h2>
        <div className="close-actions">
          <a className="btn btn-solid" href={`mailto:${site.email}`}>Email me</a>
          <a className="btn" href={withBasePath("/resume.pdf")}>Resume ↓</a>
          <a className="btn" href={withBasePath("/v1#archive")}>Archive</a>
          <a className="btn" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        </div>
      </section>
      <div ref={spacer} className="reel-spacer" style={{ height: `${(n + 2) * 100}vh` }} />
      <div className="sr-only"><ReelList /></div>
    </main>
  );
}
