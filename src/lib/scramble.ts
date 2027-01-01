// Letters break into glyphs and resolve left to right (with a tick per step when sound is on).
import { tick } from "./sfx";
const GLYPHS = "!<>-_\\/[]{}=+*^?#%&$@0123456789";
const runs = new WeakMap<HTMLElement, number>();
export function scramble(el: HTMLElement, text = el.dataset.text || el.textContent || "", ms = 520, sound = true) {
  el.dataset.text = text;
  if (document.documentElement.dataset.motion === "off" || document.documentElement.dataset.recruiter === "on") { el.textContent = text; return; }
  cancelAnimationFrame(runs.get(el) || 0);
  const t0 = performance.now(); let step = -1;
  const frame = (now: number) => {
    const p = Math.min(1, (now - t0) / ms), done = Math.floor(p * text.length);
    const s = Math.floor((now - t0) / 45);
    if (s !== step) {
      step = s;
      el.textContent = text.split("").map((c, i) => (i < done || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (sound) tick(0.8 + p * 0.6);
    }
    if (p < 1) runs.set(el, requestAnimationFrame(frame)); else el.textContent = text;
  };
  runs.set(el, requestAnimationFrame(frame));
}
