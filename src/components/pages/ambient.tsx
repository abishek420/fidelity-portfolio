"use client";
// The living dot field behind every page: a calm grid that leans away from the cursor
// and ripples with scroll. Pages can ask it to draw a shape (e.g. the A on Contact).
import { useEffect, useRef } from "react";
import type { Field } from "@/components/swarm/field";
import { aCanvas } from "@/components/swarm/a-mark";
import { motionOn } from "@/lib/prefs";

let field: Field | null = null;
let pending: [Element | null, "a" | "grid"] | null = null;   // a shape asked for before the field has loaded
export function ambientShape(el: Element | null, kind: "a" | "grid") {
  if (!field) { pending = [el, kind]; return; }
  pending = null;
  if (!el || kind === "grid") { field.to(field.grid([]), 1.2); return; }
  const r = el.getBoundingClientRect();
  if (r.width < 4) return;
  field.to(field.sample(aCanvas(r.width, r.height), Math.round(r.width), Math.round(r.height), { x: r.left, y: r.top, w: r.width, h: r.height }, { color: false, density: 1.4, size: 2.6 }), 1.3);
}

export function Ambient() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current || !motionOn()) return;
    let ok = false; try { ok = !!document.createElement("canvas").getContext("webgl"); } catch {}
    if (!ok) return;
    const el = host.current; let stop: (() => void) | null = null, gone = false;
    // after first paint, when the browser is idle: keeps the 3D library out of the page's first download
    const start = () => import("@/components/swarm/field").then(({ Field }) => {
      if (gone) return;
      const f = new Field(el);
      const inks = () => {
        const css = getComputedStyle(document.documentElement);
        const hex = css.getPropertyValue("--fg").trim().replace("#", ""), n = parseInt(hex, 16);
        f.ink = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
        f.inkAlpha = document.documentElement.dataset.theme === "blueprint" ? 0.4 : 0.32;
      };
      inks();
      const themeMo = new MutationObserver(inks); themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      f.to(f.grid([]), 1.4); f.start(); field = f;
      if (pending) { const [pe, pk] = pending; ambientShape(pe, pk); }
      const mv = (e: PointerEvent) => f.setMouse(e.clientX, e.clientY);
      const rs = () => { f.resize(); f.to(f.grid([]), 0.6); };
      window.addEventListener("pointermove", mv, { passive: true });
      window.addEventListener("resize", rs);
      stop = () => { themeMo.disconnect(); window.removeEventListener("pointermove", mv); window.removeEventListener("resize", rs); f.destroy(); field = null; };
    });
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const h = idle ? idle(() => { start(); }, { timeout: 1500 }) : window.setTimeout(() => { start(); }, 400);
    return () => { gone = true; if (!idle) clearTimeout(h as number); stop?.(); };
  }, []);
  return <div ref={host} className="amb" aria-hidden="true" />;
}
