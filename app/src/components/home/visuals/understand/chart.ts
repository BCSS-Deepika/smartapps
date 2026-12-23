/* Activity Trend geometry, shared by the server-rendered (static, reduced-motion) chart and the live
   one. viewBox 0 0 480 168: points every STEP from CX, values 0–1000 mapped onto y 138 → 13. */
export const CX = 46;
export const STEP = 68;
export const Y0 = 138;
const K = 0.125;
const r = (n: number) => Math.round(n * 10) / 10;

export const TREND = [20, 260, 220, 390, 540, 420, 940];

export function chartPaths(vals: number[]) {
  const pts = vals.map((v, i) => [CX + i * STEP, r(Y0 - v * K)] as const);
  let line = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    line += `C${r(p1[0] + (p2[0] - p0[0]) / 6)} ${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)} ${r(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  const area = `${line}L${pts[pts.length - 1][0]} ${Y0}L${CX} ${Y0}Z`;
  return { line, area, pts };
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Day 0 is 8 January 2025. */
export function dateLabel(day: number): string {
  const d = new Date(Date.UTC(2025, 0, 8 + day));
  return `${MON[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')}`;
}
