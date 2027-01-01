"use client";
import { withBasePath } from "@/lib/base-path";
// Archive: earlier work as big type rows. Hover fills the row from the left in the accent,
// and a preview card follows the cursor; its picture renders from coarse pixels to sharp (lo-fi → hi-fi).
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { archive, archiveHref } from "@/content/archive";

type P = { scene: number; rendered: number; isStatic: boolean; index: number };

export function ArchiveScene({ scene, rendered, isStatic, index }: P) {
  const card = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(-1);
  const [dir, setDir] = useState<"top" | "bottom">("top");
  const pos = useRef({ x: 0, y: 0, cx: 0, cy: 0, vx: 0 });
  const raf = useRef(0);

  // the card trails the cursor and leans into its movement
  useEffect(() => {
    if (on < 0) return;
    const tick = () => {
      const p = pos.current, el = card.current;
      const nx = p.cx + (p.x - p.cx) * 0.16, ny = p.cy + (p.y - p.cy) * 0.16;
      p.vx += (nx - p.cx - p.vx) * 0.2; p.cx = nx; p.cy = ny;
      if (el) el.style.transform = `translate(${p.cx}px, ${p.cy}px) translate(-50%, -50%) rotate(${Math.max(-8, Math.min(8, p.vx * 0.5))}deg)`;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [on]);

  // pixel render: 1/40 → full resolution in a few steps
  useEffect(() => {
    if (on < 0) return;
    const c = canvas.current; if (!c) return;
    const ctx = c.getContext("2d")!;
    const img = new Image(); img.src = archive[on].image;
    let alive = true;
    const steps = [40, 24, 14, 8, 4, 2, 1];
    img.decode().catch(() => {}).then(() => {
      if (!alive) return;
      const W = c.width, H = c.height, k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const sw = W / k, sh = H / k, sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
      const tmp = document.createElement("canvas"), t = tmp.getContext("2d")!;
      steps.forEach((s, i) => window.setTimeout(() => {
        if (!alive) return;
        tmp.width = Math.max(1, Math.round(W / s)); tmp.height = Math.max(1, Math.round(H / s));
        t.drawImage(img, sx, sy, sw, sh, 0, 0, tmp.width, tmp.height);
        ctx.imageSmoothingEnabled = s === 1; ctx.clearRect(0, 0, W, H);
        ctx.drawImage(tmp, 0, 0, W, H);
      }, i * 55));
    });
    return () => { alive = false; };
  }, [on]);

  const enter = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setDir(e.clientY < r.top + r.height / 2 ? "top" : "bottom");
    if (on < 0) { pos.current.cx = e.clientX; pos.current.cy = e.clientY; }
    setOn(i);
  };
  const leave = (e: MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setDir(e.clientY < r.top + r.height / 2 ? "top" : "bottom");
  };
  const move = (e: MouseEvent) => { pos.current.x = e.clientX; pos.current.y = e.clientY; };

  return (
    <section className="sw-scene sw-archive" data-scene={index} data-active={scene === index} data-rendered={isStatic || rendered === index} aria-labelledby="sw-arch-h" onMouseMove={move} onMouseLeave={() => setOn(-1)}>
      <header className="arch-head" data-keep>
        <p className="mono label">08 · ARCHIVE · {String(archive.length).padStart(2, "0")} PROJECTS</p>
        <h2 id="sw-arch-h" className="arch-h">Archive</h2>
        <a className="btn lg arch-all" href={withBasePath(archiveHref)} target="_blank" rel="noreferrer">Behance ↗</a>
      </header>
      <ol className="arch-list" data-keep>
        {archive.map((a, i) => (
          <li key={a.number} style={{ "--i": i } as CSSProperties} data-on={on === i} data-dir={on === i ? dir : undefined}>
            <a href={withBasePath(a.href)} target="_blank" rel="noreferrer" onMouseEnter={enter(i)} onMouseLeave={leave} onFocus={() => setOn(i)} onBlur={() => setOn(-1)}>
              <span className="arch-fill" aria-hidden="true" />
              <span className="mono arch-n">{a.number}</span>
              <span className="arch-title">{a.title}</span>
              <span className="arch-tags"><span className="mono">{a.category}</span><span className="mono">Behance</span></span>
              <span className="arch-go" aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ol>
      <div ref={card} className="arch-card" data-show={on >= 0} aria-hidden="true">
        <canvas ref={canvas} width={360} height={270} />
        <span className="mono">VIEW PROJECT ↗</span>
      </div>
    </section>
  );
}
