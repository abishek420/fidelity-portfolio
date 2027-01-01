"use client";
import { withBasePath } from "@/lib/base-path";
// Hero: your five major projects on a curved ribbon (after josesentis.com), with your name as glass in front.
import { useEffect, useRef, type ReactNode } from "react";
import { Ribbon, type RibbonItem } from "./ribbon";

export const RIBBON: (RibbonItem & { label: string })[] = [
  { src: withBasePath("/home/mo.webp"), aspect: 1600 / 999, label: "Media Optimizer" },
  { src: withBasePath("/home/qiib-thumb.webp"), aspect: 1.6, label: "QIIB" },
  { src: withBasePath("/hero/shots/citi.webp"), aspect: 900 / 563, label: "Citi HK" },
  { src: withBasePath("/home/udb-approach.webp"), aspect: 1600 / 547, label: "Union Digital Bank" },
  { src: withBasePath("/hero/shots/ua.webp"), aspect: 900 / 506, label: "Universal Asset" },
];

export function RibbonHero({ active, isStatic, children }: { active: boolean; isStatic: boolean; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const rib = useRef<Ribbon | null>(null);
  useEffect(() => {
    const el = host.current; if (!el || isStatic) return;
    let ok = false; try { ok = !!document.createElement("canvas").getContext("webgl"); } catch {}
    if (!ok) return;
    const r = new Ribbon(el, RIBBON, el.querySelector<HTMLElement>(".sw-name"));
    rib.current = r; el.dataset.glass = "on";
    document.fonts.ready.then(() => r.resize());
    const rs = () => r.resize();
    const th = () => { r.colors(); };
    window.addEventListener("resize", rs);
    window.addEventListener("fx:prefs", th);
    r.still();
    return () => { window.removeEventListener("resize", rs); window.removeEventListener("fx:prefs", th); r.destroy(); rib.current = null; delete el.dataset.glass; };
  }, [isStatic]);
  useEffect(() => { const r = rib.current; if (!r) return; if (active) r.start(); else r.stop(); }, [active]);
  return (
    <div ref={host} className="rb" data-keep>
      {isStatic ? (
        <div className="rb-strip" aria-hidden="true">{RIBBON.map((it) => <img key={it.src} src={it.src} alt="" style={{ aspectRatio: String(it.aspect) }} />)}</div>
      ) : null}
      <div className="rb-title">{children}</div>
    </div>
  );
}
