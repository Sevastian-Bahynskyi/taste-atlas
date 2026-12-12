// The fifteen layouts of "Ways to show work", one preset each, from the atlas's r11-align-*.js demos
// (library/demos/showpieces). Each is a factory, so a layout's own state (the flare's spring) starts fresh on every show.
// A preset: { fov, cardH, aspect, glass, motion, count(E), layout(i, E, L), camera?(E), pose?, fill?(E), frame?(E) }.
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
    fov: 30, cardH: 0.4, aspect: 1.25, segs: 24, pics: [3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2],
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
    fov: 30, cardH: 0.8, aspect: 0.8, axis: "y", pics: [3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2],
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
    fov: 30, cardH: 0.78, aspect: 0.8, pics: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0],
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
    fov: 30, cardH: 0.46, aspect: 1, radius: 0.5, pics: [1, 2, 3, 4, 5, 6, 7, 0, 8, 9, 10, 11],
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
    fov: 30, cardH: 0.96, aspect: 0.8, pics: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1],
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
    labels: '<span class="lab tl">Taste Atlas</span><span class="lab tr">Selected styles</span><span class="lab bl">2026</span><span class="lab br">Plates 01–12</span>',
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
  { id: "flare-duo", name: "Flare duo", how: "Steps", make: flareDuo, line: "One wide plate on a quiet page; the next wipes in on a flaring edge." },
];
