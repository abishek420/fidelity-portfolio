"use client";
import { withBasePath } from "@/lib/base-path";
// Hero: your name, huge, with your work orbiting it in 3D: screens pass in front and behind,
// soften out of focus and speed up as you scroll. Drag to spin it.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Orbit } from "./orbit";
import { CardFan } from "./card-fan";
import { SilkText } from "./silk-text";
import { afterLoad } from "@/lib/after-load";
import { VaporType } from "../pages/vapor-type";

// only the major projects, all as flat landscape thumbnails at their real ratios
// (the spiral of screens was replaced by the card fan under the button; kept for reference)
export const SHOTS = [
  [withBasePath("/home/mo.webp"), "Media Optimizer", 1600 / 999],
  [withBasePath("/home/qiib-thumb.webp"), "QIIB", 1.6],
  [withBasePath("/hero/shots/citi.webp"), "Citi HK", 900 / 563],
  [withBasePath("/home/udb-approach.webp"), "Union Digital Bank", 1600 / 547],
  [withBasePath("/hero/shots/ua.webp"), "Universal Asset", 900 / 506],
  [withBasePath("/home/vq-fnl.webp"), "ViewQwest Fibernet Lite", 1800 / 1124],
] as const;

// the homepage scroll engine asks the hero first: one scroll brings the cards out of the galaxy (or back in)
export const heroStep = { can: (_dir: number) => false, go: (_dir: number) => {}, scrub: (_delta: number) => {} };

type Galaxy = { setYaw(r: number): void; setLift(t: number): void; setZoom(t: number): void; setPointer(x: number, y: number): void; setPaper(on: boolean): void; boost(v: number): void; setActive(on: boolean): void; destroy(): void };

export function OrbitHero({ active, ready = true, children }: { active: boolean; ready?: boolean; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const orbit = useRef<Orbit | null>(null);
  const galaxy = useRef<Galaxy | null>(null);
  const activeRef = useRef(active); activeRef.current = active;
  const zoomTo = useRef(0); // the galaxy starts small and far away
  const introDone = useRef(false);
  const prog = useRef({ p: 0, ps: 0, touched: false, hold: 0 }); // scroll progress, kept across re-renders

  // the galaxy behind the hero (Riotters R&D galaxy scene): motion on only; phones get a lighter version
  useEffect(() => {
    const el = sky.current; if (!el) return;
    const html = document.documentElement;
    const ok = () => html.dataset.motion !== "off" && html.dataset.recruiter !== "on";
    const phone = window.innerWidth < 760;
    if (!ok()) return;
    let dead = false, raf = 0, lastSpin = 0;
    const paper = () => html.dataset.theme !== "blueprint";
    // WebGPU where the machine really has it, otherwise WebGL 2
    type Adapter = { isFallbackAdapter?: boolean; info?: { vendor?: string; architecture?: string; description?: string } } | null;
    const gpu = (navigator as unknown as { gpu?: { requestAdapter(): Promise<Adapter> } }).gpu;
    const adapter = (gpu ? gpu.requestAdapter().catch(() => null) : Promise.resolve(null)).then((x: Adapter) => {
      // a software adapter (no real graphics card) can report WebGPU yet draw nothing: use WebGL 2 there
      const i = x?.info, sw = /swiftshader|llvmpipe|software|cpu/i.test(`${i?.vendor} ${i?.architecture} ${i?.description}`);
      return x && !x.isFallbackAdapter && !sw ? x : null;
    });
    // the 3D engine loads after the first screen: it never delays the page, and the galaxy fades in once ready
    const stopWait = afterLoad(() => Promise.all([import("./galaxy-scene"), adapter]).then(([{ createGalaxyScene }, a]) => {
      if (dead) return;
      const make = (webgl: boolean) => {
        const g = createGalaxyScene(el, {
          paper: paper(), forceWebGL: webgl, zoom: zoomTo.current,
          // phones: fewer particles, lower resolution (the scene still lowers itself further if it runs slow)
          ...(phone ? { count: 28_000, stars: 3_000, maxDpr: 1, bloom: 0.55 } : {}), onReady: () => el.setAttribute("data-on", ""),
          // WebGPU failed on this machine: start again on WebGL 2 (once)
          onLost: () => { if (dead || webgl) return; setTimeout(() => { if (dead) return; galaxy.current?.destroy(); make(true); }, 0); },
        }) as Galaxy;
        galaxy.current = g; g.setActive(activeRef.current); g.setZoom(zoomTo.current);
      };
      make(!a);
      // follow the cards: same spin, a swirl boost while dragging fast, lift on scroll
      const tick = () => {
        const o = orbit.current, g = galaxy.current;
        if (o && g) { const s = o.spin, v = s - lastSpin; lastSpin = s; g.setYaw(s * 0.6); if (Math.abs(v) > 0.01) g.boost(Math.min(1.5, Math.abs(v) * 6)); g.setLift(o.extra); }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }).catch(() => {}));
    const mo = new MutationObserver(() => galaxy.current?.setPaper(paper()));
    mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    const mv = (e: PointerEvent) => galaxy.current?.setPointer(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    addEventListener("pointermove", mv, { passive: true });
    return () => { dead = true; stopWait(); cancelAnimationFrame(raf); mo.disconnect(); removeEventListener("pointermove", mv); galaxy.current?.destroy(); galaxy.current = null; };
  }, []);
  useEffect(() => {
    galaxy.current?.setActive(active);
    const html = document.documentElement;
    if (active) html.dataset.galaxy = "1"; else delete html.dataset.galaxy;
    return () => { delete html.dataset.galaxy; };
  }, [active]);
  useEffect(() => {
    const el = host.current; if (!el) return;
    const mobile = () => window.innerWidth < 760;
    // a wide spiral wrapping around the name (Bloop "Spiral", turned on its side so the name stays readable)
    const o = new Orbit(el, {
      shape: "spiral", speed: 0.16, titleZ: 100,
      radius: () => mobile() ? { x: 0.46, y: 0.24, z: 0.3 } : { x: 0.44, y: 0.19, z: 0.26 },
      size: () => mobile() ? window.innerWidth * 0.26 : Math.min(320, window.innerWidth * 0.17),
    });
    orbit.current = o; o.still();
    const sc = () => { o.extra = Math.min(1, Math.max(0, window.scrollY / window.innerHeight / 0.85)); };
    window.addEventListener("scroll", sc, { passive: true }); sc();
    return () => { window.removeEventListener("scroll", sc); o.destroy(); orbit.current = null; };
  }, []);
  useEffect(() => { const o = orbit.current; if (!o) return; if (active) o.start(); else o.stop(); }, [active]);

  // the name as silk (motion on, not recruiter mode)
  const silk = useRef<SilkText | null>(null);
  useEffect(() => {
    const h1 = host.current?.querySelector<HTMLElement>(".sw-name"), html = document.documentElement;
    if (!h1 || html.dataset.motion === "off" || html.dataset.recruiter === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const st = new SilkText(h1, () => html.dataset.theme !== "blueprint");
    if (!st.ok) { st.destroy(); return; }
    silk.current = st;
    return () => { st.destroy(); silk.current = null; };
  }, []);
  useEffect(() => { silk.current?.setActive(active); }, [active]);

  // the role line above the name cycles: each phrase condenses out of vapour, holds, drifts away
  useEffect(() => {
    const k = host.current?.querySelector<HTMLElement>(".hero-kicker"); if (!k) return;
    const html = document.documentElement;
    if (html.dataset.motion === "off" || html.dataset.recruiter === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const v = new VaporType(k, { mode: "cycle", phrases: ["SENIOR PRODUCT DESIGNER · INDIA", "DESIGNING FOR BANKS, TELCOS & EDUCATION", "FINALIST · MARKIES 2026"], vapor: "rgb(255,77,28)", delay: 3500, condense: 1.6, hold: 3200, dissolve: 1.6 });
    if (!v.ok) { v.destroy(); return; }
    return () => v.destroy();
  }, []);

  // ---- intro: after the loader only a small galaxy shows. Scrolling grows it, raises the name at the centre
  //      and pulls the project screens into the galaxy, swirling inward until they orbit the name.
  //      Everything follows the scroll (and reverses); if nobody scrolls for 4 s it plays by itself. ----
  useEffect(() => {
    const el = host.current, o = orbit.current; if (!el || !o) return;
    const html = document.documentElement;
    // phones have no galaxy, so the hero shows straight away (no scroll-driven intro to wait for)
    const still = html.dataset.motion === "off" || html.dataset.recruiter === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 760;
    const name = el.querySelector<HTMLElement>(".sw-name");
    const rest = Array.from(el.querySelectorAll<HTMLElement>(".ob-title > :not(h1)"));
    const clear = () => { if (name) Object.assign(name.style, { transform: "", clipPath: "", filter: "", opacity: "" }); rest.forEach((r) => Object.assign(r.style, { opacity: "", transform: "" })); };
    const S = prog.current;
    let auto = 0, autoRaf = 0, raf = 0, applied = -1, last = performance.now();
    heroStep.can = (d) => introDone.current && (performance.now() < S.hold || (d > 0 ? S.p < 1 : S.p > 0 && window.scrollY < 4));
    heroStep.scrub = (delta) => {
      S.touched = true; window.clearTimeout(auto); cancelAnimationFrame(autoRaf);
      const was = S.p; S.p = Math.min(1, Math.max(0, S.p + Math.max(-220, Math.min(220, delta)) / 1800)); // ~9 mouse-wheel ticks, or one long trackpad swipe
      if ((S.p === 1 || S.p === 0) && S.p !== was) S.hold = performance.now() + 750;
    };
    heroStep.go = (d) => heroStep.scrub(d * 220);
    if (still || (!active && !introDone.current)) {
      el.dataset.intro = "done"; clear(); o.setEmerge(1, true); zoomTo.current = 1; galaxy.current?.setZoom(1);
      if (still) { introDone.current = true; S.p = S.ps = 1; }
      return;
    }
    if (!ready) { if (!introDone.current) { el.dataset.intro = "wait"; o.setEmerge(0, true); } return; }
    if (!introDone.current) {
      el.querySelectorAll<HTMLImageElement>(".ob-card img").forEach((im) => im.decode?.().catch(() => {}));
      el.dataset.intro = "play"; o.setEmerge(0, true); S.p = S.ps = 0;
      zoomTo.current = 0.3; galaxy.current?.setZoom(0.3);               // step 1: a small galaxy
      introDone.current = true;
    }
    const ease = (t: number) => t * t * (3 - 2 * t), cl = (v: number) => Math.min(1, Math.max(0, v));
    // one loop drives the name, the galaxy size and the cards from the same eased scroll value
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      S.ps += (S.p - S.ps) * (1 - Math.pow(0.002, dt));                 // smooth follow
      if (Math.abs(S.p - S.ps) < 0.0005) S.ps = S.p;
      const ps = S.ps;
      if (ps === applied) { raf = requestAnimationFrame(tick); return; }   // settled: nothing to write
      applied = ps;
      o.setEmerge(ps, true);
      const z = 0.3 + 0.7 * ease(cl(ps / 0.7)); zoomTo.current = z; galaxy.current?.setZoom(z);
      const r = ease(cl((ps - 0.12) / 0.36));                            // the name rises from behind a mask line
      if (name) {
        if (r >= 1) Object.assign(name.style, { transform: "", clipPath: "", filter: "", opacity: "1" });
        else Object.assign(name.style, { transform: `translateY(${((1 - r) * 100).toFixed(2)}%)`, clipPath: `inset(0 0 ${((1 - r) * 100).toFixed(2)}% 0)`, filter: r > 0.98 ? "none" : `blur(${((1 - r) * 10).toFixed(1)}px)`, opacity: String(0.15 + 0.85 * r) });
      }
      const t2 = ease(cl((ps - 0.5) / 0.3));
      rest.forEach((x, i) => { const q = ease(cl(t2 * 1.4 - i * 0.2)); x.style.opacity = String(q); x.style.transform = `translateY(${((1 - q) * 12).toFixed(1)}px)`; });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // nobody scrolled: play it by itself, gently
    if (!S.touched && S.p < 1) auto = window.setTimeout(() => {
      if (S.touched) return;
      let l2 = performance.now();
      const step = (now: number) => { if (S.touched) return; S.p = Math.min(1, S.p + (now - l2) / 3600); l2 = now; if (S.p < 1) autoRaf = requestAnimationFrame(step); };
      autoRaf = requestAnimationFrame(step);
    }, 4000);
    return () => { window.clearTimeout(auto); cancelAnimationFrame(autoRaf); cancelAnimationFrame(raf); };
  }, [ready, active]);
  return (
    <div ref={host} className="ob" data-keep data-intro="wait">
      <div ref={sky} className="ob-galaxy" aria-hidden="true" />
      <div className="ob-title" data-orbit-title>{children}<CardFan active={active} /></div>
    </div>
  );
}
