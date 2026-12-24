// The night, drawn as dough. One load is one strand: leaven, mix, bulk (all loads of a mix lie together), cut, shape, proof, crust.
// Its thickness is how far it has risen. model() is pure numbers and paint() pure markup, so a change is a tween between two models.
import { BY_ID, DOUGHS, clock, span } from "./plan.js";

const HEAT = 90;                                             // minutes a cold deck needs before the first load
export const DAY = [-9 * 60, 9 * 60];                        // the fixed clock: 15:00 the day before to 09:00
const r1 = (n) => Math.round(n * 10) / 10;
const INK = "#2b1710", DOUGH = "#f7e7c3", DOUGH_EDGE = "#cfae74", FLOUR = "#fffaf0", CRUST = "#bf5f1b", CRUST_EDGE = "#7c330d", CRUST_LIGHT = "#e59a42", CUT = "#ffe9b8";
// oven heat as colour, 180 to 250 °C
export const heatColour = (t) => { const k = Math.max(0, Math.min(1, (t - 185) / 62)), a = [255, 190, 74], b = [232, 74, 28]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(" ")})`; };

const LANES = DOUGHS.map((d) => d.id);
/** Where everything lies across the time axis. size: the room for doughs, ovens and hands together. */
export function lanes(plan, size, { ovenRow = 26, handRow = 20, part = "all", even = false } = {}) {
  const count = (id) => plan?.loads.filter((l) => l.dough === id).length ?? 0;
  const o = part === "all" ? plan.ovens.length : 0, h = part === "all" ? plan.tasks.length : 0;
  const below = o ? 26 + o * ovenRow + 26 + h * handRow : 0, room = size - below, base = Math.min(30, room / 11), units = LANES.reduce((n, id) => n + Math.max(count(id), 1), 0);
  const row = Math.min(34, (room - base * LANES.length) / units);
  let at = 0; const doughs = {};
  for (const id of LANES) { const n = Math.max(count(id), 1), w = even ? room / 5 : base + n * row + Math.max(0, (room - base * 5 - row * units) / 5); doughs[id] = { at, w, mid: at + w / 2, row: even ? Math.min(22, (w - 6) / n) : row, n: count(id) }; at += w; }
  const ovens = Array.from({ length: o }, (_, i) => ({ at: at + 26 + i * ovenRow, w: ovenRow - 4 }));
  const hands = Array.from({ length: h }, (_, i) => ({ at: at + 26 + o * ovenRow + 26 + i * handRow, w: handRow - 5 }));
  return { doughs, ovens, hands, size: below ? at + below : at };
}

/** One entry per load, always the same number of points for the same dough: that is what lets one night turn into another. */
export function model(plan, lane) {
  const out = new Map();
  for (const id of LANES) {
    const L = lane.doughs[id], mine = plan.batches.filter((b) => b.dough === id).sort((a, b) => a.loads[0].cut - b.loads[0].cut), feed = mine[0]?.steps.find((s) => s.kind === "feed");
    let row = 0, k = 0; const p = L.row;
    for (const batch of mine) {
      const wide = batch.loads.length * p, B = L.mid - (L.n * p) / 2 + row * p + wide / 2;
      const mix = batch.steps.find((s) => s.kind === "mix"), bulk = batch.steps.find((s) => s.kind === "bulk");
      for (const load of batch.loads) {
        const y = L.mid - (L.n * p) / 2 + (row++ + 0.5) * p, pts = [], add = (t, c, h, s = 1) => pts.push([t, c + (y - c) * s, h]);
        if (feed) { const a = feed.from, b = mix.from; [[0, 0.05], [0.3, 0.07], [0.6, 0.12], [0.85, 0.17], [1, 0.18]].forEach(([u, h]) => pts.push([a + (b - a) * u, L.mid + (B - L.mid) * u ** 6, Math.max(2.5, h * p)])); }
        if (mix) {
          pts.push([mix.from + 4, B + (y - B) * 0.55, p * 0.3]);
          for (const u of [0, 0.3, 0.6, 0.85, 1]) add(mix.to + (bulk.first - mix.to) * u, B, (p / 2) * (0.62 + 0.38 * Math.sin((u * Math.PI) / 2)) + 0.8, 0.62 + 0.38 * Math.sin((u * Math.PI) / 2));
          pts.push([Math.max(bulk.first + 0.1, load.cut - 3), y, p / 2 + 0.8]);
        }
        const bench = load.steps.filter((s) => s.hand != null && s.kind !== "load" && s.kind !== "unload"), proof = load.steps.find((s) => s.kind === "proof");
        pts.push([bench[0].from + (mix ? 6 : 0), y, p * 0.27], [bench.at(-1).to, y, p * 0.25]);
        for (const u of [0.35, 0.7, 1]) pts.push([proof.from + (load.bake.from - proof.from) * u, y, p * (0.25 + 0.17 * Math.sin((u * Math.PI) / 2))]);
        out.set(`${id}${k++}`, { id, pts, row: p, y, bake: [load.bake.from, load.bake.to], over: load.steps.find((s) => s.kind === "proof").over, bulk: bulk ? [load.cut, Math.max(0, load.cut - mix.to - BY_ID[id].steps.find((s) => s.kind === "bulk").max)] : [0, 0], pieces: load.pieces, load });
      }
    }
  }
  return out;
}
export const tween = (a, b, k) => {                         // new loads grow out of nothing, dropped ones just go
  if (k >= 1) return b;
  const out = new Map(), mix = (x, y) => x + (y - x) * k;
  for (const [key, to] of b) {
    const from = a.get(key), same = from?.pts.length === to.pts.length;
    out.set(key, { ...to, row: same ? mix(from.row, to.row) : to.row * k, y: same ? mix(from.y, to.y) : to.y, bake: same ? to.bake.map((v, i) => mix(from.bake[i], v)) : to.bake,
      pts: to.pts.map((p, i) => (same ? p.map((v, j) => mix(from.pts[i][j], v)) : [p[0], p[1], p[2] * k])) });
  }
  return out;
};

/** x: minutes to pixels. up: phone, time runs upward and the doors are at the top. */
export const scale = (length, up) => { const per = length / (DAY[1] - DAY[0]); return up ? (clockMin) => (DAY[1] - clockMin) * per : (clockMin) => (clockMin - DAY[0]) * per; };

function band(pts, x, up, grow = 0, dc = 0) {
  const top = pts.map(([t, c, h]) => [x(t), c + dc - h - grow]), low = pts.map(([t, c, h]) => [x(t), c + dc + h + grow]).reverse(), q = [...top, ...low], n = q.length;
  const xy = ([a, b]) => (up ? `${r1(b)} ${r1(a)}` : `${r1(a)} ${r1(b)}`), mid = (a, b) => xy([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  let d = `M${mid(q[n - 1], q[0])}`;
  for (let i = 0; i < n; i++) d += `Q${xy(q[i])} ${mid(q[i], q[(i + 1) % n])}`;
  return d + "Z";
}
const rect = (x, up, a, b, c, h, r, attrs) => { const p = x(a), q = x(b), at = Math.min(p, q), l = Math.abs(q - p); return up ? `<rect x="${r1(c - h)}" y="${r1(at)}" width="${r1(h * 2)}" height="${r1(l)}" rx="${r}" ${attrs}/>` : `<rect x="${r1(at)}" y="${r1(c - h)}" width="${r1(l)}" height="${r1(h * 2)}" rx="${r}" ${attrs}/>`; };

/** The strands. open: opening time in minutes after midnight; shift(key) lets each load trail a little behind the doors. */
export function strands(m, { x, up, open, shift = () => 0 }) {
  let cast = "", edge = "", body = "", light = "", crust = "", hatch = "";
  for (const [key, s] of m) {
    const move = open + shift(key), at = (t) => x(t + move), g = [...s.pts], end = g.at(-1), tail = [...g, [s.bake[0] + 3, end[1], end[2]]];
    edge += band(tail, at, up, 0, s.row * 0.05); body += band(tail, at, up, -s.row * 0.03, -s.row * 0.02);
    light += band(tail.map(([t, c, h]) => [t, c - h * 0.42, h * 0.26]), at, up);
    cast += band(tail, at, up, 0, 5) + "";
    const h = Math.min(s.row * 0.47, 17), long = Math.abs(at(s.bake[1]) - at(s.bake[0])), c = s.y;
    cast += "";
    crust += rect(at, up, s.bake[0], s.bake[1], c + s.row * 0.05, h, Math.min(h, long / 2.2), `fill="${CRUST_EDGE}"`) + rect(at, up, s.bake[0], s.bake[1], c, h * 0.92, Math.min(h * 0.92, long / 2.2), `fill="${CRUST}"`)
      + rect(at, up, s.bake[0] + 3, s.bake[1] - 3, c - h * 0.36, h * 0.24, h * 0.24, `fill="${CRUST_LIGHT}"`);
    const cuts = Math.max(1, Math.round(long / 11)), a = at(s.bake[0]), dir = Math.sign(at(s.bake[1]) - a);
    for (let i = 0; i < cuts; i++) { const u = a + (dir * long * (i + 0.5)) / cuts, w = Math.min(4, long / cuts / 2.4), v = h * 0.52; const P = (p, q) => (up ? `${r1(c + q)} ${r1(p)}` : `${r1(p)} ${r1(c + q)}`); crust += `<path d="M${P(u - w, v)}Q${P(u - w * 0.9, -v * 0.3)} ${P(u + w, -v)}Q${P(u + w * 0.9, v * 0.3)} ${P(u - w, v)}Z" fill="${CUT}"/>`; }
    if (s.bulk[1]) hatch += rect(at, up, s.bulk[0] - s.bulk[1], s.bulk[0], c, s.row * 0.46, 2, 'fill="url(#too-long)"');
    if (s.over) hatch += rect(at, up, s.bake[0] - s.over, s.bake[0], c, s.row * 0.42, 2, 'fill="url(#too-long)"');
  }
  return `<path d="${cast}" fill="#1f5f86" opacity=".28"/><path d="${edge}" fill="${DOUGH_EDGE}"/><path d="${body}" fill="${DOUGH}"/><path d="${light}" fill="${FLOUR}"/>${hatch}${crust}`;
}
export const DEFS = `<defs><pattern id="too-long" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.6" height="6" fill="${INK}"/></pattern></defs>`;

/** Ovens and hands, for the wide chart. */
export function rooms(plan, lane, { x, open }) {
  let out = "";
  plan.ovens.forEach((bakes, i) => {
    const o = lane.ovens[i], c = o.at + o.w / 2;
    if (!bakes.length) return;
    out += rect((t) => x(t + open), false, bakes[0].from - HEAT, 0, c, o.w / 2, 5, `fill="${INK}"`);      // dark from the minute it is switched on
    for (const b of bakes) { const long = x(b.to) - x(b.from); out += `<g data-load="${plan.loads.indexOf(b.load)}">${rect((t) => x(t + open), false, b.from, b.to, c, o.w / 2 - 3, 3, `fill="${heatColour(b.heat)}"`)}${long > 19 ? `<text x="${r1((x(b.from + open) + x(b.to + open)) / 2)}" y="${r1(c + 4)}" text-anchor="middle" class="t-oven">${b.heat}</text>` : ""}</g>`; }
  });
  plan.tasks.forEach((list, i) => {
    const h = lane.hands[i], c = h.at + h.w / 2;
    const s = plan.shifts[i]; if (s) out += rect((t) => x(t + open), false, s.from, s.to, c, 1, 0, `fill="${INK}" opacity=".45"`);
    for (const t of list) if (t.kind !== "feed") out += rect((q) => x(q + open), false, t.from + 0.6, t.to - 0.6, c, h.w / 2, 2, `fill="${INK}"`);
  });
  return out;
}

/** The words on the dough, where there is room for them. */
export function names(plan, lane, { x, open }) {
  let out = ""; const put = (kind, from, to, y, long) => { const a = x(from + open), b = x(to + open), text = `${kind} ${span(long)}`; if (b - a > text.length * 6.6) out += `<text x="${r1((a + b) / 2)}" y="${r1(y + 4.5)}" text-anchor="middle" class="t-dough">${text}</text>`; };
  for (const id of LANES) {
    const L = lane.doughs[id]; let row = 0, first = true;
    for (const b of plan.batches.filter((q) => q.dough === id).sort((p, q) => p.loads[0].cut - q.loads[0].cut)) {
      const mid = L.mid - (L.n * L.row) / 2 + (row + b.loads.length / 2) * L.row, bulk = b.steps.find((s) => s.kind === "bulk"), feed = b.steps.find((s) => s.kind === "ripen");
      if (feed) out += `<text x="${r1(x(-600 + open))}" y="${r1(L.mid + 21)}" text-anchor="middle" class="t-dough">leaven ripens ${span(feed.to - feed.from)}</text>`;
      if (bulk) put("bulk", bulk.from, bulk.first, mid, bulk.first - bulk.from);
      if (first) { const l = b.loads[0], p = l.steps.find((s) => s.kind === "proof"); put("proof", p.from, p.to - p.over, L.mid - (L.n * L.row) / 2 + L.row / 2, p.to - p.from - p.over); }
      first = false; row += b.loads.length;
    }
  }
  return out;
}

export function hours({ x, up, length, across }) {
  let out = "";
  for (let t = DAY[0]; t <= DAY[1]; t += 60) {
    const p = r1(x(t)), major = (t / 60 + 24) % 3 === 0;
    out += up ? `<path d="M0 ${p}H${across}" class="${major ? "tick major" : "tick"}"/>` : `<path d="M${p} 0V${across}" class="${major ? "tick major" : "tick"}"/>`;
  }
  return out;
}

const STEP = { feed: "Feed the leaven", ripen: "Leaven ripens", mix: "Mix", bulk: "Bulk", divide: "Divide", rest: "Rest", shape: "Shape", proof: "Proof", load: "Load the oven", bake: "Bake", unload: "Out of the oven" };
export const stepName = (kind) => STEP[kind];
/** What a load is doing at a moment, in words. */
export function read(plan, load, t, open) {
  const dough = BY_ID[load.dough], batch = plan.batches.find((b) => b.loads.includes(load)), s = [...load.steps, ...batch.steps].filter((q) => t >= q.from && t <= q.to).sort((a, b) => a.to - a.from - (b.to - b.from))[0];
  if (!s) return t > load.bake.to ? { name: `${load.pieces} ${dough.many}`, what: "Cooling", when: `out at ${clock(open, load.bake.to)}`, more: "" } : null;
  const heat = s.heat ? ` at ${s.heat} °C` : "", all = batch.steps.includes(s) && batch.loads.length > 1;
  return { name: `${all ? batch.loads.reduce((n, l) => n + l.pieces, 0) : load.pieces} ${dough.many}`, what: `${STEP[s.kind]} ${span(s.to - s.from)}${heat}`, when: `${clock(open, s.from)} to ${clock(open, s.to)}`, more: s.over ? `${span(s.over)} too long` : s.oven != null ? `oven ${s.oven + 1}` : s.hand != null ? `person ${s.hand + 1}` : "" };
}
