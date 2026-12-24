import { write, fit, known, N, CARD, SHAFT } from './machine.js';
import { draw, shapes } from './view.js';
import { drawing } from './parts.js';
const $ = (id) => document.getElementById(id), stage = $('stage'), g = stage.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)'), work = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), TURN = 14000, HOLD = 2600;
const MAX = 14, tidy = (s) => Array.from(String(s).normalize('NFC')).slice(0, MAX).join('').trim();
let made = null, sh = null, at = 0, hold = 0, run = !still.matches, W = 1, H = 1, dpr = 1, map = null, asked = 0, busy = false, next = null, name = 'Hello', strokes = [], signing = null, last = 0, shown = '', fresh = true;
const say = (t) => { $('say').textContent = t; };
function paint() { map = draw(g, W, H, dpr, signing ? null : made, sh, at, { want: $('want').checked, blank: !!signing }); if (signing) { g.strokeStyle = '#1b2350'; g.lineWidth = 1.5; for (const s of signing) { g.beginPath(); s.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(p[0], p[1])); if (s.length === 1) g.lineTo(s[0][0] + 0.1, s[0][1]); g.stroke(); } if (!signing.length) { g.save(); g.scale(1, -1); g.fillStyle = '#8b6470'; g.font = '600 8px Cabin'; g.textAlign = 'center'; g.fillText('Sign here', CARD.x, -CARD.y + 3); g.restore(); } } $('by').value = Math.round(at * 1000); $('by').setAttribute('aria-valuetext', `${Math.round(at * 100)}% of a turn`); }
function size() { const r = stage.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; stage.width = Math.round(W * dpr); stage.height = Math.round(H * dpr); paint(); }
new ResizeObserver(size).observe(stage);

// cutting happens off the main thread; only the newest order matters
function order() { if (!strokes.length) return; next = { id: ++asked, strokes, how: { r: +$('roller').value / 2, small: +$('size').value }, tag: shown }; if (!busy) send(); }
function send() { busy = true; const { id, strokes: s, how } = next; next = null; work.postMessage({ id, strokes: s, how }); }
work.onmessage = ({ data }) => { busy = false; if (data.made) { made = data.made; sh = shapes(made); if (fresh) { at = still.matches ? 0.9999 : 0; hold = 0; fresh = false; } tell(); paint(); } if (next) send(); };
work.onerror = () => say('The machine could not start in this browser. A newer one should manage it.');
const mm = (v) => v < 0.01 ? 'less than 0.01 mm' : v < 0.1 ? `${v.toFixed(2)} mm` : `${v.toFixed(1)} mm`;
function tell() { const m = made; $('verdict').textContent = m.worst < 0.8 ? 'A clean copy.' : m.worst < 2.5 ? 'A good copy, with a few soft corners.' : m.worst < 6 ? 'The roller is too fat for the tight bends. Look at the small loops.' : 'The roller cannot get into the bends any more, so letters are going missing.'; $('mean').textContent = mm(m.mean); $('worst').textContent = mm(m.worst); $('wide').textContent = `${Math.round(m.wide)} mm`; $('lifts').textContent = m.hops + 1; $('steep').textContent = `${Math.round(m.steep)}°`; stage.setAttribute('aria-label', `A machine with two discs on one shaft. Rollers on their edges move two levers, and the levers move a pen that writes ${shown}. ${$('verdict').textContent} The pen is ${mm(m.mean)} off on average.`); }

function spell(text, push = true) { const t = tidy(text), odd = [...new Set(Array.from(t).filter((c) => !known(c)))]; if (odd.length) { say(`I have no single-line letters for ${odd.join(' ')} yet. You can sign it yourself instead.`); if (odd.length === new Set(t).size) return; } else say(''); const s = write(t); if (!s.length) return; name = t; shown = `“${t}”`; strokes = s; fresh = true; order(); if (push) try { history.replaceState(null, '', '#' + encodeURIComponent(t)); } catch {} }
let wait = 0; $('name').addEventListener('input', (e) => { clearTimeout(wait); if (e.isComposing) return; wait = setTimeout(() => { quit(); spell($('name').value); }, 220); });
$('form').onsubmit = (e) => { e.preventDefault(); clearTimeout(wait); quit(); spell($('name').value); };
for (const id of ['roller', 'size']) $(id).addEventListener('input', () => { $(id + 'v').textContent = `${$(id).value} mm`; order(); });
$('want').onchange = paint;
function go(on) { run = on; $('run').textContent = on ? 'Stop' : 'Run'; last = 0; }
$('run').onclick = () => { if (!run && at > 0.999) at = 0; go(!run); };
$('by').addEventListener('input', () => { go(false); at = Math.min(0.9999, $('by').value / 1000); paint(); });

// sign it yourself: the card becomes paper
function quit() { signing = null; document.body.classList.remove('sign'); $('sign').hidden = false; $('done').hidden = $('clear').hidden = $('back').hidden = true; }
$('sign').onclick = () => { signing = []; document.body.classList.add('sign'); $('sign').hidden = true; $('done').hidden = $('clear').hidden = $('back').hidden = false; say('Draw on the white card with a finger, a pen or the mouse.'); paint(); stage.scrollIntoView({ block: 'nearest' }); };
$('clear').onclick = () => { signing = []; paint(); }; $('back').onclick = () => { quit(); say(''); paint(); $('sign').focus(); };
$('done').onclick = () => { const s = fit(signing.map(thin).filter((q) => q.length)); if (!s.length) return say('Nothing on the card yet.'); if (s.length > 40) return say('That is a lot of separate strokes. Try it with fewer than 40.'); quit(); strokes = s; name = 'signature'; shown = 'your signature'; fresh = true; go(!still.matches); order(); say('Cutting discs for your signature. It stays in this browser.'); try { history.replaceState(null, '', location.pathname); } catch {} $('sign').focus(); };
const thin = (s) => { const o = []; for (const p of s) if (!o.length || Math.hypot(p[0] - o.at(-1)[0], p[1] - o.at(-1)[1]) > 0.9) o.push(p); return o.map((p, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; }); };
const where = (e) => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left - map.ox) / map.k, -(e.clientY - r.top - map.oy) / map.k]; }, onCard = ([x, y]) => Math.abs(x - CARD.x) < 69 && Math.abs(y - CARD.y) < 30, ang = ([x, y]) => Math.atan2(y - SHAFT[1], x - SHAFT[0]); let grip = null;
stage.addEventListener('pointerdown', (e) => { const p = where(e); if (signing) { if (!onCard(p)) return; signing.push([p]); grip = 'pen'; } else { if (Math.hypot(p[0], p[1] - SHAFT[1]) > 160 || !made) return; grip = ang(p); go(false); } stage.setPointerCapture(e.pointerId); e.preventDefault(); paint(); });
stage.addEventListener('pointermove', (e) => { const p = where(e); if (grip === null) { stage.style.cursor = signing ? (onCard(p) ? 'crosshair' : '') : Math.hypot(p[0], p[1] - SHAFT[1]) < 160 ? 'grab' : ''; return; } if (grip === 'pen') { for (const q of e.getCoalescedEvents?.() ?? [e]) { const w = where(q); if (onCard(w)) signing.at(-1).push(w); } } else { let d = ang(p) - grip; d = Math.atan2(Math.sin(d), Math.cos(d)); grip = ang(p); at = Math.min(0.9999, Math.max(0, at + d / (Math.PI * 2))); } paint(); });
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, () => { grip = null; });
stage.addEventListener('touchstart', (e) => { const p = where(e.touches[0]); if (signing ? onCard(p) : Math.hypot(p[0], p[1] - SHAFT[1]) < 60) e.preventDefault(); }, { passive: false });

$('take').onclick = () => { if (!made) return; const u = URL.createObjectURL(new Blob([drawing(made, name)], { type: 'image/svg+xml' })), a = document.createElement('a'); a.href = u; a.download = `two-cams-${name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'name'}.svg`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); say('Asked your browser to save the drawing. It is full size, in millimetres.'); };
function tick(now) { if (run && made && !signing && !document.hidden) { const d = last ? Math.min(60, now - last) : 0; if (at >= 0.9999) { hold += d; if (hold > HOLD) { hold = 0; at = 0; } } else at = Math.min(0.9999, at + d / TURN); if (d) paint(); } last = now; requestAnimationFrame(tick); } requestAnimationFrame(tick);
let first = 'Hello'; const read = () => { try { return tidy(decodeURIComponent(location.hash.slice(1))); } catch { return ''; } }; first = read() || first; if (!write(first).length) first = 'Hello'; $('name').value = first; go(run); spell(first, false); addEventListener('hashchange', () => { const t = read(); if (t && t !== name) { $('name').value = t; quit(); spell(t, false); } }); document.fonts.load('600 8px Cabin');
