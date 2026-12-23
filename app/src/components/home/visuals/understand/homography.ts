/* Map a w×h rectangle onto a quadrilateral with a CSS matrix3d (a planar homography).
   Corners run TL, TR, BR, BL, in the same pixel space as the element's offset parent.
   Solves the 8-parameter projective map for the unit square, then scales the input by 1/w, 1/h.
   Use with transform-origin: 0 0. */
export type Pt = readonly [number, number];
export type Quad = readonly [Pt, Pt, Pt, Pt];

export function quadMatrix(w: number, h: number, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: Quad): string {
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  // Column-major: x' = (a u + b v + x0) / (g u + k v + 1), u = x / w, v = y / h.
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(9)).join(',')})`;
}

/** The monitor's screen in the 1586×992 photo, tuned against the pixels (see calibrate.ts). */
export const PHOTO = { w: 1586, h: 992 } as const;
export const SCREEN: Quad = [
  [299.9, 151.7],
  [1453.7, 97.8],
  [1445.6, 708.1],
  [269.5, 659.1],
];
