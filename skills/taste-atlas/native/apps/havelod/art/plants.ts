// The crops, printed in flat inks like a tablecloth. A drawing is a list of plates: one path per ink, laid on in order.
import { blade, circle, GOLDEN, leaf, pod, rng, round, TAU } from "./shapes";

export type Crop = "tomato" | "courgette" | "carrot" | "beetroot" | "cabbage" | "bean" | "dahlia" | "lettuce";
export type Ink = "leaf" | "leafDark" | "leafLight" | "red" | "pink" | "sun" | "plum" | "plumLight" | "white" | "dark" | "blue";
export type Plate = { ink: Ink; d: string };

/** Collects marks per plate, so a bed of twelve plants is still only a handful of paths. */
class Press {
  private plates = new Map<string, Plate>();
  put(order: number, ink: Ink, d: string) {
    const key = `${String(order).padStart(2, "0")}${ink}`;
    const plate = this.plates.get(key);
    if (plate) plate.d += d; else this.plates.set(key, { ink, d });
  }
  done(): Plate[] { return [...this.plates.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, plate]) => plate); }
}

type Draw = (to: Press, x: number, y: number, r: number, turn: number, ripe: boolean, n: number) => void;

const lobed = (x: number, y: number, r: number, turn: number) =>
  round(x, y, (a) => { const q = a - turn; return r * (0.74 + 0.24 * Math.cos(5 * q) + 0.05 * Math.cos(15 * q) - (Math.cos(q) < -0.92 ? 0.3 : 0)); }, 40);

const plants: Record<Crop, Draw> = {
  cabbage(to, x, y, r, turn) {
    to.put(1, "plum", round(x, y, (a) => r * (0.94 + 0.07 * Math.cos(7 * (a - turn)) + 0.02 * Math.cos(23 * a)), 60));
    for (let i = 0; i < 7; i++) {
      const a = turn + (i / 7) * TAU;
      to.put(2, "pink", blade(x, y, a, r * 0.9, r * 0.07));
      for (const side of [-0.42, 0.42]) to.put(2, "pink", blade(x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, a + side, r * 0.36, r * 0.045));
    }
    to.put(3, "plumLight", round(x, y, (a) => r * (0.6 + 0.05 * Math.cos(5 * (a - turn) + 1)), 40));
    for (let i = 0; i < 5; i++) to.put(4, "plum", blade(x, y, turn + 0.5 + (i / 5) * TAU, r * 0.55, r * 0.05));
    to.put(5, "plum", round(x + r * 0.03, y, (a) => r * (0.34 + 0.03 * Math.cos(4 * a + turn)), 30));
    to.put(6, "plumLight", leaf(x - r * 0.22, y + r * 0.06, turn, r * 0.46, r * 0.2, 0.5));
  },
  lettuce(to, x, y, r, turn) {
    const frill = (k: number, waves: number, deep: number, off: number) => round(x, y, (a) => r * k * (1 - deep + deep * Math.cos(waves * (a + off))), waves * 4);
    to.put(1, "leaf", frill(1, 13, 0.08, turn));
    to.put(2, "leafLight", frill(0.8, 11, 0.09, turn + 0.4));
    to.put(3, "leaf", frill(0.54, 9, 0.1, turn + 0.2));
    to.put(4, "leafLight", frill(0.42, 7, 0.12, turn + 0.9));
    to.put(5, "white", round(x, y, (a) => r * 0.17 * (1 + 0.16 * Math.cos(5 * a + turn)), 24));
  },
  carrot(to, x, y, r, turn, ripe) {
    for (let i = 0; i < 8; i++) {
      const a = turn + i * GOLDEN, long = r * (0.9 + 0.24 * ((i * 37) % 10) / 10), light = i % 3 === 0;
      to.put(light ? 2 : 1, light ? "leafLight" : "leaf", blade(x, y, a, long, r * 0.09));
      for (let k = 1; k < 5; k++) {
        const at = ((k + 0.6) / 5.4) * long, size = r * 0.44 * (1.1 - k / 7);
        for (const side of [-0.85, 0.85]) to.put(light ? 2 : 1, light ? "leafLight" : "leaf", blade(x + Math.cos(a) * at, y + Math.sin(a) * at, a + side, size, r * 0.13));
      }
    }
    if (ripe) to.put(3, "sun", circle(x, y, r * 0.32));
    to.put(4, "leafDark", circle(x, y, r * 0.11));
  },
  beetroot(to, x, y, r, turn, ripe) {
    for (let i = 0; i < 7; i++) {
      const a = turn + (i / 7) * TAU, long = r * (i % 2 ? 1.05 : 0.88);
      to.put(i % 2 ? 1 : 3, i % 2 ? "leafDark" : "leaf", leaf(x + Math.cos(a) * r * 0.12, y + Math.sin(a) * r * 0.12, a, long, r * 0.42, 0.62, 0.5));
      to.put(i % 2 ? 2 : 4, "pink", leaf(x, y, a, long * 0.94, r * 0.075, 0.2));
      for (const k of [0.45, 0.68]) for (const s of [-0.7, 0.7]) to.put(i % 2 ? 2 : 4, "pink", blade(x + Math.cos(a) * long * k, y + Math.sin(a) * long * k, a + s, r * 0.17, r * 0.035));
    }
    to.put(5, "plum", circle(x, y, r * (ripe ? 0.32 : 0.14)));
    if (ripe) to.put(6, "plumLight", leaf(x - r * 0.18, y - r * 0.12, -0.5, r * 0.26, r * 0.1));
  },
  courgette(to, x, y, r, turn, ripe) {
    for (let i = 0; i < 6; i++) {
      const a = turn + (i / 6) * TAU, far = r * (i % 2 ? 0.64 : 0.52), size = r * (i % 2 ? 0.46 : 0.54);
      const lx = x + Math.cos(a) * far, ly = y + Math.sin(a) * far, layer = i % 2 ? 1 : 3;
      to.put(layer, i % 2 ? "leafDark" : "leaf", lobed(lx, ly, size, a));
      for (let k = -2; k <= 2; k++) to.put(layer + 1, i % 2 ? "leaf" : "leafLight", leaf(lx - Math.cos(a) * size * 0.4, ly - Math.sin(a) * size * 0.4, a + k * 0.62, size * (1.05 - Math.abs(k) * 0.12), size * 0.075, 0.3));
    }
    for (let i = 0; i < 2; i++) {
      const a = turn + 0.5 + i * 3.1, c = Math.cos(a), q = Math.sin(a), out = ripe ? 0.62 : 0.24;
      if (ripe) {
        to.put(6, "dark", pod(x + c * r * out, y + q * r * out, a + 0.25, r * 0.66, r * 0.3, r * 0.06));
        for (const s of [-0.08, 0.04]) to.put(7, "leafLight", pod(x + c * r * out - q * r * s, y + q * r * out + c * r * s, a + 0.25, r * 0.6, r * 0.04, r * 0.06));
      }
      const tx = x + Math.cos(a + 1.3) * r * 0.42, ty = y + Math.sin(a + 1.3) * r * 0.42;
      for (let k = 0; k < 5; k++) to.put(8, "sun", leaf(tx, ty, a + (k / 5) * TAU, r * 0.32, r * 0.22, 0.55));
      to.put(9, "white", circle(tx, ty, r * 0.06));
    }
  },
  tomato(to, x, y, r, turn, ripe) {
    for (let i = 0; i < 6; i++) {
      const a = turn + (i / 6) * TAU, ink = i % 2 ? "leafDark" : "leaf", layer = i % 2 ? 1 : 2;
      to.put(layer, ink, leaf(x, y, a, r * 1.04, r * 0.36, 0.72));
      for (const k of [0.36, 0.6]) for (const s of [-0.95, 0.95]) to.put(layer, ink, leaf(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, a + s, r * 0.46, r * 0.24, 0.6));
      to.put(3, "leafLight", blade(x, y, a, r * 0.86, r * 0.04));
    }
    for (let i = 0; i < 4; i++) {
      const a = turn + 0.5 + i * 1.62, far = r * (i ? 0.5 : 0.08), size = r * (0.3 - i * 0.025);
      tomato(to, x + Math.cos(a) * far, y + Math.sin(a) * far, size, a, ripe ? "red" : "leafLight", 4);
    }
  },
  bean(to, x, y, r, turn, ripe, n) {
    // Climbing beans hang on poles tied in a row, so a "plant" is one pair of poles with its leaves.
    to.put(1, "white", pod(x, y, 1.2, r * 2.1, r * 0.1));
    to.put(1, "white", pod(x, y, 1.94, r * 2.1, r * 0.1));
    for (let i = 0; i < 5; i++) {
      const a = turn + (i / 5) * TAU, far = i ? 0.5 : 0, size = r * 0.62, light = i % 2;
      const lx = x + Math.cos(a) * r * far, ly = y + Math.sin(a) * r * far;
      for (const s of [-1.6, 0, 1.6]) to.put(light ? 4 : 2, light ? "leaf" : "leafDark", leaf(lx, ly, a + s, size, size * 0.8, 0.42));
    }
    if (ripe) for (let i = 0; i < 3; i++) to.put(6, "leafLight", pod(x + (i - 1) * r * 0.5, y + ((n + i) % 2 ? 0.2 : -0.1) * r, 1.3 + ((n + i) % 3) * 0.2, r * 1.05, r * 0.17, r * 0.2));
    for (let k = 0; k < 3; k++) to.put(7, "pink", circle(x + (k - 1) * r * 0.17, y - r * (0.55 + (k % 2) * 0.13), r * 0.13));
  },
  dahlia(to, x, y, r, turn, ripe, n) {
    for (let i = 0; i < 6; i++) to.put(1, i % 2 ? "leaf" : "leafDark", leaf(x, y, turn + (i / 6) * TAU, r * 1.12, r * 0.4, 0.6));
    if (ripe) dahlia(to, x, y, r * 0.88, turn, (["pink", "sun", "white"] as const)[n % 3], (["red", "red", "pink"] as const)[n % 3], 3);
    else { to.put(3, "leafLight", circle(x, y, r * 0.3)); to.put(4, "pink", circle(x, y, r * 0.16)); }
  },
};

function tomato(to: Press, x: number, y: number, r: number, turn: number, ink: Ink, layer: number) {
  to.put(layer, ink, round(x, y, (a) => r * (0.97 + 0.03 * Math.cos(5 * (a - turn))), 20));
  to.put(layer + 1, ink === "red" ? "pink" : "white", leaf(x - r * 0.68, y - r * 0.28, -0.75, r * 0.66, r * 0.2, 0.5, 0.4));
  for (let k = 0; k < 5; k++) to.put(layer + 2, "leafDark", leaf(x, y, turn + (k / 5) * TAU, r * 0.62, r * 0.22, 0.4));
}

function dahlia(to: Press, x: number, y: number, r: number, turn: number, petal: Ink, heart: Ink, layer: number) {
  const ring = (count: number, long: number, wide: number, off: number, at: number, ink: Ink) => {
    for (let i = 0; i < count; i++) to.put(at, ink, leaf(x, y, turn + off + (i / count) * TAU, r * long, r * wide, 0.68, 0.35));
  };
  ring(14, 1, 0.25, 0, layer, petal);
  ring(14, 0.76, 0.045, 0, layer + 1, heart);
  ring(11, 0.66, 0.2, 0.2, layer + 2, petal);
  ring(11, 0.5, 0.04, 0.2, layer + 3, heart);
  to.put(layer + 4, heart, round(x, y, (a) => r * (0.24 + 0.03 * Math.cos(8 * a)), 24));
  to.put(layer + 5, "sun", circle(x, y, r * 0.12));
}

/** One plant with its centre at 0,0. */
export function plant(crop: Crop, r: number, seed = 1, ripe = true): Plate[] {
  const to = new Press();
  plants[crop](to, 0, 0, r, rng(seed)() * TAU, ripe, seed);
  return to.done();
}

/** How many rows a bed gets, and how wide apart: big things stand far from each other. */
const spacing: Record<Crop, number> = { cabbage: 25, lettuce: 20, carrot: 17, beetroot: 22, courgette: 38, tomato: 27, bean: 22, dahlia: 22 };

export type Spot = { x: number; y: number; r: number; seed: number };
export function spots(crop: Crop, w: number, h: number): Spot[] {
  const r = spacing[crop], roll = rng(crop.length * 31 + Math.round(w));
  const cols = Math.max(1, Math.round((w - 8) / (r * 1.86))), rows = Math.max(1, Math.round((h - 8) / (r * 1.86)));
  const out: Spot[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    out.push({ x: ((i + 0.5) / cols) * w + (roll() - 0.5) * r * 0.16, y: ((j + 0.5) / rows) * h + (roll() - 0.5) * r * 0.16, r: r * (0.94 + roll() * 0.12), seed: 1 + i + j * cols });
  }
  return out;
}

/** A planted bed. `ripe` is the share of plants that carry something to pick; `half` gives every other plant, so that two
 *  layers can move against each other. */
export function bed(crop: Crop, w: number, h: number, ripe: number, half?: 0 | 1): Plate[] {
  const to = new Press(), all = spots(crop, w, h), bearing = Math.round(all.length * ripe);
  // Pick the bearing plants spread over the bed instead of filling it from a corner.
  const order = all.map((_, i) => i).sort((a, b) => ((a * 7) % all.length) - ((b * 7) % all.length));
  const has = new Set(order.slice(0, bearing));
  all.forEach((s, i) => {
    if (half !== undefined && i % 2 !== half) return;
    plants[crop](to, s.x, s.y, s.r, rng(s.seed + crop.length)() * TAU, has.has(i), s.seed);
  });
  return to.done();
}

// ---- What you hold in your hand ----

export type Produce = Crop | "apple" | "jar" | "box";

/** One picked thing, about `r` in radius, centre 0,0. */
export function produce(kind: Produce, r: number, seed = 1): Plate[] {
  const to = new Press(), a = rng(seed)() * TAU;
  switch (kind) {
    case "tomato": tomato(to, 0, 0, r * 0.86, a, "red", 1); break;
    case "cabbage": plants.cabbage(to, 0, 0, r, a, true, seed); break;
    case "lettuce": plants.lettuce(to, 0, 0, r, a, true, seed); break;
    case "dahlia": dahlia(to, 0, 0, r, a, (["pink", "sun", "white"] as const)[seed % 3], (["red", "red", "pink"] as const)[seed % 3], 1); break;
    case "courgette":
      to.put(1, "leafDark", pod(0, 0, -0.9, r * 1.7, r * 0.62, r * 0.12));
      for (const s of [-0.16, 0.02, 0.2]) to.put(2, "leafLight", pod(r * s, r * s * 0.7, -0.9, r * 1.3, r * 0.05, r * 0.12));
      to.put(3, "leafLight", pod(r * 0.66, -r * 0.84, -0.9, r * 0.24, r * 0.26));
      break;
    case "carrot":
      for (const s of [-0.5, -0.2, 0.1, 0.4]) to.put(1, s > 0 ? "leaf" : "leafLight", leaf(r * 0.34, -r * 0.42, -0.9 + s * 1.3, r * 0.9, r * 0.24, 0.6));
      to.put(2, "sun", leaf(r * 0.5, -r * 0.58, 2.24, r * 1.86, r * 0.68, 0.16));
      for (const [k, w] of [[0.3, 0.2], [0.62, 0.17], [0.98, 0.12]]) to.put(3, "red", pod(r * (0.5 - k * 0.62) - r * w * 0.6, -r * (0.58 - k * 0.78) - r * w * 0.4, 0.66, r * w * 1.5, r * 0.045));
      break;
    case "beetroot":
      for (const s of [-0.45, 0, 0.45]) { to.put(1, "leaf", leaf(0, -r * 0.42, -Math.PI / 2 + s, r * 0.86, r * 0.32, 0.72, 0.4)); to.put(2, "pink", leaf(0, -r * 0.2, -Math.PI / 2 + s, r * 0.96, r * 0.08, 0.2)); }
      to.put(3, "plum", blade(0, r * 0.4, Math.PI / 2, r * 0.62, r * 0.16));
      to.put(3, "plum", round(0, r * 0.22, (q) => r * (0.54 + 0.02 * Math.cos(3 * q)), 24));
      to.put(4, "plumLight", leaf(-r * 0.4, r * 0.12, -0.8, r * 0.42, r * 0.13, 0.5, 0.4));
      break;
    case "bean":
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * r * 0.4, y = (i % 2) * r * 0.16;
        to.put(i, i % 2 ? "leaf" : "leafLight", pod(x, y, 1.42, r * 1.5, r * 0.3, r * 0.2));
        to.put(i, i % 2 ? "leaf" : "leafLight", blade(x + r * 0.1, y - r * 0.8, -1.2, r * 0.3, r * 0.05));
      }
      break;
    case "apple":
      to.put(1, "red", round(0, 0, (q) => r * (0.82 + 0.04 * Math.cos(5 * q)), 30));
      to.put(2, "pink", leaf(-r * 0.6, -r * 0.3, -0.8, r * 0.6, r * 0.22, 0.5, 0.4));
      to.put(3, "plum", circle(0, 0, r * 0.17));
      to.put(4, "dark", pod(r * 0.12, -r * 0.16, -0.9, r * 0.44, r * 0.1)); to.put(5, "leaf", leaf(r * 0.12, -r * 0.1, -0.2, r * 0.84, r * 0.36, 0.55));
      break;
    case "jar":
      to.put(1, "white", circle(0, 0, r * 0.88));
      to.put(2, "red", round(0, 0, (q) => r * (0.7 + 0.035 * Math.cos(16 * q)), 64));
      for (let i = 0; i < 6; i++) to.put(3, "white", leaf(0, 0, a + (i / 6) * TAU, r * 0.5, r * 0.22, 0.6, 0.4));
      to.put(4, "sun", circle(0, 0, r * 0.13));
      break;
    case "box":
      to.put(1, "sun", `M${-r * 0.82} ${-r * 0.62}h${r * 1.64}v${r * 1.24}h${-r * 1.64}Z`);
      for (const y of [-0.3, 0.02, 0.34]) to.put(2, "white", pod(0, r * y, 0, r * 1.3, r * 0.1));
      break;
  }
  return to.done();
}
