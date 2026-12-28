// The slope and its slide. state(T) gives the whole picture for a moment T in seconds, so the slide runs backwards as well as forwards.
import { SLOPE, SLAB, HOAR } from "./winter.js";
import { Mesh, standing, skin, piece, lump, ROW } from "./shapes.js";
import { picture } from "./snow.js";

export const TURN = SLOPE * Math.PI / 180, STAND = 150;
export const END = 8;                       // the dust has settled
const GO = .95, PACE = .8, RUN = 1000;      // the slab starts to move; seconds of slide per second shown; crack speed on screen
const G = 981, GX = G * Math.sin(TURN), GY = -G * Math.cos(TURN), UPX = -Math.sin(TURN), UPY = Math.cos(TURN);
let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + (b - a) * rnd();
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Slope {
  async load(snow) {
    const at = n => new URL(`../img/${n}`, import.meta.url);
    const [j, bin] = await Promise.all([fetch(at("slide.json")).then(r => r.json()), fetch(at("slide.bin")).then(r => r.arrayBuffer())]);
    this.path = new Int16Array(bin); this.frames = j.frames; this.fps = j.fps;
    const m = new Mesh();
    this.blocks = j.blocks.map(([row, flat], i) => {
      const o = i * j.frames * 3, x = this.path[o] / 16, y = this.path[o + 1] / 16, poly = []; for (let k = 0; k < flat.length; k += 2) poly.push([flat[k] + x, flat[k + 1] + y]);
      const z1 = -row * ROW + (row ? R(-6, 6) : 0), z0 = -(row + 1) * ROW + R(-2, 2); piece(m, poly, z0, z1, i + 1, row ? 8 : 3.2);
      return { o, x, y, z: (z0 + z1) / 2, row, yaw: R(-.5, .5), out: row ? R(-8, 8) : R(-2, 16), open: R(0, .35) };
    });
    this.lumps = []; this.puffs = [];
    for (const [t, x, y, vx, vy, row, s] of j.hits) {
      const z = -row * ROW - R(0, ROW * .7) + (row ? 0 : 6);
      for (let k = 0; k < (row ? 1 : 2); k++) this.lumps.push({ t: t + R(0, .1), x: x + R(-9, 9), y: Math.max(3, y + R(-6, 6)), z: z + R(-14, 14), vx: vx * R(.5, 1.05) + R(-30, 30), vy: vy * .4 + R(20, 150), r: R(.7, 1) * (1 + 3.4 * rnd() ** 2.2), stay: rnd() < .45, spin: R(-9, 9), yaw: R(0, 6) });
      this.puffs.push({ t, x, y, z: z + 4, vx: vx * R(.35, .8), vy: R(5, 45), r0: R(4, 9), r1: R(26, 58) * (.6 + s * .6), a: R(.3, .75), life: R(1., 2.3), pic: Math.floor(R(0, 4)), rot: R(0, 6), w: R(-.5, .5), cool: R(0, .3) });
    }
    // crumbs from the crown and from every crack that opens near it
    for (let i = 0; i < 230; i++) { const t = .12 + 1.7 * rnd(), back = rnd() < .45, x0 = back ? 0 : R(0, 230), x = x0 + (back ? R(1, 6) : 48 * t * t), y = R(3, 60), z = R(-150, 5), v = 95 * t; this.lumps.push({ t, x, y, z, vx: v * R(.3, 1) + R(0, 30), vy: R(-10, 50), r: .7 + 4 * rnd() ** 2.6, stay: rnd() < .62, spin: R(-9, 9), yaw: R(0, 6) }); if (i % 3 === 0) this.puffs.push({ t, x, y: y * .7, z: z + 5, vx: v * R(.4, 1), vy: R(4, 26), r0: R(3, 8), r1: R(18, 44), a: R(.35, .8), life: R(1, 2.4), pic: i % 4, rot: R(0, 6), w: R(-.5, .5), cool: R(0, .3) }); }
    // breath along the crack, then the cloud that travels with the slab and hangs behind it
    for (let i = 0; i < 46; i++) { const x = R(2, 460); this.puffs.push({ t: (Math.abs(x - STAND) / RUN - GO) * PACE, x, y: 1, z: R(1, 5), vx: R(4, 26), vy: R(2, 12), r0: 1.5, r1: R(6, 13), a: R(.35, .8), life: R(.7, 1.3), pic: i % 4, rot: R(0, 6), w: R(-1, 1), cool: .1 }); }
    for (let i = 0; i < 90; i++) { const t = R(.5, 3.3), x = R(-5, 260) + 45 * t * t; this.puffs.push({ t, x, y: R(2, 40), z: R(-150, 14), vx: R(60, 220), vy: R(8, 42), r0: R(8, 16), r1: R(45, 96), a: R(.35, .75), life: R(1.7, 3.4), pic: i % 4, rot: R(0, 6), w: R(-.35, .35), cool: R(.05, .4) }); }
    this.puffs.sort((a, b) => a.z - b.z);
    const first = this.blocks.length + 1; this.lumps.forEach((l, i) => l.home = lump(m, first + i, i % 97 + 1));
    this.ground = snow.mesh(standing()); this.ground.face = 6; this.pieces = snow.mesh(m); this.whole = snow.mesh(skin()); this.whole.skin = true; this.bodies = snow.bodies(first + this.lumps.length);
    this.cloud = new Float32Array(this.puffs.length * 8);
  }

  // where every piece is at moment T
  set(T) {
    if (this.now === T) return; this.now = T; const d = this.bodies.data, s = Math.max(0, (T - GO) * PACE), f = Math.min(this.frames - 1.001, s * this.fps), i = Math.floor(f), u = f - i, P = this.path;
    this.blocks.forEach((b, n) => {
      const q = (n + 1) * 12, k = b.o + i * 3, at = j => { const p0 = P[Math.max(b.o, k - 3) + j], p1 = P[k + j], p2 = P[k + 3 + j], p3 = P[Math.min(b.o + (this.frames - 1) * 3, k + 6) + j]; return p1 + .5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); };
      const x = at(0) / 16, y = at(1) / 16, a = at(2) / 1000, far = step(4, 200, x - b.x), cracked = step(.30 + b.open, .78 + b.open, T - Math.abs(b.x - STAND) / RUN);
      d[q] = x; d[q + 1] = y; d[q + 2] = a; d[q + 3] = Math.max(cracked * .42, step(1, 26, x - b.x + Math.abs(a) * 40));
      d[q + 4] = b.x; d[q + 5] = b.y; d[q + 6] = b.z; d[q + 7] = b.yaw * far * (.35 + Math.min(1, Math.abs(a)));
      d[q + 8] = 0; d[q + 9] = 0; d[q + 10] = b.out * far; d[q + 11] = i > this.frames - 3 ? 0 : 1;
    });
    this.lumps.forEach((l, n) => {
      const q = (this.blocks.length + 1 + n) * 12; let t = s - l.t, x = l.x, y = l.y, spin = 0, size = 0;
      if (t > 0 && s > 0) { // fly, hop once, then slide: some catch on the bed and stay
        size = l.r * Math.min(1, t * 12); const floor = l.r * .55, land = (-l.vy - Math.sqrt(l.vy * l.vy - 2 * GY * (l.y - floor))) / GY, a = Math.min(t, land);
        x += l.vx * a + GX * a * a / 2; y += l.vy * a + GY * a * a / 2; spin = l.spin * a; t -= a;
        if (t > 0) { let v = (l.vx + GX * land) * .5; const up = Math.min(130, -(l.vy + GY * land) * .28), hop = 2 * up / -GY, h = Math.min(t, hop); x += v * h + GX * h * h / 2; y = floor + up * h + GY * h * h / 2; spin += l.spin * h * .8; t -= h; v = (v + GX * hop) * .7;
          if (t > 0) { y = floor; const slow = l.stay ? -(120 + 190 * (l.yaw / 6)) : 190, e = l.stay ? Math.min(t, v / -slow) : t; x += v * e + slow * e * e / 2; spin += (v * e + slow * e * e / 2) / (l.r * 6); } }
        if (x < 1.5) x = 1.5;
      }
      d[q] = x; d[q + 1] = y; d[q + 2] = -spin; d[q + 3] = 1; d.set(l.home, q + 4); d[q + 7] = l.yaw; d[q + 8] = 0; d[q + 9] = 0; d[q + 10] = l.z - l.home[2]; d[q + 11] = size;
    });
    let n = 0; const c = this.cloud, now = (T - GO) * PACE;
    for (const p of this.puffs) {
      const t = (now - p.t) / PACE; if (t <= 0 || t >= p.life * 1.5 || T <= 0) continue; const g = t / (p.life * 1.5), k = 1 - Math.exp(-t * 1.5), rise = p.vy * k / 1.1;
      c[n] = p.x + p.vx * k / 1.5 + UPX * rise + GX * .03 * t * t; c[n + 1] = Math.max(1, p.y + UPY * rise - 6 * g * g * 5); c[n + 2] = p.z; c[n + 3] = p.r0 + (p.r1 - p.r0) * Math.sqrt(g);
      c[n + 4] = p.a * Math.min(1, t * 7) * (1 - g) ** 1.5; c[n + 5] = p.rot + p.w * t; c[n + 6] = p.pic; c[n + 7] = p.cool + g * .15; n += 8;
    }
    this.live = c.subarray(0, n);
  }

  state(T) {
    this.set(T); const gone = T > GO + (this.frames / this.fps) / PACE;
    return { meshes: T <= 0 ? [this.ground, this.whole] : T < .8 ? [this.ground, this.whole, this.pieces] : [this.ground, this.pieces], bodies: this.bodies, lumps: this.blocks.length + 1, puffs: this.live, crack: T > 0 ? [STAND, T * RUN, HOAR] : [STAND, -99, 0], dim: step(3.6, 6.4, T), shadow: true, gone };
  }
}

// the whole pit in one look, turned to its true angle
export function overview(w, h) {
  const tall = h > w * 1.1, scale = h / (tall ? 232 : 236), along = w / Math.cos(TURN) / scale, at = [along * (tall ? .39 : .36), SLAB / 2];
  return { scale, turn: TURN, at, to: [w * .5, h * (tall ? .40 : .47)], eye: [at[0] + along * .02, SLAB + 40], away: 430, sun: [w * (tall ? .93 : .80), h * (tall ? .10 : .13)] };
}

// where the carved name stands on the slab, and how it is drawn there: two lines on a phone, one on a wide screen
// The first letter of each line also as an outline (from the font, 2000 units high), for the walk past it at life size.
const W = [308, 0, 4, 1480, 398, 1480, 596, 426, 816, 1480, 1240, 1480, 1447, 409, 1658, 1480, 2024, 1480, 1720, 0, 1212, 0, 1024, 958, 816, 0], L = [88, 0, 88, 1480, 480, 1480, 480, 346, 1032, 346, 1032, 0];
export function carve(snow, w, h, view) {
  const tall = h > w * 1.1, along = w / Math.cos(TURN) / view.scale, lines = tall ? ["WEAK", "LAYER"] : ["WEAK LAYER"];
  const box = { x: tall ? along * .055 : Math.max(along * .062, view.at[0] - 150), w: tall ? along * .67 : Math.min(along * .68, 330), h: tall ? 56 : 47, on: 1 }, wide = tall ? 1024 : 2048, edges = [];
  snow.title((x, cw, ch) => {
    const line = ch / lines.length; x.font = `900 condensed ${line * 1.3}px "Weak Layer Sans", Arial, sans-serif`; x.textBaseline = "alphabetic";
    lines.forEach((l, i) => { const m = x.measureText(l); x.save();
      const unit = line * 1.3 / 2000, kx = unit * .99 * box.w / m.width, ky = unit * line * .9 / m.actualBoundingBoxAscent * box.h / ch, foot = SLAB + HOAR - (SLAB - box.h) / 2 - box.h / ch * line * (i + .95), g = i ? L : W;
      for (let k = 0; k < g.length; k += 2) { const n = (k + 2) % g.length; edges.push(box.x + g[k] * kx, foot + g[k + 1] * ky, box.x + g[n] * kx, foot + g[n + 1] * ky); } if (!i) box.end = 2060 * kx / box.w;
      x.translate(0, line * (i + .95)); x.scale(cw / m.width * .99, line * .9 / m.actualBoundingBoxAscent); x.fillText(l, 0, 0); x.restore(); });
  }, wide, Math.round(wide * box.h / box.w));
  box.edges = new Float32Array(edges);
  return box;
}
