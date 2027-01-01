"use client";
import { withBasePath } from "@/lib/base-path";
// Menu preview: a cloud of dots that reshapes for the hovered page — the A, a grid of screens,
// a creative burst, my portrait, an @ for contact. Fits any panel size.
import { useEffect, useRef } from "react";
import { A_PATH } from "@/components/swarm/a-mark";

const N = 1600;
type Shape = (g: CanvasRenderingContext2D, w: number, h: number) => void | Promise<void>;
let portrait: HTMLImageElement | null = null;
const SHAPES: Shape[] = [
  (g, w, h) => { const s = Math.min(w, h) * 0.0068; g.translate(w / 2 - 50 * s, h / 2 - 50 * s); g.scale(s, s); g.fill(new Path2D(A_PATH), "evenodd"); },
  (g, w, h) => { const cw = w * 0.26, ch = cw * 0.66, gx = w * 0.04; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = w / 2 - (cw * 1.5 + gx) + c * (cw + gx), y = h / 2 - (ch * 1.5 + gx) + r * (ch + gx); g.fillRect(x, y, cw, ch); g.clearRect(x + 4, y + ch * 0.18, cw - 8, ch * 0.64 - 4); g.fillRect(x + cw * 0.12, y + ch * 0.32, cw * 0.4, ch * 0.08); g.fillRect(x + cw * 0.12, y + ch * 0.5, cw * 0.62, ch * 0.08); } },
  (g, w, h) => { const R = Math.min(w, h) * 0.42; g.translate(w / 2, h / 2); for (let i = 0; i < 28; i++) { g.rotate(Math.PI * 2 / 28); g.fillRect(R * 0.18, -2.5, R * (0.45 + ((i * 7) % 5) / 9), 5); } g.beginPath(); g.arc(0, 0, R * 0.14, 0, 7); g.fill(); },
  async (g, w, h) => {
    if (!portrait) { portrait = new Image(); portrait.src = withBasePath("/home/abishek-portrait.webp"); await portrait.decode().catch(() => {}); }
    const s = Math.min(w / portrait.naturalWidth, h / portrait.naturalHeight) * 0.98, iw = portrait.naturalWidth * s, ih = portrait.naturalHeight * s;
    g.drawImage(portrait, (w - iw) / 2, h - ih, iw, ih);
  },
  (g, w, h) => { g.font = `600 ${Math.min(w, h) * 0.95}px Manrope Variable, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("@", w / 2, h / 2 + h * 0.04); },
];

export function MenuDots({ hot }: { hot: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ setShape?: (i: number) => void }>({});
  useEffect(() => {
    const c = cv.current!, g = c.getContext("2d")!;
    let W = 0, H = 0, raf = 0, cur = -1, alive = true;
    const xs = new Float32Array(N), ys = new Float32Array(N), tx = new Float32Array(N), ty = new Float32Array(N), sz = new Float32Array(N), hl = new Uint8Array(N);
    const still = document.documentElement.dataset.motion === "off" || document.documentElement.dataset.recruiter === "on";
    const fg = getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#111";
    const ac = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#ff4d1c";
    for (let i = 0; i < N; i++) { sz[i] = 0.8 + Math.random() * 1.5; hl[i] = Math.random() < 0.08 ? 1 : 0; }
    const size = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); W = r.width; H = r.height; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    const sample = async (i: number) => {
      const o = document.createElement("canvas"), sw = Math.max(40, Math.round(W / 3)), sh = Math.max(40, Math.round(H / 3));
      o.width = sw; o.height = sh; const og = o.getContext("2d", { willReadFrequently: true })!; og.fillStyle = "#000";
      await SHAPES[i](og, sw, sh);
      const d = og.getImageData(0, 0, sw, sh).data, pts: number[] = [];
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const k = (y * sw + x) * 4, a = d[k + 3] / 255, l = 1 - (d[k] + d[k + 1] + d[k + 2]) / 765; if (a * (i === 3 ? 0.35 + l * 0.9 : 1) > Math.random() * 0.9 + 0.1) pts.push(x * 3, y * 3); }
      if (!pts.length || !alive) return;
      for (let n = 0; n < N; n++) { const k = ((Math.random() * pts.length / 2) | 0) * 2; tx[n] = pts[k] + Math.random() * 2.4; ty[n] = pts[k + 1] + Math.random() * 2.4; }
      if (still) { xs.set(tx); ys.set(ty); draw(0); }
    };
    const draw = (t: number) => {
      g.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        if (!still) { xs[i] += (tx[i] + Math.sin(t / 900 + i) * 1.2 - xs[i]) * (0.06 + (i % 7) * 0.006); ys[i] += (ty[i] + Math.cos(t / 1100 + i) * 1.2 - ys[i]) * (0.06 + (i % 5) * 0.008); }
        g.fillStyle = hl[i] ? ac : fg; g.fillRect(xs[i], ys[i], sz[i], sz[i]);
      }
    };
    const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
    size();
    for (let i = 0; i < N; i++) { xs[i] = Math.random() * W; ys[i] = Math.random() * H; }
    state.current.setShape = (i) => { if (i !== cur) { cur = i; sample(i); } };
    state.current.setShape(hot);
    if (!still) raf = requestAnimationFrame(loop);
    const ro = new ResizeObserver(() => { size(); const k = cur; cur = -1; state.current.setShape?.(k); }); ro.observe(c);
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { state.current.setShape?.(hot); }, [hot]);
  return <canvas ref={cv} className="mn-dots-cv" aria-hidden="true" />;
}
