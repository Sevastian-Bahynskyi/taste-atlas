// The shape of the ground, worked out from the page itself.
//
// Every block of words says how high it lies (data-high, in metres). This file
// lays a bank of sand under each of them, a road past them and gullies between
// them, and answers one question: how high is the ground at this spot? The
// water, the 2D version and the words "is this dry?" all read the same answer.

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// Smooth random hills, 0 to 1, the same on every visit.
function hash(x, y) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** A soft curve through points [[y, value], ...]. */
function curve(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0]);
  return (y) => {
    if (y <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (y < p[i][0]) {
      const k = (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
      return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (k * k * (3 - 2 * k));
    }
    return p[p.length - 1][1];
  };
}

/** A road through the same kind of points: it never stops turning at a point, so no sharp corners. */
function bend(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0]), n = p.length, m = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return (y) => {
    if (y <= p[0][0]) return p[0][1] + (y - p[0][0]) * m[0]; if (y >= p[n - 1][0]) return p[n - 1][1] + (y - p[n - 1][0]) * m[n - 1];
    let i = 1; while (y > p[i][0]) i++; const L = p[i][0] - p[i - 1][0], k = (y - p[i - 1][0]) / L, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * p[i - 1][1] + (k3 - 2 * k2 + k) * L * m[i - 1] + (3 * k2 - 2 * k3) * p[i][1] + (k3 - k2) * L * m[i];
  };
}

/** Read the page: where the blocks, the road and the gullies are. */
export function survey(root) {
  const W = root.clientWidth, H = root.offsetHeight, top = root.getBoundingClientRect().top;
  const small = W < 760;
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top - top, w: r.width, h: r.height }; };
  const seen = (el) => el.offsetParent !== null;
  const pick = (el, name) => (small && el.dataset[name + "Small"]) || el.dataset[name];

  const banks = [...root.querySelectorAll("[data-high], [data-lawn]")].filter(seen).map((el) => ({
    el, ...box(el), high: +(pick(el, "high") || el.dataset.lawn), calm: el.dataset.rough === undefined, fall: small ? 70 : 150,
  }));
  const sand = [], road = [], roadHigh = [], gullies = [];
  for (const el of [...root.querySelectorAll("[data-sand]")].filter(seen)) {
    const b = box(el);
    const v = pick(el, "sand").split(" ").map(Number);          // one height, or top and bottom
    if (v.length === 1) sand.push([b.y + b.h / 2, v[0]]);
    else { const in_ = Math.min(small ? 70 : 120, b.h * 0.2); sand.push([b.y + in_, v[0]], [b.y + b.h - in_, v[1]]); }   // the rest is a slope, never a step
  }
  for (const el of [...root.querySelectorAll("[data-road]")].filter(seen)) {
    const b = box(el), y = b.y + b.h / 2, [x, h] = pick(el, "road").split(" ").map(Number);
    road.push([y, x * W]); roadHigh.push([y, h]);
  }
  for (const el of [...root.querySelectorAll("[data-gully]")].filter(seen)) {
    const [deep, wide] = pick(el, "gully").split(" ").map(Number);
    gullies.push({ y: box(el).y, deep, wide: small ? wide * 0.55 : wide });
  }
  const coves = [...root.querySelectorAll("[data-cove]")].filter(seen).map((el) => ({ ...box(el), high: +el.dataset.cove }));
  return { W, H, small, banks, sand, road, roadHigh, gullies, coves };
}

/** Turn the survey into a grid of heights. */
export function shape(s) {
  const { W, H, small, banks, gullies } = s;
  const cell = small ? 4 : 6, nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1;
  // four numbers a cell: height, distance from the middle of the road, calm sand (no ripples), bank
  const data = new Float32Array(nx * ny * 4);
  const base = curve(s.sand), rx = bend(s.road), rh = curve(s.roadHigh);
  const roadEnd = Math.max(...s.road.map((r) => r[0]));
  const half = small ? 19 : 40;                                   // half the width of the road
  const k = small ? 0.62 : 1;                                     // hills are smaller on a phone

  for (let j = 0; j < ny; j++) {
    const y = j * cell, b0 = base(y), cx = rx(y), ch = rh(y), slope = rx(y + 4) - rx(y - 4);
    const near = banks.filter((b) => y > b.y - b.fall * 1.6 && y < b.y + b.h + b.fall * 1.6);
    const cut = gullies.filter((g) => Math.abs(y - g.y) < g.wide * 3 + 60);
    const squeeze = 1 / Math.hypot(1, slope / 8);
    for (let i = 0; i < nx; i++) {
      const x = i * cell, o = (j * nx + i) * 4;
      // the hills are pushed about by larger hills, so nothing runs straight
      const u = x + Math.sin(y / (137 * k) + x / (410 * k)) * 46 * k + Math.sin(y / (61 * k) - x / (150 * k)) * 15 * k;
      const v = y + Math.sin(x / (163 * k) + y / (530 * k)) * 40 * k + Math.sin(x / (71 * k) + y / (190 * k)) * 13 * k;
      const n1 = noise(u / (260 * k), v / (190 * k)), n2 = noise(u / (95 * k) + 40, v / (70 * k)), n3 = noise(u / (34 * k), v / (26 * k) + 90);
      let h = b0 + (n1 - 0.5) * 0.9 + (n2 - 0.5) * 0.34;
      // the open sea lies left and right
      const edge = Math.min(x, W - x) / W;
      h -= (1 - smooth(0, small ? 0.10 : 0.17, edge + (n1 - 0.5) * 0.08)) * clamp(b0 * 0.34, 0.3, small ? 0.7 : 1.3);
      // small creeks: the thin places between hills
      const m = Math.abs(noise(u / (170 * k) + 7, v / (120 * k) + 3) - 0.5) + Math.abs(n3 - 0.5) * 0.06;
      if (b0 < 5) h -= (1 - smooth(0.01, 0.085, m)) * 0.42;
      for (const g of cut) {
        const gy = g.y + Math.sin(x / (210 * k) + g.y) * 34 * k + (n1 - 0.5) * 120 * k;
        const d = Math.abs(v - gy) / (g.wide * (0.7 + 0.6 * n2));
        if (d < 1.6) h += (Math.min(h, g.deep) - h) * (1 - smooth(0.35, 1.6, d));
      }
      let calm = 0, bank = 0;
      for (const b of near) {
        const dx = Math.max(b.x - x, x - b.x - b.w, 0), dy = Math.max(b.y - y, y - b.y - b.h, 0);
        const d = Math.hypot(dx, dy * 1.25) + (n2 - 0.5) * 46 * k + (n3 - 0.5) * 14 * k;
        const f = 1 - smooth(4, b.fall, d);
        if (f <= 0) continue;
        // the bank leans a little, so the water crosses it line by line
        const lean = (n1 - 0.35) * 0.30 + (n2 - 0.4) * 0.12;
        const t = b.high + Math.max(0, lean);
        h += (t - h) * f * (t > h ? 1 : 0.85);
        bank = Math.max(bank, f);
        if (b.calm) calm = Math.max(calm, 1 - smooth(0, 60 * k + 20, Math.hypot(dx, dy)));
      }
      for (const b of s.coves) {                                    // the sea comes up to a wall here: a steep edge
        if (y < b.y - 260 || y > b.y + b.h + 260) continue;
        const dx = Math.max(b.x - x, x - b.x - b.w, 0), dy = Math.max(b.y - y, y - b.y - b.h, 0);
        const f = (1 - smooth(-2, 26 * k, dx)) * (1 - smooth(0, 240 * k, dy + (n2 - 0.5) * 70 * k));
        h += (Math.min(h, b.high + (n1 - 0.5) * 0.7 + smooth(0, b.w, x - b.x) * 0.9) - h) * f;
      }
      let side = 2000;
      if (y < roadEnd + 60) {
        side = (x - cx) * squeeze;
        const d = Math.abs(side), f = 1 - smooth(half * 0.98, half * 1.9, d);
        h += (Math.max(ch, h > ch + 0.5 ? h : ch) - h) * f;
      }
      data[o] = h; data[o + 1] = side; data[o + 2] = calm; data[o + 3] = bank;
    }
  }
  const at = (x, y) => {                                            // height at a spot, in between cells
    const fx = clamp(x / cell, 0, nx - 1.001), fy = clamp(y / cell, 0, ny - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j;
    const g = (a, b) => data[(b * nx + a) * 4];
    return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v;
  };
  return { ...s, cell, nx, ny, data, half, at, roadX: rx, roadH: rh, roadEnd };
}

/** The lowest ground under an element: the sea level at which it starts to get wet. */
export function lowest(ground, el, root) {
  const r = el.getBoundingClientRect(), top = root.getBoundingClientRect().top;
  let m = 99;
  for (let j = 0; j <= 6; j++) for (let i = 0; i <= 6; i++)
    m = Math.min(m, ground.at(r.left + (r.width * i) / 6, r.top - top + (r.height * j) / 6));
  return m;
}
