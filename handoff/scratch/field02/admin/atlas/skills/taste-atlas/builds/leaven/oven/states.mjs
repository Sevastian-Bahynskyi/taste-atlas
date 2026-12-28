// What is baked: every picture of the site as numbers for the renderer. bake.mjs draws them.
const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t);
const ease = (t) => t * t * (3 - 2 * t);

// One country loaf, last state first, because the site reads the night backwards. at: the step of the plan this state belongs to.
const LOAF = { uShape: 1, uCam: [0.62, 0, 9, 2.1], uAim: [0, 0.32, 0], uCrust: 0, uCut: 0, uOpen: 0, uRings: 0, uShaggy: 0, uAir: 0, uWet: 0, uSlack: 0, uDust: 0 };
export const NIGHT = [
  { at: "out", frames: 0, uBody: [1.16, 1.12, 1], uCrust: 1, uCut: 1, uOpen: 1, uRings: 1 },
  { at: "half baked", frames: 8, uBody: [1.17, 1.1, 1.01], uCrust: 0.5, uCut: 1, uOpen: 0.85, uRings: 1 },
  { at: "loaded", frames: 8, uBody: [1.2, 0.76, 1.06], uCut: 1, uOpen: 0.05, uRings: 1 },
  { at: "proofed", frames: 2, uBody: [1.2, 0.76, 1.06], uRings: 1 },
  { at: "shaped", frames: 9, uBody: [0.92, 0.72, 0.84], uRings: 0.55, uDust: 0.25 },
  { at: "cut", frames: 7, uBody: [0.98, 0.44, 0.84], uDust: 0.6, uSlack: 0.7, uAir: 0.3 },
  { at: "risen", frames: 6, uBody: [1.42, 0.74, 1.3], uSlack: 1, uAir: 0.75, uWet: 0.35 },
  { at: "bulk", frames: 7, uBody: [1.12, 0.46, 1.02], uSlack: 0.7, uAir: 0.1, uWet: 0.45 },
  { at: "mixed", frames: 6, uBody: [1.02, 0.52, 0.96], uShaggy: 0.72, uDust: 0.35 },
].map((s) => ({ ...LOAF, ...s }));
/** Frame numbers at which each state is reached: the page needs them to know when to say what. */
export const STOPS = NIGHT.reduce((list, s) => [...list, { at: s.at, frame: (list.at(-1)?.frame ?? 0) + s.frames }], []);
export const loafFrames = NIGHT.slice(1).reduce((all, b, i) => { const a = NIGHT[i]; for (let k = 1; k <= b.frames; k++) { const t = ease(k / b.frames); all.push(Object.fromEntries(Object.keys(LOAF).concat("uBody").map((key) => [key, key === "uShape" ? 1 : mix(a[key], b[key], t)]))); } return all; }, [Object.fromEntries(Object.entries(NIGHT[0]).filter(([k]) => k[0] === "u"))]);

// The leaven in its bowl, from just fed to ripe. On the page it breathes: the last frames run there and back.
export const leavenFrames = Array.from({ length: 16 }, (_, i) => { const t = ease(i / 15); return { ...LOAF, uShape: 6, uCam: [0.8, 0, 9, 1.8], uAim: [0, 0.42, 0], uBody: [1, 0.36 + t * 0.34, 1], uAir: 0.12 + t * 0.95, uWet: 0.8, uSeed: 3 + t * 0.35 }; });

// The five breads. fall 0..1: what is left of each when the oven kept it waiting.
const B = { uCam: [0.72, 0, 9, 1.66], uAim: [0, 0.24, 0], uCut: 1, uSeed: 1 };
const BREADS = {
  country: [{ uShape: 1, uCam: [0.72, 0, 9, 1.8], uBody: [1.16, 1.12, 1], uRings: 1 }, { uBody: [1.32, 0.46, 1.2], uRings: 0.8 }],
  baguette: [{ uShape: 2, uCam: [0.72, 0.16, 9, 1.72], uBody: [1.3, 0.25, 0.28], uDust: 0.2 }, { uBody: [1.32, 0.13, 0.36] }],
  croissant: [{ uShape: 3, uBody: [1, 0.42, 0.42] }, { uBody: [1, 0.22, 0.47] }],
  bun: [{ uShape: 4, uBody: [1, 0.62, 1], uDust: 1 }, { uBody: [1.12, 0.3, 1.12] }],
  rye: [{ uShape: 5, uCam: [0.72, 0.18, 9, 1.72], uBody: [1.05, 0.7, 0.55], uDust: 0.15 }, { uBody: [1.05, 0.5, 0.55] }],
};
export const FALLS = [0, 0.35, 0.7, 1];
export const breads = Object.fromEntries(Object.entries(BREADS).map(([id, [good, bad]]) => [id, FALLS.map((f) => ({ ...B, ...good, uBody: mix(good.uBody, bad.uBody, f), uRings: mix(good.uRings ?? 0, bad.uRings ?? good.uRings ?? 0, f), uCrust: 1 - f * 0.45, uOpen: Math.max(0.1, 1 - f * 1.3), uSlack: f }))]));

const DIGIT = { uShape: 0, uT: 0.2, uAim: [0, 0.1, 0], uCut: 0 };
export const LOOKS = { crust: { ...DIGIT, uCrust: 1, uCut: 1, uOpen: 1, uDust: 0.12 }, dough: { ...DIGIT, uDust: 0.7 } };
