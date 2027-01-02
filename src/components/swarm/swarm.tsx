"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useRef, useState } from "react";
import { ctaFor } from "@/content/cases";
import { phoneSrc } from "@/lib/phone-src";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flagships } from "@/content/home";
import { site } from "@/content/site";
import { Field, loadImage, type Rect } from "@/components/swarm/field";
import { Liquid } from "@/components/swarm/liquid";
import { UAScenes } from "@/components/swarm/ua-scenes";
import { OrbitHero, heroStep } from "@/components/swarm/orbit-hero";
import { smokeIn } from "@/components/swarm/text-fx";
import { RecArena } from "@/components/swarm/rec-arena";
import { liquidGlass } from "@/components/swarm/liquid-glass";
import { JabLoader } from "@/components/swarm/jab-loader";
import { useAfterLoad } from "@/lib/after-load";
import { aCanvas, A_PATH } from "@/components/swarm/a-mark";
import { BeforeAfter, Creative } from "@/components/swarm/more-scenes";
import { ArchiveScene } from "@/components/swarm/archive-scene";
import { uaShots, uaChapters, uaTiles, UA } from "@/content/ua";
import { SwarmHeader } from "@/components/swarm/swarm-header";
import { motionOn } from "@/lib/prefs";

gsap.registerPlugin(ScrollTrigger);

const clients = [
  { name: "Citi", logo: withBasePath("/hero/clients/Citi.webp") },
  { name: "ViewQwest", logo: withBasePath("/hero/clients/Viewquest.webp") },
  { name: "Xerago", logo: withBasePath("/hero/clients/Xerago.webp") },
  { name: "QIIB", logo: withBasePath("/hero/clients/QIIB.webp"), tall: true },
  { name: "Lyca", logo: withBasePath("/hero/clients/Lyca.webp") },
  { name: "Ujjivan Small Finance Bank", logo: withBasePath("/hero/clients/Ujjivan.webp") },
  { name: "Lakmē Academy", logo: withBasePath("/hero/clients/Lakme.webp") },
  { name: "Velammal Bodhi Campus", logo: withBasePath("/hero/clients/Velammal.webp"), tall: true },
];
import { AboutIntro } from "@/components/swarm/about-intro";
import { STOPS, END, SWIRL, SCENE, WORK_SCENE, WORK_OF } from "@/components/swarm/stops";
const UA_BASE = SCENE.uaBase;


const rectOf = (el: Element | null): Rect => { const r = el?.getBoundingClientRect(); return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : { x: 0, y: 0, w: 0, h: 0 }; };

function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " IST");
    f(); const id = window.setInterval(f, 1000); return () => clearInterval(id);
  }, []);
  return <span>{t}</span>;
}

export function Swarm() {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const [rendered, setRendered] = useState<number>(-1);
  const [live, setLive] = useState<boolean | null>(null);
  const field = useRef<Field | null>(null);
  const timers = useRef<number[]>([]);
  const [shot, setShot] = useState(0);
  const sceneRef = useRef(0), chapRef = useRef(0), fromBelow = useRef(false);
  const [badge, setBadge] = useState(0);
  const melt = useRef<Liquid | null>(null);
  const [compiling, setCompiling] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const typeName = () => {
    const f = field.current, name = root.current?.querySelector(".sw-name"); if (!f || !name) return;
    const cs = getComputedStyle(name), r = rectOf(name);
    f.to(f.text(site.name, { ...r, w: r.w * 1.02 }, `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`), 1.0);
  };
  const releaseHero = () => {
    const f = field.current, sc = root.current?.querySelector('[data-scene="0"]'); if (!f || !sc) return;
    f.to(f.grid(Array.from(sc.querySelectorAll(".ob-title > *")).map(rectOf)), 1.3);
  };
  const violet = useRef<[number, number, number]>([0.43, 0.29, 1]);

  useEffect(() => {
    const decide = () => {
      let gl = false;
      try { gl = !!document.createElement("canvas").getContext("webgl"); } catch {}
      setLive(gl && motionOn());
    };
    decide();
    window.addEventListener("fx:prefs", decide);
    return () => window.removeEventListener("fx:prefs", decide);
  }, []);

  // One particle field for the whole page.
  useEffect(() => {
    if (!live || !host.current) return;
    const f = new Field(host.current);
    const inks = () => {
      const css = getComputedStyle(document.documentElement);
      const hex = css.getPropertyValue("--fg").trim().replace("#", ""), n = parseInt(hex.length === 3 ? hex.split("").map((x) => x + x).join("") : hex, 16);
      f.ink = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
      f.inkAlpha = document.documentElement.dataset.theme === "blueprint" ? 0.55 : 0.5;
      const vh = css.getPropertyValue("--accent").trim().replace("#", ""), vn = parseInt(vh || "FF4D1C", 16);
      violet.current = [((vn >> 16) & 255) / 255, ((vn >> 8) & 255) / 255, (vn & 255) / 255];
    };
    inks();
    const themeMo = new MutationObserver(inks); themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    field.current = f;
    melt.current = new Liquid();
    f.start();
    const move = (e: PointerEvent) => {
      f.setMouse(e.clientX, e.clientY);
      root.current?.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      root.current?.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    const vis = () => (document.hidden ? f.stop() : f.start());
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", vis);
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      snap: { snapTo: (v) => { const max = ScrollTrigger.maxScroll(window) || 1, vh = window.innerHeight; const targets = STOPS.map((s) => (s * vh) / max); const at = (v * max) / vh; if (at > STOPS[SCENE.uaBase] + 0.05 && at < SWIRL[1] - 0.05) return v; return targets.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)); }, duration: { min: 0.8, max: 1.5 }, delay: 0.18, ease: "power3.inOut" },
      onUpdate: () => {
        const raw = window.scrollY / window.innerHeight, el = root.current;
        if (el) {
          const v = Math.min(1, Math.max(0, (raw - SWIRL[0]) / (SWIRL[1] - SWIRL[0])));
          el.style.setProperty("--v", v.toFixed(4));
          el.style.setProperty("--vc", Math.min(1, Math.max(0, (v - 0.72) / 0.28)).toFixed(4));
        }
        const y = window.scrollY / window.innerHeight + 0.3;
        let k = 0; STOPS.forEach((s, i) => { if (y >= s) k = i; });
        setScene((prev) => (prev === k ? prev : k));
      },
    });
    // One wheel gesture = one section. Trackpad momentum after a step is ignored, so a fast flick can't skip
    // scenes. Inside the Universal Asset swirl the wheel scrolls freely (that scene is scrubbed).
    let busy = false, lastWheel = 0, lastMag = 0, stepLock = 0, tw: gsap.core.Tween | null = null;
    // phones: on the product scene a swipe moves one step; at either end the page scrolls as normal
    let ty0 = 0, stepped = false;
    const ts = (e: TouchEvent) => { ty0 = e.touches[0].clientY; stepped = false; };
    const tmv = (e: TouchEvent) => {
      if (document.documentElement.dataset.recruiter === "on") return;
      if (sceneRef.current === 0) {
        const d0 = Math.sign(ty0 - e.touches[0].clientY);
        if (d0 && heroStep.can(d0)) { e.preventDefault(); heroStep.scrub((ty0 - e.touches[0].clientY) * 2.2); ty0 = e.touches[0].clientY; }
        return;
      }
      if (sceneRef.current !== UA_BASE + 2) return;
      const dy = ty0 - e.touches[0].clientY, dir = Math.sign(dy), c = chapRef.current;
      if (!dir || !((dir > 0 && c < uaChapters.length - 1) || (dir < 0 && c > 0))) return;
      e.preventDefault();
      if (!stepped && Math.abs(dy) > 36 && performance.now() > stepLock) { stepped = true; stepLock = performance.now() + 750; chapterGo.current(c + dir); }
    };
    window.addEventListener("touchstart", ts, { passive: true }); window.addEventListener("touchmove", tmv, { passive: false });
    const stepTo = (dir: number) => {
      const at = window.scrollY / window.innerHeight;
      const j = dir > 0 ? STOPS.findIndex((s) => s > at + 0.04) : STOPS.map((s, k) => [s, k]).filter(([s]) => s < at - 0.04).pop()?.[1] ?? -1;
      if (j < 0 || j >= STOPS.length) return false;
      busy = true; const o = { y: window.scrollY }, far = Math.abs(STOPS[j] - at);
      tw = gsap.to(o, { y: STOPS[j] * window.innerHeight, duration: Math.min(1.5, 0.95 + far * 0.25), ease: "power3.inOut", onUpdate: () => window.scrollTo(0, o.y), onComplete: () => { window.setTimeout(() => (busy = false), 220); } });
      return true;
    };
    const toTop = (e: Event) => {
      e.preventDefault(); tw?.kill(); busy = true; const o = { y: window.scrollY };
      tw = gsap.to(o, { y: 0, duration: Math.min(1.8, 0.8 + o.y / window.innerHeight * 0.12), ease: "power3.inOut", onUpdate: () => window.scrollTo(0, o.y), onComplete: () => { window.setTimeout(() => (busy = false), 220); } });
    };
    window.addEventListener("fx:top", toTop);
    const gotoScene = (e: Event) => { const j = (e as CustomEvent<number>).detail; if (STOPS[j] !== undefined) window.scrollTo(0, STOPS[j] * window.innerHeight); };
    window.addEventListener("fx:goto", gotoScene);
    const freeZone = (dir: number) => { const at = window.scrollY / window.innerHeight; return at >= STOPS[SCENE.uaBase] - 0.02 && at <= SWIRL[1] && !(dir < 0 && at <= STOPS[SCENE.uaBase] + 0.02) && !(dir > 0 && at >= SWIRL[1] - 0.04); };
    const wheel = (e: WheelEvent) => {
      if (document.documentElement.dataset.motion === "off" || document.documentElement.dataset.recruiter === "on" || e.ctrlKey) return;
      if ((e.target as HTMLElement).closest("[data-own-wheel], .sw-menu, .mn-panel")) return;
      const dir = Math.sign(e.deltaY), mag = Math.abs(e.deltaY), now = performance.now();
      if (!dir) return;
      // hero: the scroll itself drives the cards into orbit (continuous, reversible); at the end the page moves on
      if (!busy && sceneRef.current === 0 && heroStep.can(dir)) {
        e.preventDefault(); lastWheel = now; lastMag = mag;
        heroStep.scrub(e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY); return;
      }
      if (!busy && sceneRef.current === UA_BASE + 2) {
        const c = chapRef.current, last = uaChapters.length - 1;
        if ((dir > 0 && c < last) || (dir < 0 && c > 0)) {
          e.preventDefault();
          const fresh = now - lastWheel > 170 || (mag > lastMag * 1.8 && mag > 24); lastWheel = now; lastMag = mag;
          if (!fresh || now < stepLock) return;
          stepLock = now + 750; chapterGo.current(c + dir); return;
        }
      }
      if (!busy && freeZone(dir)) { lastWheel = now; lastMag = mag; return; }
      e.preventDefault();
      const fresh = now - lastWheel > 170 || (mag > lastMag * 1.8 && mag > 24);
      lastWheel = now; lastMag = mag;
      if (busy || !fresh) return;
      stepTo(dir);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, [contenteditable]") || busy) return;
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      if (dir && sceneRef.current === 0 && heroStep.can(dir)) { e.preventDefault(); heroStep.scrub(dir * 420); return; }
      if (dir && sceneRef.current === UA_BASE + 2) { const c = chapRef.current; if ((dir > 0 && c < uaChapters.length - 1) || (dir < 0 && c > 0)) { e.preventDefault(); if (performance.now() > stepLock) { stepLock = performance.now() + 750; chapterGo.current(c + dir); } return; } }
      if (dir && !freeZone(dir)) { e.preventDefault(); stepTo(e.shiftKey && e.key === " " ? -1 : dir); }
    };
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => { themeMo.disconnect(); melt.current?.destroy(); melt.current = null;
      st.kill(); tw?.kill(); window.removeEventListener("fx:top", toTop); window.removeEventListener("fx:goto", gotoScene); window.removeEventListener("wheel", wheel); window.removeEventListener("keydown", key); window.removeEventListener("touchstart", ts); window.removeEventListener("touchmove", tmv); window.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", vis); f.destroy(); field.current = null; };
  }, [live]);

  // Each scene: the dots draw it (lo-fi), the real thing renders (hi-fi), then the dots release into the grid around it.
  useEffect(() => {
    const f = field.current, el = root.current;
    if (!f || !el) return;
    timers.current.forEach(clearTimeout); timers.current = [];
    setRendered(-1);
    const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
    const sc = el.querySelector(`[data-scene="${scene}"]`);
    if (!sc) return;
    // section headlines condense out of smoke the first time their section comes in
    sc.querySelectorAll<HTMLElement>(".sw-h2, .sw-title, .ct-h, .cre-h, .ba-h").forEach((h) => smokeIn(h, 280));
    const avoid = () => Array.from(sc.querySelectorAll("[data-keep]")).map(rectOf);
    const release = () => f.to(f.grid(avoid()), 1.3);

    let gone = false;
    document.fonts.ready.then(() => { if (gone) return;
    if (scene === 0 && document.documentElement.dataset.boot !== "done") {
      setCompiling(true);
    } else if (scene === 0) {
      setRendered(0);
      at(300, release);
    } else if (scene === 1) {
      const row = sc.querySelector(".sw-logos")!, rr = rectOf(row);
      Promise.all(clients.map((c) => loadImage(c.logo))).then((imgs) => {
        const c = document.createElement("canvas"); c.width = Math.round(rr.w); c.height = Math.round(rr.h);
        const ctx = c.getContext("2d")!;
        Array.from(row.querySelectorAll("img")).forEach((slot, i) => {
          const s = rectOf(slot), im = imgs[i], k = Math.min(s.w / im.naturalWidth, s.h / im.naturalHeight);
          const w = im.naturalWidth * k, h = im.naturalHeight * k;
          ctx.drawImage(im, s.x - rr.x + (s.w - w) / 2, s.y - rr.y + (s.h - h) / 2, w, h);
        });
        f.to(f.sample(c, c.width, c.height, rr, { color: false, density: 2.2, size: 2.6 }), 1.2);
        at(1150, () => setRendered(1));
        at(1800, release);
      });
    } else if (scene === SCENE.intro) {
      const fig = sc.querySelector(".ab-fig")!, r = rectOf(fig);
      loadImage(withBasePath("/home/abishek-portrait.webp")).then((im) => {
        f.to(f.sample(im, im.naturalWidth, im.naturalHeight, r, { density: 1.6, size: 2.4, avoid: avoid() }), 1.2);
        at(1150, () => setRendered(scene));
        at(1800, release);
      });
    } else if (scene in WORK_OF) {
      const p = flagships[WORK_OF[scene]];
      const stage = sc.querySelector(".sw-stage")!, sr = rectOf(stage);
      loadImage(p.image).then((im) => {
        const tall = im.naturalHeight / im.naturalWidth > 1.7;
        f.to(f.sample(im, im.naturalWidth, im.naturalHeight, sr, { fit: tall ? "top" : "contain", avoid: avoid() }), 1.2);
        at(1150, () => setRendered(scene));
        at(1900, release);
      });
    } else if (scene === SCENE.contact) {
      const m = sc.querySelector(".ct-mark svg")!, r = rectOf(m);
      f.to(f.sample(aCanvas(r.w, r.h), Math.round(r.w), Math.round(r.h), r, { color: false, density: 1.5, size: 2.6, avoid: avoid() }), 1.2);
      at(1200, () => setRendered(scene));
    } else if (scene === SCENE.uaIntro) {
      const ic = sc.querySelector(".uai-icon")!, ir = rectOf(ic);
      loadImage(`${UA}/logo-icon-sm.webp`).then((im) => {
        f.to(f.sample(im, im.naturalWidth, im.naturalHeight, { x: ir.x - ir.w * 0.5, y: ir.y - ir.h * 0.5, w: ir.w * 2, h: ir.h * 2 }, { tint: violet.current, density: 1.3, size: 2.4, avoid: avoid() }), 1.1);
        at(900, () => setRendered(scene));
        at(2200, release);
      });
    } else if (scene === UA_BASE) {
      // the dots draw the ring of plugin screens exactly where the 3D tiles sit, then the tiles appear
      const tiles = Array.from(sc.querySelectorAll<HTMLImageElement>(".uas-tile img"));
      Promise.all(uaTiles.map((t) => loadImage(t))).then((imgs) => {
        const W = window.innerWidth, H = window.innerHeight, c = document.createElement("canvas"); c.width = W; c.height = H;
        const ctx = c.getContext("2d")!;
        tiles.forEach((t, i) => { const r = t.getBoundingClientRect(); if (r.width > 4) ctx.drawImage(imgs[i], r.left, r.top, r.width, r.height); });
        f.to(f.sample(c, W, H, { x: 0, y: 0, w: W, h: H }, { density: 0.9, size: 2.6, avoid: avoid() }), 1.3);
        at(1200, () => setRendered(scene));
        at(2000, release);
      });
    } else if (scene === UA_BASE + 1) {
      const t = sc.querySelector(".uas-title")!, cs = getComputedStyle(t), r = rectOf(t);
      f.to(f.text("UNIVERSAL ASSET", { ...r, w: r.w * 1.02 }, `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, violet.current), 1.2);
      at(1150, () => setRendered(scene));
      at(1800, release);
    } else if (scene === UA_BASE + 2) {
      const panel = sc.querySelector(".uas-screen") as HTMLImageElement, pr = rectOf(panel);
      const first = fromBelow.current ? uaShots.findIndex((x) => x.ci === uaChapters.length - 1) : 0;
      loadImage(uaShots[first].src).then((im) => {
        setShot(first);
        f.to(f.sample(im, im.naturalWidth, im.naturalHeight, pr, { avoid: avoid().filter((a) => a.w !== pr.w) }), 1.2);
        at(1150, () => setRendered(scene));
        at(1800, release);
      });
    } else if (scene === UA_BASE + 3) {
      const icon = sc.querySelector(".uas-icon")!, ir = rectOf(icon);
      const big = { x: ir.x - ir.w * 0.6, y: ir.y - ir.h * 0.6, w: ir.w * 2.2, h: ir.h * 2.2 };
      loadImage(`${UA}/logo-icon-sm.webp`).then((im) => {
        f.to(f.sample(im, im.naturalWidth, im.naturalHeight, big, { tint: violet.current, density: 1.4, size: 2.4 }), 1.1);
        at(1050, () => setRendered(scene));
        at(1700, release);
      });
    } else {
      at(200, () => { setRendered(scene); release(); });
    }
    });
    return () => { gone = true; timers.current.forEach(clearTimeout); };
  }, [scene, live]);

  // Liquid glass: rim refraction on every .lg element.
  useEffect(() => {
    let off = () => {};
    const id = window.setTimeout(() => { off = liquidGlass(document); }, 300);
    return () => { clearTimeout(id); off(); };
  }, []);

  // The badge keeps flipping on the problem scene.
  useEffect(() => {
    if (scene !== UA_BASE + 1 && live !== false) return;
    const id = window.setInterval(() => setBadge((b) => (b + 1) % 4), 900);
    return () => clearInterval(id);
  }, [scene, live]);

  // The product scene plays itself: every few seconds the screen melts into dots and the next one renders.
  const goShot = (next: number) => {
    const img = root.current?.querySelector<HTMLImageElement>(".uas-screen");
    if (melt.current && img) melt.current.swap(img, uaShots[next].src, () => setShot(next));
    else setShot(next);
  };
  // No timer: the visitor's scroll moves through the four steps (see the wheel/touch/key handling).
  useEffect(() => { fromBelow.current = scene > UA_BASE + 2 ? true : scene < UA_BASE + 2 ? false : fromBelow.current; sceneRef.current = scene; }, [scene]);
  useEffect(() => { chapRef.current = uaShots[shot]?.ci ?? 0; }, [shot]);
  const onChapter = (ci: number) => { const k = uaShots.findIndex((s) => s.ci === ci); if (k >= 0 && k !== shot) goShot(k); };
  const chapterGo = useRef(onChapter); chapterGo.current = onChapter;
  void uaChapters;

  const isStatic = live === false;
  // plain mode (no WebGL, motion off or recruiter mode) has no loader: mark the intro as done so nothing waits for it
  useEffect(() => {
    if (live !== false) return;
    const h = document.documentElement;
    if (h.dataset.boot !== "done") { h.dataset.boot = "done"; try { sessionStorage.setItem("fx-booted", "1"); } catch {} window.dispatchEvent(new Event("fx:booted")); }
  }, [live]);
  const late = useAfterLoad();   // client logos load after the first screen
  // images load section by section: the one on screen and its neighbours (or, in the plain modes, as they near the screen)
  useEffect(() => {
    const el = root.current; if (!el) return;
    const act = (img: HTMLImageElement) => { img.dataset.on = "1"; const s = img.dataset.src && phoneSrc(img.dataset.src); if (s && img.getAttribute("src") !== s) img.src = s; };
    const mo = new MutationObserver((ms) => ms.forEach((m) => { const t = m.target as HTMLImageElement; if (t.dataset.on) act(t); }));
    mo.observe(el, { attributes: true, subtree: true, attributeFilter: ["data-src"] });
    if (isStatic) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { act(e.target as HTMLImageElement); io.unobserve(e.target); } }), { rootMargin: "900px 0px" });
      el.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((i) => io.observe(i));
      return () => { io.disconnect(); mo.disconnect(); };
    }
    const near = (d: number) => el.querySelectorAll<HTMLElement>("[data-scene]").forEach((sc) => { if (Math.abs(+sc.dataset.scene! - scene) <= d) sc.querySelectorAll<HTMLImageElement>("img[data-src]").forEach(act); });
    near(1);
    const idle = window.setTimeout(() => near(2), 1200);                         // one more section ahead once things are calm
    return () => { clearTimeout(idle); mo.disconnect(); };
  }, [scene, isStatic]);

  return (
    <main ref={root} id="main" tabIndex={-1} className={`sw ${isStatic ? "sw-static" : ""}`} data-own-scroll>
      <div ref={host} className="sw-gl" aria-hidden="true" />
      <SwarmHeader />
      {compiling ? <JabLoader
        onRender={() => { const f = field.current; if (f) f.to(f.grid([]), 1.2); setRendered(0); }}
        onDone={() => { setCompiling(false); releaseHero(); }} /> : null}

      <section className="sw-scene sw-hero" data-scene="0" data-active={scene === 0} data-rendered={isStatic || rendered === 0} aria-labelledby="sw-name">
        <OrbitHero active={scene === 0 && !isStatic} ready={!compiling}>
          <p className="mono hero-kicker" data-wire="ROLE">SENIOR PRODUCT DESIGNER · INDIA</p>
          <h1 id="sw-name" className="sw-name" data-wire="NAME">{site.name}</h1>
          <ul className="kw hero-kw" data-wire="KEYWORDS">
            <li className="mono">Enterprise UX</li><li className="mono">Fintech</li><li className="mono">Design systems</li><li className="mono">4.5+ yrs</li>
          </ul>
          <a className="btn lg lg-accent hero-cta" href="#work" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: STOPS[3] * window.innerHeight, behavior: "smooth" }); }}>View work ↓</a>
        </OrbitHero>
        <p className="mono hero-hint" aria-hidden="true">SCROLL</p>
      </section>

      <section className="sw-scene sw-proof" data-scene="1" data-active={scene === 1} data-rendered={isStatic || rendered === 1} aria-labelledby="sw-proof-title">
        <p className="mono label" data-keep>02 · TRUSTED BY</p>
        <h2 id="sw-proof-title" className="sw-h2" data-keep>Banks · Telcos · <span className="serif">Education</span> · Enterprise</h2>
        <div className="sw-logos" data-keep>
          {clients.map((c) => <img fetchPriority="low" decoding="async" key={c.name} src={late ? c.logo : undefined} alt={c.name} data-tall={"tall" in c ? "true" : undefined} />)}
        </div>
        <a className="sw-award lg" href="https://awards.marketing-interactive.com/markies-sg/2026-finalists/" target="_blank" rel="noreferrer" data-keep>
          <span className="mono">★ FINALIST · MARKIES 2026</span>
        </a>
      </section>

      <AboutIntro scene={scene} rendered={rendered} isStatic={isStatic} index={SCENE.intro} />

      {flagships.map((p, i) => i === 1 ? (
        <UAScenes key="ua" scene={scene} rendered={rendered} isStatic={isStatic} base={UA_BASE} shot={shot} badge={badge} onChapter={onChapter} />
      ) : (
        <section key={p.n} className="sw-scene sw-work" data-scene={WORK_SCENE[i]} data-active={scene === WORK_SCENE[i]} data-rendered={isStatic || rendered === WORK_SCENE[i]} aria-labelledby={`sw-w${p.n}`}>
          <div className="sw-text" data-keep>
            <p className="mono label">04 · SELECTED WORK · {p.n} / 05</p>
            <h2 id={`sw-w${p.n}`} className="sw-title">{p.title}</h2>
            <p className="mono accent-ink">{p.kind.toUpperCase()}</p>
            <ul className="kw">{p.chips.map((c) => <li key={c} className="mono">{c}</li>)}</ul>
            <a className="btn lg lg-accent" href={withBasePath(p.href)}>{ctaFor(p.href)}</a>
          </div>
          <figure className="sw-stage" data-liquid data-tall={p.tall ? "true" : "false"}>
            <img fetchPriority="low" decoding="async" data-src={p.image} alt={`${p.title}: ${p.kind}`} loading={i === 0 ? "eager" : "lazy"} />
            <figcaption className="mono">{p.frame}</figcaption>
          </figure>
          <ol className="sw-tabs mono" aria-hidden="true">
            {flagships.map((q, j) => <li key={q.n} data-on={j === i}>{q.n} {q.title.toUpperCase()}</li>)}
          </ol>
        </section>
      ))}

      <BeforeAfter scene={scene} rendered={rendered} isStatic={isStatic} index={SCENE.ba} k={1} n={1} />
      <Creative scene={scene} rendered={rendered} isStatic={isStatic} index={SCENE.creative} />
      <RecArena scene={scene} rendered={rendered} isStatic={isStatic} index={SCENE.arena} />
      <ArchiveScene scene={scene} rendered={rendered} isStatic={isStatic} index={SCENE.archive} />

      <section className="sw-scene ct" data-scene={SCENE.contact} data-active={scene === SCENE.contact} data-rendered={isStatic || rendered === SCENE.contact} aria-labelledby="ct-h">
        <div className="ct-text" data-keep>
          <p className="mono label">09 · CONTACT</p>
          <h2 id="ct-h" className="ct-h">Let’s build the <span className="serif">next system.</span></h2>
          <ul className="kw"><li className="mono">Open to work</li><li className="mono">Senior Product Designer</li><li className="mono">India · Remote</li></ul>
          <div className="ct-actions">
            <a className="btn lg lg-accent" href={`mailto:${site.email}`}>{site.email}</a>
            <button type="button" className="btn lg" onClick={(e) => { navigator.clipboard?.writeText(site.email); const b = e.currentTarget; b.textContent = "Copied ✓"; window.setTimeout(() => { b.textContent = "Copy email"; }, 1600); }}>Copy email</button>
            <a className="btn lg" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
        </div>
        <figure className="ct-mark" data-keep aria-hidden="true">
          <svg viewBox="-6 -6 112 112"><path d={A_PATH} fillRule="evenodd" /></svg>
        </figure>
        <footer className="ct-foot mono">
          <span>© 2026 ABISHEK</span><span>INDIA · <Clock /></span><span>DESIGNED &amp; BUILT LO-FI → HI-FI</span>
        </footer>
      </section>

      {!isStatic ? <div className="sw-spacer" style={{ height: `${(END + 1) * 100}vh` }} aria-hidden="true" /> : null}
    </main>
  );
}
