// The night as numbers and words. One load is one trail of dough: leaven, mix, the long rise, then the pieces cut from it, rising again, and the oven.
// Its thickness is how far it has risen. model() is pure numbers, skin.js paints them, so a change is a tween between two models.
import { BY_ID, DOUGHS, clock, span } from "./plan.js";

const HEAT = 40;                                              // what is shown of an oven warming up
const r1 = (n) => Math.round(n * 10) / 10, INK = "#2b1710";
// oven heat as colour, 180 to 250 °C
export const heatColour = (t) => { const k = Math.max(0, Math.min(1, (t - 185) / 62)), a = [255, 190, 74], b = [232, 74, 28]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(" ")})`; };

const LANES = DOUGHS.map((d) => d.id);
export const SIZE = { words: 30, row: 30, base: 34, oven: 30, hand: 26, gap: 30 };   // a wide chart is as high as it has to be
/** Where everything lies across the time axis. across: a fixed width (phone), or nothing: then the chart takes what it needs. */
export function lanes(plan, across) {
  const count = (id) => plan?.loads.filter((l) => l.dough === id).length ?? 0, ov = plan.ovens.length, ha = plan.tasks.length, doughs = {};
  if (across) {                                               // phone: five equal columns, then ovens and people as thin ones
    const oven = 11, hand = 7, side = ov * (oven + 2) + ha * (hand + 2) + 14, each = (across - side) / LANES.length;
    LANES.forEach((id, i) => { const n = Math.max(count(id), 1); doughs[id] = { at: i * each, w: each, mid: (i + 0.5) * each, row: Math.min(23, (each - 5) / n), n: count(id) }; });
    const at = each * LANES.length + 6;
    return { doughs, ovens: Array.from({ length: ov }, (_, i) => ({ at: at + i * (oven + 2), w: oven })), hands: Array.from({ length: ha }, (_, i) => ({ at: at + ov * (oven + 2) + 6 + i * (hand + 2), w: hand })), size: across };
  }
  let at = SIZE.words;
  for (const id of LANES) { const n = Math.max(count(id), 1), row = n > 4 ? 130 / n : SIZE.row, w = SIZE.base + n * row; doughs[id] = { at, w, mid: at + w / 2, row, n: count(id) }; at += w; }
  const ovens = Array.from({ length: ov }, (_, i) => ({ at: at + 14 + i * SIZE.oven, w: SIZE.oven - 4 })); at += 14 + ov * SIZE.oven;
  const hands = Array.from({ length: ha }, (_, i) => ({ at: at + SIZE.gap / 2 + i * SIZE.hand, w: SIZE.hand - 4 })); at += SIZE.gap / 2 + ha * SIZE.hand;
  return { doughs, ovens, hands, size: at + 4 };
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
        if (feed) { const a = feed.from, b = mix.from; [[0, 0.06], [0.3, 0.1], [0.6, 0.17], [0.9, 0.24], [1, 0.2]].forEach(([u, h]) => pts.push([a + (b - a) * u, L.mid + (B - L.mid) * u ** 6, Math.max(2.5, h * p)])); }
        if (mix) {
          pts.push([mix.from + 2, B + (y - B) * 0.6, p * 0.3]);
          for (const u of [0, 0.3, 0.6, 0.85, 1]) add(mix.to + (bulk.first - mix.to) * u, B, (p / 2) * (0.5 + 0.5 * Math.sin((u * Math.PI) / 2)) + 0.8, 0.62 + 0.38 * Math.sin((u * Math.PI) / 2));
          pts.push([Math.max(bulk.first + 0.1, load.cut - 1), y, p / 2 + 0.6]);
        }
        const bench = load.steps.filter((s) => s.hand != null && s.kind !== "load" && s.kind !== "unload"), proof = load.steps.find((s) => s.kind === "proof");
        pts.push([bench[0].from + (mix ? 4 : 0), y, p * 0.24], [bench.at(-1).to, y, p * 0.25]);
        for (const u of [0.35, 0.7, 1]) pts.push([proof.from + (load.bake.from - proof.from) * u, y, p * (0.25 + 0.2 * Math.sin((u * Math.PI) / 2))]);
        const over = proof.over, late = bulk ? Math.max(0, load.cut - mix.to - BY_ID[id].steps.find((s) => s.kind === "bulk").max) : 0;
        out.set(`${id}${k++}`, { id, pts, row: p, y, bake: [load.bake.from, load.bake.to], mix: mix && [mix.from, mix.to], air: mix && [mix.to, load.cut], cut: mix ? load.cut : bench[0].from, sour: [[load.bake.from - over, load.bake.from, over], [load.cut - late, load.cut, late]].filter((s) => s[2]), pieces: load.pieces, load });
      }
    }
  }
  return out;
}
export const tween = (a, b, k) => {                         // new loads grow out of nothing, dropped ones just go
  if (k >= 1) return b;
  const out = new Map(), mix = (x, y) => x + (y - x) * k;
  for (const [key, to] of b) {
    const from = a.get(key), same = from?.pts.length === to.pts.length, pair = (n) => to[n] && (same && from[n] ? to[n].map((v, i) => mix(from[n][i], v)) : to[n]);
    out.set(key, { ...to, row: same ? mix(from.row, to.row) : to.row * k, y: same ? mix(from.y, to.y) : to.y, bake: pair("bake"), cut: same ? mix(from.cut, to.cut) : to.cut, mix: pair("mix"), air: pair("air"), sour: [],
      pts: to.pts.map((p, i) => (same ? p.map((v, j) => mix(from.pts[i][j], v)) : [p[0], p[1], p[2] * k])) });
  }
  return out;
};

/** The part of the clock a night needs, in minutes of the day. The leaven's long afternoon is folded into a short lead. */
export const reach = (plan, open) => (plan ? { from: open + plan.begin - 20, to: open + 30, first: open + plan.first - 10, fed: !!plan.feed } : { from: open - 480, to: open + 30, first: open - 480, fed: false });
/** Minutes to pixels and back. up: phone, time runs upward and the doors are at the top. */
export function scale({ from, to, first, fed }, length, up) {
  const lead = fed ? (up ? 54 : 104) : 0, per = (length - lead - (up ? 0 : 34)) / (to - from), short = lead ? (lead - 8) / Math.max(1, from - first) : 0;
  const x = (t) => { const p = t >= from ? lead + (t - from) * per : lead - (from - t) * (short || per); return up ? length - p : p; };
  x.back = (px) => { const p = up ? length - px : px; return p >= lead ? from + (p - lead) / per : from - (lead - p) / (short || per); };
  return Object.assign(x, { per, lead, from, to });
}
/** A model in minutes becomes a strand in pixels, measured from its own oven, so that a moved night can keep its picture. */
export function inPixels(s, x, up, open) {
  const at = (t) => { const p = x(t + open); return up ? -p : p; }, pair = (q) => q && [at(q[0]), at(q[1])];
  return { pts: s.pts.map(([t, c, h]) => [at(t), c, h]), mix: pair(s.mix), air: pair(s.air), bake: pair(s.bake), cut: at(s.cut), end: at(s.bake[0]), sour: s.sour.map(pair), y: Math.round(s.y) };
}

const rect = (x, a, b, c, h, r, attrs) => `<rect x="${r1(x(a))}" y="${r1(c - h)}" width="${r1(Math.max(1, x(b) - x(a)))}" height="${r1(h * 2)}" rx="${r}" ${attrs}/>`;
const bar = (x, up, a, b, L, attrs, r = 3) => { if (!up) return rect(x, a, b, L.at + L.w / 2, L.w / 2, r, attrs); const p = x(b), q = x(a); return `<rect x="${r1(L.at)}" y="${r1(p)}" width="${L.w}" height="${r1(Math.max(1, q - p))}" rx="${Math.min(r, 2)}" ${attrs}/>`; };
const JOB = { mix: "Mix", divide: "Cut", shape: "Shape" };
/** Ovens and people. */
export function rooms(plan, lane, { x, up, open }) {
  let out = ""; const X = (t) => x(t + open), word = (text, a, b, L, cls) => (!up && X(b) - X(a) > text.length * 6.4 + 6 ? `<text x="${r1((X(a) + X(b)) / 2)}" y="${r1(L.at + L.w / 2 + 4.6)}" text-anchor="middle" class="${cls}">${text}</text>` : ""), of = (load) => (load ? ` data-load="${plan.loads.indexOf(load)}"` : "");
  plan.ovens.forEach((bakes, i) => {
    const L = lane.ovens[i]; if (!bakes.length) return;
    out += bar(X, up, bakes[0].from - HEAT, 0, L, `fill="${INK}"`, 6);
    for (const b of bakes) { const d = BY_ID[b.load.dough], full = `${b.load.pieces} ${d.short ?? d.many}, ${b.heat}°`, wide = X(b.to) - X(b.from); out += `<g${of(b.load)}>${bar(X, up, b.from, b.to, up ? L : { at: L.at + 3, w: L.w - 6 }, `fill="${heatColour(b.heat)}"`)}${up ? "" : word(wide > full.length * 6.4 + 6 ? full : `${b.heat}°`, b.from, b.to, L, "t-oven")}</g>`; }
  });
  plan.tasks.forEach((list, i) => {
    const L = lane.hands[i], s = plan.shifts[i];
    if (s) out += bar(X, up, s.from, s.to, { at: L.at + L.w / 2 - 1, w: 2 }, `fill="${INK}" opacity=".4"`, 0);
    for (const t of list) if (t.kind !== "feed") { const loads = t.load ? of(t.load) : ` data-loads="${plan.batches.find((b) => b.steps.some((q) => q.from === t.from && q.kind === t.kind))?.loads.map((l) => plan.loads.indexOf(l)).join(" ") ?? ""}"`; out += `<g${loads}>${bar(X, up, t.from + 0.6, t.to - 0.6, L, `fill="${INK}"`)}${JOB[t.kind] ? word(JOB[t.kind], t.from, t.to, L, "t-hand") : ""}</g>`; }
  });
  return out;
}

/** The stages, named once, above the first dough; and every wait that is too long, said where it happens. */
export function names(plan, lane, { x, up, open, m }) {
  const X = (t) => x(t + open), say = (text, a, b, y) => { const at = (X(a) + X(b)) / 2, wide = text.length * 6.6; if (at - wide / 2 < taken) return ""; taken = at + wide / 2 + 10; return `<text x="${r1(at)}" y="${r1(y)}" text-anchor="middle" class="t-dough">${text}</text>`; };
  let out = "", taken = -99;                                  // a name that would run into the one before it is left out
  if (!up) {
    const id = LANES.find((k) => lane.doughs[k].n), L = lane.doughs[id], b = plan.batches.filter((q) => q.dough === id).sort((p, q) => p.loads[0].cut - q.loads[0].cut)[0], l = b.loads[0], y = L.mid - (L.n * L.row) / 2 - 11, step = (k) => [...b.steps, ...l.steps].find((s) => s.kind === k);
    const mix = step("mix"), bulk = step("bulk"), proof = step("proof"), feed = step("feed"), bench = l.steps.filter((s) => s.hand != null && s.kind !== "load" && s.kind !== "unload");
    if (feed) { taken = 100; out += `<text x="0" y="${r1(y)}" class="t-dough">Leaven, fed ${clock(open, feed.from)}</text>`; }
    if (mix) out += say("Mix", mix.from, mix.to, y) + say(`Rises ${span(bulk.first - bulk.from)}`, bulk.from, bulk.first, y);
    out += say(mix ? "Cut, shape" : "Shape", bench[0].from, bench.at(-1).to, y) + say(`Rises again ${span(proof.to - proof.from - proof.over)}`, proof.from, proof.to, y) + say(`Bakes ${span(l.bake.to - l.bake.from)}`, l.bake.from, l.bake.to, y);
  }
  const said = [];
  for (const s of m?.values() ?? []) for (const [a, b, by] of s.sour) {
    if (!up) { out += `<text x="${r1(X(b) - 4)}" y="${r1(s.y + 5)}" text-anchor="end" class="t-sour">${span(by)} too long</text>`; continue; }
    const y = X(b) - 4; if (said.some((p) => Math.abs(p[0] - s.y) < 34 && Math.abs(p[1] - y) < 16)) continue;   // two side by side: one figure is enough, a touch tells the other
    said.push([s.y, y]); out += `<text x="${r1(s.y)}" y="${r1(y)}" text-anchor="middle" class="t-sour">+${by}</text>`;
  }
  return out;
}

export function hours({ x, up, across }) {
  let out = ""; const step = up || x.per < 1 ? 120 : 60;
  if (x.lead) { const p = r1(x(x.from)); out += up ? `<path d="M0 ${p}H${across}" class="fold"/>` : `<path d="M${p} ${SIZE.words}V${across}" class="fold"/>`; }
  for (let t = Math.ceil(x.from / step) * step; t <= x.to; t += step) { const p = r1(x(t)); out += up ? `<path d="M0 ${p}H${across}" class="tick"/>` : `<path d="M${p} ${SIZE.words}V${across}" class="tick"/>`; }
  return out;
}
/** The hours as text. hide: places where a label would lie under the doors or the first mix. */
export function hourWords({ x, up, hide }) {
  const step = up || x.per < 1 ? 120 : 60, out = [];
  for (let t = Math.ceil(x.from / step) * step; t <= x.to; t += step) { const p = x(t); if (hide.some((h) => Math.abs(h - p) < (up ? 24 : 78))) continue; out.push(`<span class="hour" style="${up ? `top:${r1(p)}px` : `left:${r1(p)}px`}">${clock(0, t)}</span>`); }
  return out.join("");
}

const STEP = { feed: "Feed the leaven", ripen: "The leaven ripens", mix: "Mix", bulk: "Rises", divide: "Cut into pieces", rest: "Rests", shape: "Shape", proof: "Rises again", load: "Load the oven", bake: "Bakes", unload: "Out of the oven" };
/** What a load is doing at a moment, in words. */
export function read(plan, load, t, open) {
  const dough = BY_ID[load.dough], batch = plan.batches.find((b) => b.loads.includes(load)), s = [...load.steps, ...batch.steps].filter((q) => t >= q.from && t <= q.to).sort((a, b) => a.to - a.from - (b.to - b.from))[0];
  if (!s) return t > load.bake.to ? { name: `${load.pieces} ${dough.many}`, what: "Cooling", when: `out at ${clock(open, load.bake.to)}`, more: "" } : null;
  const heat = s.heat ? ` at ${s.heat} °C` : "", all = batch.steps.includes(s) && batch.loads.length > 1;
  return { name: `${all ? batch.loads.reduce((n, l) => n + l.pieces, 0) : load.pieces} ${dough.many}`, what: `${STEP[s.kind]}, ${span(s.to - s.from)}${heat}`, when: `${clock(open, s.from)} to ${clock(open, s.to)}`, more: s.over ? `${span(s.over)} too long` : s.oven != null ? `oven ${s.oven + 1}` : s.hand != null ? `person ${s.hand + 1}` : "" };
}
