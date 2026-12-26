// Works out how the slab breaks and slides, once, and writes it down. The page only plays it back, forwards or backwards.
//   node make/slide.mjs            writes img/slide.json and img/slide.bin
// Side view of the slope, turned level: x runs downhill, y stands on the bed. Centimetres and seconds.
// Three strips of slab lie one behind the other. Each is its own small world of stiff blocks.
import { writeFileSync } from "node:fs";
import { SLOPE, SLAB, HOAR } from "../js/winter.js";

const G = 981, th = SLOPE * Math.PI / 180, GX = G * Math.sin(th), GY = -G * Math.cos(th);
const DT = 1 / 360, FPS = 20, END = 4.2, LONG = 720;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + (b - a) * rnd();

// ---------- cutting ----------
function cutPoly(p, nx, ny, c) { // keep the part where n·q <= c
  const o = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c;
    if (da <= 0) o.push(a);
    if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return o;
}
const split = (p, x, y, ang) => { const nx = Math.cos(ang), ny = Math.sin(ang), c = x * nx + y * ny; return [cutPoly(p, nx, ny, c), cutPoly(p, -nx, -ny, -c)].filter(q => q.length > 2 && Math.abs(area(q)) > 60); };
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const centre = p => { const A = area(p); let x = 0, y = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; } return [x / 6 / A, y / 6 / A]; };

function columns(row) {
  const list = []; let x = 0, lean = 0;
  while (x < LONG) {
    const w = x < 260 ? R(26, 62) : R(34, 92), nl = R(-.13, .13), y0 = HOAR, y1 = HOAR + SLAB;
    const x1 = x + w, a = [x + lean * -31, y0], b = [x1 + nl * -31, y0], c = [x1 + nl * 31, y1], d = [x + lean * 31, y1];
    let parts = [[a, b, c, d]];
    const cx = x + w / 2, many = rnd();
    // snow parts along its layers first, then across
    if (many > .18) parts = parts.flatMap(p => split(p, cx, y1 - R(12, 17), Math.PI / 2 + R(-.05, .05)));
    if (many > .5) parts = parts.flatMap(p => area(p) > 1500 ? split(p, cx, y1 - R(33, 40), Math.PI / 2 + R(-.06, .06)) : [p]);
    parts = parts.flatMap(p => { const k = centre(p), A = area(p); return A > 1500 || (A > 560 && rnd() > .5) ? split(p, k[0] + R(-7, 7), k[1], R(-.55, .55)) : [p]; });
    list.push({ parts, row }); x = x1; lean = nl;
  }
  return list;
}

// ---------- stiff bodies ----------
let ids = 0;
function body(polys, vx = 0, vy = 0, w = 0, mu = .5) {
  let m = 0, x = 0, y = 0, I = 0;
  for (const q of polys) { const A = area(q.pts), c = centre(q.pts); m += A; x += c[0] * A; y += c[1] * A; }
  x /= m; y /= m;
  const shapes = polys.map(q => ({ id: q.id, l: q.pts.map(p => [p[0] - x, p[1] - y]) }));
  for (const s of shapes) for (let i = 0; i < s.l.length; i++) { const a = s.l[i], b = s.l[(i + 1) % s.l.length], k = a[0] * b[1] - b[0] * a[1]; I += k * (a[0] ** 2 + a[0] * b[0] + b[0] ** 2 + a[1] ** 2 + a[1] * b[1] + b[1] ** 2) / 12; }
  return { n: ids++, x, y, a: 0, vx, vy, w, im: 1 / m, ii: 1 / I, shapes, mu, part: R(.35, 1.5) };
}
const world = (b, l) => { const c = Math.cos(b.a), s = Math.sin(b.a); return l.map(p => [b.x + p[0] * c - p[1] * s, b.y + p[0] * s + p[1] * c]); };

function best(A, B) { let d = -1e9, e = 0; for (let i = 0; i < A.length; i++) { const a = A[i], b = A[(i + 1) % A.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; let m = 1e9; for (const q of B) m = Math.min(m, (q[0] - a[0]) * nx + (q[1] - a[1]) * ny); if (m > d) { d = m; e = i; } } return [d, e]; }
function touch(A, B) { // separating axes, then clip: up to two points
  const [da, ea] = best(A, B); if (da > 0) return null; const [db, eb] = best(B, A); if (db > 0) return null;
  const flip = db > da + .05, P = flip ? B : A, Q = flip ? A : B, e = flip ? eb : ea;
  const a = P[e], b = P[(e + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, nx = ty, ny = -tx;
  let k = 0, m = 1e9; for (let i = 0; i < Q.length; i++) { const c = Q[i], d = Q[(i + 1) % Q.length], l = Math.hypot(d[0] - c[0], d[1] - c[1]), dot = ((d[1] - c[1]) * nx - (d[0] - c[0]) * ny) / l; if (dot < m) { m = dot; k = i; } }
  let s = [Q[k], Q[(k + 1) % Q.length]];
  const clip = (s, x, y, c) => { const o = [], d0 = s[0][0] * x + s[0][1] * y - c, d1 = s[1][0] * x + s[1][1] * y - c; if (d0 <= 0) o.push(s[0]); if (d1 <= 0) o.push(s[1]); if (d0 * d1 < 0) { const t = d0 / (d0 - d1); o.push([s[0][0] + (s[1][0] - s[0][0]) * t, s[0][1] + (s[1][1] - s[0][1]) * t]); } return o; };
  s = clip(s, -tx, -ty, -(a[0] * tx + a[1] * ty)); if (s.length < 2) return null;
  s = clip(s, tx, ty, b[0] * tx + b[1] * ty); if (s.length < 2) return null;
  const pts = s.map(p => [p[0], p[1], (p[0] - a[0]) * nx + (p[1] - a[1]) * ny]).filter(p => p[2] < 0);
  return pts.length ? { nx: flip ? -nx : nx, ny: flip ? -ny : ny, pts } : null; // normal from A to B
}

function run(cols, tracks) {
  let bodies = cols.map(c => body(c.parts.map(p => { const id = tracks.length; const k = centre(p); tracks.push({ row: c.row, poly: p.map(q => [q[0] - k[0], q[1] - k[1]]), c: k, f: [] }); return { id, pts: p }; }), 0, 0, 0, .5));
  const crumbs = [], hits = [];
  const steps = Math.round(END / DT), every = Math.round(1 / FPS / DT);
  for (let n = 0; n <= steps; n++) {
    const t = n * DT;
    if (n % every === 0) for (const b of bodies) for (const s of b.shapes) { const w = world(b, s.l), k = centre(w); tracks[s.id].f.push(k[0], k[1], b.a); }
    // let go of the pieces once the column has been shaken
    for (const b of [...bodies]) if (b.shapes.length > 1 && (t > b.part || b.hit > 90)) {
      bodies.splice(bodies.indexOf(b), 1);
      for (const s of b.shapes) {
        const w = world(b, s.l), k = centre(w), rx = k[0] - b.x, ry = k[1] - b.y;
        const c = body([{ id: s.id, pts: w }], b.vx - b.w * ry + R(-9, 9), b.vy + b.w * rx + R(0, 16), b.w + R(-.5, .7), b.mu + R(-.1, .1));
        // keep the turn the piece already has: its track goes on from there
        c.shapes[0].l = s.l.map(p => { const q = [p[0], p[1]]; return q; }); const lc = centre(s.l); c.shapes[0].l = s.l.map(p => [p[0] - lc[0], p[1] - lc[1]]); c.a = b.a; c.x = k[0]; c.y = k[1];
        bodies.push(c);
        hits.push({ t, x: k[0], y: k[1], vx: b.vx, vy: b.vy, row: cols[0].row, s: 1 });
      }
    }
    const con = [], W = bodies.map(b => b.shapes.map(s => { const p = world(b, s.l); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return { p, x0, x1, y0, y1 }; }));
    bodies.forEach(b => { b.vx += GX * DT; b.vy += GY * DT; b.hit = 0; });
    for (let i = 0; i < bodies.length; i++) {
      const A = bodies[i];
      for (const s of W[i]) if (s.y0 < .5) for (const q of s.p) if (q[1] < HOAR) con.push({ A, B: null, nx: 0, ny: -1, p: q, d: q[1] - HOAR, mu: 0 });
      for (let j = i + 1; j < bodies.length; j++) for (const s of W[i]) for (const u of W[j]) if (s.x0 < u.x1 && u.x0 < s.x1 && s.y0 < u.y1 && u.y0 < s.y1) {
        const c = touch(s.p, u.p); if (c) for (const p of c.pts) con.push({ A, B: bodies[j], nx: c.nx, ny: c.ny, p, d: p[2], mu: .42 });
      }
    }
    for (const c of con) {
      const { A, B, nx, ny, p } = c; c.ax = p[0] - A.x; c.ay = p[1] - A.y; c.bx = B ? p[0] - B.x : 0; c.by = B ? p[1] - B.y : 0;
      const cn = (rx, ry, x, y) => rx * y - ry * x;
      c.kn = 1 / (A.im + cn(c.ax, c.ay, nx, ny) ** 2 * A.ii + (B ? B.im + cn(c.bx, c.by, nx, ny) ** 2 * B.ii : 0));
      c.kt = 1 / (A.im + cn(c.ax, c.ay, -ny, nx) ** 2 * A.ii + (B ? B.im + cn(c.bx, c.by, -ny, nx) ** 2 * B.ii : 0));
      c.jn = c.jt = 0; c.bias = Math.min(60, Math.max(0, -c.d - .12) * .12 / DT);
      // crushed frost holds a little at first, then hardly at all; no two blocks slide alike
      if (!B) { const far = Math.min(1, Math.abs(A.vx) / 90); c.mu = .54 * (1 - far) + far * A.mu; }
    }
    for (let it = 0; it < 14; it++) for (const c of con) {
      const { A, B, nx, ny } = c;
      const rel = () => [(B ? B.vx - B.w * c.by : 0) - A.vx + A.w * c.ay, (B ? B.vy + B.w * c.bx : 0) - A.vy - A.w * c.ax];
      const push = (x, y) => { A.vx -= x * A.im; A.vy -= y * A.im; A.w -= (c.ax * y - c.ay * x) * A.ii; if (B) { B.vx += x * B.im; B.vy += y * B.im; B.w += (c.bx * y - c.by * x) * B.ii; } };
      let v = rel(), j = (-(v[0] * nx + v[1] * ny) + c.bias) * c.kn, o = c.jn; c.jn = Math.max(0, o + j); j = c.jn - o; push(nx * j, ny * j);
      v = rel(); j = (v[0] * ny - v[1] * nx) * c.kt; o = c.jt; const m = c.mu * c.jn; c.jt = Math.max(-m, Math.min(m, o + j)); j = c.jt - o; push(-ny * j, nx * j);
    }
    for (const c of con) if (c.B) { const k = c.jn * Math.max(c.A.im, c.B.im); if (k > 22 && rnd() < .035) hits.push({ t, x: c.p[0], y: c.p[1], vx: (c.A.vx + c.B.vx) / 2, vy: (c.A.vy + c.B.vy) / 2, row: cols[0].row, s: Math.min(1, k / 80) }); c.A.hit = Math.max(c.A.hit, k); c.B.hit = Math.max(c.B.hit, k); }
    for (const b of bodies) { // the bed is not quite smooth: a fast block jumps and starts to turn
      const v = b.vx; if (v > 60 && b.y < 60 && rnd() < DT * 3.4) { b.vy += R(.1, .28) * v; b.w += R(-.5, 1) * Math.min(3.6, .4 + v / 80); b.hit = Math.max(b.hit, 60); if (rnd() < .5) hits.push({ t, x: b.x, y: 3, vx: b.vx, vy: b.vy + 20, row: cols[0].row, s: .6 }); }
    }
    for (const b of bodies) { b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.w * DT; b.w *= 1 - .25 * DT; }
  }
  return hits;
}

const tracks = [], hits = []; const ROWS = 3;
for (let row = 0; row < ROWS; row++) { seed = 911 + row * 7919 + 5; const c = columns(row); // the lower part runs away from the upper part, so gaps open
  const mu = c.map((q, i) => .52 - .42 * Math.min(1, i / 6) + R(-.1, .12)); const h = run(c.map((q, i) => (q.mu = mu[i], q)), tracks); hits.push(...h); }
const frames = tracks[0].f.length / 3, bin = new Int16Array(tracks.length * frames * 3), cl = v => Math.max(-32000, Math.min(32000, Math.round(v)));
tracks.forEach((t, i) => { for (let f = 0; f < frames; f++) { bin[(i * frames + f) * 3] = cl(t.f[f * 3] * 16); bin[(i * frames + f) * 3 + 1] = cl(t.f[f * 3 + 1] * 16); bin[(i * frames + f) * 3 + 2] = cl(t.f[f * 3 + 2] * 1000); } });
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
hits.sort((a, b) => a.t - b.t); const keep = hits.length > 420 ? hits.filter((_, i) => i % Math.ceil(hits.length / 420) === 0) : hits;
writeFileSync(new URL("../img/slide.bin", import.meta.url), Buffer.from(bin.buffer));
writeFileSync(new URL("../img/slide.json", import.meta.url), JSON.stringify({ fps: FPS, frames, rows: ROWS, blocks: tracks.map(t => [t.row, t.poly.flat().map(r1)]), hits: keep.map(h => [r2(h.t), r1(h.x), r1(h.y), Math.round(h.vx), Math.round(h.vy), h.row, r2(h.s)]) }));
console.log(tracks.length, "blocks", frames, "frames", hits.length, "hits", keep.length, "kept", bin.byteLength, "bytes");
const turned = tracks.filter(t => Math.abs(t.f[t.f.length - 1]) > .5).length; console.log("turned over", turned, "still on screen at the end", tracks.filter(t => t.f[t.f.length - 3] < 420).length);
