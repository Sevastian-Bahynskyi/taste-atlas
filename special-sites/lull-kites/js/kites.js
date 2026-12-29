// The six kites as flat patterns that bend: every sail is a grid of points in metres.
// x is right, y is towards the nose, z is towards the person holding the line.
const { sin, cos, abs, min, max, PI, hypot, sqrt } = Math;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

export class Grid {
  // map(u, v) gives the flat place [x, y] and the place in the picture [s, t]
  constructor(tex, nu, nv, map) {
    this.tex = tex; this.nu = nu; this.nv = nv;
    const n = this.n = (nu + 1) * (nv + 1);
    this.flat = new Float32Array(n * 2); this.uv = new Float32Array(n * 2);
    this.pos = new Float32Array(n * 3); this.nrm = new Float32Array(n * 3);
    const idx = []; let k = 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
      const [x, y, s, t] = map(i / nu, j / nv);
      this.flat[k * 2] = x; this.flat[k * 2 + 1] = y; this.uv[k * 2] = s; this.uv[k * 2 + 1] = t;
      if (i < nu && j < nv) { const a = k, b = k + 1, c = k + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    }
    this.idx = idx;
  }
  bend(f) {
    const p = this.pos, q = this.flat, o = [0, 0, 0];
    for (let k = 0, a = 0, b = 0; k < this.n; k++, a += 3, b += 2) { f(q[b], q[b + 1], o); p[a] = o[0]; p[a + 1] = o[1]; p[a + 2] = o[2]; }
    this.normals();
  }
  normals() {
    const { pos: p, nrm: m, nu, nv } = this, w = nu + 1;
    for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
      const a = (i ? k - 1 : k) * 3, b = (i < nu ? k + 1 : k) * 3, c = (j ? k - w : k) * 3, d = (j < nv ? k + w : k) * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = hypot(x, y, z) || 1;
      m[k * 3] = x / l; m[k * 3 + 1] = y / l; m[k * 3 + 2] = z / l;
    }
  }
}
const sheet = (tex, w, h, cx, cy, nu, nv) => new Grid(tex, nu, nv, (u, v) => [cx + (u - .5) * w, cy + (v - .5) * h, u, v]);
const at = (f, x, y) => { const o = [0, 0, 0]; f(x, y, o); return o; };

// t seconds, w wind 0..1 (how full the sail is), g gust -1..1
export const KITES = {
  mol() {
    const grid = sheet("mol", .9, 1.04, 0, -.11, 20, 22);
    const f = (t, w, g) => (x, y, o) => {
      const hw = y > .06 ? .4 * (1 - (y - .06) / .30) : .4 * (1 - (.06 - y) / .64), a = abs(x), s = clamp(1 - a / max(hw, .02));
      const v = y > .06 ? clamp((y - .06) / .3) : clamp((.06 - y) / .64);
      const belly = sin(PI * clamp(a / max(hw, .05))) * sin(PI * min(1, v * 1.25 + .06)) * .075 * w;
      const edge = (1 - s) * v * w;
      o[0] = x; o[1] = y; o[2] = -belly - x * x * (.42 + .1 * g) + edge * .010 * sin(y * 26 + t * 17 + x * 6);
    };
    return { size: .8, span: .95, sails: [{ grid, f }],
      rods: f => [{ r: .0032, c: "#30343c", p: [[0, .36], [0, .06], [0, -.27], [0, -.58]], z: -.005 }, { r: .0032, c: "#30343c", p: [[-.4, .06], [-.2, .06], [0, .06], [.2, .06], [.4, .06]], z: -.008 }],
      bridle: { legs: [[0, .24], [0, -.36]], tow: [0, .10, .42] },
      tails: [{ from: [0, -.57], len: 3.1, n: 34, kind: "bows", colors: ["#e8321f", "#ffc60a", "#ff3d7c", "#0fa968", "#ffffff"] }] };
  },
  tern() {
    const grid = sheet("tern", 2.2, 1.56, 0, -.12, 40, 26);
    const f = (t, w, g) => (x, y, o) => {
      const a = abs(x), u = clamp(a / 1.05), le = .60 - .47 * u - .29 * u * u, d = max(0, le - y);
      const belly = sin(PI * min(1, u * 1.02)) * smooth(0, .25, d) * (.17 * w + .02);
      const tr = smooth(.12, .85, d) * w;
      const tail = smooth(-.30, -.85, y);
      o[0] = x * (1 - .05 * u * w); o[1] = y - .02 * u * u * sin(t * 1.3) ;
      o[2] = -belly - a * (.20 + .05 * g) - .10 * u * u * u + tr * (1 - tail) * .016 * sin(a * 15 - t * 15 + y * 9) * u + tail * (.05 * sin(t * 6 + y * 8 + (x > 0 ? 1 : 0)) - .05);
    };
    const keel = new Grid("tern", 6, 5, (u, v) => { const y = mix(.34, -.20, u); return [y, v * (1 - abs(u - .55) / (u > .55 ? .45 : .55)), .5 + .1 * v, .38 + u * .1]; });
    const fk = () => (y, v, o) => { o[0] = .004 * sin(y * 9); o[1] = y; o[2] = v * .30 - .002; };
    return { size: 2.1, span: 2.1, sails: [{ grid, f }, { grid: keel, f: fk }],
      rods: () => [{ r: .0035, c: "#2b2f36", p: [[0, .6], [0, .2], [0, -.2], [0, -.45]], z: -.006 }, { r: .003, c: "#2b2f36", p: [[-.52, .235], [-.2, .235], [.2, .235], [.52, .235]], z: -.03 }],
      bridle: { legs: [], tow: [0, .043, .30] },
      tails: [-1, 1].map(s => ({ from: [s * .275, -.80], len: 1.5, n: 16, kind: "ribbon", w: .022, colors: ["#ffffff", "#e8321f"] })) };
  },
  skate() {
    const grid = sheet("skate", 1.7, 1.36, 0, .02, 34, 26);
    const f = (t, w, g) => (x, y, o) => {
      const a = abs(x), u = a / .8;
      o[0] = x * (1 - .04 * u * u); o[1] = y;
      o[2] = -.26 * u * u - .05 * w * sin(PI * clamp(u)) * smooth(.62, .1, y) * (1 + .3 * g) + (.075 * u * u * sin(u * 3.2 - t * 3.4 + y * 2.2)) * (.3 + .7 * w) + .012 * w * smooth(-.1, -.5, y) * sin(t * 13 + x * 18);
    };
    return { size: 1.6, span: 1.6, sails: [{ grid, f }],
      rods: () => [{ r: .0035, c: "#2b2f36", p: [[0, .6], [0, .2], [0, -.15], [0, -.46]], z: -.006 }],
      bridle: { legs: [[0, .40], [-.34, .10], [.34, .10], [0, -.26]], tow: [0, .16, .62] },
      tails: [{ from: [0, -.46], len: 5.2, n: 46, kind: "taper", w: .105, colors: ["#e3165f", "#ffb52e", "#ff3d7c", "#4a0f3f"] }] };
  },
  heron() {
    const grid = sheet("heron", 2.9, 2.0, 0, -.02, 60, 34);
    // wings fold as arcs: walk outwards and add up small steps
    const N = 24, X = new Float32Array(N + 1), Z = new Float32Array(N + 1);
    const f = (t, w, g, still) => {
      const ph = t * 1.9; let x = 0, z = 0;
      for (let i = 1; i <= N; i++) {
        const r = i / N, k = smooth(.05, .32, r);
        const a = still ? .10 * k - .22 * r : k * (.10 + .50 * sin(ph) - .42 * r * cos(ph - .5) * (1.1) + .08 * g) - .16 * r;
        x += cos(a) * 1.45 / N; z += sin(a) * 1.45 / N; X[i] = x; Z[i] = z;
      }
      return (x, y, o) => {
        const a = abs(x), q = min(N - 1e-3, a / 1.45 * N), i = q | 0, fr = q - i, s = x < 0 ? -1 : 1, u = a / 1.45;
        o[0] = s * mix(X[i], X[i + 1], fr); o[2] = mix(Z[i], Z[i + 1], fr);
        const back = smooth(.35, -.35, y) * smooth(.1, .4, u);
        o[2] += (still ? 0 : back * .10 * cos(ph - .9)) - .05 * w * sin(PI * clamp(u * 1.1)) * smooth(.55, .1, y) + .01 * w * back * sin(a * 24 + t * 14);
        o[1] = y + (still ? 0 : .02 * u * sin(ph));
        if (y < -.4 && a < .2) o[2] += .06 * (y + .4) * (1 + sin(t * 2.4 + y * 3)) - .1 * (y + .4) * (y + .4);
        if (y > .4 && a < .2) o[2] += .10 * (y - .4) * (.4 + .25 * sin(ph + 1));
      };
    };
    return { size: 2.8, span: 2.8, sails: [{ grid, f }], rods: () => [{ r: .004, c: "#2b2f36", p: [[0, .9], [0, .3], [0, -.1], [0, -.5]], z: -.008 }],
      bridle: { legs: [[0, .34], [-.30, .30], [.30, .30], [0, -.20]], tow: [0, .20, .85] }, tails: [] };
  },
  box() {
    const pw = .42, ph = .34, h = pw / 2, D = h * Math.SQRT2, C = [[0, D], [D, 0], [0, -D], [-D, 0]], sails = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const A = C[i], B = C[(i + 1) % 4], y0 = r ? -.55 : .21;
      const grid = new Grid("box", 9, 7, (u, v) => [u, v, (i + (1 - u)) / 4, ((1 - r) + v) / 2]);
      const nx = (A[1] - B[1]) / pw, nz = (B[0] - A[0]) / pw, inn = -1;
      const f = (t, w) => (u, v, o) => {
        const lift = i % 3 === 0 ? -1 : 1, b = sin(PI * u) * (.028 * w) * -1 + sin(PI * u) * .004 * w * sin(v * 9 + t * 16 + i);
        const sag = .012 * sin(PI * u) * (v < .5 ? 1 - 2 * v : -(2 * v - 1));
        o[0] = mix(A[0], B[0], u) - nz * b * 0 + (mix(A[0], B[0], u)) * b * 2.2; o[1] = y0 + v * ph + sag; o[2] = mix(A[1], B[1], u) * (1 + b * 2.2);
      };
      sails.push({ grid, f, own: true });
    }
    const rods = [];
    for (const [x, z] of C) rods.push({ r: .006, c: "#d9a765", q: [[x * .985, -.565, z * .985], [x * .985, 0, z * .985], [x * .985, .565, z * .985]] });
    for (const y of [.38, -.38]) { rods.push({ r: .0045, c: "#d9a765", q: [[-D * .97, y, 0], [0, y, 0], [D * .97, y, 0]] }, { r: .0045, c: "#d9a765", q: [[0, y + .012, -D * .97], [0, y + .012, 0], [0, y + .012, D * .97]] }); }
    return { size: 1.1, span: 1.1, sails, rods: () => rods, bridle: { legs3: [[0, .55, D], [0, .0, D]], tow: [0, .36, D + .34] }, tails: [] };
  },
  dragon() {
    const sails = [], N = 24;
    for (let k = 0; k < N; k++) {
      const col = k % 5, row = k / 5 | 0;
      sails.push({ disc: k, grid: new Grid("dragon", 8, 8, (u, v) => [(u - .5), (v - .5), (col + u) / 5, 1 - (row + 1 - v) / 5]) });
    }
    return { size: 9, span: 9, sails, count: N, rods: () => [], bridle: { legs: [], tow: [0, 0, .3] }, tails: [] };
  },
};
export const letter = kind => {
  const w = kind[0] === "U" ? .92 : .74;
  const grid = new Grid(kind, 14, 18, (u, v) => [-.03 + u * (w + .06), -.03 + v * 1.06, u, v]);
  const f = (t, w_, g, seed = 0) => (x, y, o) => {
    const d = 1 - y;
    o[0] = x + .02 * d * sin(t * 1.7 + seed); o[1] = y + .012 * sin(x * 5 + t * 2 + seed) * w_;
    o[2] = -(.10 * w_) * sin(PI * clamp(d * .9)) + w_ * (.045 + .05 * d) * sin(x * 4.6 - t * 4.2 + y * 3.1 + seed * 2) + .018 * w_ * sin(x * 11 + y * 9 - t * 9 + seed);
  };
  return { grid, f, w };
};
export { at, sheet };
