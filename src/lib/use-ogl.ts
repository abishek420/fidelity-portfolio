"use client";
// Loads the OGL WebGL library on demand, after the page has painted, so it is not part of any page's first download.
import { useEffect, useState } from "react";

export type Ogl = typeof import("ogl");
let lib: Ogl | null = null, loading: Promise<Ogl> | null = null;
export const loadOgl = () => (lib ? Promise.resolve(lib) : (loading ||= import("ogl").then((m) => (lib = m))));

export function useOgl() {
  const [o, setO] = useState<Ogl | null>(lib);
  useEffect(() => { if (!o) { let on = true; loadOgl().then((m) => on && setO(m)); return () => { on = false; }; } }, [o]);
  return o;
}
