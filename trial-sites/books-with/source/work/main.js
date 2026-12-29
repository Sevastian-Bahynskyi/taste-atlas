(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, hero = $('#hero'), cv = $('#sheet'), hem = $('#hem'), tab = $('#tab'), btn = $('#shake'), h1El = $('.hero h1'), lede = $('.lede');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const YEAR = [['April', 'train to Leeds', '48.20'], ['May', 'invoice 031,', 'still unpaid'], ['June', 'what was', 'this?'], ['July', 'new laptop', '1,149.00'], ['August', 'parking, Bath', '9.60'], ['September', 'domain names', '23.98'], ['October', 'invoice 038,', 'paid early!'], ['November', 'printer ink,', 'again 31.99'], ['December', 'late train', 'home 61.00'], ['January', 'phone, half', 'of it 14.00'], ['February', 'invoice 044,', 'paid twice?'], ['March', 'desk chair', '89.00']];
const bin = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const folds = new Int16Array(bin(window.__folds).buffer); window.__folds = null;
const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
let C = null; try { C = Cloth(cv, { folds, step: coarse ? 2 : 1, shadow: coarse ? 1536 : 2048 }); } catch (e) { console.warn(e); }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
let W = 0, H = 0, F = 0, U = .39, hemY = 0, sx = 0, smooth = 0, months = 0, figure = 0;

function layout() {
  const f = window.__fit(hero.clientWidth, hero.clientHeight); W = f.W; H = f.H; F = f.F; hemY = f.hemY; sx = f.sx; const { ph, gut, cols, sw, cw, gridL, h1, h1top } = f;
  if (!C) return;
  U = Math.min(560 / W, 372 / hemY, .47); const cx = ph ? 420 : 365; const dpr = Math.min(devicePixelRatio || 1, dprCap);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const S = C.S; S.view = [cx - W * U / 2, -F * U, W * U, H * U]; S.cam = [cx, -330, 640]; S.text = [S.view[0], 0, W * U, hemY * U];
  S.stripe[0] = S.view[0] + sx * U; S.stripe[1] = sw / 2 * U; S.pitch = (ph ? 1.95 : 2.35) * U; S.gobo = [S.view[0] + W * U * (ph ? .60 : .56), hemY * U * .40, hemY * U * (ph ? .62 : .60), .62];
  { const r = h1El.getBoundingClientRect(), o0 = hero.getBoundingClientRect(), tw = ph ? r.width : Math.min(r.width, h1 * 5.6); C.S.head = [(r.left - o0.left) * dpr, (H - (r.bottom - o0.top) - (ph ? 14 : 2)) * dpr, tw * dpr, (r.height + (ph ? 14 : 2)) * dpr]; }
  C.fit(); letter(gridL, cw, cols, ph, lede.offsetTop + lede.offsetHeight);
}
function letter(x0, cw, cols, ph, top) {
  const d = Math.min(2, 4096 / W), c = document.createElement('canvas'); c.width = Math.round(W * d); c.height = Math.round(hemY * d);
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.scale(d, d); x.globalCompositeOperation = 'lighter'; x.textBaseline = 'alphabetic';
  const rows = 12 / cols, avail = hemY - top, big = Math.min(ph ? 34 : clamp(hemY * .072, 32, 62), (sx - x0 - 24) / 11), figH = big + (ph ? 40 : 52), gap = clamp(avail * .09, ph ? 14 : 20, ph ? 33 : 58), y0 = top + gap, y1 = hemY - figH - clamp(avail * .04, 6, 34), rh = (y1 - y0) / rows;
  const last = i => !ph && i % cols === cols * 2 / 3 - 1 ? 60 : ph ? 14 : 28, one = rh / 4.3 < (ph ? 12.6 : 16);
  x.font = '100px "Hedvig Letters Serif"'; const wide = Math.min(...YEAR.map((m, i) => { const room = cw - Math.min(last(i), last(i) === 60 ? 34 : 14) + (last(i) === 60 ? 0 : 0); return room / (one ? x.measureText(m[1] + ' ' + m[2]).width : Math.max(x.measureText(m[1]).width, x.measureText(m[2]).width)) * 100; }));
  const fs = Math.min(one ? rh / 3.05 : rh / 4.4, wide, 34); C.S.snap = fs < 19 ? .2 : .42;
  YEAR.forEach((m, i) => {
    const px = x0 + cw * (i % cols), py = y0 + rh * Math.floor(i / cols);
    x.fillStyle = '#0f0'; x.font = `${Math.max(fs * .74, 11)}px "Hedvig Letters Sans"`; x.fillText(m[0], px, py + fs * .8);
    x.fillRect(px, py + fs * 1.12, cw - last(i), Math.max(1.2, fs * .055));
    x.fillStyle = '#f00'; x.font = `${fs}px "Hedvig Letters Serif"`; if (one) x.fillText(m[1] + ' ' + m[2], px, py + fs * 2.24); else { x.fillText(m[1], px, py + fs * 2.3); x.fillText(m[2], px, py + fs * 3.42); }
  });
  x.fillStyle = '#00f'; x.font = `${big}px "Hedvig Letters Serif"`; x.fillText('Set aside for tax: £4,310.', x0, hemY - (ph ? 30 : 40));
  C.text(c);
}
/* the same sheet in script, for the tab that hangs from it */
const smax = (a, b, k) => { const h = clamp(.5 + .5 * (a - b) / k); return mix(b, a, h) + k * h * (1 - h); };
function point(u, v) {
  const S = C.S, i = (clamp(Math.round(v), 0, 479) * 720 + clamp(Math.round(u), 0, 719)) * 3, dx = folds[i] / 160, dy = folds[i + 1] / 160, dz = folds[i + 2] / 160, w = S.W, b = S.B, h = S.H;
  const q = (u - w[3]) / 300, front = w[0] - q * q * 52, s = v - front; let r = S.R[0] * ss(-34, 96, s + 13 * Math.sin(u * .021 + 1) + 8 * Math.sin(u * .057 + v * .03));
  const hx = (u - h[0]) / h[3], hg = Math.exp(-hx * hx - v * v / (h[3] * h[3] * 1.3)); r *= 1 - .45 * clamp(Math.abs(h[1]) / 60 + Math.abs(h[2]) / 60) * hg;
  const k = Math.max(r, S.R[1] * (.6 + .4 * Math.sin(u * .013 + v * .017))); let X = u + dx * k, Y = v + dy * k, Z = dz * k; const g = Math.exp(-s * s / (w[2] * w[2]));
  Z += w[1] * g; Y += w[1] * .3 * s / w[2] * g; const beh = 1 - ss(-70, 70, s), dome = (.5 + .5 * ss(-10, 230, v)) * (.72 + .28 * Math.cos(q * 1.8)), und = .125 * Math.sin(v * .031 - b[1] * 2.3 + q * 1.1) + .085 * Math.sin(u * .024 + v * .013 + b[1] * 1.7) + .04 * Math.sin(v * .066 + u * .021 - b[1] * 3.1);
  Z += Math.max(smax(0, b[0] * (dome + und) - b[2], 7) - 1.75, 0) * beh; Y += b[0] * .2 * beh * Math.exp(-v / 150); Z += b[3] * (Math.sin(v * .075 - b[1] * 5) + .6 * Math.sin(v * .05 + u * .03 - b[1] * 4)) * Math.exp(-v / 420) + h[1] * hg; Y += h[2] * hg;
  const K = S.cam[2] / (S.cam[2] - Z), sxu = S.cam[0] + (X - S.cam[0]) * K, syu = S.cam[1] + (Y - S.cam[1]) * K; return [(sxu - S.view[0]) / U, H - (syu - S.view[1]) / U, K];
}
function placeTab() { const a = point(C.S.stripe[0], 0), b = point(C.S.stripe[0], 9), an = clamp(Math.atan2(a[0] - b[0], Math.max(4, a[1] - b[1])), -.5, .5); tab.style.transform = `translate(${a[0].toFixed(1)}px,${(a[1] - 1).toFixed(1)}px) rotate(${(-an * .8).toFixed(3)}rad) scale(${a[2].toFixed(3)})`; }

const h1 = h1El; let rode = 0;
function ride() { const f = Math.max(Math.max(clamp(C.S.B[0] / 25), run && run.kind === 'shake' ? ss(-30, 70, C.S.W[0]) : 0) * (1 - ss(.55, 1, C.S.B[2] / 92)), clamp((hand.lift - 26) / 40)), a = C.S.B[0] || C.S.W[1] || hand.lift > 26 ? point(C.S.view[0] + 330 * U, (hemY - h1.offsetTop - h1.offsetHeight * .6) * U) : null, y = a ? clamp((hemY - (hemY - h1.offsetTop - h1.offsetHeight * .6)) - a[1], 0, 200) * .09 : 0; if (y === rode && !a) return; rode = y; h1.style.transform = y ? `translateY(${(-y).toFixed(1)}px)` : ''; lede.style.opacity = a ? (1 - clamp(f * 1.4)).toFixed(2) : ''; }
/* ---- time ---- */
const hand = { x: 0, lift: 0, pull: 0, w: 70, tx: 0, tl: 0, tp: 0, tw: 70, vl: 0, vp: 0, held: false, over: false };
let run = null, raf = 0, last = 0, nods = 0;
const wake = () => { if (!raf && C && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function wave(t, S) { // seconds since the shake
  const c = -78 + 728 * Math.pow(clamp(t / 1.46), 1.22);
  S.W[0] = c; S.W[1] = 92 * ss(-.03, .30, t) * (1 - ss(1.05, 1.5, t) * .6); S.W[2] = mix(72, 96, clamp(t));
  S.B[0] = 70 * ss(.30, 1.25, t) + 6 * ss(1.2, 1.75, t); S.B[1] = t; 
  const fall = clamp((t - 1.62) / 1.23); S.B[2] = 92 * (fall < 1 ? (fall * fall * (3 - 2 * fall)) * .55 + fall * .45 : 1);
  S.B[3] = 1.5 * ss(.6, 1.2, t) * (1 - ss(2.3, 3.15, t));
  S.R[1] = .13 * ss(.3, .9, t) * (1 - ss(1.9, 2.85, t));
}
function tick(now) {
  raf = 0; if (run) pace(now - last); const dt = Math.min(.034, (now - last) / 1000); last = now; const S = C.S; let busy = false;
  const k = hand.held ? 260 : 90, z = hand.held ? 26 : 11; // spring to the hand
  for (const [p, v, t] of [['lift', 'vl', 'tl'], ['pull', 'vp', 'tp']]) { hand[v] += ((hand[t] - hand[p]) * k - hand[v] * z) * dt; hand[p] += hand[v] * dt; if (Math.abs(hand[v]) > .15 || Math.abs(hand[t] - hand[p]) > .05) busy = true; }
  hand.x += (hand.tx - hand.x) * (1 - Math.exp(-dt * 14)); if (Math.abs(hand.tx - hand.x) > .3) busy = true; hand.w += (hand.tw - hand.w) * (1 - Math.exp(-dt * 8));
  S.H = [hand.x, hand.lift, hand.pull, hand.w];
  if (run) {
    busy = true; const t = run.freeze ?? (now - run.t0) / 1000;
    if (run.kind === 'shake') { wave(t, S); S.baked = 1 - ss(0, .22, t); if (t > 1.9 && !run.wove) { run.wove = true; smoothing = now; } if (t > 2.5 && !run.told) { run.told = true; settled(); } if (t > 3.2 && run.freeze == null) { S.W[0] = 900; S.W[1] = 0; S.B = [0, 0, 0, 0]; S.R = [0, 0, 0, 0]; S.baked = 0; run = null; smooth = 1; } }
    else if (run.kind === 'rumple') { const e = ss(0, 1.5, t); S.W[0] = -400; S.W[1] = 0; S.B = [0, 0, 0, 0]; S.R = [e, 0, 0, 0]; S.baked = ss(1, 1.6, t); months = Math.min(months, 1 - ss(0, .5, t)); figure = Math.min(figure, months); if (t > 1.65) { run = null; } }
  }
  if (smoothing) { const m = (now - smoothing) / 1000; months = clamp(m / 1.15); figure = clamp((m - .75) / .95); if (figure < 1) busy = true; else smoothing = 0; }
  S.stripe[2] = months; S.stripe[3] = figure; C.draw(); placeTab(); ride(); if (busy) { raf = requestAnimationFrame(tick); }
}
let smoothing = 0, slow = 0, seen = 0, dprCap = 2;
function pace(ms) { seen++; if (seen < 4) return; slow = slow * .85 + ms * .15; if (slow > 29 && seen > 14) { seen = 0; slow = 0; if (C.step === 1) C.coarser(); else if (dprCap > 1.1) { dprCap = 1; layout(); } } }
const said = $('#said'), list = $('#year'); YEAR.forEach(y => { const li = document.createElement('li'); li.textContent = `${y[0]}: ${y[1]} ${y[2]}`; list.append(li); }); { const li = document.createElement('li'); li.textContent = 'Set aside for tax: £4,310.'; list.append(li); }
const speak = () => { said.textContent = 'The sheet is smooth. Twelve months, April to March. Set aside for tax: £4,310.'; };
if (!C) root.classList.add('nogl', 'ready'); else cv.addEventListener('webglcontextlost', () => { root.classList.add('nogl'); C = null; run = null; cancelAnimationFrame(raf); if (smooth) root.classList.add('smooth'); });
function settled() { speak(); smoothing = smoothing || performance.now(); root.classList.add('smooth'); btn.firstElementChild.textContent = 'Rumple it again'; }
function shake(u0) {
  if (run && run.kind === 'shake') return; if (!C) return settled();
  if (calm.matches) { cv.animate([{ opacity: 1 }, { opacity: 0 }], 240).finished.then(() => { C.S.R = [0, 0, 0, 0]; C.S.W[0] = 900; C.S.baked = 0; months = figure = 1; smooth = 1; root.classList.add('smooth'); btn.firstElementChild.textContent = 'Rumple it again'; speak(); wake(); cv.animate([{ opacity: 0 }, { opacity: 1 }], 400); }); return; }
  C.S.W[3] = u0 ?? C.S.stripe[0]; hand.tl = hand.tp = 0; hand.held = false; if (smooth) { months = months; } run = { kind: 'shake', t0: performance.now() }; wake();
}
function rumple() { smooth = 0; smoothing = 0; said.textContent = 'The sheet is rumpled again.'; root.classList.remove('smooth'); btn.firstElementChild.textContent = 'Shake it smooth'; if (!C) return; if (calm.matches) { C.S.R = [1, 0, 0, 0]; C.S.W[0] = -400; C.S.baked = 1; months = figure = 0; wake(); return; } run = { kind: 'rumple', t0: performance.now() }; wake(); }
btn.addEventListener('click', () => smooth || root.classList.contains('smooth') ? (run && run.kind === 'shake' ? 0 : rumple()) : shake());

/* ---- the hem in the hand ---- */
let g = null; const uAt = e => C.S.view[0] + (e.clientX - hero.getBoundingClientRect().left) * U;
function down(e) { if (!C || e.button > 0 || (run && run.kind === 'shake')) return; e.preventDefault(); g = { y: e.clientY, x: e.clientX, ly: e.clientY, lt: e.timeStamp, top: 0 }; e.currentTarget.setPointerCapture(e.pointerId); hand.held = true; hem.classList.add('held'); hand.tx = uAt(e); if (hand.lift < 2) hand.x = hand.tx; hand.tl = 36; hand.tw = 84; wake(); }
function move(e) {
  if (!C) return; if (!g) { if (e.pointerType === 'mouse' && !run) { hand.tx = uAt(e); if (hand.lift < 1) hand.x = hand.tx; hand.tl = 26; hand.tw = 72; wake(); } return; }
  const dy = e.clientY - g.y, dt = Math.max(1, e.timeStamp - g.lt), v = (e.clientY - g.ly) / dt; g.ly = e.clientY; g.lt = e.timeStamp; g.top = Math.max(g.top, -dy);
  const up = Math.max(0, -dy) * U, dn = Math.max(0, dy) * U; hand.tx = uAt(e); hand.tl = 36 + 100 * (1 - Math.exp(-up * 1.7 / 105)); hand.tp = -34 * (1 - Math.exp(-dn / 34)); hand.tw = 80 + 70 * clamp(Math.abs(dy) / 160); wake();
  if (g.top > 34 && v > .55) { const u = hand.tx; g = null; hem.classList.remove('held'); shake(u); }
}
function up(e) { if (!g) return; const u = hand.tx; g = null; hem.classList.remove('held'); if (e.type === 'pointercancel') { hand.held = false; hand.tl = hand.tp = 0; wake(); } else shake(u); }
for (const el of [hem, tab]) { el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', e => { if (!g) { hand.tl = 0; wake(); } }); }
tab.addEventListener('click', e => { if (e.detail === 0) shake(); });

window.__sheet = { freeze(t) { C.S.W[3] = C.S.stripe[0]; run = { kind: 'shake', t0: 0, freeze: t }; months = figure = 0; wake(); }, C, hand, wake };
let lw = 0, lh = 0; const re = () => { if (hero.clientWidth === lw && Math.abs(hero.clientHeight - lh) < 90 && innerWidth < 760) return; lw = hero.clientWidth; lh = hero.clientHeight; layout(); wake(); };
addEventListener('resize', re); document.addEventListener('visibilitychange', wake);
(async () => {
  try { await Promise.all([document.fonts.load('20px "Hedvig Letters Serif"'), document.fonts.load('20px "Hedvig Letters Sans"')]); } catch { }
  if (C) { const im = new Image(); im.src = window.__light; await im.decode(); C.light(im); C.S.B = [0, 0, 0, 0]; }
  re(); hand.x = hand.tx = C ? C.S.stripe[0] : 0; root.classList.add('ready');
  if (C && !calm.matches) { const nod = () => { if (nods++ > 2 || smooth || run || g) return; hand.tx = C.S.stripe[0]; hand.tl = 26; hand.tw = 70; wake(); setTimeout(() => { if (!g && !run) { hand.tl = 0; wake(); } }, 420); setTimeout(nod, 5200); }; setTimeout(nod, 1500); }
})();
})();
/* ---- the rest of the page ---- */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const NS = 'http://www.w3.org/2000/svg', rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/* one stitch round every edge: loose in the hand, tight when touched */
let sewn = 0;
function sew(el) {
  let s = $(':scope > .st', el); if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'st'); s.setAttribute('aria-hidden', 'true'); s.append(document.createElementNS(NS, 'path')); el.append(s); el._id = ++sewn; }
  const w = el.dataset.shut ? Math.round(el.offsetWidth * .607) : el.offsetWidth, h = el.offsetHeight; if (!w || (el._w === w && el._h === h)) return; el._w = w; el._h = h; s.setAttribute('width', w); s.setAttribute('height', h);
  const line = el.classList.contains('ln'), pts = [], tight = [], P = 11;
  if (line) { const n = Math.max(3, Math.round(w / P)); for (let i = 0; i <= n; i++) { const x = 1 + (w - 2) * i / n; pts.push([x, h - 5 + (rnd(i, el._id) - .5) * 1.9]); tight.push([x, h - 5.5]); } }
  else { const lay = (m, wob) => { const o = []; const W = w - 2 * m, H = h - 2 * m, nx = Math.round((w - 12) / P), ny = Math.max(2, Math.round((h - 12) / P)); let k = 0; const j = () => wob ? (rnd(k++, el._id) - .5) * wob : 0; for (let i = 0; i < nx; i++) o.push([m + W * i / nx, m + j()]); for (let i = 0; i < ny; i++) o.push([w - m + j(), m + H * i / ny]); for (let i = 0; i < nx; i++) o.push([w - m - W * i / nx, h - m + j()]); for (let i = 0; i < ny; i++) o.push([m + j(), h - m - H * i / ny]); o.push(o[0]); return o; }; pts.push(...lay(5, 1.7)); tight.push(...lay(7, 0)); }
  const d = a => 'M' + a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), len = a => a.reduce((t, p, i) => i ? t + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0, 0), n = pts.length - 1, u = len(pts) / n, u2 = len(tight) / n, p = s.firstChild;
  p.setAttribute('d', d(pts)); s.style.setProperty('--a', (u * .5).toFixed(2) + 'px'); s.style.setProperty('--b', (u * .5).toFixed(2) + 'px'); s.style.setProperty('--a2', (u2 * .70).toFixed(2) + 'px'); s.style.setProperty('--b2', (u2 * .30).toFixed(2) + 'px'); s.style.setProperty('--d2', `path("${d(tight)}")`);
}
new ResizeObserver(() => grow()).observe(document.querySelector('.sheet2')); const ro = new ResizeObserver(es => es.forEach(e => sew(e.target))); const edge = el => { sew(el); ro.observe(el); };
/* links inside the page, also where addresses are locked */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const t = $(a.getAttribute('href')); if (a.dataset.plan) { plan = a.dataset.plan; $$('[data-plan]').forEach(b => { const on = b.dataset.plan === plan; b.firstChild.textContent = on ? `${b.dataset.plan} is in your email` : `Put ${b.dataset.plan} in my email`; }); compose(); } t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (!t.matches('main')) { t.tabIndex = -1; t.focus({ preventScroll: true }); } });

/* how far behind: strips of linen with that many creases */
const FAR = [
  { t: 'Nearly up to date', n: 2, says: 'My books are nearly up to date.', a: 'Good. Then we start with this month.' },
  { t: 'A few months', n: 6, says: 'My books are a few months behind.', a: 'That is the usual answer. A few months is a few evenings, and they are mine.' },
  { t: 'About a year', n: 12, says: 'My books are about a year behind.', a: 'A missed year is £220, once. Then it is done.' },
  { t: 'More than a year', n: 23, says: 'My books are more than a year behind.', a: 'Each missed year is £220, once. We take them one at a time.' },
  { t: 'I’d rather not say', n: 0, shut: true, says: 'I’d rather not say yet how far behind I am.', a: 'That is a proper answer. I won’t ask again until you bring it up.' }];
const box = $('#strips'); let far = -1, plan = '';
FAR.forEach((f, i) => { const l = document.createElement('label'); l.className = 'strip'; l.innerHTML = `<canvas></canvas><input type="radio" name="far" value="${i}"><span>${f.t}</span><svg class="tk" viewBox="0 0 34 28"><path d="M4 15l9 9L30 4"/></svg>`; if (f.shut) l.dataset.shut = 1; box.append(l); f.el = l; f.k = 1; f.cr = Array.from({ length: f.n }, (_, c) => ({ x: .40 + .57 * ((c + .5 + (rnd(c, i + 3) - .5) * .8) / f.n), s: (rnd(c, i + 9) - .5) * .09, w: .006 + .010 * rnd(c, i + 5), a: .5 + .7 * rnd(c, i + 7) })); });
function paint(f) {
  const c = $('canvas', f.el), w = f.el.offsetWidth, h = f.el.offsetHeight; if (!w) return; const W = Math.round(w), H = Math.round(h); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const x = c.getContext('2d'), im = x.createImageData(W, H), D = im.data, k = f.k;
  for (let j = 0; j < H; j++) { const v = j / H, wob = Math.sin(v * 5 + 1) * .004; for (let i = 0; i < W; i++) { const u = i / W; let s = 0; for (const q of f.cr) { const d = (u - q.x - q.s * (v - .5) - wob * q.a) / q.w; if (d > -4 && d < 4) s += -d * Math.exp(-d * d * .5) * q.a; }
    let l = -s * .34 * k; if (f.shut) { const e = .615 + (v - .5) * .012; if (u > e) l = -9; else { const d = (e - u) * w; l = -.55 * Math.exp(-d / 3.2) + .10 * Math.exp(-Math.pow((d - 9) / 6, 2)); } }
    const o = (j * W + i) * 4, th = ((i % 3 === 0) !== (j % 3 === 0) ? -.022 : .012) + (rnd(i, 1) - .5) * .02 + (rnd(j, 2) - .5) * .02; if (l < -8) { const d = (u - .615 - (v - .5) * .012) * w; D[o] = 6; D[o + 1] = 14; D[o + 2] = 34; D[o + 3] = 120 * Math.exp(-d / 9); continue; }
    const g = Math.max(.12, Math.min(1.12, .925 + l + th + .03 * (1 - u))), t = Math.min(1, Math.max(0, (.93 - g) * 1.3)); D[o] = 255 * Math.min(1, g * (.945 - .20 * t)); D[o + 1] = 255 * Math.min(1, g * (.972 - .07 * t)); D[o + 2] = 255 * Math.min(1, g * (1 + .06 * t)); D[o + 3] = 255; } }
  x.putImageData(im, 0, 0);
}
function ease(f, to) { cancelAnimationFrame(f.raf); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { f.k = to; return paint(f); } const a = f.k, t0 = performance.now(), go = n => { const p = Math.min(1, (n - t0) / 1300), e = p * p * (3 - 2 * p); f.k = a + (to - a) * e; paint(f); if (p < 1) f.raf = requestAnimationFrame(go); }; f.raf = requestAnimationFrame(go); }
box.addEventListener('change', e => { far = +e.target.value; FAR.forEach((f, i) => { f.el.classList.toggle('on', i === far); const to = i === far && !f.shut ? 0 : 1; if (f.k !== to) ease(f, to); }); $('#after').textContent = FAR[far].a; compose(); });

/* the letter */
const nm = $('#name'), wk = $('#work'), msg = $('#msg'), subj = $('#subj'), again = $('#again'), open = $('#open'), copy = $('#copy'), note = $('#note'); let own = false, first = note.textContent;
const val = el => el.value.replace(/\s+/g, ' ').trim();
const text = () => { const n = val(nm), w = val(wk).replace(/[.\s]+$/, ''); return `Hello Ines,\n\nI’m ${n || '(your name)'}. My work: ${w || '(your work)'}.\n\n${far < 0 ? '(How far behind you are, or that you’d rather not say.)' : FAR[far].says}${plan ? `\n\nI think ${plan} would suit me.` : ''}\n\nWhat do you need from me first?\n\n${n || '(your name)'}`; };
const title = () => val(nm) ? `Hello from ${val(nm)}` : 'Hello from a freelancer';
const grow = () => { msg.style.height = 'auto'; msg.style.height = msg.scrollHeight + 2 + 'px'; };
function compose() { subj.textContent = title(); if (!own) msg.value = text(); again.hidden = !own; if (own) sew(again); grow(); open.href = `mailto:hello@plainsunday.example?subject=${encodeURIComponent(title())}&body=${encodeURIComponent(msg.value.replace(/\n/g, '\r\n'))}`; }
msg.addEventListener('input', () => { own = msg.value !== text(); compose(); });
again.addEventListener('click', () => { own = false; compose(); again.hidden = true; note.textContent = 'Written again from your three answers.'; msg.focus(); });
const err = (el, id, t) => { const p = $(id); p.hidden = !t; p.textContent = t || ''; if (t) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id.slice(1)); } else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); } };
for (const [el, id] of [[nm, '#e-name'], [wk, '#e-work']]) { el.addEventListener('input', () => { if (val(el)) err(el, id, ''); compose(); }); el.addEventListener('blur', () => { el.value = val(el); compose(); }); el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (el === nm ? wk : $('input[name=far]')).focus(); } }); }
function missing() { if (own) return false; if (!val(nm)) { err(nm, '#e-name', 'Your name first, so I know who is writing.'); nm.focus(); return true; } if (!val(wk)) { err(wk, '#e-work', 'A few words about your work, so I know what to look for.'); wk.focus(); return true; } if (far < 0) { $('#after').textContent = 'One strip is still to pick. “I’d rather not say” counts.'; $('input[name=far]').focus(); return true; } return false; }
open.addEventListener('click', e => { if (missing()) { e.preventDefault(); return; } open.firstElementChild.textContent = 'Open it again'; note.textContent = 'Your email app should be open with it. Read it there, then press send. If nothing opened, copy the email instead.'; });
async function toClip(t) { try { await navigator.clipboard.writeText(t); return true; } catch { } const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } a.remove(); return ok; }
copy.addEventListener('click', async () => { if (missing()) return; const ok = await toClip(`To: hello@plainsunday.example\nSubject: ${title()}\n\n${msg.value}`); if (ok) { copy.firstElementChild.textContent = 'Copied'; note.textContent = 'Copied, with the address on top. Paste it into a new email and send it when you are happy with it.'; setTimeout(() => copy.firstElementChild.textContent = 'Copy the email', 2600); } else { msg.focus(); msg.select(); note.textContent = 'Your browser won’t let the page copy. The text is selected: press Ctrl or Cmd and C.'; } });
$('#ask').addEventListener('submit', e => e.preventDefault());
$('#mailme').addEventListener('click', async () => { const ok = await toClip('hello@plainsunday.example'); const d = $('#did'); d.textContent = ok ? 'Address copied' : 'Select it to copy'; setTimeout(() => d.textContent = '', 2600); });

/* the running stitch that joins the three pictures */
const yarn = $('#yarn'), sec = $('#do');
function thread() { if (innerWidth < 760) return; const b = sec.getBoundingClientRect(), im = $$('.job .pic img').map(i => { const r = i.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; }); const [a, c, e] = im; if (!a.w) return;
  const p1 = [a.x + a.w * .56, a.y + a.h * .955], p2 = [c.x + c.w * .115, c.y + c.h * .50], p3 = [c.x + c.w * .42, c.y + c.h * .90], p4 = [e.x + e.w * .90, e.y + e.h * .30];
  const d = `M${p1} C${p1[0] - 10} ${p1[1] + 130} ${p1[0] - 210} ${p1[1] + 60} ${p1[0] - 170} ${p1[1] + 150} S${p2[0] - 120} ${p2[1] + 90} ${p2} M${p3} C${p3[0] - 30} ${p3[1] + 170} ${p4[0] + 330} ${p3[1] + 40} ${p4[0] + 250} ${p4[1] + 40} S${p4[0] + 110} ${p4[1] - 90} ${p4}`; $$('.under,.over', yarn).forEach(p => p.setAttribute('d', d)); const m = $('#yarnm'); m.setAttribute('d', d); m.setAttribute('pathLength', 1); }
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sec.classList.add('sewn'); io.disconnect(); } }), { rootMargin: '0px 0px -45% 0px' }); io.observe($('.j1 .pic')); } else sec.classList.add('sewn');
function fit() { const sw = parseFloat(getComputedStyle(root).getPropertyValue('--sw')); root.style.setProperty('--heroh', $('#hero').offsetHeight + 'px'); FAR.forEach(paint); thread(); grow(); }
let lw = 0; addEventListener('resize', () => { if (innerWidth === lw && innerWidth < 760) return; lw = innerWidth; requestAnimationFrame(fit); });
document.fonts.ready.then(() => { lw = innerWidth; compose(); fit(); $$('.bt,.ln,.fd,.strip').forEach(edge); $$('img').forEach(i => i.complete || i.addEventListener('load', thread)); });
})();
