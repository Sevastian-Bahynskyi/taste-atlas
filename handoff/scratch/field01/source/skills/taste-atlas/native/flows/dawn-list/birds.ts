// The five birds. Measurements are in units of the plate: feet at 0 0, y down, facing right. What differs from bird to bird is
// where the points lie, what colour a feather has at a place, and the marks a field guide would tell you to look for.
import { BlendMode, Skia, TileMode, type SkImage } from "@shopify/react-native-skia";
import { along, brush, cover, dice, inside, mix, outline, rgb, step, svg, type Brush, type P, type RGB } from "./feathers";

export type BirdId = "blackbird" | "robin" | "tit" | "wren" | "thrush";
type Tint = (p: P) => RGB;
type Kind = {
  trunk: P[]; spine: P[]; head: P; r: number;
  tail: { root: P; angle: number; long: number; wide: number; tip: number };
  wing: { from: P; to: P; wide: number }; open: number; hip: P; leg: RGB; shin: number;
  bill: { long: number; deep: number; bend: number; top: RGB; low: RGB }; eye: number; mouth: RGB;
  size: number; body: Tint; crown: Tint; front: Tint;
  quill: (group: "primary" | "second" | "cover" | "small" | "tail", i: number, n: number) => [RGB, RGB, number];
  fringe: [RGB, number]; mark?: (b: Brush) => void; faceMark?: (b: Brush, r: number) => void; frontMark?: (b: Brush, r: number) => void;
};
const blob = ([x, y]: P, cx: number, cy: number, rx: number, ry: number, soft = 0.3, turn = 0): number => {
  const c = Math.cos(turn), s = Math.sin(turn), u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
  return 1 - step(1 - soft, 1 + soft, Math.hypot(u / rx, v / ry));
};
const lay = (base: RGB, ...coats: [RGB, number][]): RGB => coats.reduce((c, [d, a]) => mix(c, d, a), base);
const white: RGB = [0.97, 0.96, 0.92], black: RGB = [0.07, 0.075, 0.09];

const KINDS: Record<BirdId, Kind> = {
  blackbird: {
    trunk: [[14, -160], [42, -152], [60, -122], [63, -90], [48, -57], [20, -36], [-12, -28], [-42, -33], [-68, -44], [-80, -58], [-60, -84], [-36, -110], [-10, -138]],
    spine: [[62, -146], [20, -128], [-22, -86], [-70, -50], [-120, -14]], head: [36, -146], r: 28,
    tail: { root: [-60, -54], angle: 146, long: 104, wide: 30, tip: 0.86 }, wing: { from: [40, -112], to: [-100, -36], wide: 44 }, open: 1.04, hip: [-2, -38], leg: rgb("#7a5230"), shin: 38,
    bill: { long: 34, deep: 10, bend: 1.5, top: rgb("#f59a1c"), low: rgb("#e88412") }, eye: 5.4, mouth: rgb("#c2571f"), size: 13,
    body: (p) => lay(rgb("#23252c"), [rgb("#34323a"), blob(p, 20, -50, 50, 30)], [rgb("#191b21"), blob(p, -30, -110, 40, 40)]), crown: () => rgb("#1e2027"), front: () => rgb("#1f2128"),
    quill: (g, i) => [g === "primary" ? rgb("#26262b") : g === "tail" ? rgb("#1f2026") : rgb(i % 2 ? "#24262d" : "#292b33"), rgb("#6a7284"), g === "small" ? 0.3 : 0.5], fringe: [rgb("#59606f"), 0.42],
  },
  robin: {
    trunk: [[6, -156], [44, -150], [68, -122], [72, -86], [56, -52], [26, -34], [-10, -30], [-40, -36], [-62, -48], [-72, -62], [-58, -88], [-38, -116], [-16, -142]],
    spine: [[66, -146], [18, -132], [-20, -92], [-62, -56], [-110, -22]], head: [34, -146], r: 34,
    tail: { root: [-54, -56], angle: 150, long: 78, wide: 25, tip: 0.9 }, wing: { from: [34, -110], to: [-80, -44], wide: 42 }, open: 0.92, hip: [4, -38], leg: rgb("#8a5a44"), shin: 42,
    bill: { long: 21, deep: 7.5, bend: 1, top: rgb("#3c2f28"), low: rgb("#5a463a") }, eye: 7.8, mouth: rgb("#d9843f"), size: 11.5,
    body: (p) => lay(rgb("#7d6b4c"), [rgb("#e9e2d2"), blob(p, 22, -42, 52, 32, 0.4)], [rgb("#b59a72"), blob(p, -22, -48, 26, 24, 0.5)], [rgb("#8f9aa0"), blob(p, 40, -112, 50, 52, 0.2)], [rgb("#e8682a"), blob(p, 50, -112, 42, 47, 0.16)]),
    crown: (p) => lay(rgb("#7a6847"), [rgb("#8f9aa0"), blob(p, 22, 14, 34, 42, 0.16)], [rgb("#e8682a"), blob(p, 26, 14, 27, 38, 0.14)]),
    front: (p) => lay(rgb("#7a6847"), [rgb("#8f9aa0"), blob(p, 0, 16, 32, 37, 0.14)], [rgb("#e8682a"), blob(p, 0, 17, 26, 32, 0.14)]),
    quill: (g, i) => [g === "primary" ? rgb("#5b4a35") : g === "tail" ? rgb("#6a553b") : g === "cover" ? rgb("#75624a") : rgb(i % 2 ? "#6f5c41" : "#7b6748"), g === "cover" ? rgb("#e0bd84") : rgb("#b49c70"), g === "small" ? 0.3 : 0.65], fringe: [rgb("#f7d9a8"), 0.22],
  },
  tit: {
    trunk: [[4, -152], [40, -148], [62, -122], [67, -88], [52, -54], [24, -36], [-10, -31], [-38, -36], [-60, -47], [-72, -60], [-56, -86], [-36, -112], [-16, -138]],
    spine: [[62, -142], [18, -130], [-20, -90], [-62, -55], [-110, -20]], head: [31, -145], r: 32,
    tail: { root: [-54, -54], angle: 148, long: 88, wide: 25, tip: 0.84 }, wing: { from: [32, -108], to: [-82, -42], wide: 41 }, open: 0.92, hip: [2, -39], leg: rgb("#5d6b7a"), shin: 36,
    bill: { long: 18, deep: 10, bend: 0.5, top: rgb("#23262b"), low: rgb("#33373e") }, eye: 5.6, mouth: rgb("#c26a4a"), size: 11.5,
    body: (p) => lay(rgb("#7f9142"), [rgb("#f2c928"), blob(p, 34, -76, 48, 52, 0.18)], [rgb("#f3e9b0"), blob(p, -24, -36, 30, 14, 0.6)]),
    crown: (p) => lay(rgb("#15181f"), [white, blob(p, -3, 10, 20, 13, 0.16, 0.12)], [rgb("#8fa04a"), blob(p, -38, 34, 16, 17, 0.3)]),
    front: (p) => lay(rgb("#15181f"), [white, Math.max(blob(p, -24, 12, 13, 14, 0.16), blob(p, 24, 12, 13, 14, 0.16))]),
    quill: (g, i, n) => g === "cover" ? [rgb("#6f8ca0"), white, 0.98] : g === "tail" ? [rgb(i === 0 ? "#dfe6ea" : "#4f6a82"), rgb("#a9c1d0"), 0.6] : g === "primary" ? [rgb("#3e4c5a"), rgb("#c4d6de"), 0.7] : g === "second" ? [rgb(i < n - 2 ? "#4a5c6c" : "#5f7050"), rgb("#dfe9d8"), 0.75] : [rgb("#6d8ba2"), rgb("#a8c2d2"), 0.45], fringe: [rgb("#fff2a8"), 0.3],
    mark: (b) => {
      const r = dice(9), line: [number, number, number][] = [[50, -124, 17], [54, -112, 15], [55, -100, 13], [53, -88, 12], [49, -76, 11.5], [43, -65, 11], [35, -55, 10], [26, -47, 9], [16, -41, 7]];
      for (let i = line.length - 1; i >= 0; i--) for (let j = 0; j < 9; j++) { const [x, y, w] = line[i], q = j / 8 - 0.5; b.small(x + q * w + (r() - 0.5) * 2, y - 4 + r() * 6, 104 + (54 - x) * 1.6 + q * 20, 12, 6, [0.07, 0.075, 0.1], [0.28, 0.32, 0.4], 0.3); }
    },
  },
  wren: {
    trunk: [[2, -118], [38, -122], [62, -100], [66, -72], [50, -44], [22, -30], [-10, -27], [-38, -34], [-58, -50], [-64, -70], [-50, -88], [-30, -102], [-12, -112]],
    spine: [[64, -118], [22, -100], [-22, -76], [-60, -62], [-90, -60]], head: [36, -114], r: 30,
    tail: { root: [-48, -66], angle: 252, long: 60, wide: 21, tip: 0.92 }, wing: { from: [36, -86], to: [-64, -48], wide: 36 }, open: 0.8, hip: [4, -36], leg: rgb("#a3714d"), shin: 40,
    bill: { long: 31, deep: 6, bend: 4.5, top: rgb("#4a3424"), low: rgb("#9a7350") }, eye: 5.6, mouth: rgb("#e0a24a"), size: 10.5,
    body: (p) => { const bar = 0.5 + 0.5 * Math.sin((p[0] * 0.42 - p[1] * 0.9) * 0.62); return lay(rgb("#8f5c33"), [rgb("#d8b98a"), blob(p, 40, -74, 42, 44, 0.35)], [rgb("#a87a4c"), blob(p, -12, -34, 40, 16, 0.5)], [rgb("#50301a"), bar * (0.62 - 0.55 * blob(p, 48, -84, 32, 34, 0.3))]); },
    crown: (p) => lay(rgb("#80502c"), [rgb("#d9bd92"), blob(p, 10, 22, 28, 20, 0.3)], [rgb("#6a4226"), blob(p, 0, 3, 24, 6.5, 0.3)], [rgb("#f0deb8"), blob(p, -2, -10, 28, 4.2, 0.35, -0.1)]),
    front: (p) => lay(rgb("#80502c"), [rgb("#d9bd92"), blob(p, 0, 22, 22, 18, 0.3)], [rgb("#f0deb8"), Math.max(blob(p, -17, -9, 13, 3.6, 0.35, -0.35), blob(p, 17, -9, 13, 3.6, 0.35, 0.35))]),
    quill: (g, i) => [rgb(g === "primary" ? "#8a5a34" : g === "tail" ? "#8d552c" : i % 2 ? "#7a4826" : "#91592f"), rgb("#dcb482"), g === "small" ? 0.35 : 0.5], fringe: [rgb("#e8c795"), 0.32],
  },
  thrush: {
    trunk: [[12, -160], [42, -153], [62, -124], [67, -90], [52, -55], [22, -35], [-12, -28], [-42, -33], [-66, -45], [-78, -58], [-60, -84], [-36, -110], [-10, -138]],
    spine: [[62, -146], [20, -128], [-22, -86], [-70, -50], [-120, -14]], head: [36, -146], r: 28.5,
    tail: { root: [-60, -54], angle: 147, long: 80, wide: 29, tip: 0.9 }, wing: { from: [38, -112], to: [-98, -38], wide: 44 }, open: 1, hip: [-2, -38], leg: rgb("#c99a7a"), shin: 40,
    bill: { long: 28, deep: 8.500, bend: 1.5, top: rgb("#4b3a2c"), low: rgb("#c79a5e") }, eye: 6.2, mouth: rgb("#e3a04a"), size: 12.5,
    body: (p) => lay(rgb("#8a6a44"), [rgb("#f4ead2"), blob(p, 30, -66, 50, 62, 0.22)], [rgb("#e8c587"), blob(p, 58, -116, 28, 34, 0.5)], [rgb("#d7b27c"), blob(p, -10, -58, 22, 26, 0.6)]),
    crown: (p) => lay(rgb("#85643f"), [rgb("#f0dcb0"), blob(p, 14, 20, 26, 18, 0.3)], [rgb("#9a7850"), blob(p, -4, 8, 15, 9, 0.4)], [rgb("#efd9ab"), blob(p, 10, -7, 16, 3.5, 0.5)]),
    front: (p) => lay(rgb("#85643f"), [rgb("#f0dcb0"), blob(p, 0, 20, 21, 18, 0.3)], [rgb("#efd9ab"), Math.max(blob(p, -15, -8, 11, 3, 0.5, -0.3), blob(p, 15, -8, 11, 3, 0.5, 0.3))]),
    quill: (g, i) => [g === "primary" ? rgb("#6b5033") : g === "tail" ? rgb("#7a5c3a") : rgb(i % 2 ? "#7d5f3c" : "#886a45"), g === "cover" ? rgb("#efc88a") : rgb("#c8a878"), g === "small" ? 0.4 : 0.6], fringe: [rgb("#fff4d8"), 0.3],
    mark: (b) => {
      const r = dice(5), shape = outline(KINDS.thrush.trunk.map(([x, y]): P => [x * 0.94, y * 0.96 - 3])), way = along(KINDS.thrush.spine);
      for (let row = 0; row < 13; row++) for (let i = 0; i < 8; i++) {
        const p: P = [66 - i * 12 + (row % 2) * 6 + (r() - 0.5) * 5, -138 + row * 8.500 + i * 1.2 + (r() - 0.5) * 4];
        if (!inside(shape, p) || blob(p, 32, -80, 40, 58, 0.02) < 0.5) continue;
        const w = 1.9 + r() * 1.1 + (row > 4 ? 0.6 : 0); // drops with a broad foot, hanging from the throat down
        b.canvas.save(); b.canvas.translate(p[0], p[1]); b.canvas.rotate(way(p).angle - 90 - (66 - p[0]) * 0.25 + (r() - 0.5) * 20, 0, 0);
        b.path(`M0 ${-w * 1.5}C${w * 0.5} ${-w * 0.4} ${w * 1.1} 0 ${w} ${w * 0.6}C${w * 0.5} ${w * 0.95} ${-w * 0.5} ${w * 0.95} ${-w} ${w * 0.6}C${-w * 1.1} 0 ${-w * 0.5} ${-w * 0.4} 0 ${-w * 1.5}Z`, rgb("#452b1a"), 0.88); b.canvas.restore();
      }
    },
    faceMark: (b, r) => { for (const [x, y] of [[0.68, 0.4], [0.52, 0.56], [0.32, 0.7], [0.7, 0.66], [0.5, 0.82], [0.24, 0.92], [0.72, 0.9], [0.44, 1.04]]) b.path(`M${x * r} ${y * r}q1.400 1.600 .9 3.200q-1.300 1 -2.200 -.2q0 -1.800 1.300 -3Z`, rgb("#452b1a"), 0.85); },
  },
};

export type PartName = "tail" | "fan" | "body" | "wing" | "head" | "front" | "top" | "low" | "open";
export type Part = { at: [number, number]; box: [number, number, number, number]; pin: P };
export type Plate = { image: SkImage; form: SkImage; fine: number; coarse: number; parts: Record<PartName, Part>; hip: P; leg: RGB; shin: number; eye: P; mouth: RGB; gape: P; beak: P; r: number; head: P; root: P; shoulder: P; tailTip: P };

function tail(b: Brush, k: Kind, spread: number): void {
  const { root, angle, long, wide, tip } = k.tail, n = 6;
  for (let i = 0; i < n; i++) {
    // the outer ones lie underneath
    const t = i / (n - 1) - 0.5, a = ((angle + t * (5 + spread)) * Math.PI) / 180, l = long * (1 - (1 - tip) * Math.abs(t) * 1.4), side = t * wide * 0.5;
    const [c, e, much] = k.quill("tail", i, n), ox = -Math.sin(a) * side, oy = Math.cos(a) * side;
    b.long([root[0] + ox * 0.4, root[1] + oy * 0.4], [root[0] + ox + Math.cos(a) * l, root[1] + oy + Math.sin(a) * l], wide * 0.52, c, e, much, 0, 0.94);
  }
}

function folded(b: Brush, k: Kind): void {
  const { from: s, to: t, wide } = k.wing, len = Math.hypot(t[0] - s[0], t[1] - s[1]), ux = (t[0] - s[0]) / len, uy = (t[1] - s[1]) / len;
  // u runs from the shoulder to the tip, v from the edge at the belly (0) up to the back (1)
  const at = (u: number, v: number): P => [s[0] + ux * len * u - uy * wide * (v - 0.42), s[1] + uy * len * u + ux * wide * (v - 0.42)];
  const lay2 = (g: "primary" | "second" | "cover" | "small", i: number, n: number, a: P, z: P, w: number, bow = 0): void => { const [c, e, much] = k.quill(g, i, n); b.long(a, z, w, c, e, much, bow, 0.9); };
  b.haze(svg(outline([at(0.02, 0.1), at(0.3, -0.12), at(0.7, 0.0), at(0.98, 0.3), at(0.7, 0.8), at(0.3, 1)])), [0, 0, 0], 0.4, 5);
  for (let i = 0; i < 6; i++) lay2("primary", i, 6, at(0.4, 0.16 + i * 0.05), at(1.0 - i * 0.055, 0.34 + i * 0.035), wide * 0.2, -1);
  for (let i = 0; i < 7; i++) lay2("second", i, 7, at(0.3, 0.12 + i * 0.11), at(0.73 - Math.abs(i - 2) * 0.028, 0.1 + i * 0.115), wide * 0.27, -2);
  for (let i = 0; i < 8; i++) lay2("cover", i, 8, at(0.16, 0.06 + i * 0.12), at(0.43 - Math.abs(i - 3) * 0.018, 0.02 + i * 0.125), wide * 0.24, -1);
  for (let i = 0; i < 8; i++) lay2("small", i, 8, at(0.08, 0.1 + i * 0.11), at(0.27 - Math.abs(i - 3) * 0.012, 0.05 + i * 0.12), wide * 0.23);
  const [c, e] = k.quill("small", 0, 1);
  cover(b, outline([at(-0.05, 0.4), at(0.0, 0.06), at(0.1, 0.0), at(0.18, 0.2), at(0.2, 0.7), at(0.12, 1.02), at(0.0, 0.85)]), 31, 6.500, { way: () => (Math.atan2(uy, ux) * 180) / Math.PI, order: (p) => (p[0] - s[0]) * ux + (p[1] - s[1]) * uy, size: () => k.size * 0.85, tint: () => c, fringe: () => [e, 0.4] });
  // the feathers of the shoulder fall over the upper edge
  cover(b, outline([at(-0.06, 0.8), at(0.14, 0.78), at(0.36, 0.92), at(0.52, 1.06), at(0.36, 1.2), at(0.1, 1.2), at(-0.06, 1.06)]), 32, 7, { way: () => (Math.atan2(uy, ux) * 180) / Math.PI - 6, order: (p) => (p[0] - s[0]) * ux + (p[1] - s[1]) * uy, size: () => k.size * 1.15, tint: k.body, fringe: () => k.fringe });
}

/** A wing held open, from the shoulder at 0 0 out to the right, its long feathers hanging down. */
function open(b: Brush, k: Kind): void {
  const m = k.open, arm = (t: number): P => [t * 92 * m, (-16 * Math.sin(t * Math.PI * 0.9) - t * 6) * m];
  for (let i = 0; i < 9; i++) { const t = 0.06 + i * 0.075, a = (99 - i * 3.500) * Math.PI / 180, l = (62 - Math.abs(i - 5)) * m, [c, e, much] = k.quill("second", i % 5, 9), p = arm(t); b.long(p, [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], 17 * m, c, e, much * 0.8, 2, 0.88, 0.25); }
  for (let i = 0; i < 10; i++) { const t = 0.7 + i * 0.03, q = i / 9, a = (70 - q * 74) * Math.PI / 180, l = (66 + 44 * Math.sin(q * 2.2)) * m, [c, e, much] = k.quill("primary", i, 10), p = arm(t); b.long(p, [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], (15.5 - q * 5) * m, c, e, much * 0.8, 4, 0.9, 0.25); }
  for (let i = 0; i < 15; i++) { const t = 0.04 + i * 0.066, q = Math.max(0, (i - 9) / 5), a = (98 - i * 2.500 - q * 58) * Math.PI / 180, l = (30 - q * 3) * m, [c, e, much] = k.quill("cover", i % 4, 15), p = arm(t); b.long([p[0], p[1] - 1], [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], 11.5 * m, c, e, much * 0.8, 1, 0.88, 0.25); }
  const [c, e] = k.quill("small", 0, 1);
  cover(b, outline([[-8, 4], [0, -10], [30, -24], [62, -28], [92, -14], [106, -2], [92, 2], [60, -4], [28, 2], [4, 14]].map(([x, y]): P => [x * m, y * m])), 17, 6, { way: (p) => 92 - p[0] * 0.55, order: (p) => p[1] + p[0] * 0.1, size: () => k.size * 0.95, tint: () => c, fringe: () => [e, 0.4] });
}

const SKULL: P[] = [[0.96, -0.22], [0.74, -0.68], [0.3, -0.98], [-0.25, -1.02], [-0.72, -0.78], [-1.06, -0.3], [-1.32, 0.3], [-1.34, 0.82], [-0.8, 1.14], [-0.1, 1.24], [0.5, 1.16], [0.9, 0.78], [1.0, 0.24]];
function head(b: Brush, k: Kind): void {
  const r = k.r, shape = outline(SKULL.map(([x, y]): P => [x * r, y * r])), from: P = [0.98 * r, 0.06 * r];
  const far = (p: P): number => Math.hypot(p[0] - from[0], p[1] - from[1]) / r;
  cover(b, shape, 77, r * 0.092, {
    way: (p) => { const a = (Math.atan2(p[1] - from[1], p[0] - from[0]) * 180) / Math.PI, down = 128, t = step(1.1, 2.3, far(p)); const f = a < 0 ? a + 360 : a; return f + (down - f) * t * 0.8; },
    order: far, size: (p) => r * (0.13 + 0.17 * step(0.3, 2.1, far(p))), tint: k.crown, fringe: (p) => [k.fringe[0], k.fringe[1] * (0.4 + 0.6 * step(0.5, 1.8, far(p)))], loose: 10, down: 0.45, slim: 0.6,
  });
  k.faceMark?.(b, r);
  const [ex, ey] = [0.42 * r, -0.12 * r], e = k.eye;
  // between the eye and the beak a bird is darker, and the eye sits a little deep
  b.haze(`M${ex} ${ey}L${0.92 * r} ${0.04 * r}`, [0, 0, 0], 0.32, 2.2, 3);
  b.haze(`M${ex - e} ${ey}A${e} ${e} 0 1 1 ${ex + e} ${ey}A${e} ${e} 0 1 1 ${ex - e} ${ey}Z`, [0, 0, 0], 0.5, 1.6, 2);
  eye(b, k, ex, ey, e, e);
}
function eye(b: Brush, k: Kind, x: number, y: number, rx: number, ry: number): void {
  const oval = (q: number): string => `M${x - rx * q} ${y}A${rx * q} ${ry * q} 0 1 1 ${x + rx * q} ${y}A${rx * q} ${ry * q} 0 1 1 ${x - rx * q} ${y}Z`;
  b.path(oval(1.24), k === KINDS.blackbird ? rgb("#f7a823") : k === KINDS.tit ? [0.2, 0.21, 0.24] : k === KINDS.robin ? rgb("#c4703a") : rgb("#e9d3a4"), 1);
  b.path(oval(1), rgb("#20140e")); b.path(oval(0.98), rgb("#4a2c18"), 0.9, rx * 0.2); b.path(oval(0.66), [0.015, 0.012, 0.015]);
  b.haze(`M${x - rx * 0.5} ${y + ry * 0.55}Q${x} ${y + ry * 0.9} ${x + rx * 0.5} ${y + ry * 0.5}`, rgb("#b98a5c"), 0.6, 0.5, rx * 0.16);
  b.dot(x + rx * 0.28, y - ry * 0.36, rx * 0.24, [1, 1, 1]); b.dot(x - rx * 0.3, y - ry * 0.1, rx * 0.1, [0.8, 0.9, 1], 0.7);
}
/** Drawn from the hinge at 0 0. */
function beak(b: Brush, k: Kind, upper: boolean): void {
  const { long: l, deep: d, bend, top, low } = k.bill;
  if (upper) {
    const p = `M${-l * 0.16} ${-d * 0.62}C${l * 0.25} ${-d * 0.86} ${l * 0.66} ${-d * 0.62 + bend * 0.3} ${l} ${bend}C${l * 0.7} ${bend * 0.35} ${l * 0.35} ${d * 0.02} ${-l * 0.12} ${d * 0.02}C${-l * 0.2} ${-d * 0.2} ${-l * 0.2} ${-d * 0.4} ${-l * 0.16} ${-d * 0.62}Z`;
    b.path(p, top); b.canvas.save(); b.canvas.clipPath(Skia.Path.MakeFromSVGString(p)!, 1, true);
    b.haze(`M${-l * 0.2} ${d * 0.1}L${l} ${bend + 1}`, [0, 0, 0], 0.4, d * 0.12, d * 0.22); b.haze(`M0 ${-d * 0.56}Q${l * 0.5} ${-d * 0.6 + bend * 0.2} ${l * 0.9} ${bend * 0.7 - d * 0.1}`, [1, 1, 1], 0.45, d * 0.07, d * 0.12); b.canvas.restore();
    b.path(`M${l * 0.12} ${-d * 0.36}L${l * 0.28} ${-d * 0.3}`, [0.05, 0.03, 0.02], 0.75, d * 0.11);
  } else {
    const p = `M${-l * 0.14} 0C${l * 0.3} ${d * 0.04} ${l * 0.66} ${bend * 0.3 + d * 0.02} ${l * 0.96} ${bend}C${l * 0.7} ${d * 0.34 + bend * 0.5} ${l * 0.3} ${d * 0.5} ${-l * 0.14} ${d * 0.44}Z`;
    b.path(p, low); b.canvas.save(); b.canvas.clipPath(Skia.Path.MakeFromSVGString(p)!, 1, true); b.haze(`M${-l * 0.2} ${d * 0.52}Q${l * 0.4} ${d * 0.5} ${l} ${bend + 1}`, [0, 0, 0], 0.4, d * 0.1, d * 0.2); b.canvas.restore();
  }
}
/** The same head, looking at you. */
function facing(b: Brush, k: Kind): void {
  const r = k.r * 0.98, from: P = [0, 0.12 * r], half: P[] = [[0, -1], [0.46, -0.9], [0.84, -0.5], [0.97, 0.05], [1.02, 0.55], [0.86, 0.98], [0.42, 1.2], [0, 1.24]];
  const shape = outline([...half, ...half.slice(1, -1).reverse().map(([x, y]): P => [-x, y])].map(([x, y]): P => [x * r, y * r]));
  const far = (p: P): number => Math.hypot(p[0] - from[0], p[1] - from[1]) / r;
  cover(b, shape, 91, r * 0.092, { way: (p) => (Math.atan2(p[1] - from[1], p[0] - from[0]) * 180) / Math.PI, order: far, size: (p) => r * (0.13 + 0.13 * step(0.3, 1.2, far(p))), tint: k.front, fringe: (p) => [k.fringe[0], k.fringe[1] * (0.4 + 0.6 * step(0.4, 1, far(p)))], loose: 10, down: 0.45, slim: 0.6 });
  for (const s of [-1, 1]) { const x = s * 0.6 * r, y = -0.08 * r; b.haze(`M${x} ${y - k.eye}V${y + k.eye}`, [0, 0, 0], 0.45, 2, k.eye * 1.7); eye(b, k, x, y, k.eye * 0.74, k.eye); }
  const w = k.bill.deep * 0.62, l = Math.min(12, k.bill.long * 0.42), y = 0.12 * r;
  b.haze(`M${-w} ${y}L0 ${y + l * 1.1}L${w} ${y}Z`, [0, 0, 0], 0.45, 2);
  b.path(`M${-w} ${y}Q${-w * 0.8} ${y - w * 1.1} 0 ${y - w * 1.2}Q${w * 0.8} ${y - w * 1.1} ${w} ${y}Q${w * 0.5} ${y + l * 0.55} 0 ${y + l}Q${-w * 0.5} ${y + l * 0.55} ${-w} ${y}Z`, k.bill.top); b.path(`M0 ${y - w * 0.8}L0 ${y + l * 0.9}`, [1, 1, 1], 0.4, w * 0.24);
  b.path(`M${w * 0.1} ${y - w}Q${w * 0.8} ${y - w * 0.9} ${w} ${y}Q${w * 0.5} ${y + l * 0.55} 0 ${y + l}Z`, [0, 0, 0], 0.28);
}

const PAD = 14, FINE = 2.6, COARSE = 0.75;
/** Paints one bird, part by part, on one sheet, and a second small one with its form: how round it is, for the light. */
export function paint(id: BirdId, fine = FINE): Plate {
  const k = KINDS[id], r = k.r, [hx, hy] = k.head, T = k.tail, a = (T.angle * Math.PI) / 180, W = 520;
  const tip: P = [T.root[0] + Math.cos(a) * T.long, T.root[1] + Math.sin(a) * T.long], bound = (ps: P[], g = 0): [number, number, number, number] => { const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]); return [Math.min(...xs) - PAD - g, Math.min(...ys) - PAD - g, Math.max(...xs) - Math.min(...xs) + 2 * (PAD + g), Math.max(...ys) - Math.min(...ys) + 2 * (PAD + g)]; };
  const way = along(k.spine), trunk = outline(k.trunk), m = k.open;
  const draw: [PartName, [number, number, number, number], (b: Brush) => void, P][] = [
    ["body", bound(k.trunk, 6), (b) => {
      cover(b, trunk, 7, k.size * 0.36, { way: (p) => way(p).angle + Math.max(-1, Math.min(1, way(p).side / 46)) * -14, order: (p) => way(p).far, size: (p) => k.size * (0.78 + 0.4 * step(20, 120, way(p).far)), tint: k.body, fringe: () => k.fringe, down: 0.5 });
      k.mark?.(b);
    }, [0, 0]],
    ["wing", bound([k.wing.from, k.wing.to], 26), (b) => folded(b, k), k.wing.from],
    ["tail", bound([T.root, tip], 14), (b) => tail(b, k, 0), T.root],
    ["fan", bound([T.root, tip, [tip[0] - Math.sin(a) * T.long * 0.55, tip[1] + Math.cos(a) * T.long * 0.55], [tip[0] + Math.sin(a) * T.long * 0.55, tip[1] - Math.cos(a) * T.long * 0.55]], 6), (b) => tail(b, k, 62), T.root],
    ["open", [-PAD - 14, -34 * m - PAD, 200 * m + 2 * PAD + 14, 112 * m + 2 * PAD], (b) => open(b, k), [0, 0]],
    ["head", [-1.55 * r - PAD, -1.15 * r - PAD, 2.7 * r + 2 * PAD, 2.6 * r + 2 * PAD], (b) => head(b, k), [0, 0]],
    ["front", [-1.2 * r - PAD, -1.15 * r - PAD, 2.4 * r + 2 * PAD, 2.6 * r + 2 * PAD], (b) => facing(b, k), [0, 0]],
    ["top", [-PAD - 4, -PAD - 4, k.bill.long + 2 * PAD + 8, 2 * PAD + 14], (b) => beak(b, k, true), [0, 0]],
    ["low", [-PAD - 4, -PAD - 4, k.bill.long + 2 * PAD + 8, 2 * PAD + 14], (b) => beak(b, k, false), [0, 0]],
  ];
  const parts = {} as Record<PartName, Part>;
  let x = 0, y = 0, tall = 0;
  for (const [name, box, , pin] of draw) { if (x + box[2] > W) { x = 0; y += tall; tall = 0; } parts[name] = { at: [x, y], box, pin }; x += box[2]; tall = Math.max(tall, box[3]); }
  const H = Math.ceil(y + tall), sheet = Skia.Surface.Make(W * fine, H * fine)!, c = sheet.getCanvas(), b = brush(c);
  c.scale(fine, fine);
  for (const [name, box, go] of draw) { const { at } = parts[name]; c.save(); c.clipRect(Skia.XYWHRect(at[0], at[1], box[2], box[3]), 1, false); c.translate(at[0] - box[0], at[1] - box[1]); go(b); c.restore(); }
  sheet.flush();
  const image = sheet.makeImageSnapshot();
  const low = Skia.Surface.Make(Math.ceil(W * COARSE), Math.ceil(H * COARSE))!, lc = low.getCanvas(), p = Skia.Paint();
  lc.drawColor(Skia.Color("transparent"), BlendMode.Src);
  p.setImageFilter(Skia.ImageFilter.MakeBlur(7 * COARSE, 7 * COARSE, TileMode.Decal, null)); p.setAntiAlias(true);
  lc.drawImageRect(image, Skia.XYWHRect(0, 0, W * fine, H * fine), Skia.XYWHRect(0, 0, W * COARSE, H * COARSE), p);
  low.flush();
  return { image, form: low.makeImageSnapshot(), fine, coarse: COARSE, parts, hip: k.hip, leg: k.leg, shin: k.shin, eye: [0.42 * r, -0.12 * r], mouth: k.mouth, gape: [0.9 * r, 0.14 * r], beak: [k.bill.long, k.bill.bend], r, head: [hx, hy], root: T.root, shoulder: k.wing.from, tailTip: tip };
}
