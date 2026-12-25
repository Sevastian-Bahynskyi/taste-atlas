// Everything on the ground that is not sand, water or words, drawn by hand in
// code and seen from straight above. `tall` things stand out of the water and
// throw a shadow; the others lie on the bottom and are bent like the letters.

import { ROOMS } from "./rooms.js";

const TAU = Math.PI * 2;
function dice(seed) { let a = seed >>> 0; return (lo = 0, hi = 1) => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return lo + (hi - lo) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); }; }
const tone = (r, g, b, k, a = 1) => `rgba(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)},${a})`;
function path(c, pts, close = true) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); }
function rounded(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

/** Boards laid side by side. `along` = "x" when they run left to right. */
function boards(c, x, y, w, h, size, along, [r, g, b], seed, gap = 0.55, vary = 0.09) {
  const d = dice(seed), n = Math.max(1, Math.round((along === "x" ? h : w) / size)), s = (along === "x" ? h : w) / n;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0; i < n; i++) {
    const k = 1 + d(-vary, vary), [bx, by, bw, bh] = along === "x" ? [x, y + i * s, w, s] : [x + i * s, y, s, h];
    c.fillStyle = tone(r, g, b, k); c.fillRect(bx, by, bw + 0.5, bh + 0.5);
    for (let q = 0; q < 3; q++) {                                    // grain
      const o = d(0.12, 0.88) * s; c.fillStyle = tone(r, g, b, k * d(0.84, 0.95), 0.55);
      if (along === "x") c.fillRect(x, by + o, w, d(0.3, 1)); else c.fillRect(bx + o, y, d(0.3, 1), h);
    }
    c.fillStyle = tone(r, g, b, gap); if (along === "x") c.fillRect(x, by + s - 1, w, 1.1); else c.fillRect(bx + s - 1, y, 1.1, h);
    c.fillStyle = tone(r, g, b, 1.14, 0.8); if (along === "x") c.fillRect(x, by, w, 0.8); else c.fillRect(bx, y, 0.8, h);
  }
  c.restore();
}

/** Rubble wall: a line of stones with mortar between. */
function wall(c, x0, y0, x1, y1, t, seed) {
  const d = dice(seed), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
  c.save(); c.translate(x0, y0); c.rotate(a);
  c.fillStyle = "#8f8a80"; c.fillRect(-t / 2, -t / 2, L + t, t);
  for (let row = 0; row < 2; row++) for (let x = -t / 2; x < L + t / 2;) {
    const w = d(0.55, 1.35) * t, k = d(0.86, 1.08); c.fillStyle = tone(212, 205, 192, k);
    rounded(c, x + 0.6, -t / 2 + (row * t) / 2 + 0.6, Math.min(w, L + t / 2 - x) - 1.2, t / 2 - 1.2, 1.6); c.fill(); x += w;
  }
  c.restore();
}

// ---- small things on the sand -------------------------------------------------

const shells = {
  razor(c, s, d) {                                                   // one long glossy shell, closed, like the handle of an old razor
    const w = s * 0.088, bow = s * 0.035;
    c.beginPath(); c.moveTo(-s / 2, -w); c.quadraticCurveTo(0, -w - bow, s / 2, -w * 0.9); c.quadraticCurveTo(s * 0.53, 0, s / 2, w); c.quadraticCurveTo(0, w - bow, -s / 2, w * 0.95); c.quadraticCurveTo(-s * 0.515, 0, -s / 2, -w); c.closePath();
    const g = c.createLinearGradient(0, -w * 1.3, 0, w); g.addColorStop(0, "#8f8a68"); g.addColorStop(0.24, "#fbf8ee"); g.addColorStop(0.40, "#ddd6bf"); g.addColorStop(0.75, "#a39a7a"); g.addColorStop(1, "#4d4735"); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.fillStyle = "rgba(96,84,96,.24)"; c.beginPath(); c.moveTo(-s / 2, w * 1.1); c.lineTo(s / 2, -w * 1.1); c.lineTo(s / 2, w * 1.1); c.fill();           // the slanting line every razor shell has
    for (let i = 1; i < 9; i++) { const x = -s / 2 + s * (i / 9) ** 0.8; c.strokeStyle = `rgba(72,62,50,${d(0.08, 0.2)})`; c.lineWidth = d(0.5, 1.1); c.beginPath(); c.moveTo(x - w * 2.4, w); c.quadraticCurveTo(x, w * 0.8, x, -w * 1.4); c.stroke(); }
    c.restore(); c.strokeStyle = "rgba(58,38,20,.75)"; c.lineWidth = 0.9; c.stroke();
  },
  mussel(c, s, d) {
    c.beginPath(); c.moveTo(-s * 0.5, 0); c.bezierCurveTo(-s * 0.42, -s * 0.24, s * 0.12, -s * 0.36, s * 0.42, -s * 0.18); c.bezierCurveTo(s * 0.58, -s * 0.05, s * 0.5, s * 0.17, s * 0.24, s * 0.2); c.bezierCurveTo(-s * 0.05, s * 0.23, -s * 0.36, s * 0.12, -s * 0.5, 0); c.closePath();
    const g = c.createLinearGradient(0, -s * 0.3, 0, s * 0.25); g.addColorStop(0, "#5b6a8e"); g.addColorStop(0.3, "#232b49"); g.addColorStop(1, "#0d1021"); c.fillStyle = g; c.fill();
    c.save(); c.clip(); for (let i = 1; i < 9; i++) { c.strokeStyle = i % 3 ? "rgba(150,160,200,.20)" : "rgba(190,180,170,.34)"; c.lineWidth = 0.9; c.beginPath(); c.ellipse(-s * 0.5, 0, (s * i) / 8.4, s * 0.05 + (s * i) / 24, 0, -1.3, 1.3); c.stroke(); }
    c.strokeStyle = "rgba(225,232,255,.7)"; c.lineWidth = s * 0.022; c.beginPath(); c.moveTo(-s * 0.3, -s * 0.13); c.quadraticCurveTo(s * 0.05, -s * 0.27, s * 0.34, -s * 0.15); c.stroke(); c.restore();
  },
  cockle(c, s, d) {
    c.beginPath(); c.moveTo(-s * 0.10, -s * 0.36); c.bezierCurveTo(s * 0.2, -s * 0.46, s * 0.54, -s * 0.12, s * 0.48, s * 0.14); c.bezierCurveTo(s * 0.38, s * 0.42, -s * 0.32, s * 0.44, -s * 0.46, s * 0.16); c.bezierCurveTo(-s * 0.54, -s * 0.1, -s * 0.3, -s * 0.36, -s * 0.10, -s * 0.36); c.closePath();
    const g = c.createRadialGradient(-s * 0.12, -s * 0.18, 0, 0, 0, s * 0.6); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.55, "#ecd9bb"); g.addColorStop(1, "#a98361"); c.fillStyle = g; c.fill();
    c.save(); c.clip();
    for (let i = 0; i <= 17; i++) { const a = 0.08 + (i / 17) * 2.98, x = -s * 0.05 + Math.cos(a) * s * 0.72, y = -s * 0.3 + Math.sin(a) * s * 0.86; c.strokeStyle = "rgba(120,82,56,.42)"; c.lineWidth = s * 0.014; c.beginPath(); c.moveTo(-s * 0.05, -s * 0.33); c.lineTo(x, y); c.stroke(); c.strokeStyle = "rgba(255,255,250,.55)"; c.beginPath(); c.moveTo(-s * 0.05 + 1, -s * 0.33); c.lineTo(x + s * 0.02, y); c.stroke(); }
    for (const r of [0.36, 0.55, 0.68]) { c.strokeStyle = `rgba(136,84,52,${0.2 + r * 0.3})`; c.lineWidth = s * 0.03; c.beginPath(); c.arc(-s * 0.05, -s * 0.33, s * r, 0.1, 3.05); c.stroke(); }
    c.restore();
  },
  beet(c, s, d) {                                                    // a rosette of thick, shiny leaves
    for (let i = 0; i < 15; i++) {
      const a = i * 2.399 + d(-0.15, 0.15), L = s * (0.62 - i * 0.026), w = L * d(0.30, 0.38); c.save(); c.rotate(a);
      c.beginPath(); c.moveTo(s * 0.05, 0); c.bezierCurveTo(L * 0.25, -w * 0.5, L * 0.45, -w * 1.25, L * 0.98, -w * 0.12); c.quadraticCurveTo(L * 1.04, 0, L * 0.98, w * 0.12); c.bezierCurveTo(L * 0.5, w * 1.2, L * 0.25, w * 0.45, s * 0.05, 0); c.closePath();
      c.shadowColor = "rgba(10,24,8,.45)"; c.shadowBlur = 5; c.shadowOffsetY = 2;
      const k = 0.78 + i * 0.03, g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, tone(120, 162, 70, k)); g.addColorStop(0.5, tone(62, 112, 44, k)); g.addColorStop(1, tone(34, 78, 34, k)); c.fillStyle = g; c.fill(); c.shadowColor = "transparent";
      c.save(); c.clip(); c.strokeStyle = "rgba(214,230,160,.75)"; c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.95, 0); c.stroke(); c.lineWidth = s * 0.005; c.strokeStyle = "rgba(214,230,160,.45)";
      for (let q = 1; q < 6; q++) for (const m of [-1, 1]) { c.beginPath(); c.moveTo(L * q * 0.15, 0); c.quadraticCurveTo(L * (q * 0.15 + 0.1), m * w * 0.3, L * (q * 0.15 + 0.17), m * w * 0.85); c.stroke(); }
      c.restore(); c.restore();
    }
  },
};
function lay(kind, x, y, s, a, seed) {
  return { shell: true, x, y0: y - s * 1.3, y1: y + s * 1.3, draw(c) { c.translate(x, y); c.rotate(a);
    c.save(); c.rotate(-a); c.fillStyle = "rgba(30,24,34,.30)"; c.beginPath(); c.ellipse(s * 0.03, s * 0.05, s * (kind === "razor" ? 0.5 : 0.46), s * (kind === "razor" ? 0.12 : 0.34), a, 0, TAU); if (kind !== "beet") c.fill(); c.restore();
    shells[kind](c, s, dice(seed)); } };
}

// ---- the hut on legs ----------------------------------------------------------

function hut(b, small) {
  const deck = small ? 34 : 64, things = [];
  const D = { x: b.x - deck, y: b.y + b.h * 0.16, w: deck + 40, h: b.h * 0.62 };
  things.push({ tall: 0.42, y0: D.y - 80, y1: D.y + D.h + 80, draw(c) {
    boards(c, D.x, D.y, D.w, D.h, small ? 9 : 12, "x", [168, 158, 142], 5);
    c.strokeStyle = "#5e564b"; c.lineWidth = small ? 3 : 4; c.strokeRect(D.x + 2, D.y + 2, D.w, D.h - 4);
    // ladder down to the road
    const lx = D.x - (small ? 16 : 34), ly = D.y + D.h * 0.5; c.strokeStyle = "#7a6f60"; c.lineWidth = 3; for (const o of [-9, 9]) { c.beginPath(); c.moveTo(D.x + 4, ly + o); c.lineTo(lx, ly + o); c.stroke(); }
    c.lineWidth = 2.4; for (let x = lx + 3; x < D.x; x += 7) { c.beginPath(); c.moveTo(x, ly - 9); c.lineTo(x, ly + 9); c.stroke(); }
    // bench
    boards(c, D.x + 8, D.y + 14, small ? 10 : 18, D.h * 0.32, 5, "y", [196, 176, 140], 9);
  } });
  things.push({ tall: 0.62, y0: b.y - 10, y1: b.y + b.h + 10, draw(c) {
    c.save(); rounded(c, b.x, b.y, b.w, b.h, 3); c.clip();
    boards(c, b.x, b.y, b.w, b.h, small ? 21 : 27, "y", [166, 58, 38], 21, 0.66, 0.05);
    const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, "rgba(255,196,150,.13)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(30,0,0,.24)"); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h);
    const d = dice(77); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(238,204,176,${d(0.03, 0.13)})`; c.fillRect(b.x + d() * b.w, b.y + d() * b.h, d(0.6, 1.8), d(12, 90)); }
    for (let x = b.x + 13; x < b.x + b.w; x += small ? 21 : 27) for (const y of [b.y + 12, b.y + b.h - 12]) { c.fillStyle = "rgba(40,8,4,.75)"; c.beginPath(); c.arc(x, y, 1.5, 0, TAU); c.fill(); }
    c.restore(); c.strokeStyle = "rgba(60,12,6,.9)"; c.lineWidth = 3; rounded(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 3); c.stroke(); c.strokeStyle = "rgba(255,190,160,.35)"; c.lineWidth = 1; rounded(c, b.x + 3.5, b.y + 3.5, b.w - 7, b.h - 7, 2); c.stroke();
  } });
  const px = b.x + b.w - (small ? 26 : 46), py = b.y + (small ? 26 : 46), r = small ? 9 : 14;
  things.push({ tall: 0.95, y0: py - 30, y1: py + 30, draw(c) { c.fillStyle = "#4a4a48"; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.fillStyle = "#8d8c86"; c.beginPath(); c.arc(px, py, r * 0.86, 0, TAU); c.fill(); c.fillStyle = "#17120f"; c.beginPath(); c.arc(px, py, r * 0.6, 0, TAU); c.fill(); } });
  return things;
}

// ---- the inn with its roof off --------------------------------------------------

function bed(c, x, y, w, h, colour, seed) {                          // head at the top
  const d = dice(seed), r = Math.min(w, h) * 0.05;
  c.save(); c.shadowColor = "rgba(20,14,10,.45)"; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = "#6b4a30"; rounded(c, x, y, w, h, r); c.fill(); c.restore();
  c.fillStyle = "#f4f1ea"; rounded(c, x + 2, y + 3, w - 4, h - 5, r); c.fill();
  const n = w > h * 0.62 ? 2 : 1, pw = (w - 8 - (n - 1) * 4) / n;
  for (let i = 0; i < n; i++) { const px = x + 4 + i * (pw + 4); const g = c.createRadialGradient(px + pw / 2, y + h * 0.13, 1, px + pw / 2, y + h * 0.13, pw * 0.7); g.addColorStop(0, "#fff"); g.addColorStop(1, "#cfc9bd"); c.fillStyle = g; rounded(c, px, y + h * 0.05, pw, h * 0.17, h * 0.05); c.fill(); }
  const top = y + h * 0.30; c.save(); rounded(c, x + 1, top, w - 2, y + h - top - 1, r); c.clip(); c.fillStyle = tone(...colour, 1); c.fillRect(x, top, w, h);
  for (let i = 0; i < 7; i++) { const fx = x + d() * w; c.strokeStyle = i % 2 ? tone(...colour, 0.78, 0.55) : tone(...colour, 1.22, 0.5); c.lineWidth = d(2, 6); c.beginPath(); c.moveTo(fx, top); c.bezierCurveTo(fx + d(-14, 14), top + h * 0.2, fx + d(-20, 20), top + h * 0.4, fx + d(-10, 10), y + h); c.stroke(); }
  c.fillStyle = "#fbf9f3"; c.fillRect(x, top, w, h * 0.075); c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(x, top + h * 0.075, w, 2); c.restore();
}
function rug(c, x, y, w, h, a, b) { c.fillStyle = a; rounded(c, x, y, w, h, 2); c.fill(); c.strokeStyle = b; c.lineWidth = 2; for (let i = 6; i < h - 3; i += 7) { c.beginPath(); c.moveTo(x + 3, y + i); c.lineTo(x + w - 3, y + i); c.stroke(); } }
function bath(c, x, y, w, h) { c.save(); c.shadowColor = "rgba(20,14,10,.4)"; c.shadowBlur = 7; c.shadowOffsetY = 3; c.fillStyle = "#fbfbf7"; rounded(c, x, y, w, h, Math.min(w, h) / 2); c.fill(); c.restore(); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#7fb9ad"); g.addColorStop(1, "#bfe3d6"); c.fillStyle = g; rounded(c, x + 5, y + 5, w - 10, h - 10, Math.min(w, h) / 2); c.fill(); }
function chair(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = "#5b3d27"; rounded(c, -s / 2, -s / 2, s, s, 2); c.fill(); c.fillStyle = "#8a6240"; rounded(c, -s / 2 + 1.5, -s / 2 + 3, s - 3, s - 5, 2); c.fill(); c.restore(); }
function table(c, x, y, w, h, seed) { c.save(); c.shadowColor = "rgba(20,14,10,.5)"; c.shadowBlur = 9; c.shadowOffsetY = 4; c.fillStyle = "#6e4c30"; c.fillRect(x, y, w, h); c.restore(); boards(c, x, y, w, h, Math.min(w, h) / 4, w > h ? "x" : "y", [168, 122, 80], seed); }
function plate(c, x, y, r) { c.fillStyle = "#fdfcf8"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = "rgba(20,60,60,.4)"; c.lineWidth = 0.8; c.beginPath(); c.arc(x, y, r * 0.66, 0, TAU); c.stroke(); }

function inn(b) {
  const u = b.w / 100, X = (v) => b.x + v * u, Y = (v) => b.y + v * u, things = [];
  // yard and floors lie flat, so the walls throw real shadows over them
  things.push({ y0: b.y - 30, y1: b.y + b.h + 30, draw(c) {
    const d = dice(3);
    // steps down to the sea on the left of The Step
    for (let i = 2; i >= 0; i--) { const sx = X(3) - (i + 1) * 4.2 * u; c.fillStyle = tone(206, 200, 188, 1 - i * 0.11); c.fillRect(sx, Y(9.5 - i * 0.6), 4.2 * u, (16 + i * 1.2) * u); c.fillStyle = "rgba(20,24,30,.5)"; c.fillRect(sx - 1, Y(9.5 - i * 0.6), 2.4, (16 + i * 1.2) * u); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(sx + 1.4, Y(9.5 - i * 0.6), 1.4, (16 + i * 1.2) * u); for (let q = 1; q < 5; q++) { c.fillStyle = "rgba(40,40,40,.22)"; c.fillRect(sx, Y(9.5 + q * 3.2 + (i % 2) * 1.2), 4.2 * u, 1); } }
    // yard
    c.save(); c.beginPath(); c.rect(X(44), Y(4), 26 * u, 75 * u); c.clip(); c.fillStyle = "#a9a393"; c.fillRect(X(44), Y(4), 26 * u, 75 * u);
    for (let i = 0; i < 260; i++) { const x = X(44 + d() * 26), y = Y(4 + d() * 75), w = d(1.6, 3.6) * u; c.fillStyle = tone(196, 190, 174, d(0.82, 1.08)); rounded(c, x, y, w, w * d(0.6, 0.95), w * 0.24); c.fill(); } c.restore();
    boards(c, X(3), Y(3), 40 * u, 31 * u, 3.1 * u, "y", [186, 150, 108], 11); boards(c, X(3), Y(36), 40 * u, 27 * u, 3.1 * u, "x", [172, 158, 138], 12);
    boards(c, X(3), Y(65), 40 * u, 13 * u, 3.1 * u, "y", [150, 116, 82], 13); boards(c, X(3), Y(80), 45 * u, 31 * u, 3.1 * u, "x", [192, 158, 116], 14);
    boards(c, X(50), Y(80), 47 * u, 31 * u, 3.1 * u, "y", [142, 104, 76], 15); boards(c, X(71), Y(50), 26 * u, 28 * u, 3.1 * u, "x", [196, 186, 166], 16);
    // The Step
    rug(c, X(16), Y(19), 18 * u, 11 * u, "#2f6f66", "#8fc4b3"); bed(c, X(19), Y(5), 14 * u, 19 * u, [226, 224, 210], 1); chair(c, X(9), Y(8), 5 * u, 0.5); table(c, X(35.5), Y(5), 5.5 * u, 7 * u, 4); bath(c, X(34.5), Y(21), 6.5 * u, 11.5 * u);
    // The Net Room
    bed(c, X(25), Y(38), 15 * u, 19 * u, [58, 104, 122], 2); bath(c, X(6), Y(40), 7 * u, 14 * u); rug(c, X(16), Y(47), 7 * u, 12 * u, "#c9b27c", "#8c7340"); chair(c, X(19), Y(41), 5 * u, 2.4);
    // hall with the long table
    table(c, X(8), Y(68.6), 27 * u, 5.8 * u, 5); for (let i = 0; i < 5; i++) { chair(c, X(11.5 + i * 5.2), Y(67.2), 3.4 * u, Math.PI); chair(c, X(11.5 + i * 5.2), Y(75.8), 3.4 * u, 0); plate(c, X(11.5 + i * 5.2), Y(70), 1.1 * u); plate(c, X(11.5 + i * 5.2), Y(73), 1.1 * u); }
    // The Long Room
    bed(c, X(7), Y(83), 16 * u, 19 * u, [196, 84, 52], 3); for (const y of [82, 96.5]) { c.fillStyle = "#6b4a30"; c.fillRect(X(37), Y(y), 11 * u, 13 * u); bed(c, X(38), Y(y + 1), 9 * u, 11 * u, [222, 190, 96], y); } rug(c, X(25), Y(89), 10 * u, 14 * u, "#e7e0d0", "#b04a2c"); table(c, X(12), Y(104.5), 14 * u, 4.4 * u, 6); chair(c, X(19), Y(103), 4.4 * u, Math.PI);
    // The Lamp Room
    bed(c, X(56), Y(82.5), 16 * u, 19 * u, [86, 78, 108], 7); rug(c, X(75), Y(87), 12 * u, 16 * u, "#6d2a22", "#d3a06e"); chair(c, X(81), Y(91), 6 * u, 0.7); bath(c, X(88), Y(83), 7 * u, 13 * u); table(c, X(88), Y(103), 7 * u, 6 * u, 8);
    const lx = X(91.5), ly = Y(106), g = c.createRadialGradient(lx, ly, 0, lx, ly, 11 * u); g.addColorStop(0, "rgba(255,222,130,.95)"); g.addColorStop(0.2, "rgba(255,206,110,.45)"); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 11 * u, 0, TAU); c.fill(); c.fillStyle = "#fff6d8"; c.beginPath(); c.arc(lx, ly, 1.4 * u, 0, TAU); c.fill();
    // The Dry Room
    bed(c, X(85), Y(52.5), 9.5 * u, 17 * u, [120, 132, 104], 9); table(c, X(73), Y(54), 5.5 * u, 14 * u, 10); chair(c, X(80), Y(61), 4.4 * u, -1.5); for (let i = 0; i < 4; i++) { c.fillStyle = ["#fff", "#e9e4d6", "#c94a2c", "#2f6f66"][i]; c.save(); c.translate(X(75.5), Y(57 + i * 3)); c.rotate(d(-0.4, 0.4)); c.fillRect(-1.6 * u, -1.1 * u, 3.2 * u, 2.2 * u); c.restore(); }
    // washing in the yard
  } });
  const T = 2.6 * u, W = (x0, y0, x1, y1, s) => ({ tall: 0.34, y0: Math.min(Y(y0), Y(y1)) - T, y1: Math.max(Y(y0), Y(y1)) + T, draw: (c) => wall(c, X(x0), Y(y0), X(x1), Y(y1), T, s) });
  const glass = (x0, y0, x1, y1) => ({ tall: 0.35, y0: Math.min(Y(y0), Y(y1)) - T, y1: Math.max(Y(y0), Y(y1)) + T, draw(c) { c.strokeStyle = "#f6f4ec"; c.lineWidth = T * 0.8; c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1)); c.stroke(); c.strokeStyle = "#8ec7bd"; c.lineWidth = T * 0.34; c.stroke(); } });
  things.push(
    W(2, 2, 43.5, 2, 1), W(2, 2, 2, 9, 2), W(2, 27, 2, 112, 3), W(2, 112, 98, 112, 4), W(98, 112, 98, 49, 5), W(98, 49, 76, 49, 6), W(43.5, 2, 43.5, 24, 7), W(43.5, 31, 43.5, 55, 8), W(43.5, 62, 43.5, 66, 9), W(43.5, 76, 43.5, 79, 10),
    W(2, 35, 43.5, 35, 11), W(2, 64, 43.5, 64, 12), W(2, 79, 49, 79, 13), W(49, 79, 49, 112, 14), W(49, 79, 60, 79, 15), W(68, 79, 98, 79, 16), W(70, 49, 70, 55, 17), W(70, 63, 70, 79, 18),
    glass(12, 2, 34, 2), glass(2, 39, 2, 60), glass(2, 84, 2, 98), glass(10, 112, 36, 112), glass(56, 112, 76, 112), glass(98, 86, 98, 107), glass(98, 55, 98, 66));
  // smoke-black chimney breasts
  for (const [x, y] of [[21, 64], [49, 95]]) things.push({ tall: 0.5, y0: Y(y) - 30, y1: Y(y) + 30, draw(c) { c.fillStyle = "#6d675e"; c.fillRect(X(x) - 4 * u, Y(y) - 2.4 * u, 8 * u, 4.8 * u); c.fillStyle = "#1c1613"; c.fillRect(X(x) - 2.4 * u, Y(y) - 1.2 * u, 4.8 * u, 2.4 * u); } });
  // an apple tree in the yard
  things.push({ tall: 0.8, y0: Y(20) - 14 * u, y1: Y(20) + 14 * u, draw(c) { const d = dice(8); for (let i = 0; i < 420; i++) { const a = d(0, TAU), r = Math.sqrt(d()) * 9.5 * u, x = X(56) + Math.cos(a) * r, y = Y(20) + Math.sin(a) * r * 0.95; c.fillStyle = tone(112, 132, 62, 0.62 + 0.55 * (i / 420) + d(-0.1, 0.1) - (x - X(56)) / (60 * u)); c.beginPath(); c.ellipse(x, y, d(0.6, 1.3) * u, d(0.35, 0.7) * u, d(0, 3), 0, TAU); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = "#c8361c"; c.beginPath(); c.arc(X(56) + d(-7, 7) * u, Y(20) + d(-7, 7) * u, 0.75 * u, 0, TAU); c.fill(); } } });
  return things;
}

// ---- the roof with the number --------------------------------------------------

function roof(b, small, ridge) {
  const things = [], o = small ? 12 : 30;
  things.push({ tall: 0.6, y0: b.y - 40, y1: b.y + b.h + 40, draw(c) {
    const d = dice(4), sh = small ? 11 : 15, sw = small ? 11 : 16, x0 = b.x, x1 = b.x + b.w, y0 = b.y - o, y1 = b.y + b.h + o;
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.fillStyle = "#3a464c"; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (const up of [1, 0]) {                                        // rows overlap downhill, away from the ridge
      const n = Math.ceil((ridge - y0) / sh) + 1;
      for (let j = n; j >= 0; j--) { const y = up ? ridge - (j + 1) * sh : ridge + j * sh, off = (j % 2) * sw * 0.5;
        for (let x = x0 - off - sw; x < x1; x += sw) { const k = (up ? 1.16 : 0.90) * d(0.90, 1.09), v = d(); const base = v < 0.10 ? [92, 102, 114] : v < 0.2 ? [88, 104, 108] : [88, 102, 112];
          c.fillStyle = tone(...base, k); c.fillRect(x + 0.7, y, sw - 1.4, sh + 1); c.fillStyle = "rgba(16,24,28,.42)"; c.fillRect(x, up ? y : y + sh - 1.2, sw, 1.4); c.fillStyle = "rgba(190,205,210,.16)"; c.fillRect(x + 0.7, up ? y + 1.8 : y + sh - 3, sw - 1.4, 1);
          if (d() < 0.018) { c.fillStyle = `rgba(206,190,96,${d(0.2, 0.55)})`; c.beginPath(); c.arc(x + d(2, sw), y + d(2, sh), d(1.4, 4.4), 0, TAU); c.fill(); } } } }
    const g = c.createLinearGradient(0, ridge - 40, 0, ridge + 40); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(0,0,0,.28)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x0, ridge - 40, x1 - x0, 80);
    c.restore(); c.fillStyle = "#c9c4b6"; for (const x of [x0 - 5, x1 - 5]) c.fillRect(x, y0, 10, y1 - y0);
    c.fillStyle = "#5d6a68"; c.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, 5); c.fillRect(x0 - 5, y1, x1 - x0 + 10, 5);
  } });
  things.push({ tall: 0.68, y0: ridge - 14, y1: ridge + 14, draw(c) { const w = small ? 26 : 40, d = dice(6); for (let x = b.x - 5; x < b.x + b.w + 5; x += w) { const g = c.createLinearGradient(0, ridge - 8, 0, ridge + 8), k = d(0.88, 1.08); g.addColorStop(0, tone(178, 104, 78, k)); g.addColorStop(0.45, tone(206, 130, 98, k)); g.addColorStop(1, tone(112, 58, 44, k)); c.fillStyle = g; rounded(c, x, ridge - 8, Math.min(w - 1.5, b.x + b.w + 5 - x), 16, 3); c.fill(); } } });
  const chimney = (x) => ({ tall: 1, y0: ridge - 60, y1: ridge + 60, draw(c) { const w = small ? 34 : 62, h = small ? 26 : 44; wall(c, x - w / 2, ridge - h / 4, x + w / 2, ridge - h / 4, h / 2, 41); wall(c, x - w / 2, ridge + h / 4, x + w / 2, ridge + h / 4, h / 2, 43); for (const k of [-0.24, 0.24]) { c.fillStyle = "#b5694a"; c.beginPath(); c.arc(x + w * k, ridge, h * 0.27, 0, TAU); c.fill(); c.fillStyle = "#1a1210"; c.beginPath(); c.arc(x + w * k, ridge, h * 0.17, 0, TAU); c.fill(); } } });
  things.push(chimney(b.x + b.w * 0.90), chimney(b.x + b.w * (small ? 0.12 : 0.07)));
  things.push(gull(b.x + b.w * 0.62, ridge - 3, small ? 20 : 30, 0.5), gull(b.x + b.w * 0.655, ridge + 2, small ? 18 : 27, -0.3));
  return things;
}
function gull(x, y, s, a) {
  return { tall: 0.86, y0: y - s, y1: y + s, draw(c) { c.translate(x, y); c.rotate(a);
    c.fillStyle = "#f7f7f3"; c.beginPath(); c.ellipse(0, 0, s * 0.20, s * 0.46, 0, 0, TAU); c.fill(); c.fillStyle = "#9aa6ac"; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * s * 0.03, -s * 0.22); c.quadraticCurveTo(m * s * 0.27, -s * 0.12, m * s * 0.16, s * 0.34); c.quadraticCurveTo(m * s * 0.08, s * 0.56, m * s * 0.03, s * 0.60); c.closePath(); c.fill(); }
    c.fillStyle = "#1d2224"; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * s * 0.12, s * 0.36); c.lineTo(m * s * 0.02, s * 0.66); c.lineTo(m * s * 0.02, s * 0.46); c.fill(); }
    c.fillStyle = "#fff"; c.beginPath(); c.arc(0, -s * 0.42, s * 0.13, 0, TAU); c.fill(); c.fillStyle = "#e9a21c"; c.beginPath(); c.moveTo(-s * 0.035, -s * 0.52); c.lineTo(0, -s * 0.70); c.lineTo(s * 0.035, -s * 0.52); c.fill(); } };
}

/** An open boat, bow up, pulled above the last tide. */
function boat(x, y, s, a) {
  return { tall: 0.3, y0: y - s, y1: y + s, draw(c) { c.translate(x, y); c.rotate(a);
    const hull = (k) => { c.beginPath(); c.moveTo(0, -s * 0.55 * k); c.bezierCurveTo(s * 0.23 * k, -s * 0.30 * k, s * 0.23 * k, s * 0.25 * k, s * 0.16 * k, s * 0.46 * k); c.lineTo(-s * 0.16 * k, s * 0.46 * k); c.bezierCurveTo(-s * 0.23 * k, s * 0.25 * k, -s * 0.23 * k, -s * 0.30 * k, 0, -s * 0.55 * k); c.closePath(); };
    c.fillStyle = "#f3efe4"; hull(1); c.fill(); c.fillStyle = "#17655a"; hull(0.94); c.fill(); c.save(); hull(0.86); c.clip(); boards(c, -s * 0.25, -s * 0.5, s * 0.5, s, s * 0.05, "y", [150, 112, 72], 31);
    const g = c.createLinearGradient(-s * 0.2, 0, s * 0.2, 0); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(0.35, "rgba(0,0,0,.1)"); g.addColorStop(1, "rgba(0,0,0,.35)"); c.fillStyle = g; c.fillRect(-s, -s, s * 2, s * 2); c.restore();
    for (const q of [-0.18, 0.08, 0.32]) boards(c, -s * 0.185, s * q, s * 0.37, s * 0.075, s * 0.04, "x", [204, 170, 120], 33);
    c.strokeStyle = "#e6d3a8"; c.lineWidth = s * 0.022; c.lineCap = "round"; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * s * 0.06, -s * 0.28); c.lineTo(m * s * 0.09, s * 0.40); c.stroke(); } } };
}

/** The guest: a small car, or a walker with a rucksack. Nose up. */
export function guest(kind) {
  const c = document.createElement("canvas"); c.width = 120; c.height = 208; const g = c.getContext("2d"); g.scale(4, 4);
  if (kind === "walk") {
    g.translate(15, 26); g.fillStyle = "#2c3b52"; g.beginPath(); g.ellipse(-2.2, -4, 1.7, 3.4, 0.1, 0, TAU); g.ellipse(2.4, 3.4, 1.7, 3.2, 0, 0, TAU); g.fill();
    g.fillStyle = "#d8a21d"; g.beginPath(); g.ellipse(0, 0, 7, 4.2, 0, 0, TAU); g.fill(); g.fillStyle = "#8c2412"; rounded(g, -4, 1, 8, 6, 2); g.fill(); g.fillStyle = "#c9412a"; rounded(g, -3, 1.8, 6, 2.2, 1); g.fill(); g.fillStyle = "#3b2a20"; g.beginPath(); g.arc(0, -1, 3, 0, TAU); g.fill(); return c;
  }
  g.translate(15, 26); g.fillStyle = "#141414"; for (const [x, y] of [[-10, -15], [7.6, -15], [-10, 9], [7.6, 9]]) g.fillRect(x, y, 2.4, 6.6);
  const p = g.createLinearGradient(-10, 0, 10, 0); p.addColorStop(0, "#b98a10"); p.addColorStop(0.3, "#f7cf3c"); p.addColorStop(0.7, "#f0bd22"); p.addColorStop(1, "#a87808"); g.fillStyle = p; rounded(g, -9.2, -21, 18.4, 42, 5); g.fill();
  g.fillStyle = "#16323a"; g.beginPath(); g.moveTo(-7.4, -7); g.quadraticCurveTo(0, -11, 7.4, -7); g.lineTo(6.2, -2.6); g.lineTo(-6.2, -2.6); g.fill(); g.beginPath(); g.moveTo(-6.2, 13.4); g.lineTo(6.2, 13.4); g.lineTo(7, 16.8); g.lineTo(-7, 16.8); g.fill();
  for (const m of [-1, 1]) { g.fillRect(m * 7.6 - 0.7, -2, 1.4, 14.6); } g.fillStyle = "#fbe07a"; rounded(g, -6, -1.6, 12, 14, 2); g.fill(); g.strokeStyle = "#5e4712"; g.lineWidth = 0.9; for (const y of [1.6, 9]) { g.beginPath(); g.moveTo(-6.6, y); g.lineTo(6.6, y); g.stroke(); }
  g.fillStyle = "#7c3a1f"; rounded(g, -4.8, 0.6, 5, 9.4, 0.8); g.fill(); g.fillStyle = "#2f6f66"; rounded(g, 0.9, 1.4, 3.8, 8, 0.8); g.fill();
  g.fillStyle = "#fffbe0"; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * 6.6, -20, 1.8, 1, 0, 0, TAU); g.fill(); } return c;
}

/** Everything for this layout, in the order it is laid down. */
export function things(root, ground) {
  const list = [], top = root.getBoundingClientRect().top, small = ground.small, d = dice(12);
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top - top, w: r.width, h: r.height }; };
  const banks = ground.banks, free = (x, y, m) => !banks.some((b) => x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m) && Math.abs(x - ground.roadX(y)) > ground.half + m * 0.4;
  // what the sea leaves about
  const hutBox = box(root.querySelector("#hut")), tableBox = box(root.querySelector("#table"));
  const dishes = [...root.querySelectorAll("[data-thing]")].map((li) => { const b = box(li); return { x: small ? b.x + b.w - 34 : b.x - 125, y: b.y + (small ? 14 : b.h * 0.45) }; });
  for (let i = 0, n = small ? 120 : 200; i < n; i++) {
    const x = d(0.01, 0.99) * ground.W, y = d(240, tableBox.y + tableBox.h); const kind = ["cockle", "cockle", "mussel", "cockle", "razor"][Math.floor(d() * 5)]; if (!free(x, y, 30) || ground.at(x, y) > 4.7 || dishes.some((b) => Math.hypot(x - b.x, y - b.y) < (small ? 90 : 190))) continue;
    const s = (kind === "razor" ? d(26, 44) : d(11, 20)) * (small ? 0.7 : 1); list.push(lay(kind, x, y, s, d(0, TAU), i + 50));
  }
  // the dishes, large, beside their words
  for (const li of root.querySelectorAll("[data-thing]")) {
    const b = box(li), kind = li.dataset.thing, s = small ? 74 : ground.W < 1100 ? 100 : 132, cx = small ? b.x + b.w - 34 : b.x - s * 0.95, cy = b.y + (small ? 14 : b.h * 0.45), r = dice(kind.length * 99 + 1);
    const n = { razor: 5, mussel: 9, cockle: 8, beet: 1 }[kind], size = { razor: 1.2, mussel: 0.5, cockle: 0.42, beet: 1.5 }[kind];
    for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.4, q = kind === "beet" ? 0 : Math.sqrt((i + 0.3) / n) * s * (kind === "razor" ? 0.36 : 0.62); list.push(lay(kind, kind === "razor" ? cx + (i - 2) * s * 0.24 : cx + Math.cos(a) * q, kind === "razor" ? cy + [0.1, -0.05, 0.08, -0.12, 0.02][i] * s : cy + Math.sin(a) * q * 0.86, s * size * r(0.86, 1.1), kind === "razor" ? 1.15 + [0, 0.10, -0.12, 0.05, -0.04][i] : r(0, TAU), i + 7)); }
  }
  // red poles, on the left hand of somebody walking over
  const y0 = small ? 330 : 330, y1 = ground.roadEnd - 60, gap = small ? 150 : 185;
  for (let y = y0; y < y1; y += gap) { const x = ground.roadX(y) + ground.half * (small ? -1.35 : 1.32), r = small ? 4 : 5.5; if (Math.abs(y - hutBox.y - hutBox.h / 2) < hutBox.h / 2 && x > hutBox.x - 30) continue;
    list.push({ tall: 0.2, pole: small ? 74 : 128, x, y, r, y0: y - 14, y1: y + 14, draw(c) { c.fillStyle = "#7d1a08"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = "#e8432a"; c.beginPath(); c.arc(x - r * 0.12, y - r * 0.12, r * 0.78, 0, TAU); c.fill(); c.fillStyle = "#fff1e6"; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.2, r * 0.34, 0, TAU); c.fill(); } }); }
  list.push(...hut(hutBox, small));
  const roomBox = box(root.querySelector("#rooms")); list.push(boat(ground.W * (small ? 0.84 : ground.W < 1100 ? 0.92 : 0.80), roomBox.y - (small ? 60 : 96), small ? 78 : ground.W < 1100 ? 110 : 150, 0.7));
  list.push(...inn(box(root.querySelector("#plan")))); list.push(...roof(box(root.querySelector("#slates")), small, box(root.querySelector(".number span + span")).y));
  return list;
}
export { ROOMS };
