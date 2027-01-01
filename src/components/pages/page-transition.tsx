"use client";
import { normalizeRoute, BASE_PATH } from "@/lib/base-path";
// Moving between pages: an ink curtain rises with your A drawing itself and the destination's name,
// the next page loads underneath, then the curtain lifts away. Landing on a page plays the lift on its own.
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { A_PATH } from "@/components/swarm/a-mark";

const NAMES: Record<string, string> = { "/": "Home", "/work": "Work", "/about": "About", "/creative": "Creative", "/contact": "Contact" };
const nameOf = (p: string) => NAMES[p] ?? (p.startsWith("/work/") ? "Case study" : "Page");

export function PageTransition() {
  const router = useRouter();
  const pathname = normalizeRoute(usePathname());
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const [label, setLabel] = useState("");
  const target = useRef<string | null>(null);
  const first = useRef(true);

  // intercept internal links
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a") as HTMLAnchorElement | null;
      if (!a || a.target || a.hasAttribute("download") || a.dataset.noTx !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || /\.(pdf|png|jpe?g|webp|mp4|html)$/i.test(url.pathname)) return;
      if (BASE_PATH && url.pathname !== BASE_PATH && !url.pathname.startsWith(BASE_PATH + "/")) return;
      if (url.pathname === location.pathname) return;          // same page: hashes and scroll links behave normally
      if (document.documentElement.dataset.motion === "off") return;
      e.preventDefault(); e.stopPropagation();          // run before Next's own link handler
      target.current = normalizeRoute(url.pathname) + url.search + url.hash;
      setLabel(nameOf(normalizeRoute(url.pathname)));
      setPhase("in");
      window.setTimeout(() => router.push(target.current!), 720);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);

  // new page is in: lift the curtain
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (pathname !== "/" && document.documentElement.dataset.motion !== "off") { setLabel(nameOf(pathname)); setPhase("out"); window.setTimeout(() => setPhase("idle"), 1100); }
      if (pathname !== "/") { document.documentElement.dataset.boot = "done"; try { sessionStorage.setItem("fx-booted", "1"); } catch {} }
      return;
    }
    window.scrollTo(0, 0);
    setLabel(nameOf(pathname));
    setPhase("out");
    const id = window.setTimeout(() => setPhase("idle"), 1100);
    return () => clearTimeout(id);
  }, [pathname]);

  return (
    <div className="ptx" data-phase={phase} aria-hidden="true">
      <div className="ptx-panel">
        <svg className="ptx-a" viewBox="-6 -6 112 112"><path d={A_PATH} fillRule="evenodd" pathLength={1} /></svg>
        <p className="mono ptx-label">{label}</p>
      </div>
    </div>
  );
}
