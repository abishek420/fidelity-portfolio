"use client";
import { withBasePath } from "@/lib/base-path";
// A fanned hand of project screens under the hero button. It keeps cycling: the front card slides back into the
// fan and the next one swings forward. Black and white by default; the card under the mouse fades into its real
// colours (and the cycling pauses); a click opens that project. Drag the fan with the mouse (or swipe) to move
// through it; a click on a side card brings it to the front. Sized to the free space under the button.
import { useEffect, useRef, useState } from "react";
import { LiquidCard } from "./liquid-card";
import { Pic } from "@/components/pic";

export const FAN = [
  { src: withBasePath("/hero/shots/citi.webp"), name: "Citi Hong Kong", href: "/work/hong-kong-website-revamp", a: 900 / 563, kind: "website redesign" },
  { src: withBasePath("/home/mo.webp"), name: "Media Optimizer", href: "/work/media-optimizer", a: 1600 / 999, kind: "case study" },
  { src: withBasePath("/home/qiib-thumb.webp"), name: "QIIB", href: "/work/qiib-digital-banking", a: 1.6, kind: "case study" },
  { src: withBasePath("/hero/shots/ua.webp"), name: "Universal Asset", href: "/work/universal-asset", a: 900 / 506, kind: "case study" },
  { src: withBasePath("/home/vq-fnl.webp"), name: "ViewQwest Fibernet Lite", href: "/work/viewquest-fnl", a: 1800 / 1124, kind: "case study" },
  { src: withBasePath("/home/udb-approach.webp"), name: "Union Digital Bank", href: "/creative#udb", a: 1600 / 547, kind: "campaign" },
] as const;

export function CardFan({ active }: { active: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);              // card height, from the free space under the button
  const hover = useRef(-1);
  const activeRef = useRef(active); activeRef.current = active;
  const liquid = useRef<LiquidCard | null>(null);
  // shared with the motion loop: position f, an eased move from → to, and when the auto-cycle may continue
  const S = useRef({ f: 0, from: 0, to: 0, t0: 0, dur: 1100, waitUntil: 0, n: FAN.length, step: 1 });
  const drag = useRef({ on: false, moved: false, x0: 0, f0: 0, id: -1 });
  const glide = (target: number, dur: number) => { const st = S.current, now = performance.now(); st.from = st.f; st.to = target; st.t0 = now; st.dur = dur; st.waitUntil = now + 6000; };
  const front = () => { const st = S.current; return ((Math.round(st.f) % st.n) + st.n) % st.n; };
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const st = S.current; drag.current = { on: true, moved: false, x0: e.clientX, f0: st.f, id: e.pointerId };
    st.from = st.to = st.f; st.waitUntil = performance.now() + 6000;
  };
  const dmove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d.on || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} e.currentTarget.dataset.drag = "true"; liquid.current?.detach(); hover.current = -1; }
    if (d.moved) { const st = S.current; st.f = st.from = st.to = d.f0 - dx / st.step; st.waitUntil = performance.now() + 6000; }
  };
  const up = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d.on) return; d.on = false;
    delete e.currentTarget.dataset.drag;
    if (d.moved) { glide(Math.round(S.current.f), 420); window.setTimeout(() => { d.moved = false; }, 0); }   // the click that follows a drag is ignored, the next one counts
  };
  const fx = () => {
    const html = document.documentElement;
    if (html.dataset.motion === "off" || html.dataset.recruiter === "on" || innerWidth < 760 || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(hover: none)").matches) return null;
    if (!liquid.current) liquid.current = new LiquidCard();
    return liquid.current.ok ? liquid.current : null;
  };
  useEffect(() => () => { liquid.current?.destroy(); liquid.current = null; }, []);
  const enter = (i: number, e: React.PointerEvent<HTMLAnchorElement>) => {
    hover.current = i;
    const l = fx(); if (!l) return;
    l.attach(e.currentTarget, e.currentTarget.querySelector("img")!); l.move(e.nativeEvent);
  };
  const leave = () => { hover.current = -1; liquid.current?.detach(); };
  const open = (e: React.MouseEvent<HTMLAnchorElement>, href: string, i: number) => {
    if (drag.current.moved) { e.preventDefault(); drag.current.moved = false; return; }   // it was a drag, not a click
    if (i !== front()) {                                                                   // a side card: bring it to the front
      e.preventDefault(); const st = S.current; let k = i - front(); k = ((k % st.n) + st.n + st.n / 2) % st.n - st.n / 2;
      glide(Math.round(st.f) + Math.round(k), 650); return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;              // new tab etc.: let the browser do it
    e.preventDefault();
    // the front card opens its project through the site's page transition (a plain link click it can catch)
    const go = () => { const a = document.createElement("a"); a.href = withBasePath(href); a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove(); };
    const l = liquid.current;
    if (l?.ok) { l.splash(e.nativeEvent as unknown as PointerEvent); window.setTimeout(go, 320); } else go();
  };

  // size: whatever room is left between the button and the bottom of the hero (never overlapping either)
  useEffect(() => {
    const el = box.current; if (!el) return;
    const measure = () => {
      const title = el.parentElement!, hero = title.parentElement!;
      const others = Array.from(title.children).filter((c) => c !== el) as HTMLElement[];
      const used = others.reduce((s, c) => s + c.getBoundingClientRect().height, 0) + (others.length) * parseFloat(getComputedStyle(title).rowGap || "18");
      const H = hero.clientHeight, W = hero.clientWidth;
      const free = H - used - 96 - 70;                                    // header room + bottom hint
      const byWidth = (W * 0.9) / (1 + 0.62 * 2) / 1.6;                   // the fan's full spread must fit the width
      // the outer cards sit lower and tilted: the whole fan is ~1.45× a card's height
      setH(Math.max(0, Math.min(free / 1.45, byWidth, 230)));
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el.parentElement!.parentElement!);
    addEventListener("resize", measure);
    return () => { ro.disconnect(); removeEventListener("resize", measure); };
  }, []);

  // motion: the front index glides one step every 2.8 s (eased); paused while a card is hovered or off screen
  useEffect(() => {
    const el = box.current; if (!el || !h) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".cf-card"));
    const n = cards.length, w = h * 1.6;
    const st = S.current; st.step = w * 0.31; st.waitUntil = performance.now() + 1800;
    let raf = 0, prev = performance.now();
    const lifts = cards.map(() => 0);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
    const place = () => {
      cards.forEach((c, i) => {
        let k = i - st.f; k = ((k % n) + n + n / 2) % n - n / 2;          // −3 … 3 around the front
        const ak = Math.abs(k), vis = Math.max(0, Math.min(1, 2.7 - ak));
        lifts[i] += ((hover.current === i ? -10 : 0) - lifts[i]) * 0.18;
        const lift = lifts[i];
        c.style.transform = `translate(-50%, 0) translate3d(${(k * w * 0.31).toFixed(1)}px, ${(Math.pow(ak, 1.25) * h * 0.07 + lift).toFixed(1)}px, 0) rotate(${(k * 6.5).toFixed(2)}deg) scale(${(1 - ak * 0.08).toFixed(3)})`;
        c.style.opacity = vis.toFixed(3);
        c.style.zIndex = String(100 - Math.round(ak * 10));
        c.style.setProperty("--dim", Math.min(0.55, ak * 0.2).toFixed(3));
        c.style.pointerEvents = vis > 0.5 ? "auto" : "none";
      });
    };
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const frame = (now: number) => {
      raf = 0;
      const dt = now - prev; prev = now;
      if (!activeRef.current || document.hidden) { raf = requestAnimationFrame(frame); return; }
      const dragging = drag.current.on && drag.current.moved;
      if (hover.current >= 0 && st.dur === 1100) { st.t0 += dt; st.waitUntil = Math.max(st.waitUntil, now + 900); }   // hovering holds the auto-cycle where it is
      if (!dragging && st.from === st.to && hover.current < 0 && !reduce && now > st.waitUntil) { st.from = st.f; st.to = Math.round(st.f) + 1; st.t0 = now; st.dur = 1100; }
      if (!dragging && st.from !== st.to) {
        const x = Math.min(1, (now - st.t0) / st.dur);
        st.f = st.from + (st.to - st.from) * ease(x);
        if (x >= 1) { st.f = st.to; st.from = st.to; st.waitUntil = Math.max(st.waitUntil, now + 1700); st.dur = 1100; }
      }
      place();
      raf = requestAnimationFrame(frame);
    };
    place(); raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [h]);

  return (
    <div ref={box} className="cf" style={{ height: h ? h * 1.45 : 0, ["--h" as string]: `${h}px` }} aria-label="Selected projects"
      onPointerDown={down} onPointerMove={dmove} onPointerUp={up} onPointerCancel={up}>
      {FAN.map((p, i) => (
        <a key={p.src} className="cf-card" href={withBasePath(p.href)} aria-label={`${p.name} — open ${p.kind}`} draggable={false} data-no-tx
          onPointerEnter={(e) => enter(i, e)} onPointerMove={(e) => liquid.current?.move(e.nativeEvent)} onPointerLeave={leave} onClick={(e) => open(e, p.href, i)}
          onFocus={() => { hover.current = i; }} onBlur={() => { hover.current = -1; }}>
          <Pic src={p.src} alt="" loading="eager" decoding="async" draggable={false} />
          <span className="mono cf-name">{p.name}</span>
        </a>
      ))}
    </div>
  );
}
