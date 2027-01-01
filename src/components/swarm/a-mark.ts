// Your monogram: a geometric "A" on a 100×100 grid. Used by the loader, the header mark and the contact scene.
export const A_OUTER: [number, number][] = [[4, 96], [40, 4], [60, 4], [96, 96], [74, 96], [67, 77], [33, 77], [26, 96]];
export const A_INNER: [number, number][] = [[39, 59], [61, 59], [50, 29]];
export const A_PATH = `M${A_OUTER.map((p) => p.join(" ")).join(" L")} Z M${A_INNER.map((p) => p.join(" ")).join(" L")} Z`;

/** draw the A into a canvas the size of rect, for the particle field to sample */
export function aCanvas(w: number, h: number) {
  const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  const ctx = c.getContext("2d")!, s = Math.min(c.width, c.height) / 100, ox = (c.width - 100 * s) / 2, oy = (c.height - 100 * s) / 2;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  [A_OUTER, A_INNER].forEach((poly) => { poly.forEach(([x, y], i) => (i ? ctx.lineTo(ox + x * s, oy + y * s) : ctx.moveTo(ox + x * s, oy + y * s))); ctx.closePath(); });
  ctx.fill("evenodd");
  return c;
}
