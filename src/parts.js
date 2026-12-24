/** The flat parts, as outlines in millimetres, and the drawing you can take away. */
import { ARM, FOREARM, TAIL, lifter } from './machine.js';
const TAU = Math.PI * 2;
/** A band pulled tight round some circles of radius r. */
export function band(points, r) { const all = points.flatMap(([x, y]) => Array.from({ length: 28 }, (_, i) => [x + r * Math.cos(i / 28 * TAU), y + r * Math.sin(i / 28 * TAU)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(all), ...half(all.reverse())]; }
/** One lever, pivot at 0,0 with its arm along x: outline, window, holes. */
export function lever(bend) {
  const S = [0, 0], A = [ARM, 0], T = [TAIL * Math.cos(bend), TAIL * Math.sin(bend)], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), a = d(A, T), b = d(S, T), c = d(S, A), per = a + b + c, mid = [0, 1].map((k) => (a * S[k] + b * A[k] + c * T[k]) / per), rad = Math.abs(A[0] * T[1] - A[1] * T[0]) / per, k = (rad - 9) / rad;
  return { outline: band([S, A, T], 8), window: rad > 14 ? [S, A, T].map((p) => [mid[0] + (p[0] - mid[0]) * k, mid[1] + (p[1] - mid[1]) * k]) : null, holes: [S, A, T] };
}
export const rod = () => ({ outline: band([[0, 0], [FOREARM, 0]], 5.5), window: null, holes: [[0, 0], [FOREARM, 0]] });
/** Every part side by side at full size, y downwards as a cutter wants it. */
export function drawing(made, title) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), parts = [['Disc for the left arm', { outline: made.cams[0].edge, holes: [[0, 0]], mark: 1 }], ['Disc for the right arm', { outline: made.cams[1].edge, holes: [[0, 0]], mark: 1 }], ['Disc that lifts the pen', { outline: lifter(made.z), holes: [[0, 0]], mark: 1 }], ['Left lever', lever(made.cams[0].bend)], ['Right lever', lever(made.cams[1].bend)], ['Rod, cut two', rod()]]; let x = 10, high = 0, out = '';
  for (const [name, p] of parts) { const xs = p.outline.map((q) => q[0]), ys = p.outline.map((q) => q[1]), l = Math.min(...xs), t = Math.max(...ys), w = Math.max(Math.max(...xs) - l, 62), h = t - Math.min(...ys), at = ([a, b]) => `${(a - l + x).toFixed(2)} ${(t - b + 18).toFixed(2)}`, path = (q) => `M${q.map(at).join('L')}Z`; out += `<path d="${path(p.outline)}"/>`; if (p.window) out += `<path d="${path(p.window)}"/>`; for (const q of p.holes) { const [a, b] = at(q).split(' '); out += `<circle cx="${a}" cy="${b}" r="${p.mark ? 4 : 2}"/>`; } if (p.mark) { const [a, b] = at([11, 0]).split(' '); out += `<circle cx="${a}" cy="${b}" r="1.5"/>`; } out += `<text x="${x}" y="11">${name}</text>`; x += w + 12; high = Math.max(high, h); }
  const W = x.toFixed(1), H = (high + 28).toFixed(1); return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><title>Two Cams: ${esc(title)}</title><desc>Full size, in millimetres. Rollers are ${(made.r * 2).toFixed(0)} mm across. The small hole beside each centre lines the discs up on the shaft. Nobody has built this yet.</desc><g fill="none" stroke="#000" stroke-width=".2">${out.replace(/<text.*?<\/text>/g, '')}</g><g font-family="sans-serif" font-size="6" fill="#06c">${(out.match(/<text.*?<\/text>/g) ?? []).join('')}</g></svg>`;
}
