"use client";
// On phones, swaps big images for their phone-sized copies before they download (lazy images and anything added later).
import { useEffect } from "react";
import { isPhone, phoneSrc } from "@/lib/phone-src";

export function PhoneImages() {
  useEffect(() => {
    if (!isPhone()) return;
    const swap = (img: HTMLImageElement) => {
      if (img.dataset.phone) return;
      const s = img.getAttribute("src"); if (!s) return;
      const m = phoneSrc(s); img.dataset.phone = "1";
      if (m !== s && !(img.complete && img.naturalWidth)) img.src = m;               // not downloaded yet: fetch the small one instead
    };
    const all = () => document.querySelectorAll<HTMLImageElement>("img").forEach(swap);
    all();
    const mo = new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === "attributes") { const t = m.target as HTMLImageElement; if (t.tagName === "IMG") { delete t.dataset.phone; swap(t); } }
      else m.addedNodes.forEach((n) => { if (n instanceof HTMLImageElement) swap(n); else if (n instanceof Element) n.querySelectorAll("img").forEach(swap); });
    }));
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    return () => mo.disconnect();
  }, []);
  return null;
}
