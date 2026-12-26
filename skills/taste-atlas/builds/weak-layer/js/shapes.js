// The shapes the scene is built from: snow that stays, and the pieces the slab breaks into.
// Centimetres. x runs downhill, y stands on the bed, z comes towards you; the cut is at z = 0 and the slide starts at x = 0.
import { SLAB, HOAR, DEPTH } from "./winter.js";

const TOP = SLAB + HOAR;
export const ROW = 62, ROWS = 3, FAR = ROW * ROWS;
const h = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (h(i) * (1 - u) + h(i + 1) * u) * 2 - 1; };
// the surface is nearly even above the first letter, where the page goes down
export const swell = x => (1.5 * noise(x * .018) + .6 * noise(x * .053 + 9)) * (1 - .85 * Math.exp(-(((x - 28) / 45) ** 2))) + .14 * noise(x * .31);
const rough = (x, y, k) => 1.1 * noise(x * .21 + y * .13 + k) + .5 * noise(x * .57 - y * .49 + k * 3);

export class Mesh {
  constructor() { this.v = []; }
  put(p, f, e, b) { this.v.push(p[0], p[1], p[2], f[0], f[1], f[2], e, b); }
  tri(a, b, c, f, ea = 1, eb = 1, ec = 1, id = 0) { this.put(a, f, ea, id); this.put(b, f, eb, id); this.put(c, f, ec, id); }
  quad(a, b, c, d, f, e = [1, 1, 1, 1], id = 0) { this.tri(a, b, c, f, e[0], e[1], e[2], id); this.tri(a, c, d, f, e[0], e[2], e[3], id); }
  get data() { return new Float32Array(this.v); }
  get count() { return this.v.length / 8; }
}

const UP = [0, 1, 0], OUT = [0, 0, 1], DOWNHILL = [1, 0, 0];

// snow that never moves. slope: the open slope with a bite taken out of it. wall: the same place seen from below, a straight wall across
export function standing() {
  const m = new Mesh(), L = 1500, crown = (y, z) => Math.min(0, -.6 + .7 * rough(z, y, 4) + .5 * noise(z * .06));
  m.quad([-L, -DEPTH - 160, 0], [L, -DEPTH - 160, 0], [L, HOAR, 0], [-L, HOAR, 0], OUT);
  m.quad([-2, 0, -FAR], [L, 0, -FAR], [L, 0, 0], [-2, 0, 0], UP);
  // uphill of the crown: cut face, broken face, surface
  for (let x = -L; x < -8; x += x < -400 ? 100 : 8) { const b = Math.min(-8, x + (x < -400 ? 100 : 8)); m.quad([x, HOAR, 0], [b, HOAR, 0], [b, TOP + swell(b), 0], [x, TOP + swell(x), 0], OUT); }
  const N = 18, ys = [...Array(N + 1)].map((_, i) => HOAR + (TOP + swell(0) - HOAR) * i / N);
  for (let i = 0; i < N; i++) { const a = ys[i], b = ys[i + 1], q = i === N - 1 ? TOP + swell(-8) : b; m.quad([-8, a, 0], [crown(a, 0) - 1.6, a, 0], [crown(b, 0) - 1.6, b, 0], [-8, q, 0], OUT); m.quad([crown(a, 0) - 1.6, a, 0], [crown(a, 0), a, 0], [crown(b, 0), b, 0], [crown(b, 0) - 1.6, b, 0], OUT); }
  for (let z = -FAR; z < 0; z += 6.2) for (let i = 0; i < N; i++) { const a = ys[i], b = ys[i + 1], z1 = z + 6.2 > -.1 ? 0 : z + 6.2; const p = (y, zz) => [crown(y, zz), y, zz]; const A = p(a, z), B = p(a, z1), C = p(b, z1), D = p(b, z); const u = [B[0] - A[0], 0, z1 - z], w = [D[0] - A[0], b - a, 0]; m.quad(A, B, C, D, unit([-(u[2] * w[1]), u[2] * w[0], u[0] * w[1]].map(v => -v))); }
  for (let x = -L; x < 0; x += x < -400 ? 100 : 20) { const b = x < -400 ? x + 100 : Math.min(-1, x + 20); m.quad([x, TOP + swell(x), 0], [b, TOP + swell(b), 0], [b, TOP + swell(b), -FAR], [x, TOP + swell(x), -FAR], UP); }
  // the far side of the bite, and the slope behind it
  for (let x = -2; x < L; x += 25) { const e = 1.4 * noise(x * .05), f = 1.4 * noise((x + 25) * .05); m.quad([x, 0, -FAR + e], [x + 25, 0, -FAR + f], [x + 25, TOP + swell(x + 25), -FAR + f], [x, TOP + swell(x), -FAR + e], OUT); }
  const zs = [-FAR, -FAR - 40, -FAR - 110, -FAR - 230, -FAR - 420, -FAR - 800, -FAR - 1700], y = (x, i) => TOP + swell(x) + (i ? (1.5 + i * 1.9) * noise(x * .011 + i * .7) : 0);
  for (let i = 0; i < 6; i++) for (let x = -L * (i > 3 ? 3 : 1); x < L * (i > 3 ? 3 : 1); x += i > 3 ? 120 : 40) { const b = x + (i > 3 ? 120 : 40); m.quad([x, y(x, i), zs[i]], [b, y(b, i), zs[i]], [b, y(b, i + 1), zs[i + 1]], [x, y(x, i + 1), zs[i + 1]], UP); }
  return m;
}
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };

// the slab while it is still whole
export function skin() {
  const m = new Mesh();
  for (let x = -16; x < 1500; x += x < 700 ? 8 : 100) { const b = x + (x < 700 ? 8 : 100), z = .06, y = q => TOP + swell(q) + .06; m.quad([x, HOAR, z], [b, HOAR, z], [b, y(b), z], [x, y(x), z], OUT); m.quad([x, y(x), z], [b, y(b), z], [b, y(b), -FAR - 2], [x, y(x), -FAR - 2], UP); }
  return m;
}

// one piece of slab from its outline. z0 is its back, z1 its front. id picks its place in the table of moving pieces
export function piece(m, poly, z0, z1, id, step = 5, jag = 1) {
  const pts = []; let cx = 0, cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) {
      let x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; const skin = y > TOP - .3, foot = y < HOAR + .3;
      if (skin) y = TOP + swell(x); else if (!foot) { const dx = rough(x, y, 1), dy = rough(x, y, 7); x += dx * jag; y += dy * .8 * jag; } else x += rough(x, y, 1) * .6;
      pts.push([x, y]); cx += x; cy += y;
    }
  }
  cx /= pts.length; cy /= pts.length;
  const n = pts.length, inner = pts.map(p => { const d = Math.hypot(p[0] - cx, p[1] - cy), k = Math.max(.3, 1 - 1.7 / d); return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]; });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = pts[i], b = pts[j], p = inner[i], q = inner[j];
    m.tri([cx, cy, z1], [p[0], p[1], z1], [q[0], q[1], z1], OUT, 1, 1, 1, id);
    m.quad([p[0], p[1], z1], [a[0], a[1], z1], [b[0], b[1], z1], [q[0], q[1], z1], OUT, [1, 0, 0, 1], id);
    const f = unit([b[1] - a[1], a[0] - b[0], 0]);
    m.quad([a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], f, [0, 1, 1, 0], id);
  }
  return [cx, cy];
}

// a lump of broken snow, about one centimetre across; the table of pieces gives it its size
export function lump(m, id, s) {
  const p = []; for (let i = 0; i < 9; i++) { const y = 1 - 2 * (i + .5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.4 + h(s + i) * 1.2, k = .72 + .5 * h(s * 3 + i); p.push([Math.cos(a) * r * k, y * k * .85, Math.sin(a) * r * k]); }
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) for (let k = j + 1; k < 9; k++) { // the hull of nine points, by trying every face
    const a = p[i], b = p[j], c = p[k], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]), d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2], side = 0, ok = true;
    for (let q = 0; q < 9 && ok; q++) if (q !== i && q !== j && q !== k) { const e = n[0] * p[q][0] + n[1] * p[q][1] + n[2] * p[q][2] - d; if (side && e * side < 0) ok = false; side ||= Math.sign(e); }
    if (!ok) continue; if (side > 0) n = n.map(t => -t);
    const y = 14 + 40 * h(s * 7.7), x = 900 * h(s * 1.3), z = -80 * h(s * 5.1), at = t => [x + t[0], y + t[1], z + t[2]];
    for (const t of [a, b, c]) m.put(at(t), unit(t), 1, id);
    m.home = [x, y, z];
  }
  return m.home;
}
