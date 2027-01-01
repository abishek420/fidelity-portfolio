"use client";
import { normalizeRoute } from "@/lib/base-path";
// Footer, after heronaiapp.com + reality-is.com: a short call to action, tidy link columns, and a full-width
// outline "ABISHEK" that fills with orange dots wherever the cursor (or finger) passes, then fades back.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " IST");
    f(); const id = window.setInterval(f, 1000); return () => clearInterval(id);
  }, []);
  return <span>{t}</span>;
}

function Wordmark() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, g = c.getContext("2d")!, html = document.documentElement;
    const still = html.dataset.motion === "off" || html.dataset.recruiter === "on";
    let W = 0, H = 0, dpr = 1, dots: Float32Array = new Float32Array(0), heat: Float32Array = new Float32Array(0), raf = 0, alive = true;
    const trail: { x: number; y: number; l: number }[] = [];
    const css = () => { const s = getComputedStyle(html); return { fg: s.getPropertyValue("--fg").trim(), ac: s.getPropertyValue("--accent").trim(), line: s.getPropertyValue("--line-strong").trim() }; };
    let col = css();
    const font = (h: number) => `800 ${h}px "Manrope Variable", Manrope, sans-serif`;
    const build = () => {
      const r = c.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; dpr = Math.min(2, devicePixelRatio); W = Math.round(r.width); H = Math.round(r.height);
      c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // dot positions inside the letters
      const o = document.createElement("canvas"); o.width = W; o.height = H; const og = o.getContext("2d", { willReadFrequently: true })!;
      og.font = font(H * 1.12); og.textBaseline = "alphabetic"; const m = og.measureText("ABISHEK"); const sx = W / m.width;
      og.setTransform(sx, 0, 0, 1, 0, 0); og.fillText("ABISHEK", 0, H * 0.96);
      const d = og.getImageData(0, 0, W, H).data, step = W < 700 ? 5 : 7, pts: number[] = [];
      for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) if (d[((y | 0) * W + (x | 0)) * 4 + 3] > 128) pts.push(x, y);
      dots = new Float32Array(pts); heat = new Float32Array(pts.length / 2);
      draw();
    };
    const outline = () => {
      g.save(); g.font = font(H * 1.12); const m = g.measureText("ABISHEK"); g.setTransform(dpr * (W / m.width), 0, 0, dpr, 0, 0);
      if (still) { g.fillStyle = col.fg; g.fillText("ABISHEK", 0, H * 0.96); } else { g.strokeStyle = col.line; g.lineWidth = 1.2 / (W / m.width); g.strokeText("ABISHEK", 0, H * 0.96); }
      g.restore();
    };
    const draw = () => {
      g.clearRect(0, 0, W, H); outline(); if (still) return;
      let hot = false; const n = heat.length, R = Math.max(46, W * 0.045);
      for (let i = 0; i < n; i++) {
        const x = dots[i * 2], y = dots[i * 2 + 1];
        for (const p of trail) { const dx = x - p.x, dy = y - p.y, q = 1 - (dx * dx + dy * dy) / (R * R); if (q > 0) heat[i] = Math.max(heat[i], q * p.l); }
        if (heat[i] > 0.02) { hot = true; const h = heat[i], s = 1.2 + h * 3.2; g.fillStyle = h > 0.55 ? col.ac : col.fg; g.globalAlpha = Math.min(1, h * 1.6); g.fillRect(x - s / 2, y - s / 2, s, s); heat[i] *= 0.965; }
      }
      g.globalAlpha = 1;
      for (let i = trail.length - 1; i >= 0; i--) { trail[i].l *= 0.86; if (trail[i].l < 0.05) trail.splice(i, 1); }
      if (hot || trail.length) raf = requestAnimationFrame(draw); else raf = 0;
    };
    const add = (cx: number, cy: number) => {
      const r = c.getBoundingClientRect(); const x = cx - r.left, y = cy - r.top; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) return;
      trail.push({ x, y, l: 1 }); if (trail.length > 24) trail.shift(); if (!raf) raf = requestAnimationFrame(draw);
    };
    const pm = (e: PointerEvent) => add(e.clientX, e.clientY);
    const tm = (e: TouchEvent) => { const t = e.touches[0]; if (t) add(t.clientX, t.clientY); };
    document.fonts.ready.then(() => alive && build());
    const ro = new ResizeObserver(() => build()); ro.observe(c);
    const mo = new MutationObserver(() => { col = css(); draw(); }); mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    if (!still) { c.addEventListener("pointermove", pm); c.addEventListener("touchmove", tm, { passive: true }); }
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); c.removeEventListener("pointermove", pm); c.removeEventListener("touchmove", tm); };
  }, []);
  return <canvas ref={cv} className="sf-mark" role="img" aria-label="Abishek" />;
}

export function SiteFooter() {
  const path = normalizeRoute(usePathname());
  if (path.startsWith("/work/")) return null; // case pages end with the "next project" pull instead
  return (
    <footer className="sf" data-drain>
      {path !== "/contact" ? (
        <div className="sf-cta">
          <p className="mono">NEXT</p>
          <h2 className="sf-big">Hiring a senior <span className="serif">product designer?</span></h2>
          <div className="sf-btns">
            <Link href="/contact" className="btn lg lg-accent">Let’s talk →</Link>
          </div>
        </div>
      ) : null}
      <div className="sf-cols">
        <div><p className="mono">PAGES</p><Link href="/">Home</Link><Link href="/work">Work</Link><Link href="/creative">Creative</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link></div>
        <div><p className="mono">ELSEWHERE</p><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={site.behance} target="_blank" rel="noreferrer">Behance ↗</a><a href={`mailto:${site.email}`}>Email ↗</a></div>
        <div><p className="mono">LOCAL TIME</p><span className="sf-time"><Clock /></span><span className="sf-small">Chennai, India · open to remote</span></div>
      </div>
      <Wordmark />
      <p className="sf-legal mono"><span>© 2026 ABISHEK</span><span>DESIGNED + BUILT BY ABISHEK</span></p>
    </footer>
  );
}
