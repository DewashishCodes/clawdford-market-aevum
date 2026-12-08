// The coin trail's route: one smooth line from the hero to the last section, down the side margins and across the
// gaps between sections. main.ts lays coins along it.

export type Pt = [number, number];
export type Band = { top: number; bottom: number; left: number; right: number }; // a section's content box, page px

/** Smooth path through every point (Catmull-Rom turned into cubic Beziers). */
export function smoothPath(p: Pt[]): string {
  if (p.length < 2) return "";
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(p[0]![0])},${f(p[0]![1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, e = p[Math.min(p.length - 1, i + 2)]!;
    d += `C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }
  return d;
}

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** The route: down one margin of each band in long gentle curves, a soft S across the gap below it, then down the
 *  other margin, ending in the middle of the last band. Seeded, so it is the same on every load. Kept smooth on
 *  purpose. `gaps` holds each crossing again, left to right and edge to edge, for the ledger text. */
export function route(bands: Band[], width: number): { pts: Pt[]; gaps: Pt[][] } {
  const shape = rng(7);
  const jit = (n: number) => (shape() - 0.5) * 2 * n;
  const margin = (x: number) => (x < 32 ? 10 : x / 2); // phones have no margin: hug the edge
  const mid = width / 2;
  const pts: Pt[] = [];
  const gaps: Pt[][] = [];
  bands.forEach((b, i) => {
    const gutter = i % 2 ? width - b.right : b.left;
    const side = i % 2 ? width - margin(gutter) : margin(gutter);
    const sway = Math.min(18, gutter / 5); // how far the margin run drifts either way
    const dir = i % 2 ? -1 : 1;
    if (i === 0) pts.push([mid + jit(40), b.top + 10]);
    const y0 = b.top + 80, y1 = b.bottom - 80, steps = Math.max(1, Math.round((y1 - y0) / 420));
    for (let k = 0; k <= steps; k++) pts.push([side + (k % 2 ? sway : -sway) * dir, y0 + ((y1 - y0) * k) / steps]);
    const y = b.bottom;
    if (i === bands.length - 1) { pts.push([mid, y - 40]); return; }
    // a flat run across the gap, so the ledger rows above and below it sit straight
    pts.push([mid - dir * width * (0.22 + shape() * 0.08), y], [mid + jit(40), y], [mid + dir * width * (0.22 + shape() * 0.08), y]);
    gaps.push([[16, y], [width - 16, y]]); // the same line left to right, edge to edge, for text to sit on
  });
  return { pts, gaps };
}
