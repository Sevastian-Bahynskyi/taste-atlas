// The numerals as a baker would roll them: one or two measured centre lines each. bake.mjs lays dough along them.
const N = 60, rad = Math.PI / 180;

// The pieces a baker would roll: straight lengths, and arcs (centre, radii, from° to°; 0° is right, 90° is down).
const L = (...p) => p;
const arc = (cx, cy, rx, ry, from, to) => { const n = Math.max(3, Math.ceil(Math.abs(to - from) / 9)); return Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * rad; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }); };
// Box 160 high, centre lines run from 24 to 136. w = advance width. b, c = further strands (the 4 and the € need them).
const SHAPES = {
  0: { w: 122, a: [...arc(61, 80, 37, 56, -90, 270)] },
  1: { w: 82, a: [...L([24, 48], [36, 40], [48, 27]), ...L([50, 50], [50, 80], [50, 110], [50, 135])] },
  2: { w: 118, a: [...arc(59, 58, 34, 33, -158, 28), ...L([72, 92], [48, 114], [28, 134]), ...L([60, 134], [97, 134])] },
  3: { w: 114, a: [...arc(53, 51, 32, 27, -145, 84), ...arc(52, 105, 38, 31, -82, 142)] },
  4: { w: 128, a: L([62, 25], [48, 54], [25, 98], [60, 100], [106, 100]), b: L([85, 66], [85, 90], [85, 112], [85, 136]) },
  5: { w: 116, a: [...L([92, 25], [62, 25], [35, 25]), ...L([33, 45], [30, 68]), ...arc(54, 98, 38, 37, -118, 138)] },
  6: { w: 120, a: [...L([82, 24], [58, 42], [36, 68]), ...arc(60, 101, 36, 34, -170, -540)] },
  7: { w: 110, a: [...L([24, 26], [54, 26], [88, 26]), ...L([74, 56], [58, 94], [48, 135])] },
  8: { w: 120, a: [...arc(60, 50, 30, 26, 70, -250), ...arc(60, 106, 37, 30, -110, 265)] },
  "€": { w: 118, a: arc(72, 80, 40, 55, -52, -308), b: L([24, 68], [50, 68], [74, 67]), c: L([24, 95], [48, 95], [68, 94]) },
  9: { w: 120, a: [...arc(60, 59, 36, 34, -10, 368), ...L([92, 88], [80, 112], [62, 126], [40, 136])] },
};

const even = (p, n) => {                      // n points at equal distances along a line
  const at = [0];
  for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return Array.from({ length: n }, (_, k) => {
    const d = (k / (n - 1)) * at.at(-1);
    let i = at.findIndex((v) => v >= d - 1e-9); if (i < 1) i = 1;
    const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1);
    return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t];
  });
};
const soften = (p, times) => {                // dough has no corners
  for (; times--;) p = p.map((q, i) => (i && i < p.length - 1 ? [0, 1].map((k) => (p[i - 1][k] + 2 * q[k] + p[i + 1][k]) / 4) : q));
  return p;
};
const roll = (p) => even(soften(even(p, N * 2), 14), N);
// a ring has no ends: go round once and a bit more, so the seam hides under the overlap
const ring = (p) => even(p, N);
const STRANDS = Object.fromEntries(Object.entries(SHAPES).map(([d, { w, a, b, c }]) => [d, { w, closed: d === "0", a: d === "0" ? ring(a) : roll(a), b: b ? roll(b) : null, c: c ? roll(c) : null }]));


export const HIGH = 200, WIDE = { ...Object.fromEntries(Object.entries(SHAPES).map(([k, v]) => [k, v.w])), ":": 52 }, PAD = 20;
const long = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);

/** One numeral for the renderer: the lines lying below, the lines lying on top, where the blade goes, and the size of its picture. 100 units of the drawing are one unit of dough. */
export function numeral(ch) {
  const w = WIDE[ch] + PAD * 2, box = [w / 100, HIGH / 100], put = (p) => p.map(([x, y]) => [(x + PAD - w / 2) / 100, (y + PAD - HIGH / 2) / 100]);
  const s = STRANDS[ch], thin = ch === "€" ? 0.62 : 1;
  const groups = ch === ":" ? [[{ p: put([[25, 57], [27, 57]]) }, { p: put([[25, 110], [27, 110]]) }], []] : [[{ p: put(s.a) }], [s.b, s.c].filter(Boolean).map((p) => ({ p: put(p), r: thin }))];
  // cuts run along the strand, a little aslant, and overlap; where a strand meets another, one is enough
  const cuts = [], lines = groups.flat().filter((l) => (l.r ?? 1) === 1);
  for (const { p } of [...lines].reverse()) {
    const len = long(p), k = Math.max(1, Math.round(len / 0.36));
    for (let i = 0; i < k; i++) {
      const u = Math.min(p.length - 2, Math.floor(((i + 0.5) / k) * (p.length - 1))), [x, z] = p[u], [bx, bz] = p[u + 1], a = ch === ":" ? 0.5 : Math.atan2(bz - z, bx - x);
      if (cuts.length < 16 && !cuts.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 0.3)) cuts.push([x, z, a - Math.PI / 2 - 0.42, ch === ":" ? 0.13 : 0.235]);
    }
  }
  return { box, groups, cuts };
}
