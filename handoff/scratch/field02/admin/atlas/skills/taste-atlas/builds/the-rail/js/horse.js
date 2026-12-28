// The rig: one horse and one jockey, drawn from bones at any moment of the stride.
//
// Units are centimetres. x runs forward (to the right), y runs up, the ground is y = 0.
// A stride is one turn of `p` from 0 to 1. It starts when the first hind foot lands:
//   0.00 far hind   0.13 near hind   0.31 far fore   0.45 near fore (the leading leg)
//   0.65 to 1.00 no foot on the ground, all four gathered under the belly
// That is a transverse gallop on the right lead. Nothing here is traced from a picture.

const { sin, cos, PI, hypot, atan2, acos, max, min } = Math;
const rad = PI / 180, TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const wave = (p, peak) => cos((p - peak) * TAU);           // 1 at `peak`, -1 half a stride later
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const down = (a) => [sin(a * rad), -cos(a * rad)];          // 0 hangs straight down, + swings forward
const front = (a) => [cos(a * rad), sin(a * rad)];          // the normal that points to the front of a leg
const turn = ([x, y], a) => { const c = cos(a * rad), s = sin(a * rad); return [x * c - y * s, x * s + y * c]; };

// ── splines ───────────────────────────────────────────────────────────────────

// A closed curve through keys [u, v0, v1…] on the circle 0..1, smooth in value and slope.
function loop(keys) {
  const n = keys.length, w = keys[0].length - 1;
  const at = (i) => { const k = keys[mod(i, n)], t = Math.floor(i / n); return [k[0] + t, k]; };
  return (u) => {
    u = mod(u - keys[0][0], 1) + keys[0][0];
    let i = 0; while (i < n - 1 && keys[i + 1][0] <= u) i++;
    const [t0, a] = at(i - 1), [t1, b] = at(i), [t2, c] = at(i + 1), [t3, d] = at(i + 2);
    const h = t2 - t1, s = (u - t1) / h, out = [];
    for (let j = 1; j <= w; j++) {
      const m1 = ((c[j] - a[j]) / (t2 - t0)) * h, m2 = ((d[j] - b[j]) / (t3 - t1)) * h;
      const s2 = s * s, s3 = s2 * s;
      out.push((2 * s3 - 3 * s2 + 1) * b[j] + (s3 - 2 * s2 + s) * m1 + (3 * s2 - 2 * s3) * c[j] + (s3 - s2) * m2);
    }
    return out;
  };
}

// A smooth outline through points. A point written [x, y, 1] is a corner.
function outline(pts, closed = true) {
  const n = pts.length, f = (v) => Math.round(v * 10) / 10;
  let d = `M${f(pts[0][0])} ${f(-pts[0][1])}`;
  const tan = (i) => {
    const a = pts[mod(i - 1, n)], b = pts[mod(i, n)], c = pts[mod(i + 1, n)];
    if (b[2] || (!closed && (i <= 0 || i >= n - 1))) return [0, 0];
    const l1 = hypot(b[0] - a[0], b[1] - a[1]) ** 0.5 || 1e-3, l2 = hypot(c[0] - b[0], c[1] - b[1]) ** 0.5 || 1e-3;
    const k = (q) => ((b[q] - a[q]) / l1 - (c[q] - a[q]) / (l1 + l2) + (c[q] - b[q]) / l2);
    return [k(0), k(1)];
  };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = pts[i], b = pts[mod(i + 1, n)], l = hypot(b[0] - a[0], b[1] - a[1]) ** 0.5, m1 = tan(i), m2 = tan(i + 1);
    d += `C${f(a[0] + m1[0] * l / 3)} ${f(-a[1] - m1[1] * l / 3)} ${f(b[0] - m2[0] * l / 3)} ${f(-b[1] + m2[1] * l / 3)} ${f(b[0])} ${f(-b[1])}`;
  }
  return closed ? d + "Z" : d;
}

// ── the trunk ─────────────────────────────────────────────────────────────────

const STANCE = 0.2;                                         // how long one foot stays down
const LAND = { farHind: 0, nearHind: 0.13, farFore: 0.31, nearFore: 0.45 };

const HIP = [-56, 127], LOIN = [-34, 150], BLADE = [44, 151];   // standing positions
const MID = [0, 128];

function trunk(p) {
  const pitch = 3.6 * wave(p, 0.12);                        // the front lifts while the hind feet push
  const lift = -9 + 3.2 * wave(p, 0.86);                    // highest while flying
  const tuck = 9 * wave(p, 0.93) + 1;                       // the pelvis swings under, then opens
  const body = (q) => add(add(turn([q[0] - MID[0], q[1] - MID[1]], pitch), MID), [0, lift]);
  const rump = (q) => body(add(turn([q[0] - LOIN[0], q[1] - LOIN[1]], tuck), LOIN));
  return { body, rump, pitch, tuck, hip: rump(HIP), blade: body(BLADE) };
}

// ── the legs ──────────────────────────────────────────────────────────────────

const HIND = { femur: 37, tibia: 50, cannon: 39, pastern: 13 };
const FORE = { blade: 39, arm: 30, forearm: 42, cannon: 31, pastern: 13 };
const FLAT = 40;                                            // the hoof angle that puts the sole on the ground

// Two bones from a to c. `side` picks which way the joint bends. Returns both angles.
function reach(a, c, l1, l2, side) {
  const dx = c[0] - a[0], dy = c[1] - a[1], D = min(hypot(dx, dy), (l1 + l2) * 0.9995), base = atan2(dx, -dy);
  const k = acos(max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))) * side;
  const j = [a[0] + l1 * sin(base + k), a[1] - l1 * cos(base + k)];
  return [(base + k) / rad, atan2(c[0] - j[0], -(c[1] - j[1])) / rad];
}

// While a foot is down it is fixed to the ground and the body passes over it, so the joints are solved
// from the foot. In the air they follow written poses. Both go into one closed curve per leg.
function hindKeys(land) {
  const keys = [], from = 62, to = -80;
  for (const s of [0, 0.25, 0.5, 0.75, 1]) {
    const u = s * STANCE, t = trunk(land + u);
    const past = [58, 74, 78, 56, 14][s * 4], can = [34, 20, 3, -16, -37][s * 4], hoof = [FLAT + 4, FLAT, FLAT, FLAT - 6, FLAT - 42][s * 4];
    const up = s === 1 ? 14 : 7;
    let q = [HIP[0] + from + (to - from) * s, up];
    q = add(q, down(past), -HIND.pastern); q = add(q, down(can), -HIND.cannon);
    const [femur, tibia] = reach(t.hip, q, HIND.femur, HIND.tibia, 1);
    keys.push([u, femur, tibia, can, past, hoof]);
  }
  //         u     femur tibia cannon pastern hoof
  keys.push([0.29,  6, -66, -70, -70, -80]);
  keys.push([0.40, 14, -84, -62, -112, -128]);
  keys.push([0.54, 40, -80, -10, -70, -84]);
  keys.push([0.68, 64, -58, 24, -14, -22]);
  keys.push([0.82, 78, -20, 44, 34, 24]);
  keys.push([0.92, 76, 0, 44, 52, 44]);
  return loop(keys);
}

function foreKeys(land) {
  const keys = [], from = 74, to = -72;
  for (const s of [0, 0.25, 0.5, 0.75, 1]) {
    const u = s * STANCE, t = trunk(land + u);
    const blade = [50, 47, 42, 36, 30][s * 4], past = [50, 72, 80, 60, 8][s * 4], hoof = [FLAT + 4, FLAT, FLAT, FLAT - 6, FLAT - 46][s * 4];
    const up = s === 1 ? 14 : 7;
    let q = [BLADE[0] + from + (to - from) * s, up];
    q = add(q, down(past), -FORE.pastern);
    const sh = add(t.blade, down(blade), FORE.blade);
    const [arm, leg] = reach(sh, q, FORE.arm, FORE.forearm + FORE.cannon, -1);
    keys.push([u, blade, arm, leg, leg, past, hoof]);
  }
  //         u    blade arm forearm cannon pastern hoof
  keys.push([0.29, 30, -58, -42, -76, -78, -92]);
  keys.push([0.40, 35, -56, -10, -106, -132, -146]);
  keys.push([0.52, 43, -46, 34, -98, -138, -152]);
  keys.push([0.66, 52, -30, 66, -44, -84, -98]);
  keys.push([0.80, 58, -20, 66, 22, -8, -18]);
  keys.push([0.91, 56, -22, 50, 48, 40, 32]);
  return loop(keys);
}

// The other thing a horse does: nothing. Weight on all four feet, one a little ahead of its pair.
const STILL = { body: (q) => q, rump: (q) => q, pitch: 0, tuck: 0, hip: HIP, blade: BLADE };
function standing(x, hind) {
  const past = 38, can = hind ? 2 : 0;
  let q = add([x, 7], down(past), -13);
  if (!hind) { const blade = 30, [arm, leg] = reach(add(BLADE, down(blade), FORE.blade), q, FORE.arm, FORE.forearm + FORE.cannon, -1); return () => [blade, arm, leg, leg, past, FLAT]; }
  q = add(q, down(can), -HIND.cannon);
  const [femur, tibia] = reach(HIP, q, HIND.femur, HIND.tibia, 1);
  return () => [femur, tibia, can, past, FLAT];
}
const parked = { farHind: standing(-52, 1), nearHind: standing(-70, 1), farFore: standing(59, 0), nearFore: standing(48, 0) };

const legs = { farHind: hindKeys(LAND.farHind), nearHind: hindKeys(LAND.nearHind), farFore: foreKeys(LAND.farFore), nearFore: foreKeys(LAND.nearFore) };

function chain(from, lengths, angles) {
  const out = [from];
  lengths.forEach((l, i) => out.push(add(out[i], down(angles[i]), l)));
  return out;
}

// One side of a leg: [bone, how far along it, distance to the front (+) or back (-)].
const skin = (J, A, L, list) => list.map(([b, t, n, c]) => {
  const a = A[b] * (1 - 0) , p0 = J[b], k = add(add(p0, down(a), L[b] * t), front(a), n);
  return c ? [...k, 1] : k;
});

function hoof(c, a) {                                        // c is the coronet, a the hoof's own angle
  const d = down(a), n = front(a), q = (x, y, k) => { const r = add(add(c, d, x), n, y); return k ? [...r, 1] : r; };
  return { front: [q(-0.5, 4.9), q(10, 1.9 + 0.6, 1)], back: [q(1.6, -8.9, 1), q(-1.6, -4.6)] };
}

const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function hindLeg(t, land, p, near) {
  const [femur, tibia, cannon, past, hf] = land(p), L = [HIND.femur, HIND.tibia, HIND.cannon, HIND.pastern], A = [femur, tibia, cannon, past];
  const J = chain(t.hip, L, A), h = hoof(J[4], hf), S = (l) => skin(J, A, L, l), R = t.rump;
  const fold = max(0, min(1, (femur - 25) / 45));             // how far the thigh is drawn up
  // The quarters belong half to the pelvis and half to the thigh, so the muscle slides when the leg swings.
  const pts = [
    R([-52, 150]), mix(t.body([-37, 128]), S([[0, 0.3, 17]])[0], 0.45), mix(t.body([-34, 108]), S([[0, 0.8, 13.5]])[0], 0.72),
    ...S([[0, 1.02, 11], [1, 0.16, 10.6], [1, 0.42, 7.6], [1, 0.74, 5], [1, 0.95, 5.2], [2, 0.08, 5.2], [2, 0.26, 3.6], [2, 0.6, 2.9], [2, 0.86, 3.2], [3, 0.0, 4.4], [3, 0.55, 3.2]]),
    ...h.front, ...h.back,
    ...S([[3, 0.6, -3], [3, 0.08, -5.4], [2, 0.86, -4.3], [2, 0.6, -3.5], [2, 0.24, -4.6], [2, 0.02, -6.6], [2, -0.13, -8, 1], [1, 0.84, -6], [1, 0.6, -7.4], [1, 0.4, -10.5]]),
    mix(R([-80, 106]), S([[1, 0.2 + 0.1 * fold, -13 + 3 * fold]])[0], 0.5 + 0.42 * fold), mix(R([-83.5, 126]), S([[0, 0.45, -24]])[0], 0.3 * fold), R([-77, 139]),
  ];
  return { pts, J, A, S, fold };
}

function foreLeg(t, land, p) {
  const [blade, arm, forearm, cannon, past, hf] = land(p);
  const L = [FORE.blade, FORE.arm, FORE.forearm, FORE.cannon, FORE.pastern], A = [blade, arm, forearm, cannon, past];
  const J = chain(t.blade, L, A), h = hoof(J[5], hf), S = (l) => skin(J, A, L, l);
  const pts = [
    ...S([[0, 0.55, 5], [0, 0.95, 8.5], [1, 0.35, 11], [2, 0.02, 12.5], [2, 0.2, 9.4], [2, 0.42, 6.8], [2, 0.72, 4.8], [2, 0.94, 5.4], [3, 0.04, 5.2], [3, 0.24, 3.4], [3, 0.6, 2.7], [3, 0.86, 3.1], [4, 0, 4.4], [4, 0.55, 3.2]]),
    ...h.front, ...h.back,
    ...S([[4, 0.6, -3], [4, 0.08, -5.4], [3, 0.86, -4.3], [3, 0.55, -3.4], [3, 0.16, -4.2], [2, 0.99, -5], [2, 0.8, -4.4], [2, 0.5, -6.4], [2, 0.22, -9.4], [2, -0.02, -11.5], [1, 0.6, -12], [1, 0.1, -10]]),
  ];
  return { pts, J, A, S };
}

// ── neck, head, tail ──────────────────────────────────────────────────────────

const up = (a) => [cos(a * rad), sin(a * rad)], side = (a) => [-sin(a * rad), cos(a * rad)];

function headAndNeck(t, p, b) {
  const nod = b.stand ? -1 : wave(p, 0.5);                   // the neck stretches while the forelegs carry
  const rise = b.stand ? 46 : b.neck + 28 - 6 * nod, L = 82 + 4 * nod, face = b.stand ? 50 : 33 - 4 * nod + b.nose;
  const root = t.body([56, 141]);
  const N = (k, n) => { const a = rise + (k - 0.5) * 9; return add(add(root, up(a), L * k), side(a), n); };
  const poll = N(1, 0), H = (x, n, c) => { const q = add(add(poll, up(-face), x), side(-face), n); return c ? [...q, 1] : q; };
  return { N, H, poll, rise, face, nod };
}

// A cut: a line of the ground colour, thick in the middle and thin at both ends, as a gouge leaves it in lino.
function cut(pts, w) {
  const n = pts.length, a = [], b = [];
  pts.forEach((q, i) => {
    const u = pts[max(0, i - 1)], v = pts[min(n - 1, i + 1)], l = hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = -(v[1] - u[1]) / l, ny = (v[0] - u[0]) / l;
    const k = (w / 2) * sin(PI * (0.06 + 0.88 * (i / (n - 1))));
    a.push([q[0] + nx * k, q[1] + ny * k]); b.unshift([q[0] - nx * k, q[1] - ny * k]);
  });
  return outline([...a, ...b]);
}
const fine = (pts, n = 9) => {                               // more points on a coarse line, so a cut can taper
  const out = [], m = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const f = (i / (n - 1)) * m, k = min(m - 1, Math.floor(f)), s = f - k, q = (j) => pts[max(0, min(m, j))];
    const c = (j) => { const [a, b, d, e] = [q(k - 1)[j], q(k)[j], q(k + 1)[j], q(k + 2)[j]]; return b + 0.5 * s * (d - a + s * (2 * a - 5 * b + 4 * d - e + s * (3 * (b - d) + e - a))); };
    out.push([c(0), c(1)]);
  }
  return out;
};
const gouge = (w, ...pts) => cut(fine(pts), w);

/** Everything that belongs to one moment of one horse, as SVG path strings with y pointing down.
 *  p: place in the stride, 0..1. build: { neck, nose, tail, stand } small differences between horses. */
export function horse(p, build = {}) {
  const b = { neck: 0, nose: 0, tail: 0, ...build };
  p = mod(p, 1);
  const t = b.stand ? STILL : trunk(p), feet = b.stand ? parked : legs, B = t.body, R = t.rump, hn = headAndNeck(t, p, b), { N, H } = hn;
  const fh = hindLeg(t, feet.farHind, p - LAND.farHind), nh = hindLeg(t, feet.nearHind, p - LAND.nearHind);
  const ff = foreLeg(t, feet.farFore, p - LAND.farFore), nf = foreLeg(t, feet.nearFore, p - LAND.nearFore);

  // One outline from the poll along the back, over the croup, under the belly and up the throat.
  const body = outline([
    H(1, 9), N(0.84, 11), N(0.62, 14), N(0.36, 17.5), B([51, 160]), B([40, 160.5]), B([24, 154]), B([4, 149.5]), B([-16, 151.5]),
    R([-34, 156.5]), R([-50, 156.5]), R([-65, 150.5]), R([-77, 139]), R([-72, 122]),
    B([-48, 112]), B([-34, 105 + 2.5 * wave(p, 0.9)]), B([-12, 94.5 + 1.5 * wave(p, 0.9)]), B([14, 86]), B([38, 82.5]), B([58, 87]), B([72, 99]), B([81, 113]), B([82.5, 125]),
    N(0.26, -18.5), N(0.52, -14.5), N(0.78, -11.5), H(5, -13),
    H(13, -16.8), H(22, -16.6), H(31, -11.6), H(42, -9), H(51, -9.4), H(57, -8.8), H(60.5, -5), H(62.5, 0.5), H(61, 5), H(55, 6.3), H(44, 6), H(30, 7.6), H(16, 10),
  ]);
  const ear = outline([H(0, 7), H(-6, 11.5), H(-16, 14.5, 1), H(-11, 8.5), H(-6, 5)]);
  const ear2 = outline([H(5, 8), H(0, 13), H(-9.5, 17.5, 1), H(-5, 10.5), H(-1, 6)]);

  const dock = R([-73, 144]), hang = b.stand ? 74 : 0, flow = (k) => 6 * sin(TAU * (p + 0.2 - k * 0.7)) * k + b.tail * k;
  const T = (x, y, k, c) => { const q = add(dock, hang ? turn([-x, y], hang * min(1, k * 2.4)) : [-x, y + flow(k)]); return c ? [...q, 1] : q; };
  const tail = outline([T(-6, 2, 0), T(8, 7, 0.1), T(26, 8.5, 0.3), T(50, 5, 0.6), T(74, -2, 0.9), T(100, -12, 1.3, 1), T(80, -7, 1), T(66, -8.5, 0.9, 1), T(90, -21, 1.15, 1), T(66, -15, 0.85), T(54, -13, 0.7, 1), T(72, -28, 0.95, 1), T(50, -18, 0.65), T(38, -14, 0.5, 1), T(50, -28, 0.7, 1), T(30, -16, 0.45), T(12, -9, 0.2), T(0, -8, 0)]);
  // the short pulled mane, four tufts laid back by the wind
  const M = (k, n, c) => { const q = b.stand ? N(k, 9 + (n - 9) * 0.45) : N(k, n); return c ? [...q, 1] : q; }, fly = 2.5 * sin(TAU * (p * 2 + 0.1));
  const mane = outline([M(0.95, 8, 1), M(0.88, 15 + fly * 0.4), M(0.76, 19 + fly, 1), M(0.8, 14), M(0.76, 12, 1), M(0.7, 17.5), M(0.58, 21.5 - fly, 1), M(0.63, 16), M(0.58, 14.5, 1), M(0.52, 20), M(0.4, 24.5 + fly, 1), M(0.45, 18.5), M(0.4, 16, 1), M(0.6, 8), M(0.8, 6)]);

  const G = nh.S, F = nf.S;
  const cuts = [
    gouge(3.2, mix(B([-32, 126]), G([[0, 0.25, 17]])[0], 0.6), ...G([[0, 0.62, 14.5], [0, 0.98, 8]])),                 // flank
    gouge(2.6, R([-68, 134]), mix(R([-69, 116]), G([[0, 0.8, -12]])[0], 0.5 + 0.35 * nh.fold), ...G([[1, 0.34, -5.5], [1, 0.62, -3]])),    // the hamstring
    gouge(3, B([47, 150]), ...F([[0, 0.45, 7.5], [0, 0.9, 5]])),                          // front of the shoulder blade
    gouge(3, ...F([[1, 0.05, -11], [1, 0.5, -13.4], [1, 1.02, -11]])),                     // behind the upper arm
    gouge(2.2, ...F([[2, 0.04, 3.5], [2, 0.3, 2], [2, 0.6, 1]])),                         // forearm
    gouge(2.2, H(9, -9), H(18, -11), H(26, -6)),                                          // the jaw
    gouge(2.2, N(0.5, -7.5), N(0.32, -9), N(0.12, -10)),                                   // the groove of the neck
    gouge(2, H(56, 2.2), H(58.6, 1.6), H(59, -1)),                                        // nostril
    gouge(2.6, H(14.5, 2.2), H(17.6, 4), H(21, 2)),                                 // eye
    gouge(1.8, T(2, 0, 0), T(22, 0, 0.3), T(48, -4, 0.65)),
    gouge(1.4, H(7, 9), H(24, 2.4), H(40, -2), H(50.5, -4.4)), gouge(1.5, H(37.5, 8), H(38.4, 0), H(37.5, -10)),   // bridle
  ];
  return { p, mane, body, ear, ear2, tail, cuts, farHind: outline(fh.pts), nearHind: outline(nh.pts), farFore: outline(ff.pts), nearFore: outline(nf.pts), rider: rider(t, hn, p, b), t, joints: { fh, nh, ff, nf, hn, t } };
}

// ── the jockey ────────────────────────────────────────────────────────────────

// A limb with its own thickness at three places.
const limb = (a, c, w0, w1, w2) => { const d = [c[0] - a[0], c[1] - a[1]], l = hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], q = (k, w) => add(add(a, d, k), n, w);
  return outline([add(a, u, -w0 * 0.8), q(0.05, w0), q(0.5, w1), q(0.95, w2), add(c, u, w2 * 0.8), q(0.95, -w2), q(0.5, -w1), q(0.05, -w0)]); };

function rider(t, hn, p, b) {
  // Feet stay with the horse. The hips hardly move at all: the horse rocks under them. The hands go with the head.
  const B = t.body, still = (q, k) => { const m = B(q); return [q[0] + (m[0] - q[0]) * k, q[1] - 9 + (m[1] - q[1] + 9) * k]; };
  const push = hn.nod;
  // Riding, the jockey folds forward over the withers. Standing, the jockey sits down with a straight back.
  const foot = B([21, 124]), hip = b.stand ? [-2, 172] : add(still([-10, 194], 0.25), [-2.5 * push, 1.5 * push]), neck = b.stand ? [20, 224] : add(still([45, 201], 0.3), [3 * push, -2.5 * push]);
  const hand = b.stand ? [50, 172] : add(hn.N(0.27, 15), [2, 2]);
  const sh = add(neck, [-6, -7]);
  const two = (a, c, l1, l2, s) => { const [k] = reach(a, c, l1, l2, s); return add(a, down(k), l1); };
  const knee = two(hip, foot, 46, 42, 1), elbow = two(sh, hand, 27, 27, -1);
  const line = (a, c) => (k, n) => { const d = [c[0] - a[0], c[1] - a[1]], l = hypot(...d); return add(add(a, d, k), [-d[1] / l, d[0] / l], n); };
  const X = line(hip, neck), flap = 1.6 * sin(TAU * p * 2);
  const torso = outline([X(-0.06, 9), X(0.12, 14), X(0.36, 17.5 + flap), X(0.62, 17), X(0.86, 13), X(1.04, 7), X(1.06, -3), X(0.92, -13), X(0.66, -12), X(0.36, -9.5), X(0.08, -10), X(-0.08, -2)]);
  const seat = outline([X(-0.22, 2), X(-0.1, 10.5), X(0.08, 12.5), X(0.2, 5), ...[line(hip, knee)(0.5, 9), line(hip, knee)(0.9, 7.5), line(hip, knee)(1.06, 1), line(hip, knee)(0.94, -7), line(hip, knee)(0.5, -9.5), line(hip, knee)(0.1, -12)]]);
  const S = line(knee, foot), boot = outline([S(-0.08, 1), S(0.02, 6), S(0.3, 6.4), S(0.7, 4.4), S(0.95, 4.2), add(foot, [13, -4]), add(foot, [14, -7.5]), add(foot, [2, -8.5]), add(foot, [-7, -7]), S(0.88, -4.6), S(0.5, -6.6), S(0.1, -7)]);
  // the patterns of the silks, laid on the back of the jacket
  const band = (a, b, lo = -20, hi = 24) => outline([X(a, lo), X(a, hi), X(b, hi), X(b, lo)].map((q) => [...q, 1]));
  const spot = (k, n, r = 3.6) => outline([X(k - r / 50, n), X(k, n + r), X(k + r / 50, n), X(k, n - r)]);
  const kite = (k, n, r) => outline([X(k - r / 50, n), X(k, n + r), X(k + r / 50, n), X(k, n - r)].map((q) => [...q, 1]));
  const marks = {
    plain: [], hoops: [band(0.02, 0.2), band(0.4, 0.58), band(0.78, 0.94)], halves: [band(0.5, 1.3)],
    stripes: [outline([X(-0.2, 1), X(-0.2, 7), X(1.2, 7), X(1.2, 1)].map((q) => [...q, 1]))],
    sash: [outline([X(0.1, 24), X(0.36, 24), X(0.98, -18), X(0.72, -18)].map((q) => [...q, 1]))],
    chevron: [outline([X(0.2, -20), X(0.42, -20), X(0.76, 4), X(0.42, 24), X(0.2, 24), X(0.54, 4)].map((q) => [...q, 1]))],
    spots: [spot(0.18, 8), spot(0.44, 11), spot(0.7, 9), spot(0.3, -2), spot(0.58, -3)], diamond: [kite(0.46, 3, 14)],
  };
  // the head looks up from under the cap
  const c = add(neck, [15, 7]), tilt = b.stand ? 2 : 6 - 4 * push, h = (x, y, k) => { const q = add(c, turn([x, y], -tilt)); return k ? [...q, 1] : q; };
  const face = outline([h(-9, 2), h(9, 3), h(11.5, -2), h(13.5, -5.5), h(11, -7.5), h(11, -12), h(5, -14.5), h(-2, -11), h(-6, -14), h(-14, -12), h(-12, -3)]);
  const cap = outline([h(-13.5, -4.5, 1), h(-14, 3), h(-8.5, 11), h(1, 13), h(9, 9), h(12, 2.5), h(19.5, 0.5), h(19, -1.5), h(11, -1.5, 1), h(-1, -2)]);
  const strap = gouge(2, h(-9, -1.6), h(2, -2.6), h(12, -2.6));
  const cloth = outline([B([22, 156]), B([4, 151.5]), B([-14, 153]), B([-17, 130, 1]).concat(1), B([14, 127]).concat(1)]);
  return { arm: limb(sh, elbow, 9, 7.5, 5.8), forearm: limb(elbow, hand, 5.8, 5, 3.6), hand: limb(add(hand, [-1.5, 0]), add(hand, [3, 0]), 3.8, 4, 3.6), torso, seat, boot, face, cap, strap, cloth,
    number: B([-1.5, 139.5]), tilt: t.pitch, reins: outline([hand, mix(hand, add(hn.H(51, -5), [0, -5]), 0.5), hn.H(51, -5)], false), marks, foot };
}

// ── printing ──────────────────────────────────────────────────────────────────

/** Draws one horse at the current origin (the ground under its belly). `ink` is horse, `ground` the field it is cut out of.
 *  silk: { body, sleeve, cap, white, pattern, mark }. gap is the width of the ground line that keeps shapes apart. */
export function print(g, h, { ink, ground, silk, number, gap = 2.6, detail = true }) {
  const P = (d) => new Path2D(d), r = h.rider;
  const fill = (d, c) => { g.fillStyle = c; g.fill(P(d)); };
  const keep = (d, w = gap) => { g.strokeStyle = ground; g.lineWidth = w * 2; g.lineJoin = "round"; g.stroke(P(d)); };
  fill(h.farHind, ink); fill(h.farFore, ink);
  keep(h.body); keep(h.tail, gap * 0.7); fill(h.tail, ink);
  keep(h.nearFore, gap * 0.8); keep(h.nearHind, gap * 0.8); fill(h.nearFore, ink); keep(h.nearHind, gap * 0.4);
  g.strokeStyle = ink; g.lineWidth = 1.8; g.stroke(P(r.reins)); fill(h.ear2, ink); fill(h.mane, ink); fill(h.body, ink); fill(h.nearHind, ink); fill(h.nearFore, ink); keep(h.ear, 0.8); fill(h.ear, ink);
  if (detail) for (const c of h.cuts) fill(c, ground);
  // the jockey
  g.save(); g.clip(P(h.body)); g.strokeStyle = ground; g.lineWidth = 1.7; g.stroke(P(r.reins)); g.restore();
  keep(r.cloth, 1.1); fill(r.cloth, silk.cloth || silk.white);
  if (number != null) { g.save(); g.translate(r.number[0], -r.number[1]); g.rotate(-h.t.pitch * rad); g.fillStyle = ink; g.font = `700 21px ${silk.font || "sans-serif"}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(number, 0, 1); g.restore(); }
  keep(r.boot, 1.4); fill(r.boot, ink);
  keep(r.seat, 1.4); fill(r.seat, silk.white);
  keep(r.face, 1.4); fill(r.face, ink);
  keep(r.torso, 1.4); fill(r.torso, silk.body);
  const marks = r.marks[silk.pattern] || [];
  if (marks.length) { g.save(); g.clip(P(r.torso)); marks.forEach((d) => fill(d, silk.mark)); g.restore(); }
  keep(r.cap, 1.2); fill(r.cap, silk.cap); fill(r.strap, ink);
  keep(r.forearm, 1.2); fill(r.forearm, silk.sleeve); fill(r.hand, ink);
  keep(r.arm, 1.2); fill(r.arm, silk.sleeve);
}
