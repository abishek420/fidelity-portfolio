"use client";
import { withBasePath } from "@/lib/base-path";
// Project heroes — each one speaks the visual language of the work it introduces.
// Citi HK: a wall of real pages scrolling in depth · Xerago: components assembling into a site
// Media Optimizer: 77 tangled rules collapsing into one 9-step flow · Universal Asset: assets streaming into the plugin
// QIIB: the woven knot, audit notes, then the redesign · ViewQwest FNL: fibre-light streaks converging into the landing page
import type React from "react";
import { useEffect, useRef } from "react";
import gsap from "gsap";

const still = () => typeof document !== "undefined" && (document.documentElement.dataset.motion === "off" || document.documentElement.dataset.recruiter === "on");
const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function useTilt(ref: React.RefObject<HTMLElement | null>, sel: string, amt = 8) {
  useEffect(() => {
    if (still()) return;
    const el = ref.current?.querySelector<HTMLElement>(sel); if (!el) return;
    const rx = gsap.quickTo(el, "rotationX", { duration: 1.2, ease: "power3" }), ry = gsap.quickTo(el, "rotationY", { duration: 1.2, ease: "power3" });
    const mv = (e: PointerEvent) => { ry((e.clientX / innerWidth - 0.5) * amt); rx(-(e.clientY / innerHeight - 0.5) * amt * 0.7); };
    const ori = (e: DeviceOrientationEvent) => { if (e.gamma == null || e.beta == null) return; ry(gsap.utils.clamp(-amt, amt, e.gamma / 3)); rx(gsap.utils.clamp(-amt, amt, (e.beta - 45) / 4)); };
    addEventListener("pointermove", mv, { passive: true }); addEventListener("deviceorientation", ori);
    return () => { removeEventListener("pointermove", mv); removeEventListener("deviceorientation", ori); };
  }, [ref, sel, amt]);
}
const fit = (c: HTMLCanvasElement) => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); c.width = r.width * d; c.height = r.height * d; const g = c.getContext("2d")!; g.setTransform(d, 0, 0, d, 0, 0); return { g, W: r.width, H: r.height }; };

/* ---------- Citi Hong Kong: a wall of real pages ---------- */
const HK = ["home", "citigold", "wealth", "insights", "cards", "premiermiles", "rewards", "offers", "cpc", "apply"];
function CitiWall() {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, ".hx-wall", 7);
  useEffect(() => { if (!still()) gsap.from(ref.current!.querySelectorAll(".hx-col"), { yPercent: 30, scale: 0.85, opacity: 0, duration: 1.8, ease: "expo.out", stagger: 0.1, delay: 0.2 }); }, []);
  const cols = [0, 1, 2, 3, 4, 5];
  return (
    <div ref={ref} className="hx-stage hx-citi" aria-hidden="true">
      <div className="hx-wall">{cols.map((c) => {
        const list = [0, 1, 2, 3].map((i) => HK[(c * 3 + i) % HK.length]);
        return <div key={c} className="hx-col" style={{ "--dur": `${46 + (c % 3) * 14}s`, "--dir": c % 2 ? "reverse" : "normal" } as React.CSSProperties}>
          <div className="hx-track">{[...list, ...list].map((k, i) => <img key={i} src={withBasePath(`/cs/citi-hk/${k}-w.webp`)} width={360} height={1100} alt="" loading={i < 4 ? "eager" : "lazy"} />)}</div>
        </div>;
      })}</div>
    </div>
  );
}

/* ---------- Media Optimizer: 77 tangled rules → 5 → one 9-step flow ---------- */
function MoTangle() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!, c = host.querySelector("canvas")!, lab = host.querySelector<HTMLElement>(".hx-mo-count b")!, sub = host.querySelector<HTMLElement>(".hx-mo-count span")!;
    let { g, W, H } = fit(c); let fg = css("--fg"), ac = css("--accent"), line = css("--line-strong");
    const themeMo = new MutationObserver(() => { fg = css("--fg"); ac = css("--accent"); line = css("--line-strong"); }); themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const N = 77, P = 9; let mx = -9e3, my = -9e3, raf = 0;
    const seeds = Array.from({ length: N }, () => Array.from({ length: 6 }, () => [Math.random(), Math.random()]));
    const st = { t: still() ? 1 : 0 };
    const draw = (now: number) => {
      const t = st.t, k1 = gsap.utils.clamp(0, 1, t * 2), k2 = gsap.utils.clamp(0, 1, t * 2 - 1);
      g.clearRect(0, 0, W, H);
      const x0 = W * 0.08, x1 = W * 0.92, yMid = H * 0.5;
      for (let i = 0; i < N; i++) {
        const lane = i % 5, laneY = H * (0.3 + lane * 0.1), y5 = laneY + (yMid - laneY) * k2;
        g.beginPath();
        for (let s = 0; s <= 40; s++) {
          const u = s / 40, x = x0 + (x1 - x0) * u, sd = seeds[i][Math.min(5, Math.floor(u * 5))];
          const tangle = H * (0.12 + 0.76 * (sd[1] * 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(u * 9 + i + now / 900)))), tx = x0 + (x1 - x0) * (sd[0] * 0.3 + u * 0.7);
          let px = tx + (x - tx) * k1, py = tangle + (y5 - tangle) * k1;
          const dx = px - mx, dy = py - my, d = Math.hypot(dx, dy); if (d < 90) { py += (dy / (d || 1)) * (90 - d) * 0.5; }
          s ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.strokeStyle = k2 > 0.5 && i % 5 === 2 ? ac : (k1 > 0.9 ? line : fg); g.globalAlpha = k1 > 0.9 ? 0.35 + k2 * 0.4 : 0.28; g.lineWidth = 1; g.stroke();
      }
      g.globalAlpha = 1;
      if (k2 > 0) for (let s = 0; s < P; s++) {
        const x = x0 + ((x1 - x0) * s) / (P - 1), on = k2 * P > s;
        g.beginPath(); g.arc(x, yMid, on ? 7 : 4, 0, 7); g.fillStyle = on ? ac : line; g.fill();
        if (on) { g.fillStyle = fg; g.font = "500 11px ui-monospace, monospace"; g.textAlign = "center"; g.fillText(String(s + 1).padStart(2, "0"), x, yMid - 16); }
      }
      raf = still() ? 0 : requestAnimationFrame(draw);
    };
    const n = { v: 77 };
    if (!still()) {
      gsap.timeline({ delay: 0.6 }).to(st, { t: 0.5, duration: 2.2, ease: "power3.inOut" }).to(n, { v: 5, duration: 2.2, ease: "power3.inOut", onUpdate: () => (lab.textContent = String(Math.round(n.v))) }, 0)
        .to(st, { t: 1, duration: 1.8, ease: "power3.inOut", onStart: () => (sub.textContent = "tracking rules in a sample model") }, "+=0.3");
    } else { lab.textContent = "5"; sub.textContent = "tracking rules in a sample model"; }
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const ro = new ResizeObserver(() => ({ g, W, H } = fit(c))); ro.observe(c);
    addEventListener("pointermove", mv, { passive: true }); raf = requestAnimationFrame(draw);
    return () => { themeMo.disconnect(); cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("pointermove", mv); };
  }, []);
  return <div ref={ref} className="hx-stage hx-mo" aria-hidden="true"><canvas /><p className="hx-mo-count mono"><b>77</b><span>tracking rules before regrouping</span></p></div>;
}

/* ---------- Universal Asset: 15 tabs → one plugin → licence on the layer (a readable 3-step loop) ---------- */
const SRC = ["Pixabay", "Unsplash", "Pexels", "Freepik", "Coverr", "Openverse", "Wikimedia", "NASA", "Smithsonian", "The Met", "Art Institute", "Internet Archive", "Shutterstock", "Getty Images", "Adobe Stock"];
const STEPS = ["15 stock sites. 15 tabs open.", "One search, inside Figma.", "The licence stays on the layer."];
function UaStory() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, q = gsap.utils.selector(el), cap = el.querySelector<HTMLElement>(".hx-ua-cap b")!, num = el.querySelector<HTMLElement>(".hx-ua-cap span")!;
    const say = (i: number) => () => { num.textContent = `0${i + 1} / 03`; cap.textContent = STEPS[i]; gsap.fromTo([cap, num], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }); };
    if (still()) { say(2)(); el.classList.add("done"); return; }
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, delay: 0.4 });
    tl.call(say(0))
      .set(q(".hx-tab"), { opacity: 0 }).set(q(".hx-ua-panel"), { opacity: 0, scale: 0.8 }).set(q(".hx-ua-img"), { opacity: 0, x: 0, y: 0, scale: 1 }).set(q(".hx-ua-badge"), { attr: { "data-s": "preview" } })
      .fromTo(q(".hx-tab"), { opacity: 0, scale: 0.6, x: 0, y: 0 }, { opacity: 1, scale: 1, rotation: () => gsap.utils.random(-8, 8), duration: 0.5, ease: "back.out(1.6)", stagger: 0.08 })
      .to({}, { duration: 1.4 })
      .call(say(1))
      .to(q(".hx-ua-panel"), { opacity: 1, scale: 1, duration: 0.7, ease: "expo.out" })
      .to(q(".hx-tab"), { x: (i, t: HTMLElement) => { const p = el.querySelector(".hx-ua-panel")!.getBoundingClientRect(), r = t.getBoundingClientRect(); return p.left + p.width / 2 - (r.left + r.width / 2); }, y: (i, t: HTMLElement) => { const p = el.querySelector(".hx-ua-panel")!.getBoundingClientRect(), r = t.getBoundingClientRect(); return p.top + p.height * 0.35 - (r.top + r.height / 2); }, scale: 0.2, opacity: 0, rotation: 0, duration: 0.9, ease: "power3.in", stagger: 0.04 }, "-=0.2")
      .to({}, { duration: 1.2 })
      .call(say(2))
      .fromTo(q(".hx-ua-img"), { opacity: 1, scale: 0.35, x: () => { const p = el.querySelector(".hx-ua-panel")!.getBoundingClientRect(), f = el.querySelector(".hx-ua-slot")!.getBoundingClientRect(); return p.left + p.width / 2 - (f.left + f.width / 2); }, y: () => { const p = el.querySelector(".hx-ua-panel")!.getBoundingClientRect(), f = el.querySelector(".hx-ua-slot")!.getBoundingClientRect(); return p.top + p.height * 0.6 - (f.top + f.height / 2); } }, { x: 0, y: 0, scale: 1, duration: 1.1, ease: "expo.inOut" })
      .to({}, { duration: 1 })
      .set(q(".hx-ua-badge"), { attr: { "data-s": "licensed" } })
      .fromTo(q(".hx-ua-badge"), { scale: 1.4, transformOrigin: "0% 0%" }, { scale: 1, duration: 0.5, ease: "back.out(3)" })
      .to({}, { duration: 2.2 });
    return () => { tl.kill(); };
  }, []);
  return (
    <div ref={ref} className="hx-stage hx-ua2" aria-hidden="true">
      <div className="hx-tabs">{SRC.map((n, i) => <span key={n} className="hx-tab mono" style={{ "--i": i } as React.CSSProperties}><i />{n}</span>)}</div>
      <div className="hx-ua-panel"><p className="mono"><img src={withBasePath("/universal-asset/logo-icon-sm.webp")} alt="" />UNIVERSAL ASSET</p><img src={withBasePath("/universal-asset/screens/01-search.webp")} alt="" /></div>
      <div className="hx-ua-frame"><p className="mono">FRAME · HOMEPAGE</p><div className="hx-ua-slot"><img className="hx-ua-img" src={withBasePath("/universal-asset/tea-window.webp")} alt="" /><span className="hx-ua-badge mono" data-s="preview" /></div></div>
      <p className="hx-ua-cap"><span className="mono">01 / 03</span><b>{STEPS[0]}</b></p>
    </div>
  );
}

/* ---------- QIIB: the woven knot, audit notes, then the redesign ---------- */
const NOTES = ["Where are the fees?", "Text baked into posters", "Fraud tips = scary banner", "8 icons, all shouting"];
function QiibWeave() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!; if (still()) { el.classList.add("done"); return; }
    const tl = gsap.timeline({ delay: 0.3 });
    tl.fromTo(el.querySelectorAll(".hx-qk i"), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.inOut", stagger: 0.12 })
      .to(el.querySelector(".hx-qk"), { scale: 0.32, x: () => -innerWidth * 0.34, y: () => -innerHeight * 0.3, opacity: 0.9, duration: 1.1, ease: "expo.inOut" }, "+=0.3")
      .from(el.querySelector(".hx-qshot"), { opacity: 0, y: 60, rotationX: 25, duration: 1.1, ease: "expo.out" }, "-=0.7")
      .from(el.querySelectorAll(".hx-note"), { opacity: 0, scale: 1.8, rotation: () => gsap.utils.random(-30, 30), duration: 0.6, ease: "back.out(2)", stagger: 0.22 }, "-=0.2")
      .to(el.querySelectorAll(".hx-note"), { y: () => innerHeight, rotation: () => gsap.utils.random(-60, 60), opacity: 0, duration: 0.9, ease: "power3.in", stagger: 0.08 }, "+=0.9")
      .to(el.querySelector(".hx-qshot .after"), { clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "expo.inOut" }, "-=0.3");
    return () => { tl.kill(); };
  }, []);
  return (
    <div ref={ref} className="hx-stage hx-qiib" aria-hidden="true">
      <div className="hx-qk">{[0, 1, 2, 3].map((i) => <span key={i} style={{ "--r": `${i * 90}deg` } as React.CSSProperties}>{[0, 1, 2].map((j) => <i key={j} />)}</span>)}</div>
      <div className="hx-qshot"><img className="before" src={withBasePath("/home/qiib-before.webp")} alt="" /><img className="after" src={withBasePath("/home/qiib-after.webp")} alt="" />
        {NOTES.map((t, i) => <span key={t} className="hx-note" style={{ "--i": i } as React.CSSProperties}>{t}</span>)}</div>
      <p className="hx-ar" dir="rtl" lang="ar">الدولي الإسلامي</p>
    </div>
  );
}

/* ---------- ViewQwest FNL: fibre-light streaks converge into the landing page ---------- */
function FibreStreaks() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!, c = host.querySelector("canvas")!, shot = host.querySelector<HTMLElement>(".hx-vq-meter")!, num = shot.querySelector("b")!;
    let { g, W, H } = fit(c); let raf = 0, vx = 0.72, vy = 0.46, tx = vx, ty = vy;
    const S = Array.from({ length: 220 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.004 + Math.random() * 0.012, red: Math.random() < 0.55 }));
    const st = { speed: still() ? 0 : 1 };
    const draw = () => {
      vx += (tx - vx) * 0.04; vy += (ty - vy) * 0.04;
      g.fillStyle = "rgba(10,8,8,.32)"; g.fillRect(0, 0, W, H);
      const cx = W * vx, cy = H * vy, R = Math.hypot(W, H);
      for (const s of S) {
        s.r -= s.v * st.speed * (1 + s.r * 2); if (s.r < 0.02) s.r = 1;
        const r1 = s.r * R, r2 = (s.r + 0.06 + s.v * 4) * R;
        g.strokeStyle = s.red ? `rgba(255,${60 + (s.r * 80) | 0},${50 + (s.r * 30) | 0},${0.9 - s.r * 0.5})` : `rgba(255,255,255,${0.7 - s.r * 0.5})`;
        g.lineWidth = 0.6 + s.r * 2.2; g.beginPath(); g.moveTo(cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1); g.lineTo(cx + Math.cos(s.a) * r2, cy + Math.sin(s.a) * r2); g.stroke();
      }
      shot.style.left = `${vx * 100}%`; shot.style.top = `${vy * 100}%`;
      raf = still() ? 0 : requestAnimationFrame(draw);
    };
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); tx = gsap.utils.clamp(0.3, 0.85, (e.clientX - r.left) / r.width); ty = gsap.utils.clamp(0.25, 0.75, (e.clientY - r.top) / r.height); };
    const ro = new ResizeObserver(() => ({ g, W, H } = fit(c))); ro.observe(c);
    addEventListener("pointermove", mv, { passive: true }); raf = requestAnimationFrame(draw);
    const v = { g: still() ? 3 : 0 }; const put = () => (num.textContent = v.g.toFixed(v.g >= 3 ? 0 : 1));
    if (!still()) gsap.timeline({ delay: 0.3 }).fromTo(st, { speed: 7 }, { speed: 1, duration: 2.6, ease: "power3.out" }).from(shot, { scale: 0.2, opacity: 0, duration: 1.4, ease: "expo.out" }, 0.4).to(v, { g: 3, duration: 2.2, ease: "power2.out", onUpdate: put }, 0.8);
    put();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("pointermove", mv); };
  }, []);
  return <div ref={ref} className="hx-stage hx-vq" aria-hidden="true"><canvas /><div className="hx-vq-meter"><i /><i /><b>0</b><span className="mono">GBPS · FIBRE</span></div></div>;
}

// Still heroes (no animation) until the new hero design is chosen: the project's key image, shown whole.
const stillHero = (src: string, alt: string) => function StillHero() { return <div className="hx-stage hx-still"><img src={src} alt={alt} /></div>; };
export const STILL = new Set(["hong-kong-website-revamp", "xerago-ai-website-revamp", "universal-asset", "qiib-digital-banking"]);

// the four "still" heroes have no image any more: the title itself condenses out of vapour (case-page.tsx)
const noHero = function NoHero() { return null; } as unknown as () => React.ReactElement;
void stillHero;
export const HEROES: Record<string, () => React.ReactElement> = {
  "hong-kong-website-revamp": noHero, "xerago-ai-website-revamp": noHero, "media-optimizer": MoTangle,
  "universal-asset": noHero, "qiib-digital-banking": noHero, "viewquest-fnl": FibreStreaks,
};
