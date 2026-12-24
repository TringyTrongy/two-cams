/** From a name to two discs of metal and back again. Millimetres and radians, y upwards. */
import { LETTERS } from './letters.js';
export const N = 2400, SHOULDER = 55, ARM = 105, FOREARM = 125, TAIL = 114, HOOK = 62, SHAFT = [0, -110], CARD = { x: 0, y: 165, w: 106, h: 42 }, PARK = [0, 118];
const TAU = Math.PI * 2, hyp = Math.hypot;

/** Pen strokes for a name, sized to the card. Strokes that meet are joined, so the pen stays down. */
export function write(text) { let x = 0; const out = []; for (const c of text) { const g = LETTERS[c]; if (!g) continue; for (const s of g[1]) { const p = []; for (let i = 0; i < s.length; i += 2) p.push([x + s[i], s[i + 1]]); if (p.length) out.push(p); } x += g[0]; } return fit(out, 0.075); }
export const known = (c) => c in LETTERS;
export function fit(strokes, most = 1.5) {
  const all = strokes.flat(); if (!all.length) return []; let [a, b, c, d] = [Infinity, -Infinity, Infinity, -Infinity]; for (const [x, y] of all) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } const k = Math.min(CARD.w / Math.max(1e-6, b - a), CARD.h / Math.max(1e-6, d - c), most), joined = [];
  for (const s of strokes) { const p = s.map(([x, y]) => [CARD.x + (x - (a + b) / 2) * k, CARD.y + (y - (c + d) / 2) * k]), last = joined.at(-1), e = last?.at(-1); if (e && hyp(e[0] - p[0][0], e[1] - p[0][1]) < 1.1) last.push(...p); else joined.push(p); }
  return joined.map((s) => { let p = s.filter((q, i) => !i || hyp(q[0] - s[i - 1][0], q[1] - s[i - 1][1]) > 0.02); for (let r = 0; r < 2 && p.length > 2; r++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [u, v] = [p[i], p[i + 1]]; o.push([u[0] * 0.75 + v[0] * 0.25, u[1] * 0.75 + v[1] * 0.25], [u[0] * 0.25 + v[0] * 0.75, u[1] * 0.25 + v[1] * 0.75]); } o.push(p.at(-1)); p = o; } if (p.length === 1) p.push([p[0][0] + 0.4, p[0][1]]); return p; });
}

/** One turn of the shaft, starting and ending with the pen parked below the card: where the pen should be at each of N moments, and whether it is up. It slows down for corners. */
export function plan(strokes) {
  if (!strokes.length) return null; const legs = [], n = strokes.length + 1, lift = Math.min(0.035, 0.3 / n);
  strokes.forEach((s, i) => { const cost = [0]; for (let j = 1; j < s.length; j++) { const a = s[j - 1], b = s[j], c = s[Math.min(s.length - 1, j + 1)], l = hyp(b[0] - a[0], b[1] - a[1]); let t = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])); if (t > Math.PI) t = TAU - t; cost.push(cost[j - 1] + l + (j < s.length - 1 ? t * 1.6 : 0)); } legs.push({ s, cost, total: cost.at(-1) + 0.5, next: strokes[i + 1]?.[0] ?? PARK }); });
  legs.unshift({ s: [PARK], cost: [0], total: 0, next: strokes[0][0] });
  const hop = (l) => 2 + 0.6 * hyp(l.next[0] - l.s.at(-1)[0], l.next[1] - l.s.at(-1)[1]), ink = legs.reduce((q, l) => q + l.total, 0), air = legs.reduce((q, l) => q + hop(l), 0), up = lift * n, xy = [], z = [];
  for (const l of legs) { const m = l.total && Math.max(4, Math.round(N * (1 - up) * l.total / ink)), h = Math.max(6, Math.round(N * up * hop(l) / air)); let j = 1; for (let i = 0; i < m; i++) { const w = i / m * l.cost.at(-1); while (j < l.cost.length - 1 && l.cost[j] < w) j++; const u = (w - l.cost[j - 1]) / Math.max(1e-9, l.cost[j] - l.cost[j - 1]), a = l.s[j - 1], b = l.s[j]; xy.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); z.push(0); } const e = l.s.at(-1); for (let i = 0; i < h; i++) { const u = i / h, k = u * u * u * (10 - 15 * u + 6 * u * u); xy.push([e[0] + (l.next[0] - e[0]) * k, e[1] + (l.next[1] - e[1]) * k]); z.push(Math.min(1, Math.sin(u * Math.PI) * 1.6)); } }
  // rounding leaves a few moments too many or too few: read the list at exactly N places
  const M = xy.length, X = [], Z = []; for (let i = 0; i < N; i++) { const f = i * M / N, a = Math.floor(f), b = (a + 1) % M, u = f - a; X.push([xy[a][0] * (1 - u) + xy[b][0] * u, xy[a][1] * (1 - u) + xy[b][1] * u]); Z.push(z[a]); }
  const soft = X.map((_, i) => { let x = 0, y = 0, w = 0; for (let d = -4; d <= 4; d++) { const q = X[(i + d + N) % N], g = Math.exp(-d * d / 6); x += q[0] * g; y += q[1] * g; w += g; } return [x / w, y / w]; }); return { xy: soft, z: Z };
}

/** Which way each upper arm must point to put the pen at p. side -1 is the left arm. */
export function reach([x, y], side) { const dx = x - side * SHOULDER, d = hyp(dx, y), c = (ARM * ARM + d * d - FOREARM * FOREARM) / (2 * ARM * d); return Math.atan2(y, dx) - side * Math.acos(Math.max(-1, Math.min(1, c))); }
export const elbow = (a, side) => [side * SHOULDER + ARM * Math.cos(a), ARM * Math.sin(a)];
/** Where the pen is when the arms point this way. */
export function pen(a, b) { const p = elbow(a, -1), q = elbow(b, 1), dx = q[0] - p[0], dy = q[1] - p[1], d = hyp(dx, dy), h = Math.sqrt(Math.max(0, FOREARM * FOREARM - d * d / 4)); return [(p[0] + q[0]) / 2 - dy / d * h, (p[1] + q[1]) / 2 + dx / d * h]; }
/** The roller at the end of the tail. bend is the fixed angle between arm and tail. */
export const roller = (a, bend, side) => [side * SHOULDER + TAIL * Math.cos(a + bend), TAIL * Math.sin(a + bend)];
const spin = ([x, y], t) => { const c = Math.cos(t), s = Math.sin(t); return [x * c - y * s, x * s + y * c]; };

/** One disc for one arm. small is the least distance from the shaft to the middle of the roller. */
export function cut(angles, side, small, r) {
  // bend the tail so that the roller never comes nearer than small
  const near = (bend) => { let m = Infinity; for (let i = 0; i < N; i += 4) { const p = roller(angles[i], bend, side); m = Math.min(m, hyp(p[0], p[1] - SHAFT[1])); } return m; };
  const down = -Math.PI / 2 - angles.reduce((s, a) => s + a, 0) / N; let lo = down - side * 0.35, hi = down + side * 1.4; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (near(m) < small) lo = m; else hi = m; } const bend = (lo + hi) / 2;
  const track = angles.map((a, i) => { const p = roller(a, bend, side); return spin([p[0], p[1] - SHAFT[1]], -i / N * TAU); }), cell = new Map(), key = (x, y) => Math.floor(x / 8) * 4096 + Math.floor(y / 8), put = (m, p) => { const k = key(p[0], p[1]); (m.get(k) ?? m.set(k, []).get(k)).push(p); }; track.forEach((p) => put(cell, p));
  const least = (m, x, y, stop = 0) => { let b = Infinity; const R = Math.ceil(r / 8) + 1, cx = Math.floor(x / 8), cy = Math.floor(y / 8); for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (const p of m.get((cx + i) * 4096 + cy + j) ?? []) { const d = hyp(p[0] - x, p[1] - y); if (d < b) { b = d; if (b < stop) return b; } } return b; };
  // the cutter is as wide as the roller: metal stays only where no pass of it reaches
  const edge = [], when = []; let steep = 0; track.forEach((p, i) => { const a = track[(i + N - 1) % N], b = track[(i + 1) % N], tx = b[0] - a[0], ty = b[1] - a[1], l = hyp(tx, ty) || 1, n = [-ty / l, tx / l], q = [p[0] - n[0] * r, p[1] - n[1] * r], u = spin([-Math.sin(angles[i] + bend), Math.cos(angles[i] + bend)], -i / N * TAU); steep = Math.max(steep, Math.acos(Math.min(1, Math.abs(n[0] * u[0] + n[1] * u[1])))); if (least(cell, q[0], q[1], r - 0.02) >= r - 0.02) { edge.push(q); when.push(i); } });
  const metal = new Map(); edge.forEach((p) => put(metal, p));
  // now let the real roller ride the real edge
  const ride = angles.map((a, i) => { const gap = (t) => { const p = roller(t, bend, side), q = spin([p[0], p[1] - SHAFT[1]], -i / N * TAU); return least(metal, q[0], q[1], r) - r; }; const inward = -side; let k = 0; if (gap(a) < -0.03) return a; const st = 0.0025; while (k < 160 && gap(a + inward * (k + 1) * st) >= 0) k++; let l = k * st, h = (k + 1) * st; for (let j = 0; j < 7; j++) { const m = (l + h) / 2; if (gap(a + inward * m) >= 0) l = m; else h = m; } return a + inward * l; });
  return { bend, edge, when, ride, steep: steep * 180 / Math.PI, wide: 2 * Math.max(...edge.map((p) => hyp(p[0], p[1]))) };
}

/** The whole machine for some strokes. */
export function build(strokes, { small = 62, r = 4 } = {}) {
  const p = plan(strokes); if (!p) return null; const want = [-1, 1].map((s) => p.xy.map((q) => reach(q, s))), cams = [cut(want[0], -1, small, r), cut(want[1], 1, small, r)], real = p.xy.map((_, i) => pen(cams[0].ride[i], cams[1].ride[i])); let worst = 0, sum = 0, n = 0, worstAt = 0;
  real.forEach((q, i) => { if (p.z[i]) return; const d = hyp(q[0] - p.xy[i][0], q[1] - p.xy[i][1]); if (d > worst) { worst = d; worstAt = i; } sum += d; n++; });
  return { ...p, cams, real, r, worst, worstAt, mean: sum / n, steep: Math.max(cams[0].steep, cams[1].steep), wide: Math.max(cams[0].wide, cams[1].wide), hops: strokes.length };
}
/** The third, small disc: a bump for every hop. */
export const lifter = (z) => z.map((v, i) => { const t = -i / N * TAU, R = 17 + 5 * v; return [Math.cos(t) * R, Math.sin(t) * R]; });
