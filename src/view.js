/** Draws the machine at one moment. World: millimetres, y upwards. */
import { N, HOOK, SHOULDER, SHAFT, CARD, elbow, roller, lifter } from './machine.js';
import { lever, rod } from './parts.js';
const TAU = Math.PI * 2, INK = '#1b2350', BLUE = ['#26344f', '#5f7ba6', '#33466a', '#7c97bd', '#26344f'], BRASS = ['#a9782a', '#f0cd78', '#c08d34', '#f8e2a0', '#a9782a'];
export const BOX = { l: -172, r: 172, t: 202, b: -286 };
const path = (list, ...more) => { const p = new Path2D(); for (const l of [list, ...more]) if (l) { l.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); } return p; };
export function shapes(made) {
  const disc = (c) => { const p = path(c.edge); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, R = 34; p.moveTo(Math.cos(a) * R + 9, Math.sin(a) * R); p.arc(Math.cos(a) * R, Math.sin(a) * R, 9, 0, TAU); } return p; };
  return { discs: made.cams.map(disc), lift: path(lifter(made.z)), levers: made.cams.map((c) => { const l = lever(c.bend); return path(l.outline, l.window); }), rod: path(rod().outline) };
}
export function draw(g, W, H, dpr, made, sh, at, look = {}) {
  const i = Math.min(N - 1, Math.max(0, Math.floor(at * N))), k = look.blank ? Math.min(W / 152, H / 76, 6) : Math.min(W / (BOX.r - BOX.l), H / (BOX.t - BOX.b)), ox = W / 2, oy = H / 2 + (look.blank ? CARD.y : (BOX.t + BOX.b) / 2) * k; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(ox, oy); g.scale(k, -k); g.lineJoin = g.lineCap = 'round';
  const shade = (dx, dy, blur) => { g.shadowColor = 'rgba(70,20,35,.34)'; g.shadowBlur = blur * k * dpr; g.shadowOffsetX = dx * k * dpr; g.shadowOffsetY = dy * k * dpr; }, flat = () => { g.shadowColor = 'transparent'; };
  const metal = (x, y, c, turn = 0.6) => { const f = g.createConicGradient(turn, x, y); [0, 0.13, 0.25, 0.37, 0.5, 0.63, 0.75, 0.87, 1].forEach((s, j) => f.addColorStop(s, c[j % 4])); return f; }, dot = (x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); }, screw = (x, y, a = 0.7) => { shade(0.6, 0.8, 1); dot(x, y, 4, '#d9dde2'); flat(); g.strokeStyle = '#565d68'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 2.7 * Math.cos(a), y - 2.7 * Math.sin(a)); g.lineTo(x + 2.7 * Math.cos(a), y + 2.7 * Math.sin(a)); g.stroke(); };
  // the bridge that holds the pivots and the shaft
  if (!look.blank) { shade(2, 3, 5); g.strokeStyle = '#7d3148'; g.lineWidth = 15; g.beginPath(); g.moveTo(-SHOULDER, 0); g.lineTo(SHOULDER, 0); g.moveTo(0, 0); g.lineTo(0, SHAFT[1]); g.stroke(); flat(); }
  // the card
  shade(1.5, 2.5, 5); g.fillStyle = '#fffdf8'; g.beginPath(); g.roundRect(CARD.x - 70, CARD.y - 31, 140, 62, 2); g.fill(); flat(); if (made && !look.blank) { 
    g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); for (let j = 0; j <= i; j++) made.z[j] || j === 0 || made.z[j - 1] ? g.moveTo(...made.real[j]) : g.lineTo(...made.real[j]); g.stroke(); if (look.want) { g.strokeStyle = '#d3145a'; g.lineWidth = 0.6; g.beginPath(); made.xy.forEach((p, j) => made.z[j] || made.z[j - 1] !== 0 ? g.moveTo(...p) : g.lineTo(...p)); g.stroke(); if (made.worst > 0.8 && i >= made.worstAt) { g.lineWidth = 0.9; g.beginPath(); g.arc(...made.xy[made.worstAt], 5, 0, TAU); g.stroke(); } } }
  if (!made) return { k, ox, oy };
  const t = at * TAU, a = made.cams[0].ride[i], b = made.cams[1].ride[i], p = elbow(a, -1), q = elbow(b, 1), tip = made.real[i], up = made.z[i];
  const disc = (s, c, rim, cam) => { g.save(); g.translate(...SHAFT); const f = metal(0, 0, c); g.rotate(t); const f2 = g.createConicGradient(0.6 - t, 0, 0); [0, 0.13, 0.25, 0.37, 0.5, 0.63, 0.75, 0.87, 1].forEach((x, j) => f2.addColorStop(x, c[j % 4])); shade(1.8, 2.6, 4); g.fillStyle = f2 ?? f; g.fill(s, 'evenodd'); flat(); g.strokeStyle = rim; g.lineWidth = 1.1; g.stroke(s); if (cam) { g.strokeStyle = '#fffdf8'; g.lineWidth = 2.6; g.beginPath(); let was = -9; cam.edge.forEach((e, j) => { const o = cam.when[j]; if (o > i || made.z[o]) { was = -9; return; } j - was === 1 ? g.lineTo(...e) : g.moveTo(...e); was = j; }); g.stroke(); } g.restore(); };
  disc(sh.discs[0], BLUE, '#8ba6cb', made.cams[0]); disc(sh.discs[1], BRASS, '#8a5f1c', made.cams[1]); disc(sh.lift, ['#8d2f47', '#c5617a', '#8d2f47', '#c5617a'], '#f0b3c1'); dot(...SHAFT, 6, '#d9dde2'); dot(...SHAFT, 2.4, '#565d68');
  // the spring that keeps both rollers against the metal
  const mid = (ang, bend, side) => [side * SHOULDER + HOOK * Math.cos(ang + bend), HOOK * Math.sin(ang + bend)], u = mid(a, made.cams[0].bend, -1), v = mid(b, made.cams[1].bend, 1), sx = v[0] - u[0], sy = v[1] - u[1], sl = Math.hypot(sx, sy); g.strokeStyle = '#eef1f5'; g.lineWidth = 1.3; shade(0.8, 1.2, 1.5); g.beginPath(); g.moveTo(...u); for (let j = 1; j < 60; j++) { const f = j / 60, w = j > 5 && j < 55 ? (j % 2 ? 3.4 : -3.4) : 0; g.lineTo(u[0] + sx * f - sy / sl * w, u[1] + sy * f + sx / sl * w); } g.lineTo(...v); g.stroke(); flat();
  const plate = (s, x, y, ang, c, rim) => { g.save(); g.translate(x, y); g.rotate(ang); const f = g.createLinearGradient(0, 40, 60, -90); [0, 0.35, 0.6, 1].forEach((o, j) => f.addColorStop(o, c[j])); shade(2, 3, 4); g.fillStyle = f; g.fill(s, 'evenodd'); flat(); g.strokeStyle = rim; g.lineWidth = 0.9; g.stroke(s); g.restore(); };
  plate(sh.levers[0], -SHOULDER, 0, a, BLUE, '#a9c0df'); plate(sh.levers[1], SHOULDER, 0, b, BRASS, '#fff0bd');
  for (const [ang, c, side] of [[a, made.cams[0], -1], [b, made.cams[1], 1]]) { const o = roller(ang, c.bend, side); shade(1, 1.5, 2); dot(...o, made.r, '#f4f6f8'); flat(); g.strokeStyle = '#4b5260'; g.lineWidth = 0.9; g.stroke(); dot(...o, Math.min(1.8, made.r * 0.4), '#4b5260'); let near = 1e9, at1 = null; const ct = Math.cos(t), st = Math.sin(t); for (const [x, y] of c.edge) { const X = x * ct - y * st, Y = x * st + y * ct + SHAFT[1], d2 = (X - o[0]) ** 2 + (Y - o[1]) ** 2; if (d2 < near) { near = d2; at1 = [X, Y]; } } dot(...at1, 3.4, '#fffdf8'); dot(...at1, 2.2, up ? '#8a8f99' : '#d3145a'); }
  plate(sh.rod, ...p, Math.atan2(tip[1] - p[1], tip[0] - p[0]), BLUE, '#a9c0df'); plate(sh.rod, ...q, Math.atan2(tip[1] - q[1], tip[0] - q[0]), BRASS, '#fff0bd');
  screw(-SHOULDER, 0); screw(SHOULDER, 0, 2); screw(...p, 1.2); screw(...q, 0.2); screw(...u); screw(...v);
  // the pen: it leaves the card by growing a little and dropping its shadow further away
  shade(1.2 + up * 5, 1.8 + up * 7, 1.5 + up * 4); dot(tip[0], tip[1], 6.4 + up * 1.4, INK); flat(); dot(tip[0], tip[1], 3 + up * 0.7, '#fffdf8'); dot(tip[0], tip[1], 1, INK); return { k, ox, oy };
}
