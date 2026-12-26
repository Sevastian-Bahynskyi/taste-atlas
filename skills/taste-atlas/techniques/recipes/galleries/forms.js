// Six ways to stand the same cards in a room. A form is one function: which card, how far it has been turned, where the
// card stands. No renderer in here, so the numbers work in WebGL, in CSS 3D or on a phone alike.
//
// Units: a card is 0.8 wide and 1 high, and the card nearest to you stands at z = 0. `s` counts cards along the way you
// drag (s = 3: three cards have gone by), `p` is the second direction where a form has one. A card gets a place (x, y, z),
// three turns (ry, then rx, then rz, in radians), a bend (cx, cy: one over the radius it is rolled round), a size and an
// opacity. `wide` is the screen's width over its height.
const TAU = Math.PI * 2;
export const CARDS = 72, PICS = 24, W = 0.8;
/** v brought into [from, from + n). */
export const wrap = (v, n, from) => ((((v - from) % n) + n) % n) + from;
const fade = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

const RING = 3.3, BALL = 2.62, BOWL = 5.6, SCREW = 1.6, TURN = 11, RISE = 1.42;
const BELTS = [[0.98, 9], [0.49, 14], [0, 16], [-0.49, 14], [-0.98, 9]]; // the globe's rows: height over the equator, cards

export const FORMS = {
  /** A drum you spin. One row; you see its far side over the near one. */
  ring(k, s, p, o) {
    const a = ((k % PICS) - s) * (TAU / PICS), on = k < PICS ? 1 : 0;
    o.x = Math.sin(a) * RING; o.y = 0; o.z = Math.cos(a) * RING - RING; o.ry = a; o.cx = 1 / RING; o.size = on ? 1 : 0.5; o.a = on;
  },
  /** Every card on a ball. */
  globe(k, s, p, o) {
    let i = k, r = 0; while (r < BELTS.length && i >= BELTS[r][1]) i -= BELTS[r++][1];
    const [lat, n] = BELTS[r] ?? [1.4, 10], a = (i / n) * TAU + r * 0.37 - s * (TAU / 16);
    o.x = Math.cos(lat) * Math.sin(a) * BALL; o.y = Math.sin(lat) * BALL; o.z = Math.cos(lat) * Math.cos(a) * BALL - BALL;
    o.ry = a; o.rx = -lat; o.cx = o.cy = 1 / BALL; o.size = 1.16; o.a = r < BELTS.length ? 1 : 0;
  },
  /** A wall without an end, bent round you. Drag it any way. */
  wall(k, s, p, o) {
    const row = Math.floor(k / 12), a = (wrap((k % 12) + row * 5 + (row % 2) * 0.5 - s, 12, -6) * 0.9) / BOWL;
    o.x = Math.sin(a) * BOWL; o.y = wrap(row - p, 6, -3) * 1.1; o.z = BOWL - Math.cos(a) * BOWL; o.ry = -a; o.cx = -1 / BOWL;
  },
  /** One line of cards that climbs. */
  spiral(k, s, p, o) {
    const t = wrap(k - s, CARDS, -CARDS / 2), a = t * (TAU / TURN);
    o.x = Math.sin(a) * SCREW; o.y = (-t * RISE) / TURN; o.z = Math.cos(a) * SCREW - SCREW; o.ry = a; o.rz = -0.14; o.cx = 1 / SCREW;
    o.a = fade(CARDS / 2 - Math.abs(t), 0, 3);
  },
  /** A crate of records: the ones you have seen tip over towards you. */
  crate(k, s, p, o) {
    const d = wrap((k % PICS) - s, PICS, -5), gone = Math.min(1, Math.max(0, -d)), e = gone * gone * (3 - 2 * gone);
    const lean = -0.16 + e * 1.62, foot = d > 0 ? -d * 0.4 : Math.max(0, -d - 1) * 0.05; // each stands on its lower edge
    o.x = 0; o.y = -0.5 + (d > 0 ? d * 0.05 : -Math.max(0, -d - 1) * 0.02) + Math.cos(lean) * 0.5; o.z = foot + Math.sin(lean) * 0.5; o.rx = lean;
    o.a = k < PICS ? Math.min(fade(d, -5, -4), fade(PICS - 5 - d, 0, 2)) : 0;
  },
  /** You go through the middle; the work comes past on all sides. */
  flight(k, s, p, o, wide) {
    const d = wrap(k - s, CARDS, -6), a = k * 2.39996, r = 1.25 + ((k * 7) % 3) * 0.42, w = Math.min(1.5, Math.max(0.62, wide * 0.9));
    o.x = Math.cos(a) * r * w; o.y = Math.sin(a) * r * (w < 1 ? 1.15 : 0.82); o.z = -d * 0.36; o.ry = -o.x * 0.2; o.rx = o.y * 0.2; o.size = 1.1;
    o.a = Math.min(fade(d, -6, -3), fade(CARDS - 6 - d, 0, 10));
  },
};

/** A fresh place, then the form's own numbers in it. */
export function place(form, k, s, p, wide, o = {}) {
  o.x = o.y = o.z = o.rx = o.ry = o.rz = o.cx = o.cy = 0; o.size = o.a = 1;
  FORMS[form](k, s, p, o, wide); return o;
}
/** Where a form turns about, seen from the front card: the middle of the drum, the ball, the screw. */
export const PIVOT = { ring: 0, globe: -BALL, wall: 0, spiral: -SCREW, crate: 0, flight: 0 };
