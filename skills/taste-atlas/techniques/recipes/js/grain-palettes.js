// grain-palettes.js · 18 premium gradient palettes for grain-light.frag, grain-mesh.frag and grain-silk.frag.
// Derived from measuring grainient.supply (11 Dec 2026): each is a light ramp in OKLCH [L, C, h°], ground -> core.
// Dark grounds: chroma peaks mid-ramp and the core goes near-white. Two-hue ramps keep the cool hue in the shadows and
// the warm hue in the light. Mesh palettes: C0 is the ground, C1..C4 the fields (analogous hues only).
// The guide and the same table: gradients.md.
export const PALETTES = [
 { id: "ember", name: "Ember", shader: "light", u: { SHAPE: 0, ANGLE: -24, RAYS: 0.5 }, stops: [[0.14, 0.02, 40], [0.33, 0.1, 32], [0.6, 0.2, 38], [0.8, 0.15, 62], [0.97, 0.04, 95]] },
 { id: "cobalt", name: "Cobalt", shader: "light", u: { SHAPE: 0, ANGLE: -14, RAYS: 0.2 }, stops: [[0.13, 0.025, 265], [0.3, 0.12, 264], [0.55, 0.2, 262], [0.8, 0.09, 250], [0.97, 0.015, 240]] },
 { id: "ultraviolet", name: "Ultraviolet", shader: "light", u: { SHAPE: 0, ANGLE: -36, RAYS: 0.8 }, stops: [[0.12, 0.03, 295], [0.32, 0.15, 292], [0.56, 0.24, 296], [0.79, 0.12, 305], [0.97, 0.02, 310]] },
 { id: "rose", name: "Rose horizon", shader: "light", u: { SHAPE: 1, RAYS: 0 }, stops: [[0.13, 0.025, 5], [0.35, 0.12, 8], [0.6, 0.21, 6], [0.82, 0.1, 355], [0.97, 0.015, 350]] },
 { id: "gilt", name: "Gilt", shader: "light", u: { SHAPE: 1, RAYS: 0.8 }, stops: [[0.14, 0.02, 75], [0.38, 0.08, 65], [0.67, 0.15, 68], [0.86, 0.11, 86], [0.98, 0.03, 100]] },
 { id: "glacier", name: "Glacier", shader: "light", u: { SHAPE: 0, ANGLE: -8, RAYS: 0.3 }, stops: [[0.13, 0.02, 225], [0.36, 0.07, 218], [0.63, 0.11, 210], [0.85, 0.07, 205], [0.98, 0.015, 200]] },
 { id: "lime", name: "Lime limb", shader: "light", u: { SHAPE: 1, RAYS: 0.15 }, stops: [[0.14, 0.02, 128], [0.4, 0.1, 128], [0.75, 0.19, 126], [0.9, 0.13, 115], [0.985, 0.04, 105]] },
 { id: "dusk", name: "Dusk", shader: "light", u: { SHAPE: 0, ANGLE: -30, RAYS: 0.4 }, stops: [[0.13, 0.03, 265], [0.3, 0.08, 258], [0.56, 0.16, 42], [0.78, 0.15, 58], [0.96, 0.04, 85]] },
 { id: "eclipse", name: "Eclipse", shader: "light", u: { SHAPE: 2, RAYS: 0, DISP: 1 }, stops: [[0.1, 0.015, 265], [0.28, 0.1, 268], [0.52, 0.18, 262], [0.78, 0.1, 225], [0.97, 0.02, 200]] },
 { id: "solar-ring", name: "Solar ring", shader: "light", u: { SHAPE: 2, RAYS: 0.2, DISP: 1 }, stops: [[0.11, 0.02, 30], [0.3, 0.12, 30], [0.56, 0.2, 38], [0.8, 0.14, 65], [0.97, 0.035, 95]] },
 { id: "infrared", name: "Infrared silk", shader: "silk", u: { DISP: 0.4, ANGLE: 28 }, stops: [[0.12, 0.03, 25], [0.32, 0.15, 27], [0.55, 0.22, 30], [0.73, 0.18, 42], [0.93, 0.07, 75]] },
 { id: "oil-slick", name: "Oil slick", shader: "silk", u: { DISP: 1, ANGLE: 35 }, stops: [[0.12, 0.02, 280], [0.3, 0.1, 280], [0.55, 0.16, 330], [0.78, 0.13, 20], [0.96, 0.03, 70]] },
 { id: "lagoon", name: "Lagoon silk", shader: "silk", u: { DISP: 0.5, ANGLE: 20 }, stops: [[0.12, 0.025, 250], [0.3, 0.08, 225], [0.55, 0.13, 205], [0.78, 0.11, 180], [0.96, 0.03, 160]] },
 { id: "graphite", name: "Graphite silk", shader: "silk", u: { DISP: 0, ANGLE: 24 }, stops: [[0.15, 0.005, 260], [0.3, 0.01, 260], [0.55, 0.015, 255], [0.8, 0.01, 250], [0.97, 0.003, 250]] },
 { id: "porcelain", name: "Porcelain", shader: "mesh", u: { LIFT: 0.5 }, stops: [[0.97, 0.012, 250], [0.84, 0.08, 232], [0.68, 0.15, 262], [0.9, 0.06, 300], [0.62, 0.17, 255]] },
 { id: "peach-milk", name: "Peach milk", shader: "mesh", u: { LIFT: 0.5 }, stops: [[0.97, 0.015, 70], [0.84, 0.1, 48], [0.7, 0.17, 25], [0.91, 0.09, 85], [0.64, 0.19, 15]] },
 { id: "mint-paper", name: "Mint paper", shader: "mesh", u: { LIFT: 0.5 }, stops: [[0.97, 0.015, 150], [0.85, 0.1, 168], [0.72, 0.13, 195], [0.92, 0.1, 125], [0.66, 0.13, 215]] },
 { id: "midnight-bloom", name: "Midnight bloom", shader: "mesh", u: { LIFT: 0.3 }, stops: [[0.13, 0.02, 270], [0.4, 0.15, 285], [0.32, 0.11, 255], [0.6, 0.19, 318], [0.72, 0.14, 300]] },
];
/** OKLCH stops -> the C0..C4 uniforms of the grain-*.frag recipes. */
export const uniformsOf = (p, extra = {}) => ({ ...Object.fromEntries(p.stops.map((s, i) => ["C" + i, s])), ...p.u, ...extra });
