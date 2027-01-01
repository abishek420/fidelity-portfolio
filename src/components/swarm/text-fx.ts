// Two light text effects (our own builds, after React Bits Pro "Smoke Type" and "Vapor Type"):
//  smokeIn(el) — a headline condenses out of drifting smoke, letter by letter, once; then it is plain text again.
//  Vapor       — a short line whose words condense out of vapour, hold, then drift away as the next one forms.
// CSS + one shared SVG turbulence filter; nothing runs once a reveal has finished.

const reduce = () => typeof window !== "undefined" && (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off" || document.documentElement.dataset.recruiter === "on");

// wrap every visible character in a span (keeps inner markup such as the serif word)
function letters(el: HTMLElement) {
  if (el.dataset.split) return Array.from(el.querySelectorAll<HTMLElement>(".fx-l"));
  const walk = (n: Node) => {
    Array.from(n.childNodes).forEach((c) => {
      if (c.nodeType === 3) {
        const t = c.textContent || "", frag = document.createDocumentFragment();
        for (const ch of t) { if (ch === " ") { frag.appendChild(document.createTextNode(" ")); continue; } const s = document.createElement("span"); s.className = "fx-l"; s.textContent = ch; frag.appendChild(s); }
        n.replaceChild(frag, c);
      } else if (c.nodeType === 1 && !(c as HTMLElement).classList.contains("fx-l")) walk(c);
    });
  };
  if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", el.textContent || "");
  walk(el); el.dataset.split = "1";
  return Array.from(el.querySelectorAll<HTMLElement>(".fx-l"));
}

let filterReady = false, filterN = 0;
function smokeFilter() {
  const id = `fx-smoke-${filterN++}`;
  if (!filterReady) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute"; svg.id = "fx-defs"; document.body.appendChild(svg); filterReady = true;
  }
  const defs = document.getElementById("fx-defs")!;
  defs.insertAdjacentHTML("beforeend", `<filter id="${id}" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.034" numOctaves="2" seed="${Math.round(Math.random() * 99)}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  const f = document.getElementById(id)!;
  return { id, f, disp: f.querySelector("feDisplacementMap")!, turb: f.querySelector("feTurbulence")!, remove: () => f.remove() };
}

/** a headline condenses out of drifting smoke, letter by letter (plays once per element) */
export function smokeIn(el: HTMLElement, delay = 0) {
  if (el.dataset.smoked || reduce()) return;
  el.dataset.smoked = "1";
  const ls = letters(el), n = ls.length, E = "cubic-bezier(.2,.65,.15,1)";
  const sm = smokeFilter(); el.style.filter = `url(#${sm.id})`;
  const dur = 1500, stagger = Math.min(55, 900 / Math.max(1, n));
  const anims = ls.map((l, i) => l.animate([
    { opacity: 0, filter: "blur(14px)", transform: `translate(${(Math.random() * 40 - 20).toFixed(0)}px, ${(Math.random() * 24 - 16).toFixed(0)}px) scale(1.25)` },
    { opacity: 0.55, filter: "blur(5px)", offset: 0.45 },
    { opacity: 1, filter: "blur(0px)", transform: "none" },
  ], { duration: dur, delay: delay + i * stagger, easing: E, fill: "backwards" }));
  // the smoke thins out as the letters settle
  const t0 = performance.now() + delay, total = dur + n * stagger;
  const tick = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - t0) / total));
    sm.disp.setAttribute("scale", (70 * Math.pow(1 - t, 1.6)).toFixed(2));
    sm.turb.setAttribute("baseFrequency", `${(0.011 + t * 0.006).toFixed(4)} ${(0.034 - t * 0.01).toFixed(4)}`);
    if (t < 1) requestAnimationFrame(tick); else { el.style.filter = ""; sm.remove(); }
  };
  requestAnimationFrame(tick);
  return anims;
}

/** a line that cycles through phrases: each condenses out of vapour, holds, then drifts away */
export class Vapor {
  private i = 0; private timer = 0; private dead = false;
  constructor(private el: HTMLElement, private phrases: string[], private hold = 3600) {
    el.setAttribute("aria-label", phrases[0]);
    if (reduce()) return;
    this.timer = window.setTimeout(() => this.next(), hold);
  }
  private set(text: string) {
    this.el.textContent = ""; delete this.el.dataset.split; this.el.textContent = text;
    return letters(this.el);
  }
  private next() {
    if (this.dead) return;
    const out = Array.from(this.el.querySelectorAll<HTMLElement>(".fx-l"));
    const ls = out.length ? out : letters(this.el);
    // drift away: each letter rises, blurs and fades, a little apart
    const gone = ls.map((l, i) => l.animate([
      { opacity: 1, filter: "blur(0px)", transform: "none" },
      { opacity: 0, filter: "blur(8px)", transform: `translate(${(Math.random() * 18 - 9).toFixed(0)}px, ${(-14 - Math.random() * 14).toFixed(0)}px) scale(1.15)` },
    ], { duration: 900, delay: i * 18, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" }));
    Promise.all(gone.map((a) => a.finished)).then(() => {
      if (this.dead) return;
      this.i = (this.i + 1) % this.phrases.length;
      const nl = this.set(this.phrases[this.i]);
      // condense: each letter gathers out of a soft blur from below
      nl.forEach((l, k) => l.animate([
        { opacity: 0, filter: "blur(9px)", transform: `translate(${(Math.random() * 14 - 7).toFixed(0)}px, 12px) scale(1.2)` },
        { opacity: 1, filter: "blur(0px)", transform: "none" },
      ], { duration: 1000, delay: k * 22, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }));
      this.timer = window.setTimeout(() => this.next(), this.hold + nl.length * 22 + 1000);
    }).catch(() => {});
  }
  destroy() { this.dead = true; window.clearTimeout(this.timer); }
}
