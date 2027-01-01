"use client";
// Button hover: a fine grid of dots appears inside the button and waves ripple out from the cursor through it.
// Everything is clipped to the button's own shape — nothing is ever drawn outside a button. One shared canvas;
// it only draws while the cursor is on a visible button. Off on touch screens, with motion off, and in recruiter mode.
// (The file keeps its old name so nothing else has to change.)
import { useEffect, useRef } from "react";

// every clickable thing; looksLikeButton() then keeps only the ones drawn as a button (a filled or outlined pill/box)
const SEL = "button, a, [role=button], .btn, .lg, .vn";
const GAP = 5; // dot spacing in px

export function Venom() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const html = document.documentElement;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const c = cv.current!, g = c.getContext("2d")!;
    let W = 0, H = 0;
    const size = () => { const dpr = Math.min(2, devicePixelRatio); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", size);
    let lastMove = 0, lastNow = 0, mx = -999, my = -999, target: HTMLElement | null = null, life = 0, raf = 0, ink = "255,255,255", enterT = 0;
    const still = () => html.dataset.motion === "off" || html.dataset.recruiter === "on";

    // a button counts only if it is really visible (not in a hidden/faded section) and on top at its centre
    const visible = (b: HTMLElement, r: DOMRect, inner = false) => {
      if (r.width < 4 || r.height < 4) return false;
      for (let e: HTMLElement | null = b, k = 0; e && k < 12; e = e.parentElement, k++) {
        const cs = getComputedStyle(e);
        if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.15 || (e === b && !inner && cs.pointerEvents === "none")) return false;
      }
      if (inner) return true;
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !!top && (top === b || b.contains(top));
    };
    // a real button shape: has a fill, an outline or glass, and is button-sized (not a card, image or plain text link)
    const looksLikeButton = (b: HTMLElement, r: DOMRect) => {
      if (b.classList.contains("vn") || b.classList.contains("btn") || b.classList.contains("lg")) return r.height <= 90;
      if (r.height > 72 || r.width > 420 || r.height < 18) return false;
      const cs = getComputedStyle(b);
      const bg = cs.backgroundColor.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0];
      const filled = (bg[3] ?? 1) > 0.06 || cs.backgroundImage !== "none" || (cs.backdropFilter && cs.backdropFilter !== "none");
      const outlined = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none" && parseFloat(cs.borderLeftWidth) > 0;
      return !!(filled || outlined);
    };
    const under = () => {
      if (mx < 0) return null;
      // walk up from the element under the cursor to the nearest thing drawn as a button
      const hit = document.elementFromPoint(mx, my) as HTMLElement | null;
      // a button pill drawn inside a clickable card (e.g. "Open page ↗" on a thumbnail) lets clicks pass to the card
      const card = hit?.closest("a, button, [role=button]") as HTMLElement | null;
      if (card) for (const pill of Array.from(card.querySelectorAll<HTMLElement>(".btn, .lg, .vn"))) {
        const r = pill.getBoundingClientRect();
        if (mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom && r.height <= 90 && visible(pill, r, true)) return pill;
      }
      let el = hit?.closest(SEL) as HTMLElement | null;
      for (let k = 0; el && k < 4; k++) {
        const r = el.getBoundingClientRect();
        if (looksLikeButton(el, r)) return visible(el, r) ? el : null;
        el = el.parentElement?.closest(SEL) as HTMLElement | null;
      }
      return null;
    };
    // dots contrast with the button: dark dots on light buttons, light dots on dark ones
    const pick = (b: HTMLElement) => {
      const m = getComputedStyle(b).backgroundColor.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0];
      const a = m[3] ?? 1, lum = a < 0.2 ? (html.dataset.theme === "blueprint" ? 0.1 : 0.9) : (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      ink = lum > 0.55 ? "17,17,17" : "255,255,255"; enterT = performance.now();
    };
    const step = (now: number) => {
      raf = 0; g.clearRect(0, 0, W, H);
      const want = still() ? null : under();
      if (want && want !== target) { target?.classList.remove("vn-on"); target = want; pick(want); life = Math.min(life, 0.2); }
      const dt = Math.min(0.1, (now - (lastNow || now)) / 1000); lastNow = now;
      life = want ? Math.min(1, life + dt * 6) : Math.max(0, life - dt * 6); // ~170ms in, ~170ms out, same speed on any screen
      if (!target || (!want && life <= 0)) {
        target?.classList.remove("vn-on"); target = null; lastNow = 0;
        // keep looking for ~0.8s after the mouse stops: some buttons fade or slide in under a resting cursor
        if (now - lastMove < 800) raf = requestAnimationFrame(step);
        return;
      }
      target.classList.toggle("vn-on", !!want);
      const r = target.getBoundingClientRect(), t = now / 1000, since = (now - enterT) / 1000;
      const rad = Math.min(r.height / 2, parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0);
      g.save(); g.beginPath(); g.roundRect(r.left, r.top, r.width, r.height, rad); g.clip();
      const px = Math.max(r.left, Math.min(r.right, mx)), py = Math.max(r.top, Math.min(r.bottom, my));
      const burst = since * 260; // a ring that sweeps across the button as you arrive
      for (let y = r.top + GAP / 2; y < r.bottom; y += GAP) {
        for (let x = r.left + GAP / 2; x < r.right; x += GAP) {
          const d = Math.hypot(x - px, y - py);
          const wave = Math.sin(d * 0.22 - t * 7) * 0.5 + 0.5;            // ripples rolling out from the cursor
          const ring = Math.exp(-Math.pow((d - burst) / 10, 2));           // one entry ring
          const fall = Math.exp(-d / (r.width * 0.55));
          const v = (wave * fall * 0.85 + ring * 0.9) * life;
          if (v < 0.04) continue;
          const s = 0.6 + v * 1.9;
          g.fillStyle = `rgba(${ink},${Math.min(0.5, 0.1 + v * 0.45)})`;
          g.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      g.restore();
      raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; lastMove = performance.now(); if (!raf) raf = requestAnimationFrame(step); };
    const leave = () => { mx = my = -999; if (!raf) raf = requestAnimationFrame(step); };
    addEventListener("pointermove", move, { passive: true, capture: true }); document.addEventListener("pointerleave", leave);
    addEventListener("scroll", () => { if (target && !raf) raf = requestAnimationFrame(step); }, { passive: true });
    return () => { removeEventListener("pointermove", move, { capture: true }); document.removeEventListener("pointerleave", leave); removeEventListener("resize", size); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={cv} className="venom" aria-hidden="true" />;
}
