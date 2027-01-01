// Small, quiet interface sounds. Off until the visitor turns sound on (fx-sound = "on").
let ctx: AudioContext | null = null;
let last = 0;
export function soundOn() {
  try { return localStorage.getItem("fx-sound") === "on"; } catch { return false; }
}
export function setSound(on: boolean) {
  try { localStorage.setItem("fx-sound", on ? "on" : "off"); } catch {}
  window.dispatchEvent(new CustomEvent("fx:sound", { detail: on }));
  if (on) tick(1.4);
}
function ac() {
  if (!ctx) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
/** A soft digital tick. `pitch` 0.5–2 shifts it; throttled so scrambles don't machine-gun. */
export function tick(pitch = 1, vol = 0.05) {
  if (!soundOn()) return;
  const now = performance.now(); if (now - last < 28) return; last = now;
  const a = ac(); if (!a) return;
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
  o.type = "square"; o.frequency.value = (1400 + Math.random() * 900) * pitch;
  f.type = "bandpass"; f.frequency.value = 2400 * pitch; f.Q.value = 6;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
  o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + 0.04);
}
