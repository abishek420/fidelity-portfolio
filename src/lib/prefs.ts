export type PrefKey = "theme" | "motion" | "recruiter";

export function getPref(key: PrefKey): string {
  if (typeof document === "undefined") return "";
  return document.documentElement.dataset[key] ?? "";
}

export function setPref(key: PrefKey, value: string) {
  document.documentElement.dataset[key] = value;
  try { localStorage.setItem(`fx-${key}`, value); } catch {}
  window.dispatchEvent(new CustomEvent("fx:prefs", { detail: { key, value } }));
}

export function motionOn() {
  return getPref("motion") !== "off" && getPref("recruiter") !== "on";
}

/** Resolves once the boot sequence has finished (immediately if it already has). */
export function whenBooted(cb: () => void) {
  if (document.documentElement.dataset.boot === "done") { cb(); return () => {}; }
  const on = () => cb();
  window.addEventListener("fx:booted", on, { once: true });
  return () => window.removeEventListener("fx:booted", on);
}
