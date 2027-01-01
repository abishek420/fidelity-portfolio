// Liquid glass, the way the web community builds Apple-style glass now: a displacement map made for
// each element's exact size bends what is behind it only along the rim (like a real lens edge),
// so the middle stays clear and the label stays readable. Chromium gets real refraction via
// backdrop-filter: url(#svg-filter); other browsers fall back to a frosted blur.
const NS = "http://www.w3.org/2000/svg";
let defs: SVGDefsElement | null = null;
let uid = 0;

const chromium = () => typeof navigator !== "undefined" && /Chrome\/|Chromium\//.test(navigator.userAgent) && !/Firefox/.test(navigator.userAgent);

function ensureDefs() {
  if (defs) return defs;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  defs = document.createElementNS(NS, "defs"); svg.appendChild(defs); document.body.appendChild(svg);
  return defs;
}

// rounded-rect signed distance → refraction vectors in a bezel band at the rim
function displacementMap(w: number, h: number, r: number) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d")!, img = ctx.createImageData(w, h), d = img.data;
  const bezel = Math.max(6, Math.min(r, 22, h / 2));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
    const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    const dist = r - (Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0)); // distance inside from the edge
    let nx = 0, ny = 0;
    if (ox > 0 || oy > 0) { const l = Math.hypot(ox, oy) || 1; nx = (ox / l) * Math.sign(px); ny = (oy / l) * Math.sign(py); }
    else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
    const t = dist < bezel ? 1 - dist / bezel : 0;
    const m = t * t * (3 - 2 * t);                                   // smooth lens curve
    const i = (y * w + x) * 4;
    d[i] = 128 - nx * m * 127; d[i + 1] = 128 - ny * m * 127; d[i + 2] = 128; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

function build(el: HTMLElement) {
  const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
  if (w < 4 || h < 4) return;
  const key = `${w}x${h}`;
  if (el.dataset.lgKey === key) return;
  el.dataset.lgKey = key;
  const id = el.dataset.lgId || `lg${++uid}`; el.dataset.lgId = id;
  const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || h / 2, h / 2, w / 2);
  const f = document.createElementNS(NS, "filter");
  f.setAttribute("id", id); f.setAttribute("x", "0"); f.setAttribute("y", "0"); f.setAttribute("width", String(w)); f.setAttribute("height", String(h));
  f.setAttribute("filterUnits", "userSpaceOnUse"); f.setAttribute("primitiveUnits", "userSpaceOnUse"); f.setAttribute("color-interpolation-filters", "sRGB");
  f.innerHTML = `<feImage href="${displacementMap(w, h, r)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="${Math.min(46, h * 0.9)}" xChannelSelector="R" yChannelSelector="G" result="bent"/>
    <feColorMatrix in="bent" type="saturate" values="1.6"/>`;
  const old = document.getElementById(id); old?.remove();
  ensureDefs().appendChild(f);
  el.style.setProperty("backdrop-filter", `url(#${id}) blur(1.2px) brightness(1.06)`);
  el.style.setProperty("-webkit-backdrop-filter", `blur(14px) saturate(1.6)`);
}

/** turn every .lg element in root into liquid glass, and keep the maps sized to them */
export function liquidGlass(root: ParentNode = document) {
  const els = Array.from(root.querySelectorAll<HTMLElement>(".lg"));
  if (!chromium()) { document.documentElement.dataset.lg = "frost"; return () => {}; }
  document.documentElement.dataset.lg = "refract";
  const ro = new ResizeObserver((entries) => entries.forEach((e) => build(e.target as HTMLElement)));
  els.forEach((el) => { build(el); ro.observe(el); });
  // light follows the pointer around the rim
  const mv = (e: PointerEvent) => {
    const g = (e.target as Element).closest?.(".lg") as HTMLElement | null; if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty("--lx", `${((e.clientX - r.left) / r.width) * 100}%`); g.style.setProperty("--ly", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  window.addEventListener("pointermove", mv, { passive: true });
  return () => { ro.disconnect(); window.removeEventListener("pointermove", mv); };
}
