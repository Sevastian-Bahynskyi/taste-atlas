// The twenty layouts of "Ways to show work", one preset each, from the atlas's r11-align-*.js demos
// (library/demos/showpieces), with the reference's picture orders for its ten pictures (pics.js). Each is a factory, so a layout's own state (the flare's spring) starts fresh on every show.
// A preset: { fov, cardH, aspect, glass, motion, count(E), layout(i, E, L), camera?(E) -> { eye, target, up? }, pose?, fill?(E), frame?(E), caption?(E) }.
import { CatmullRomCurve3, Vector3 } from "three";
import { wrap, rel, sstep, edgeFade, slotId, clamp, damp, sgn, TAU, PI, D2R } from "./engine.js";

const glassGallery = () => ({
  fov: 30, cardH: 0.86, aspect: 0.8,
  glass: { l: 1, r: 1, w: 0.34, refr: 0.9, bulge: 0.95, disp: 0.9, soft: 0.35, haze: 0.5, hl: 0.35 },
  motion: { kind: "step", hold: 1.1, move: 0.9 },
  pitch: (E) => E.w * 1.06,
  count: (E) => 2 * Math.ceil(E.vx / (E.w * 1.06)) + 5,
  layout(i, E, L) {
    const r = rel(i, E.u, E.m);
    L.x = r * E.w * 1.06; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r); L.mb = Math.min(0.012, Math.abs(E.v) * 0.0025);
    return L;
  },
});

const glassCarousel = () => {
  const N = 12, R = (N * 1.04 * 1.2) / TAU;
  return {
    fov: 58, cardH: 1.2, aspect: 0.8, segs: 48, minAsp: 1.15,
    glass: { l: 1, r: 1, w: 0.3, refr: 0.8, bulge: 0.45, disp: 0.95, soft: 0.35, haze: 0.5, hl: 0.25 },
    motion: { kind: "flow", speed: N / 30, dragScale: 0.8 },
    pitch: () => 1.0,
    camera: () => ({ eye: [0, 0, R * 0.12], target: [0, 0, -R] }),
    count: () => N,
    layout(i, E, L) {
      const a = ((i - E.u) / N) * TAU, c = Math.cos(a);
      L.x = R * Math.sin(a); L.z = -R * c; L.ry = -a; L.bend = -1 / R; L.o = c > -0.2 ? 1 : 0; L.img = i;
      return L;
    },
  };
};

const amphitheatre = () => {
  const TIERS = 3, R0 = 2.5, SPAN = 84 * D2R, GAPF = 1.1, EYE_Y = -0.12, EYE_Z = R0 * 0.78;
  return {
    fov: 50, cardH: 0.7, aspect: 0.8, segs: 24, minAsp: 1.2,
    motion: { kind: "flow", speed: 0.45 },
    pitch: () => 0.42,
    fill(E) {
      const dth = (E.w * GAPF) / R0, K = Math.round((2 * SPAN) / dth) + 4, R = [], S = [], Y = [];
      for (let j = 0; j < TIERS; j++) { const s = 1 + j * 0.12; R.push(R0 * s); S.push(s); Y.push(j ? Y[j - 1] + E.h * ((S[j - 1] + s) / 2) * GAPF * 1.06 : 0); }
      const mid = (Y[0] + Y[TIERS - 1]) / 2;
      return { dth, K, tR: R, tS: S, tY: Y.map((y) => y - mid) };
    },
    count: (E) => E.K * TIERS,
    camera(E) { const sw = 0.4 * Math.sin((TAU * E.t) / 40); return { eye: [-sw * 0.2, EYE_Y, EYE_Z], target: [sw * 0.45, EYE_Y * 0.3 + 0.02, -R0] }; },
    layout(i, E, L) {
      const K = E.K, j = Math.floor(i / K), q = i % K, R = E.tR[j], s = E.tS[j], y = E.tY[j];
      const r = wrap(q - E.u + K / 2, K) - K / 2, th = r * E.dth, thW = (K / 2) * E.dth;
      const edge = sstep(thW - 2.3 * E.dth, thW - 0.25 * E.dth, Math.abs(th));
      const ph = th * 1.6 - (TAU * 2 * E.t) / 40 - j * 0.5, st = 0.5 * Math.pow(0.5 + 0.5 * Math.cos(ph), 4);
      L.x = R * Math.sin(th); L.y = y; L.z = -R * Math.cos(th); L.ry = -th; L.rx = 0.85 * Math.atan2(y - EYE_Y, EYE_Z + R); L.s = s;
      L.bend = -1 / (R / s); L.o = 1 - edge; L.b = (1 - 0.3 * 0.45 * sstep(0.2, 1, Math.abs(th) / SPAN)) * (1 + st * 0.1);
      L.img = Math.round(E.u + r) + j * 5;
      return L;
    },
  };
};

const marquee = () => {
  const B = 2, CROSS = 16 * D2R;
  return {
    fov: 30, cardH: 0.4, aspect: 1.25, segs: 24, pics: [3, 4, 5, 6, 7, 8, 9, 0, 1, 2],
    motion: { kind: "flow", speed: 1 },
    pitch: (E) => E.w * 1.08,
    fill(E) { const R = Math.max(1.35, E.vx * 1.1), per = Math.max(8, Math.floor((TAU * R) / (E.w * 1.08))); return { R, per }; },
    count: (E) => B * E.per,
    layout(i, E, L) {
      const b = Math.floor(i / E.per), j = i % E.per, R = E.R, dir = b % 2 ? -1 : 1, tilt = (b % 2 ? -1 : 1) * CROSS;
      const ph = (E.u / E.per) * TAU, flow = dir * (ph + 0.05 * Math.sin(2 * ph));
      const th = wrap((j / E.per) * TAU + flow + b * 0.7 + PI, TAU) - PI, front = Math.cos(th);
      const y = (b - (B - 1) / 2) * 0.35 * E.h * 2.1, zc = -R - b * 0.12 + 0.06, px = R * Math.sin(th), pz = R * front;
      L.x = px * Math.cos(tilt); L.y = y + px * Math.sin(tilt); L.z = zc + pz; L.rz = tilt; L.ry = th; L.rot = "ZYX"; L.bend = 1 / R;
      L.o = (0.3 + 0.7 * sstep(0, 0.55, front)) * sstep(-0.05, 0.2, front); L.b = 1 - 0.3 * (1 - front); L.img = j + b * 3;
      return L;
    },
  };
};

const crossfire = () => {
  const ANG = 24 * D2R, OFF = 0.95, GAPF = 1.1;
  return {
    fov: 30, cardH: 0.42, aspect: 0.8, segs: 8, pose: { rx: 10 },
    motion: { kind: "flow", speed: 0.4 },
    pitch: (E) => E.w * GAPF,
    fill: (E) => ({ lane: 2 * Math.ceil((Math.hypot(E.vx, E.vy) * 1.3) / (E.w * GAPF)) + 4 }),
    count: (E) => 4 * E.lane,
    layout(i, E, L) {
      const lane = Math.floor(i / E.lane), j = i % E.lane, dir = lane % 2 ? -1 : 1, a = dir * ANG, off = lane < 2 ? 0 : lane % 2 ? OFF : -OFF;
      const r = rel(j, dir * E.u, E.lane), d = r * E.w * GAPF;
      L.x = d * Math.cos(a) - off * Math.sin(a); L.y = d * Math.sin(a) + off * Math.cos(a); L.z = -lane * 0.4 - 0.35 * d * d * 0.12;
      L.rz = a; L.ry = -0.35 * d * 0.25; L.o = edgeFade(r, E.lane); L.img = Math.round(dir * E.u + r) + lane * 3;
      return L;
    },
  };
};

const tiltGrid = () => {
  const G = 1.12, TILT = 36;
  return {
    fov: 34, cardH: 0.42, aspect: 0.8, axis: "y", pose: { rx: -TILT },
    glass: { l: 0.8, r: 0.8, t: 0.7, b: 1, w: 0.18, refr: 0.55, bulge: 0.2, disp: 0.85, soft: 0.3, haze: 0.4, hl: 0.25 },
    motion: { kind: "flow", speed: 0.32 },
    pitch: (E) => E.h * G * 0.7,
    fill: (E) => { const cols = 2 * Math.ceil((E.vx * 1.5) / (E.w * G)) + 1, rows = 2 * Math.ceil((E.vy * 2.4) / (E.h * G)) + 2; return { cols, rows }; },
    count: (E) => E.cols * E.rows,
    layout(i, E, L) {
      const c = i % E.cols, r = Math.floor(i / E.cols), ur = wrap(r + E.u, E.rows), y = (ur - (E.rows - 1) / 2) * E.h * G, f = clamp(0.5 + y / (E.vy * 3));
      L.x = (c - (E.cols - 1) / 2) * E.w * G; L.y = y; L.b = 1 - 0.22 * f; L.blur = 0.35 * f * f;
      L.o = clamp(ur * 1.2) * clamp((E.rows - ur) * 1.2 - 0.2); L.img = slotId(ur, E.u) * 7 + c * 3;
      return L;
    },
  };
};

const twistBand = () => {
  const COLS = 3, GAPF = 1.06, K = 0.625;
  return {
    fov: 30, cardH: 0.44, aspect: 1.3, axis: "y", pose: { rz: -9, rx: 6 }, segs: 24,
    motion: { kind: "flow", speed: 0.2 },
    pitch: (E) => E.h * GAPF,
    fill: (E) => ({ rows: Math.ceil((E.vy * 2 + E.h * 3) / (E.h * GAPF)) + 1 }),
    count: (E) => E.rows * COLS,
    layout(i, E, L) {
      const c = i % COLS, r = Math.floor(i / COLS), v = wrap(r + E.u, E.rows) - E.rows / 2 + 0.5, y = v * E.h * GAPF;
      const th = 1.15 * Math.sin(y * 1.1 + 0.4), xl = (c - (COLS - 1) / 2) * E.w * GAPF, g = xl * K;
      const x = Math.sin(g) / K, z = (Math.cos(g) - 1) / K, ct = Math.cos(th), st = Math.sin(th);
      L.x = x * ct + z * st; L.y = y; L.z = -x * st + z * ct; L.ry = g + th; L.bend = K; L.b = 0.78 + 0.22 * Math.cos(g + th);
      L.o = clamp((E.rows / 2 - Math.abs(v)) * 1.2); L.img = slotId(wrap(r + E.u, E.rows), E.u) * COLS + c;
      return L;
    },
  };
};

const masonry = () => {
  const SHAPES = [0.8, 1.25, 0.7, 1], COLS = 3, PER = 8, GAPF = 0.07;
  return {
    fov: 30, cardH: 0.62, aspect: 0.8, axis: "y",
    glass: { t: 1, b: 1, w: 0.2, refr: 0.65, bulge: 0.3, disp: 0.85, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "flow", speed: 0.3 },
    pitch: (E) => E.w * 1.15,
    fill(E) {
      const cols = [];
      for (let c = 0; c < COLS; c++) { let cum = 0; const cards = []; for (let k = 0; k < PER; k++) { const h = E.w / SHAPES[(k + c * 3) % 4]; cards.push({ y: cum + h / 2, h }); cum += h + E.w * GAPF; } cols.push({ cards, total: cum }); }
      return { cols };
    },
    count: () => COLS * PER,
    layout(i, E, L) {
      const c = i % COLS, k = Math.floor(i / COLS), col = E.cols[c], card = col.cards[k], dir = c % 2 ? -1 : 1;
      const y = wrap(card.y + E.u * dir * E.w * 1.15 + c * E.w * 0.6, col.total) - col.total / 2;
      L.x = (c - 1) * E.w * (1 + GAPF * 1.5); L.y = y; L.h = card.h; L.img = k * 3 + c;
      L.o = clamp((col.total / 2 - Math.abs(y)) / (card.h * 0.5));
      return L;
    },
  };
};

const glassStream = () => {
  const GAP = 1.08, COLS = 3;
  return {
    fov: 30, cardH: 0.62, aspect: 0.8, axis: "y",
    glass: { t: 1, b: 1, w: 0.2, refr: 0.75, bulge: 0.35, disp: 0.85, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "flow", speed: 0.28 },
    pitch: (E) => E.h * GAP,
    fill: (E) => ({ rows: 2 * Math.ceil(E.vy / (E.h * GAP)) + 5 }),
    count: (E) => E.rows * COLS,
    layout(i, E, L) {
      const col = i % COLS, row = Math.floor(i / COLS), odd = col % 2, dir = odd ? -1 : 1;
      const r = rel(row + odd * 0.5, E.u * dir, E.rows);
      L.x = (col - 1) * E.w * 1.1; L.y = -r * E.h * GAP; L.o = edgeFade(r, E.rows); L.img = slotId(r, -E.u * dir, odd * 0.5) * 3 + col * 7;
      return L;
    },
  };
};

const glassFeed = () => {
  const GAP = 1.06;
  return {
    fov: 30, cardH: 0.8, aspect: 0.8, axis: "y", pics: [3, 4, 5, 6, 7, 8, 9, 0, 1, 2],
    glass: { t: 1, b: 1, w: 0.22, refr: 0.7, bulge: 0.3, disp: 0.85, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "flow", speed: 0.5 },
    pitch: (E) => E.h * GAP,
    count: (E) => 2 * Math.ceil(E.vy / (E.h * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m);
      L.y = -r * E.h * GAP; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      return L;
    },
  };
};

const meltRow = () => {
  const GAP = 1.11;
  return {
    fov: 30, cardH: 0.78, aspect: 0.8, pics: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0],
    glass: { l: 1, r: 1, w: 0.34, refr: 1, bulge: 0.6, disp: 0.9, soft: 0.85, haze: 0.85, hl: 0.3 },
    motion: { kind: "flow", speed: 0.55 },
    pitch: (E) => E.w * GAP,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m);
      L.x = r * E.w * GAP; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      return L;
    },
  };
};

const orbMarquee = () => {
  const GAP = 1.3;
  return {
    fov: 30, cardH: 0.62, aspect: 1, radius: 0.5, pics: [1, 2, 3, 4, 5, 6, 7, 0, 8, 9],
    glass: { l: 1, r: 1, w: 0.11, refr: 0.9, bulge: 0.25, disp: 0.95, soft: 0.12, haze: 0.15, hl: 0.15 },
    motion: { kind: "flow", speed: 0.75 },
    pitch: (E) => E.w * GAP,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m);
      L.x = r * E.w * GAP; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      return L;
    },
  };
};

const sidePush = () => {
  const GAP = 1.1;
  return {
    fov: 30, cardH: 0.96, aspect: 0.8, pics: [2, 3, 4, 5, 6, 7, 8, 9, 0, 1],
    glass: { l: 1, r: 1, w: 0.18, refr: 0.6, bulge: 0.5, disp: 0.8, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "step", hold: 0.8, move: 0.8, ease: (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2) },
    pitch: (E) => E.w * GAP,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m), sp = Math.min(1, Math.abs(E.v) / 3.2);
      L.x = r * E.w * GAP; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      L.mb = sp * 0.03; L.w = E.w * (1 + 0.14 * sp);
      return L;
    },
  };
};

const flipTrio = () => {
  const GAP = 1.32;
  return {
    fov: 30, cardH: 0.78, aspect: 0.82, back: 0.9, segs: 2,
    glass: { l: 1, r: 1, w: 0.2, refr: 0.75, bulge: 0.5, disp: 0.9, soft: 0.2, haze: 0.35, hl: 0.3 },
    motion: { kind: "step", hold: 1.4, move: 1.0 },
    pitch: (E) => E.w * GAP,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m), ar = Math.abs(r);
      L.x = r * E.w * GAP; L.z = -ar * 0.12; L.ry = -sgn(r) * ar * PI; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      return L;
    },
  };
};

const flareDuo = () => {
  // fIn on the incoming card (rises as it starts to move), fRest on the landed card (takes over fIn at the hand-off)
  let fIn = 0, fRest = 0, fRestV = 0, lastIdx = null;
  return {
    fov: 30, cardH: 1.18, aspect: 1.8, segs: 120, shadow: 0.3, minAsp: 1.3, back: 1, depth: false,
    labels: '<span class="lab tl">Taste Atlas</span><span class="lab tr">Selected work</span><span class="lab bl">2026</span><span class="lab br">Plates 01–18</span>',
    motion: { kind: "step", hold: 0.85, move: 0.65, ease: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) },
    pitch: (E) => E.w * 0.9,
    count: () => 2,
    frame(E) {
      const idx = Math.floor(E.u), f = E.u - idx, dt = E.dt || 0.016;
      if (lastIdx !== null && idx !== lastIdx) { fRest = idx > lastIdx ? fIn : 0; fRestV = 0; fIn = 0; }
      lastIdx = idx;
      fIn = f > 0.001 ? damp(fIn, Math.min(1, f * 12), 18, dt) : damp(fIn, 0, 6, dt);
      const w = 3.2; fRestV += (-w * w * fRest - 2 * w * fRestV) * dt; fRest += fRestV * dt;
    },
    layout(i, E, L) {
      const idx = Math.floor(E.u), f = E.u - idx, e = f, landed = e >= 0.999;
      if (i === 0) { L.img = landed ? idx + 1 : idx; L.flare = landed ? fIn : fRest; L.from = landed || f <= 0.001 ? 0 : Math.max(0, e - 0.02); L.order = 0; }
      else { L.img = idx + 1; L.eu = e; L.flare = fIn; L.order = 2; L.shadow = 0; L.o = f > 0.001 && !landed ? 1 : 0; }
      return L;
    },
  };
};

// ---- five more ways on the same cards, pictures and glass: rebuilt from the atlas's r4 demos (structure only)

// The names of the ten pictures (pics.js), for a caption that names a card
const PIC_NAMES = ["The shape of light", "Still life", "Nord House", "On growth", "Field notes", "Quiet audio", "Eclipse", "Orbit one", "Made to wander", "Dune hotel"];

// Tilted drum (r4-tilted-drum): one strip of cards wraps a drum that leans back and to one side, so every card
// really curves away; it turns a card at a time and settles facing you. The camera sits outside the drum.
const tiltedDrum = () => {
  const N = 14, GAPF = 1.035;
  return {
    fov: 30, cardH: 0.8, aspect: 0.8, segs: 32, radius: 0.035, pose: { rx: -12, rz: -5 },
    glass: { l: 1, r: 1, w: 0.26, refr: 0.8, bulge: 0.45, disp: 0.95, soft: 0.35, haze: 0.5, hl: 0.25 },
    motion: { kind: "step", hold: 1.6, move: 1.05 },
    pitch: (E) => E.w * GAPF,
    fill(E) { const k = E.asp < 1 ? 1.05 : 1, w = E.w * k, h = E.h * k; return { w, h, R: (N * w * GAPF) / TAU }; },
    camera: (E) => ({ eye: [0, 0, E.R + E.D * 1.12], target: [0, 0.04, 0] }),
    count: () => N,
    layout(i, E, L) {
      const a = wrap(((i - E.u) / N) * TAU + PI, TAU) - PI, f = Math.cos(a);
      L.x = E.R * Math.sin(a); L.z = E.R * f; L.ry = a; L.bend = 1 / E.R;
      L.o = sstep(-0.12, 0.3, f); L.b = 0.74 + 0.26 * sstep(0, 1, f); L.img = (i * 3) % 10; // neighbours always differ
      return L;
    },
  };
};

// Sphere index (r4-sphere-index): plates on a slowly turning sphere, always facing you; the one nearest you swells
// and is named in the corner. The back of the sphere stays faint and soft behind the front.
const sphereIndex = () => {
  const NI = 46, PHI = PI * (3 - Math.sqrt(5)), PER = 16; // PER cards of scroll = one full turn
  const base = [], pos = [], sc = new Float32Array(NI).fill(1);
  for (let i = 0; i < NI; i++) { const y = 1 - (i / (NI - 1)) * 2, r = Math.sqrt(1 - y * y), th = PHI * i; base.push([Math.cos(th) * r, y, Math.sin(th) * r]); pos.push([0, 0, 0]); }
  let best = 0, RS = 0.86;
  return {
    fov: 34, cardH: 0.2, aspect: 0.8, radius: 0.06, minAsp: 1.25, segs: 2,
    glass: { l: 0.7, r: 0.7, t: 1, b: 1, w: 0.2, refr: 0.7, bulge: 0.35, disp: 0.9, soft: 0.35, haze: 0.45, hl: 0.25 },
    motion: { kind: "flow", speed: 0.38 },
    pitch: (E) => E.w * 1.6,
    fill(E) { RS = E.asp < 1 ? E.vx * 0.9 : Math.min(0.8, E.vx * 0.76); const k = E.asp < 1 ? 1.25 : 1; return { w: E.w * k, h: E.h * k }; },
    count: () => NI,
    frame(E) {
      const yaw = (E.u / PER) * TAU, pit = 0.34 + 0.1 * Math.sin(E.u * 0.23), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      let bz = -9;
      for (let i = 0; i < NI; i++) {
        const [x, y, z] = base[i], x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, P = pos[i];
        P[0] = x1 * RS; P[1] = y2 * RS; P[2] = z2 * RS; if (z2 > bz) { bz = z2; best = i; }
      }
      const k = 1 - Math.exp(-(E.dt || 0.016) * 5);
      for (let i = 0; i < NI; i++) { const f = sstep(0, 1, (pos[i][2] / RS + 1) / 2); sc[i] += ((i === best ? 1.85 : 0.62 + 0.5 * f) - sc[i]) * k; }
    },
    caption: () => `${String(best + 1).padStart(2, "0")}  ${PIC_NAMES[best % 10]}`,
    layout(i, E, L) {
      const [x, y, z] = pos[i], f = sstep(0, 1, (z / RS + 1) / 2), dz = E.D - z;
      L.x = x; L.y = y; L.z = z + (sc[i] - 1) * 0.08; L.s = sc[i];
      L.ry = Math.atan2(-x, dz); L.rx = Math.atan2(y, Math.hypot(x, dz)); // face the camera
      L.o = 0.3 + 0.7 * sstep(0.3, 0.55, f); L.b = 0.84 + 0.16 * f; L.blur = 0.55 * (1 - f) * (1 - f); L.order = Math.round(z * 200); L.img = i;
      return L;
    },
  };
};

// Spline walk (r4-spline-gallery-walk): the camera walks a closed loop between pictures standing on both sides of
// the path, looking ahead into each bend and leaning a little into it; far pictures fade into the light.
const splineWalk = () => {
  const N = 48, S = 512, H = 2.4;
  const curve = new CatmullRomCurve3([[0, 0], [4, -5], [11, -7], [16, -13], [13, -20], [5, -23], [-3, -19], [-4, -11], [-9, -5], [-6, 3]].map(([x, z]) => new Vector3(x, 0, z)), true, "centripetal");
  const PT = [], TG = []; // arc-length samples of the loop
  for (let k = 0; k <= S; k++) { const t = k / S; PT.push(curve.getPointAt(t % 1)); TG.push(curve.getTangentAt(t % 1)); }
  const at = (t, arr) => { const v = wrap(t, 1) * S, k = Math.floor(v), f = v - k, a = arr[k], b = arr[k + 1]; return [a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f]; };
  const cards = Array.from({ length: N }, (_, i) => {
    const t = (i + 0.5) / N, [px, pz] = at(t, PT), [tx, tz] = at(t, TG), side = i % 2 ? 1 : -1;
    const x = px - tz * side * 2.1, z = pz + tx * side * 2.1;
    return { x, z, ry: Math.atan2(px - x, pz - z) };
  });
  let ex = 0, ez = 0, fx = 0, fz = 1;
  return {
    fov: 54, fovAt: (a) => (a < 1 ? 72 : 54), cardH: H, aspect: 0.8, radius: 0.03, segs: 2, back: 0.7, shadow: 0.16,
    glass: { l: 1, r: 1, w: 0.24, refr: 0.75, bulge: 0.4, disp: 0.9, soft: 0.35, haze: 0.45, hl: 0.25 },
    motion: { kind: "flow", speed: 0.32 },
    pitch: () => 1,
    count: () => N,
    camera(E) {
      const t = E.u / N, [px, pz] = at(t, PT), [ax, az] = at(t + 0.035, PT), [t1x, t1z] = at(t, TG), [t2x, t2z] = at(t + 0.035, TG);
      const turn = t1x * t2z - t1z * t2x, lean = clamp(-turn * 1.5, -0.12, 0.12); // lean a little into the bend
      ex = px; ez = pz; const l = Math.hypot(ax - px, az - pz) || 1; fx = (ax - px) / l; fz = (az - pz) / l;
      return { eye: [px, 0.15, pz], target: [ax, 0.15, az], up: [-fz * lean, 1, fx * lean] }; // level: the frames stay upright
    },
    layout(i, E, L) {
      const c = cards[i], dx = c.x - ex, dz = c.z - ez, d = Math.hypot(dx, dz), ahead = (dx * fx + dz * fz) / (d || 1);
      const facing = (Math.sin(c.ry) * -dx + Math.cos(c.ry) * -dz) / (d || 1);
      L.x = c.x; L.y = 0.15; L.z = c.z; L.ry = c.ry; L.img = i * 3;
      L.o = (1 - sstep(13, 26, d)) * sstep(-0.35, 0.05, ahead) * sstep(-0.2, 0.15, facing);
      L.blur = 0.6 * sstep(5, 18, d); L.order = -Math.round(d * 10);
      return L;
    },
  };
};

// Barrel marquee (r4-barrel-marquee): one wide strip of landscape cards wrapped round a barrel whose axis stands
// upright; the middle bulges towards you, both ends bow away into the glass, and a push smears it with colour.
const barrelMarquee = () => {
  const GAPF = 1.06;
  return {
    fov: 30, cardH: 0.445, aspect: 1.18, segs: 32, radius: 0.04, pics: [4, 5, 6, 7, 8, 9, 0, 1, 2, 3],
    glass: { l: 1, r: 1, w: 0.22, refr: 0.85, bulge: 0.5, disp: 0.95, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "flow", speed: 0.38, dragScale: 0.6 },
    pitch: (E) => E.w * GAPF,
    fill(E) {
      const k = E.asp < 1 ? 1.2 : 1, w = E.w * k, h = E.h * k;
      const per = Math.max(9, Math.ceil((TAU * E.vx * 0.9) / (w * GAPF)));
      return { w, h, per, R: per * w * GAPF / TAU };
    },
    camera: (E) => ({ eye: [0, 0, E.R + E.D * 0.62], target: [0, 0, 0] }), // a little close: the ends bow away harder
    count: (E) => E.per,
    layout(i, E, L) {
      const r = rel(i, E.u, E.per), a = (r / E.per) * TAU, f = Math.cos(a);
      L.x = E.R * Math.sin(a); L.z = E.R * f; L.ry = a; L.bend = 1 / E.R;
      L.o = sstep(-0.05, 0.25, f); L.b = 0.8 + 0.2 * f; L.img = Math.round(E.u + r);
      L.mb = Math.min(0.014, Math.max(0, Math.abs(E.v) - 0.4) * 0.003); // the colour fringe of a push comes from the glass; this is its blur
      return L;
    },
  };
};

// Cover flow (r4-cover-flow): sleeves packed in a row; the middle one faces you square and comes forward,
// the rest swing away to either side, each over a faint reflection on the floor. It steps and settles on a sleeve,
// whose name shows in the corner.
const coverFlow = () => {
  const NEAR = 0.66, STEP = 0.27, LIFT = 0.105;
  return {
    fov: 30, cardH: 0.8, aspect: 0.8, segs: 2, radius: 0.02, back: 1,
    glass: { l: 1, r: 1, w: 0.22, refr: 0.75, bulge: 0.45, disp: 0.9, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "step", hold: 1.5, move: 0.85 },
    pitch: (E) => E.w * NEAR,
    fill(E) { const k = E.asp < 1 ? 1.15 : 1, w = E.w * k; return { w, h: E.h * k, side: 2 * Math.ceil((E.vx * 1.2 - NEAR * w) / (STEP * w)) + 5 }; },
    count: (E) => 2 * E.side, // the sleeves, then their reflections
    caption(E) {
      const current = wrap(Math.round(E.u), PIC_NAMES.length);
      return `${String(current + 1).padStart(2, "0")}  ${PIC_NAMES[current]}`;
    },
    layout(i, E, L) {
      const refl = i >= E.side, j = refl ? i - E.side : i, d = rel(j, E.u, E.side), a = Math.abs(d), s = sgn(d), m = Math.min(1, a), w = E.w;
      L.x = a <= 1 ? d * NEAR * w : s * (NEAR + (a - 1) * STEP) * w;
      L.z = (1 - sstep(0, 1, m)) * 0.65 * w - a * 0.002; L.ry = -s * 62 * D2R * sstep(0, 1, m);
      L.y = LIFT; L.img = Math.round(E.u + d); L.order = 100 - Math.round(a * 10);
      L.o = edgeFade(d, E.side); L.b = 1 - 0.12 * sstep(0, 3, a);
      if (refl) { L.y = LIFT - E.h * 1.02; L.rx = PI; L.reflection = true; L.o *= 0.17; L.b *= 0.9; L.order -= 200; } // mirrored under the sleeve
      return L;
    },
  };
};

// name, how it moves, one line on what it does (the atlas's own words, trimmed)
export const LAYOUTS = [
  { id: "glass-gallery", name: "Glass gallery", how: "Steps", make: glassGallery, line: "A clean row steps along while the frame's rims bend it like thick liquid glass." },
  { id: "glass-carousel", name: "Glass carousel", how: "Glides", make: glassCarousel, line: "A ring of curved cards turns around you; the side cards swing close and melt." },
  { id: "amphitheatre", name: "Amphitheatre", how: "Glides", make: amphitheatre, line: "Tiers of work rise around you like seats, a soft band of light sweeping along them." },
  { id: "marquee", name: "Bent marquee", how: "Glides", make: marquee, line: "Two ribbons wrap unseen cylinders, cross in an X and run opposite ways." },
  { id: "crossfire", name: "Crossfire", how: "Glides", make: crossfire, line: "Four lanes cross at different depths and stream past each other." },
  { id: "tilt-grid", name: "Tilt grid", how: "Glides", make: tiltGrid, line: "An endless wall laid back like a table top, bent into all four edges." },
  { id: "twist-band", name: "Twist band", how: "Glides", make: twistBand, line: "Rows ride up a band that twists like a ribbon, shading as they turn." },
  { id: "masonry", name: "Masonry", how: "Glides", make: masonry, line: "Columns of mixed shapes drift opposite ways and melt at top and bottom." },
  { id: "glass-stream", name: "Glass stream", how: "Glides", make: glassStream, line: "Three columns stream against each other and pour into glass at both ends." },
  { id: "glass-feed", name: "Glass feed", how: "Glides", make: glassFeed, line: "One column rises like a phone feed and swells as it enters and leaves." },
  { id: "melt-row", name: "Melt row", how: "Glides", make: meltRow, line: "A row glides sideways and melts into deep, milky glass at both sides." },
  { id: "orb-marquee", name: "Orb marquee", how: "Glides", make: orbMarquee, line: "Round plates glide through; thin glass pulls each into a rainbow smear." },
  { id: "side-push", name: "Side push", how: "Steps", make: sidePush, line: "Each new plate shoves the last off the frame with a quick motion blur." },
  { id: "flip-trio", name: "Flip trio", how: "Steps", make: flipTrio, line: "Three cards step along, each flipping round as it takes the middle." },
  { id: "tilted-drum", name: "Tilted drum", how: "Steps", make: tiltedDrum, line: "One strip of cards wraps a tilted drum, so every picture really curves away." },
  { id: "sphere-index", name: "Sphere index", how: "Glides", make: sphereIndex, line: "Plates ride a slowly turning sphere; the one facing you swells and gets named." },
  { id: "spline-walk", name: "Spline walk", how: "Glides", make: splineWalk, line: "A camera walks a looping path between pictures, leaning into the bends." },
  { id: "barrel-marquee", name: "Barrel marquee", how: "Glides", make: barrelMarquee, line: "A strip of cards rides a barrel, bowing away at both ends into the glass." },
  { id: "cover-flow", name: "Cover flow", how: "Steps", make: coverFlow, line: "Sleeves swing out of the middle; the one in front faces you square." },
  { id: "flare-duo", name: "Flare duo", how: "Steps", make: flareDuo, line: "One wide plate on a quiet page; the next wipes in on a flaring edge." },
];
