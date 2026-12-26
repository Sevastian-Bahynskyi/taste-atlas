// The column test. Three pits on one slope: the slab breaks right across, only under the shovel, or not at all.
import { SLAB, HOAR, LAYERS } from "./winter.js";
import { Mesh, piece, swell } from "./shapes.js";
import { ease, clamp, mix } from "./camera.js";

const TOP = SLAB + HOAR, APART = 230, HALF = 45, DEEP = 30, FLOOR = -26, STEEP = .5, AWAY = 270;
const PITS = [{ at: 13, reach: 120 }, { at: 17, reach: 27 }, { at: 99, reach: 0 }];
const UP = [0, 1, 0], OUT = [0, 0, 1], SUN = (v => { const l = Math.hypot(...v); return v.map(q => q / l); })([-.62, .62, .48]);
const WALL = 1, SHOVEL = 5, SHIFT = -4000;    // the wall is moved in from far away, so that a crack in a column never runs on in it
const x0 = i => i * APART, blade = i => x0(i) - 30;

export class Column {
  constructor(snow) {
    const still = new Mesh(), move = new Mesh(), quad = (a, b, c, d, f) => move.quad(...[a, b, c, d].map(p => [p[0] + SHIFT, p[1], p[2]]), f, [1, 1, 1, 1], WALL);
    // the wall of the pit, with a bay cut round every column
    const wall = (a, b, z) => { for (let x = a; x < b; x += 40) { const e = Math.min(b, x + 40); quad([x, FLOOR - 60, z], [e, FLOOR - 60, z], [e, TOP, z], [x, TOP, z], OUT); } };
    const roof = (a, b, z) => quad([a, TOP, z], [b, TOP, z], [b, TOP, -1500], [a, TOP, -1500], UP);
    const side = (x, dir) => quad([x, FLOOR - 60, -DEEP - 5], [x, FLOOR - 60, 0], [x, TOP, 0], [x, TOP, -DEEP - 5], [dir, 0, 0]);
    let from = -1500;
    for (let i = 0; i < 3; i++) { const l = x0(i) - 72, r = x0(i) + 68; wall(from, l, 0); roof(from, l, 0); side(l, 1); wall(l, r, -DEEP - 5); roof(l, r, -DEEP - 5); side(r, -1); from = r; }
    wall(from, 2000, 0); roof(from, 2000, 0);
    // the old snow every column stands on, and the trodden floor in front
    for (let i = 0; i < 3; i++) {
      const l = x0(i) - HALF - 3, r = x0(i) + HALF + 3, z = -DEEP - 5;
      still.quad([l, FLOOR - 60, 0], [r, FLOOR - 60, 0], [r, HOAR, 0], [l, HOAR, 0], OUT); still.quad([l, HOAR - .1, z], [r, HOAR - .1, z], [r, HOAR - .1, 0], [l, HOAR - .1, 0], UP);
      still.quad([l, FLOOR - 60, z], [l, FLOOR - 60, 0], [l, HOAR, 0], [l, HOAR, z], [-1, 0, 0]); still.quad([r, FLOOR - 60, 0], [r, FLOOR - 60, z], [r, HOAR, z], [r, HOAR, 0], [1, 0, 0]);
      piece(move, [[x0(i) - HALF, HOAR], [x0(i) + HALF, HOAR], [x0(i) + HALF, TOP], [x0(i) - HALF, TOP]], -DEEP, 0, 2 + i, 7, .25);
    }
    for (let x = -1500; x < 2000; x += 100) still.quad([x, FLOOR, -60], [x + 100, FLOOR, -60], [x + 100, FLOOR, AWAY * .97], [x, FLOOR, AWAY * .97], UP, [4, 4, 4, 4]);
    shovel(move);
    this.still = snow.mesh(still); this.moving = snow.mesh(move); this.bodies = snow.bodies(SHOVEL + 1); this.cloud = new Float32Array(8 * 90);
    this.pit = 0; this.taps = 0; this.puffs = []; this.last = -9; this.broke = null; this.pan = null; this.quiet = false;
  }
  get done() { return this.broke !== null || this.taps >= 30; }
  // one tap. Returns true when something gave way
  tap(now) {
    if (this.done || this.pan) return false;
    this.taps++; this.last = now; const hard = this.taps > 20 ? 2 : this.taps > 10 ? 1 : 0, b = blade(this.pit);
    for (let i = 0; i < 4 + hard * 3; i++) { const s = Math.random() < .5 ? -1 : 1; this.puff(now, b + s * 13, TOP + 1, -4 - Math.random() * 22, s * (10 + 16 * hard) * Math.random(), 8 + 14 * hard * Math.random(), 5 + 5 * hard); }
    if (this.taps !== PITS[this.pit].at) return false;
    this.broke = now;
    for (let i = 0; i < (this.pit ? 7 : 26); i++) this.puff(now + i * (this.pit ? 9 : 14), b - 13 + i * (this.pit ? 4 : 3.7), 0, 2, 0, 5 + 8 * Math.random(), 6 + 5 * Math.random());
    return true;
  }
  puff(t, x, y, z, vx, vy, size) { this.puffs.push({ t, x, y, z, vx, vy, size, pic: Math.floor(Math.random() * 4), rot: Math.random() * 6 }); if (this.puffs.length > 90) this.puffs.shift(); }
  go(i, now) { this.pan = { from: this.pit, now }; this.pit = i; this.taps = 0; this.broke = null; this.puffs = []; if (this.quiet) this.pan = null; }
  // is anything still moving?
  busy(now) { return this.pan || now - this.last < 700 || (this.broke !== null && now - this.broke < 2600) || this.puffs.some(p => now - p.t < 1900); }

  // the camera follows the box the page leaves for it
  view(box, now) {
    let cx = x0(this.pit); if (this.pan) { const t = (now - this.pan.now) / 1300; if (t >= 1) this.pan = null; else cx = mix(x0(this.pan.from), cx, ease(clamp(t))); }
    const scale = Math.min(box.width / 116, box.height / 128), at = [cx, 22];
    return { scale, turn: 0, at, to: [box.left + box.width / 2, box.top + box.height * .60], eye: [cx + 34, TOP + 48], away: AWAY, sun: [box.left + box.width * .2, box.top - 200] };
  }
  state(now) {
    const d = this.bodies.data; d.fill(0); const put = (id, home, x, y, turn, yaw, drift, whole = 0) => d.set([x, y, turn, whole, ...home, yaw, 0, 0, drift, 1], id * 12);
    put(WALL, [SHIFT, 0, 0], 0, 0, 0, 0, 0);
    const since = this.quiet ? 9 : this.broke === null ? -1 : (now - this.broke) / 1000, wide = this.pit === 0 && since > 0;
    for (let i = 0; i < 3; i++) { let slip = 0; if (i === 0) slip = this.pit > 0 ? 1 : wide ? clamp((since - .28) / 1.1) : 0; const s = 1 - (1 - slip) ** 2.4; put(2 + i, [x0(i), TOP / 2, -DEEP / 2], x0(i), TOP / 2 - .25 * s, 0, .05 * s, 11 * s); }
    const t = this.quiet ? 9 : (now - this.last) / 1000, hard = this.taps > 20 ? 2 : this.taps > 10 ? 1 : 0, dip = t < 1 ? Math.exp(-t * 11) * Math.cos(t * 26) * (.8 + hard * .9) : 0;
    const ride = wide ? 11 * (1 - (1 - clamp((since - .28) / 1.1)) ** 2.4) : 0, here = this.pan && now - this.pan.now < 450 ? this.pan.from : this.pit;
    put(SHOVEL, [0, 0, 0], blade(here), TOP + swell(blade(here)) + 1.6 - Math.min(1.1, this.taps * .06) - dip, 0, 0, ride, 1);
    const reach = this.broke === null ? -99 : Math.min(PITS[this.pit].reach, since * 340);
    let n = 0; const c = this.cloud;
    for (const p of this.puffs) { const a = (now - p.t) / 1900; if (a <= 0 || a >= 1) continue; const k = 1 - Math.exp(-a * 4); c.set([p.x + p.vx * k, p.y + p.vy * k - p.z * STEEP, p.z, p.size * (.4 + 1.5 * Math.sqrt(a)), .8 * (1 - a) ** 1.4, p.rot + a, p.pic, .1], n); n += 8; }
    return { meshes: [this.still, this.moving], bodies: this.bodies, puffs: c.subarray(0, n), crack: [blade(this.pit), reach, 0], gap: 1, shear: STEEP, near: .16, shadow: true, cut: -1000, tops: LAYERS.map(l => this.pit === 2 && l.id === "hoar" ? SLAB + HOAR : l.top) };
  }
  light(snow) { snow.light([x0(this.pit) - 5, 20, 0], [190, 150, 190], SUN); }
}

// The shovel. Its shaft runs in one straight line from a socket on the blade up to a D-shaped grip. Edge 2 is yellow, 3 is dark
const LEAN = .27, shaftY = z => 1.6 + (z + 13) * LEAN;
function shovel(m) {
  const id = SHOVEL, N = 26, M = 22, sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], one = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  // the blade: shoulders at the back, sides a little hollow, a round tip, a bent foot rest, and a rib that swells into the socket
  const blade = (u, v) => {
    const a = Math.abs(u), back = -.2 - 3.2 * Math.max(0, a - .45) ** 2 * 3.3, tip = -31 + 8.5 * a ** 2.6, z = tip + (back - tip) * v, x = u * (11.4 + .9 * Math.sin(Math.min(1, v * 1.25) * Math.PI) - .5 * v);
    const rib = clamp((z + 25) / 15) ** 1.6, wide = .13 + .05 * rib, foot = Math.max(0, (v - .93) / .07);
    return [x, 1.9 * a ** 2.4 + (shaftY(Math.max(z, -13)) + .5) * rib * Math.exp(-((u / wide) ** 2)) + .55 * foot * (1 - .6 * a) + .5 * (1 - v) ** 3, z];
  };
  const point = (i, j) => { const u = i / N * 2 - 1, v = j / M, e = .01, n = one(cross(sub(blade(u, v + e), blade(u, v - e)), sub(blade(u + e, v), blade(u - e, v)))); return [blade(u, v), n[1] < 0 ? n.map(q => -q) : n]; };
  const put = q => m.put(q[0], q[1], 2, id);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = point(i, j), b = point(i + 1, j), c = point(i + 1, j + 1), d = point(i, j + 1); [a, b, c, a, c, d].forEach(put); }
  // the edge that shows how thick the metal is
  const rim = [...Array(N + 1)].map((_, i) => [i / N * 2 - 1, 1]).concat([...Array(M + 1)].map((_, j) => [1, 1 - j / M]), [...Array(M + 1)].map((_, j) => [-1, j / M])).map(([u, v]) => blade(u, v));
  for (let i = 0; i < rim.length - 1; i++) { const a = rim[i], b = rim[i + 1]; if (Math.hypot(...sub(a, b)) > 4) continue; m.quad([a[0], a[1] - .55, a[2]], [b[0], b[1] - .55, b[2]], b, a, [0, .35, .94], [2, 2, 2, 2], id); }
  // round bars, joined smoothly along a line of points
  const bar = (pts, r, k, caps) => {
    const n = 14, rings = pts.map((p, i) => { const w = one(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), side = one(cross(w, Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), up = cross(side, w), R = Array.isArray(r) ? r[i] : r; return [...Array(n + 1)].map((_, q) => { const t = q / n * 2 * Math.PI, f = side.map((v, j) => v * Math.cos(t) + up[j] * Math.sin(t)); return [p.map((v, j) => v + f[j] * R), f]; }); });
    const go = q => m.put(q[0], q[1], k, id);
    for (let i = 0; i < rings.length - 1; i++) for (let q = 0; q < n; q++) [rings[i][q], rings[i][q + 1], rings[i + 1][q + 1], rings[i][q], rings[i + 1][q + 1], rings[i + 1][q]].forEach(go);
    if (caps) for (const e of [0, pts.length - 1]) { const w = one(sub(pts[e], pts[e ? e - 1 : 1])); for (let q = 0; q < n; q++) [[pts[e], w], [rings[e][q][0], w], [rings[e][q + 1][0], w]].forEach(go); }
  };
  const on = (z, x = 0) => [x, shaftY(z), z];
  bar([on(-13), on(-6), on(3), on(5.5)], [1.1, 1.75, 1.75, 1.6], 2, true);     // socket
  bar([on(4), on(36)], 1.3, 3, false);                                         // shaft
  bar([on(34), on(37)], 1.65, 2, true);                                        // collar
  bar([on(36.6), on(38.2, -2.6), on(40.6, -4.9), on(44.5, -5.6)], 1.05, 2, true); bar([on(36.6), on(38.2, 2.6), on(40.6, 4.9), on(44.5, 5.6)], 1.05, 2, true);
  bar([on(44.5, -6.4), on(44.5, 6.4)], 1.35, 3, true);                         // the bar you hold
}
