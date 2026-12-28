// Paints one load into pixels: a crumbly mix, one mass that fills with gas as it rises, then the pieces cut from it, each a little fuller than
// the one before. Lit from the top left. A load is only painted again when its shape changes; when the doors move, its picture moves.
const NOISE = 128, noise = new Float32Array(NOISE * NOISE);
{ // soft lumps that repeat without a seam: three sizes of the same random field
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), grid = (n) => { const g = Array.from({ length: n * n }, rnd); return (x, y) => { const u = (x / NOISE) * n, v = (y / NOISE) * n, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), at = (p, q) => g[(q % n) * n + (p % n)]; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; };
  const layers = [[grid(9), 0.5], [grid(21), 0.32], [grid(47), 0.18]];
  for (let y = 0; y < NOISE; y++) for (let x = 0; x < NOISE; x++) noise[y * NOISE + x] = layers.reduce((s, [g, k]) => s + g(x, y) * k, 0);
}
const lump = (x, y) => noise[(((y % NOISE) + NOISE) % NOISE | 0) * NOISE + (((x % NOISE) + NOISE) % NOISE | 0)];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const RAW = [[196, 158, 104], [245, 228, 190], [255, 251, 239]], SOUR = [[128, 112, 74], [187, 172, 122], [214, 203, 160]];

const spoiled = (s, a) => s.sour.reduce((most, [f, t]) => (a > f && a < t ? Math.max(most, smooth(f, f + 14, a)) : most), 0);
/** s: { pts: [[along, middle, half thickness]…] in pixels, mix, air: [from, to], cut, end: where the pieces begin and the oven door is, sour: [[from, to]…] }.
    Returns the picture and where it goes. */
export function dough(s, up, dpr) {
  const p = s.pts, a0 = Math.floor(p[0][0]) - 2, a1 = Math.ceil(s.end) + 2, top = Math.floor(Math.min(...p.map((q) => q[1] - q[2]))) - 4, low = Math.ceil(Math.max(...p.map((q) => q[1] + q[2]))) + 4;
  const la = Math.max(1, Math.round((a1 - a0) * dpr)), lb = Math.max(1, Math.round((low - top) * dpr)), w = up ? lb : la, h = up ? la : lb;
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h }), ctx = canvas.getContext("2d"), img = ctx.createImageData(w, h), out = img.data;
  const mid = new Float32Array(la), half = new Float32Array(la), slope = new Float32Array(la), at = (a) => { let k = 0; while (k < p.length - 2 && a > p[k + 1][0]) k++; const q = p[k], r = p[k + 1], t = smooth(q[0], r[0], a); return [q[1] + (r[1] - q[1]) * t, q[2] + (r[2] - q[2]) * t]; };
  // the pieces, counted back from the oven: as long as they are thick
  const pieces = []; for (let e = s.end; e > s.cut + 3;) { const long = Math.max(5, Math.min(at(e - 4)[1] * 2.1, e - s.cut)); if (pieces.length && long < at(e - 4)[1] * 1.5) break; pieces.unshift([e - long, e]); e -= long; }
  let piece = 0;
  for (let i = 0; i < la; i++) {
    const a = a0 + i / dpr; if (a < p[0][0] || a > s.end) continue;
    let [c, H] = at(a); const sour = spoiled(s, a); c += H * 0.22 * sour; H *= 1 - 0.28 * sour;   // over the hour it gives way
    if (a >= s.cut || !s.mix) {
      while (piece < pieces.length - 1 && a > pieces[piece][1]) piece++;
      const [f, t] = pieces[piece] ?? [a, a + 1], u = Math.min(0.999, Math.abs(((a - f) / (t - f)) * 2 - 1)), way = a < (f + t) / 2 ? 1 : -1; if (a < f) continue;
      const round = Math.sqrt(1 - u * u); slope[i] = (way * u * 0.95); H = (at((f + t) / 2)[1] * (1 - 0.28 * sour)) * round;
    } else { const near = Math.min(1, (a - p[0][0]) / Math.max(3, H), (s.cut - a) / Math.max(3, H * 0.8)); H *= Math.sqrt(1 - (1 - near) ** 2); slope[i] = 0; }
    mid[i] = c; half[i] = H;
  }
  for (let i = 0; i < la; i++) {
    const a = a0 + i / dpr, fresh = s.mix ? smooth(s.mix[0], s.mix[0] + 3, a) * (1 - smooth(s.mix[1] - 4, s.mix[1] + 30, a)) : 0, air = s.air && a < s.cut ? smooth(s.air[0], s.air[1], a) : 0, sour = spoiled(s, a);
    let H = half[i]; const c = mid[i]; if (H < 0.5) continue;
    H += (lump(a * 1.7 + s.y * 3, 9) - 0.5) * (1 + fresh * H * 1.1 + air * 3.4);
    const lean = slope[i] || ((half[Math.min(la - 1, i + 2)] - half[Math.max(0, i - 2)]) / 4) * dpr, hue = RAW.map((set, i) => set.map((v, n) => v + (SOUR[i][n] - v) * sour));
    const lo = Math.max(0, Math.floor((c - H - 1 - top) * dpr)), hi = Math.min(lb - 1, Math.ceil((c + H + 1 - top) * dpr));
    for (let j = lo; j <= hi; j++) {
      const b = top + (j + 0.5) / dpr, v = (b - c) / H, edge = (H - Math.abs(b - c)) * dpr + 0.5; if (edge <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - v * v)), L = lump(a * 2.2 + s.y, b * 2.2), rough = 0.8 + fresh * 4.4 + air * 1.2, na = (L - lump(a * 2.2 + s.y + 2, b * 2.2)) * rough - (slope[i] ? lean : lean * z * 0.8), nb = v * 0.95 + (L - lump(a * 2.2 + s.y, b * 2.2 + 2)) * rough;
      let light = (up ? -nb * 0.5 + na * 0.62 : -na * 0.5 - nb * 0.62) + z * 0.6;
      if (air > 0.1) { const gx = a / 10, gy = b / 9 + Math.floor(gx) * 0.5, ix = Math.floor(gx), iy = Math.floor(gy), r = lump(ix * 31 + s.y, iy * 17), fx = gx - ix - 0.5, fy = gy - iy - 0.5, d = Math.hypot(fx, fy), R = (r - 0.22) * 0.8 * air; if (d < R) light += ((up ? fx - fy : -fx - fy) / R) * 0.34; }
      const hot = Math.max(0, Math.min(1, light * 0.95 + 0.12)), k = (up ? (la - 1 - i) * w + j : j * w + i) * 4;
      for (let n = 0; n < 3; n++) out[k + n] = hot < 0.62 ? hue[0][n] + (hue[1][n] - hue[0][n]) * (hot / 0.62) : hue[1][n] + (hue[2][n] - hue[1][n]) * ((hot - 0.62) / 0.38);
      out[k + 3] = Math.min(1, edge) * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { canvas, along: a0, across: top, w: w / dpr, h: h / dpr };
}
