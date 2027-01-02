"use client";
import { useEffect, useState } from "react";

// Runs fn once the page has finished its first load and the browser is idle, so below-the-fold
// images and heavy effects never compete with the first screen.
export function afterLoad(fn: () => void, timeout = 1500): () => void {
  let dead = false, idle = 0, t = 0;
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void };
  const go = () => { if (dead) return; if (w.requestIdleCallback) idle = w.requestIdleCallback(() => { if (!dead) fn(); }, { timeout }); else t = window.setTimeout(() => { if (!dead) fn(); }, 200); };
  if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
  return () => { dead = true; window.removeEventListener("load", go); if (idle) w.cancelIdleCallback?.(idle); if (t) clearTimeout(t); };
}

export function useAfterLoad(): boolean {
  const [late, setLate] = useState(false);
  useEffect(() => afterLoad(() => setLate(true)), []);
  return late;
}
