// The planner. Pure functions, no page: solve({ orders, ovens, hands }) returns one night, worked backwards from the doors.
// All times are minutes before opening, so 0 is the doors and -390 is six and a half hours earlier. The grid is 5 minutes.
// That is why moving the opening time never needs a new plan: the whole night moves with it.

const G = 5, SPAN = 40 * 60, SLOTS = SPAN / G;             // room to look 40 hours back
const up = (min) => Math.ceil(min / G) * G;

/* What each dough needs. bench = hands on, always this long. wait = the dough works alone: from `min` it is ready, after `max` it is spoiled.
   Sources in README.md. A bakery changes these to its own; the planner only needs them to be honest. */
export const DOUGHS = [
  { id: "country", name: "Country loaf", many: "country loaves", size: "900 g, sourdough", deck: 12, bake: 45, heat: 235, cool: 60, fresh: 14 * 60, max: 60,
    steps: [{ kind: "feed", bench: 10 }, { kind: "ripen", min: 360, max: 480, heat: 26 }, { kind: "mix", bench: 20 }, { kind: "bulk", min: 180, max: 225, heat: 24 },
      { kind: "divide", bench: 5, each: 0.3 }, { kind: "rest", min: 20, max: 40, heat: 24 }, { kind: "shape", bench: 3, each: 0.6 }, { kind: "proof", min: 120, max: 160, heat: 24 }] },
  { id: "baguette", name: "Baguette", many: "baguettes", size: "350 g, with poolish", deck: 16, bake: 25, heat: 245, cool: 20, fresh: 4 * 60, max: 96,
    steps: [{ kind: "mix", bench: 15 }, { kind: "bulk", min: 120, max: 150, heat: 24 },
      { kind: "divide", bench: 3, each: 0.25 }, { kind: "rest", min: 20, max: 35, heat: 24 }, { kind: "shape", bench: 3, each: 0.6 }, { kind: "proof", min: 60, max: 80, heat: 24 }] },
  { id: "croissant", name: "Croissant", many: "croissants", size: "65 g, laminated yesterday", deck: 48, bake: 20, heat: 190, cool: 20, fresh: 5 * 60, max: 240,
    steps: [{ kind: "shape", bench: 5, each: 0.4 }, { kind: "proof", min: 120, max: 150, heat: 26 }] },
  { id: "bun", name: "Cardamom bun", many: "cardamom buns", short: "buns", size: "80 g, knotted", deck: 48, bake: 15, heat: 210, cool: 20, fresh: 6 * 60, max: 240,
    steps: [{ kind: "mix", bench: 15 }, { kind: "bulk", min: 75, max: 105, heat: 25 }, { kind: "shape", bench: 5, each: 0.6 }, { kind: "proof", min: 60, max: 85, heat: 26 }] },
  { id: "rye", name: "Rye tin", many: "rye tins", size: "1 kg, sold the day after", deck: 18, bake: 60, heat: 220, cool: 0, fresh: 48 * 60, max: 72,
    steps: [{ kind: "mix", bench: 10 }, { kind: "bulk", min: 30, max: 50, heat: 28 }, { kind: "shape", bench: 5, each: 0.5 }, { kind: "proof", min: 55, max: 75, heat: 28 }] },
];
export const BY_ID = Object.fromEntries(DOUGHS.map((d) => [d.id, d]));
export const START = { open: 390, orders: { country: 24, baguette: 48, croissant: 96, bun: 48, rye: 18 }, ovens: 2, hands: 2 };
export const LIMITS = { open: [240, 510], ovens: [1, 4], hands: [1, 4], shift: 10 * 60, load: 5, unload: 5, turn: 10, heatUp: 4, coolDown: 2 };

/** Minutes an oven needs between two bakes: a wipe and new steam, or the time to reach the next temperature. */
export const gap = (from, to) => Math.max(LIMITS.turn, up(to > from ? (to - from) / LIMITS.heatUp : (from - to) / LIMITS.coolDown));

// A calendar is one byte per five minutes. slot 0 is 40 hours before opening.
const slot = (min) => (min + SPAN) / G;
const free = (cal, from, to) => { const b = slot(to); for (let i = slot(from); i < b; i++) if (cal[i]) return false; return true; };
const take = (cal, from, to) => cal.fill(1, slot(from), slot(to));
const calendars = (n) => Array.from({ length: n }, () => new Uint8Array(SLOTS + 60));
const someone = (hands, from, to) => hands.findIndex((cal) => free(cal, from, to));

function attempt(input, order) {
  const ovens = calendars(input.ovens).map((cal) => ({ cal, bakes: [] })), hands = calendars(input.hands), mixer = new Uint8Array(SLOTS + 60);
  const loads = [], batches = [];

  // 1. The oven first, because it is the narrowest place. Every load as late as it may be and still be cool at the doors.
  for (const dough of order) {
    const total = input.orders[dough.id], count = Math.ceil(total / dough.deck);
    for (let k = 0; k < count; k++) {
      const pieces = Math.floor(total / count) + (k < total % count ? 1 : 0);
      const load = { dough: dough.id, pieces, steps: [] };
      for (let end = -Math.max(dough.cool, LIMITS.unload); ; end -= G) {
        const from = end - dough.bake;
        const at = ovens.findIndex(({ bakes }) => bakes.every((b) => (b.from >= end ? b.from - end >= gap(dough.heat, b.heat) : from >= b.to && from - b.to >= gap(b.heat, dough.heat))));
        if (at < 0) continue;
        const inHand = someone(hands, from - LIMITS.load, from), outHand = inHand < 0 ? -1 : someone(hands, end, end + LIMITS.unload);
        if (outHand < 0) continue;
        take(hands[inHand], from - LIMITS.load, from); take(hands[outHand], end, end + LIMITS.unload);
        load.bake = { kind: "bake", from, to: end, heat: dough.heat, oven: at, load };
        ovens[at].bakes.push(load.bake);
        load.steps.push({ kind: "load", from: from - LIMITS.load, to: from, hand: inHand }, load.bake, { kind: "unload", from: end, to: end + LIMITS.unload, hand: outHand });
        break;
      }
      loads.push(load);
    }
  }

  // A piece of work that must be finished between `earliest` and `latest`; if nobody is free then, it is done sooner and the dough waits too long.
  const bench = (step, minutes, latest) => {
    for (let end = latest; ; end -= G) {
      const from = end - minutes;
      if (step.kind === "mix" && !free(mixer, from, end)) continue;
      const hand = someone(hands, from, end);
      if (hand < 0) continue;
      take(hands[hand], from, end); if (step.kind === "mix") take(mixer, from, end);
      return { kind: step.kind, from, to: end, hand };
    }
  };
  const wait = (step, from, to) => ({ kind: step.kind, from, to, heat: step.heat, over: Math.max(0, to - from - step.max) });

  // 2. Each load backwards from its own bake to the moment it was cut from the big dough.
  loads.sort((a, b) => b.bake.from - a.bake.from);
  for (const load of loads) {
    const dough = BY_ID[load.dough], steps = dough.steps, cut = steps.findIndex((s) => s.kind === "bulk") + 1;
    let next = load.bake.from - LIMITS.load;
    for (let i = steps.length - 1; i >= cut; i--) {
      if (steps[i].bench == null) continue;
      const after = steps[i + 1], done = bench(steps[i], up(steps[i].bench + (steps[i].each ?? 0) * load.pieces), next - after.min);
      load.steps.unshift(done, wait(after, done.to, i === steps.length - 2 ? load.bake.from : next)); next = done.from;
    }
    load.cut = next;
  }

  // 3. One mix feeds every load that can be cut from it before the dough is past its best.
  for (const dough of order) {
    const steps = dough.steps, bulk = steps.findIndex((s) => s.kind === "bulk"), mine = loads.filter((l) => l.dough === dough.id).sort((a, b) => a.cut - b.cut);
    if (bulk < 0) { mine.forEach((l) => batches.push({ dough: dough.id, loads: [l], steps: [] })); continue; }
    const made = [];
    for (const load of mine) {
      const last = made.at(-1);
      if (last && load.cut - last.loads[0].cut <= steps[bulk].max - steps[bulk].min) last.loads.push(load); else made.push({ dough: dough.id, loads: [load], steps: [] });
    }
    for (const batch of made.reverse()) {
      const first = batch.loads[0].cut, lastCut = batch.loads.at(-1).cut, mix = bench(steps[bulk - 1], steps[bulk - 1].bench, first - steps[bulk].min);
      batch.steps.push(mix, { ...wait(steps[bulk], mix.to, lastCut), first });
    }
    if (steps[0].kind === "feed") {                         // one leaven for the night, ripe for the first mix, still good for the last
      const byTime = [...made].sort((a, b) => a.steps[0].from - b.steps[0].from), first = byTime[0].steps[0].from, last = byTime.at(-1).steps[0].from;
      const feed = bench(steps[0], steps[0].bench, first - steps[1].min);
      byTime[0].steps.unshift(feed, wait(steps[1], feed.to, last));
    }
    batches.push(...made);
  }
  return { loads, batches, ovens: ovens.map((o) => o.bakes.sort((a, b) => a.from - b.from)), hands: input.hands };
}

function judge(plan, input) {
  const { loads, batches } = plan, clashes = [];
  for (const { dough, steps, loads: mine } of [...batches, ...loads.map((l) => ({ dough: l.dough, steps: l.steps, loads: [l] }))])
    for (const s of steps) if (s.over) clashes.push({ kind: "over", dough, step: s.kind, by: s.over, at: s.to, pieces: mine.reduce((n, l) => n + l.pieces, 0) });
  for (const l of loads) { const dough = BY_ID[l.dough], early = -l.bake.to - dough.fresh; if (early > 0) clashes.push({ kind: "stale", dough: l.dough, by: early, at: l.bake.to, pieces: l.pieces }); }

  const tasks = Array.from({ length: input.hands }, () => []);
  for (const b of batches) for (const s of b.steps) if (s.hand != null) tasks[s.hand].push({ ...s, dough: b.dough, pieces: b.loads.reduce((n, l) => n + l.pieces, 0) });
  for (const l of loads) for (const s of l.steps) if (s.hand != null) tasks[s.hand].push({ ...s, dough: l.dough, pieces: l.pieces, load: l });
  tasks.forEach((list) => list.sort((a, b) => a.from - b.from));
  const shifts = tasks.map((list) => { const t = list.filter((s) => s.kind !== "feed"); return t.length ? { from: t[0].from, to: t.at(-1).to, busy: t.reduce((n, s) => n + s.to - s.from, 0) } : null; });
  shifts.forEach((s, hand) => { if (s && s.to - s.from > LIMITS.shift) clashes.push({ kind: "shift", hand, by: s.to - s.from - LIMITS.shift, long: s.to - s.from, at: s.from }); });

  const all = [...batches.flatMap((b) => b.steps), ...loads.flatMap((l) => l.steps)], work = all.filter((s) => s.kind !== "feed" && s.kind !== "ripen");
  const pieces = Object.fromEntries(DOUGHS.map((d) => [d.id, loads.filter((l) => l.dough === d.id).reduce((n, l) => n + l.pieces, 0)]));
  Object.assign(plan, { clashes, tasks, shifts, fits: !clashes.length, pieces,
    total: loads.reduce((n, l) => n + l.pieces, 0), begin: Math.min(...work.map((s) => s.from)), feed: all.find((s) => s.kind === "feed") ?? null, first: Math.min(...all.map((s) => s.from)),
    lastOut: Math.max(...loads.map((l) => l.bake.to)), handMinutes: tasks.flat().reduce((n, s) => n + s.to - s.from, 0) });
  // lower is better: spoiled bread first, then a night that starts late, then ovens that change temperature little
  const swings = plan.ovens.reduce((n, list) => n + list.slice(1).reduce((m, b, i) => m + Math.abs(b.heat - list[i].heat), 0), 0);
  plan.score = clashes.reduce((n, c) => n + (c.kind === "shift" ? c.by * 20 : 2000 + c.by * c.pieces), 0) - plan.begin + swings * 0.4;
  return plan;
}

const orders = (list) => (list.length < 2 ? [list] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));
const seen = new Map();
/** The best night for these orders. Tries every order of giving out the ovens (120 at most) and keeps the kindest. */
export function solve(input) {
  const key = JSON.stringify([DOUGHS.map((d) => input.orders[d.id] || 0), input.ovens, input.hands]);
  if (seen.has(key)) return seen.get(key);
  const wanted = DOUGHS.filter((d) => input.orders[d.id] > 0);
  let best = null;
  if (wanted.length) for (const order of orders(wanted)) { const plan = judge(attempt(input, order), input); if (!best || plan.score < best.score) best = plan; }
  if (seen.size > 200) seen.clear();
  seen.set(key, best);
  return best;
}

/** What would make a night fit: only answers that were really tried. Cheapest first. */
export function remedies(input) {
  const found = [], tryIt = (change, label) => { const next = { ...input, ...change, orders: { ...input.orders, ...change.orders } }, plan = solve(next); if (plan?.fits) found.push({ change, label }); return plan?.fits; };
  if (input.hands < LIMITS.hands[1]) tryIt({ hands: input.hands + 1 }, "One more pair of hands");
  if (input.ovens < LIMITS.ovens[1]) tryIt({ ovens: input.ovens + 1 }, "One more oven");
  const fewer = DOUGHS.filter((d) => input.orders[d.id] > d.deck).map((d) => ({ d, to: (Math.ceil(input.orders[d.id] / d.deck) - 1) * d.deck })).sort((a, b) => (input.orders[a.d.id] - a.to) / input.orders[a.d.id] - (input.orders[b.d.id] - b.to) / input.orders[b.d.id]);
  for (const { d, to } of fewer) if (tryIt({ orders: { [d.id]: to } }, `Only ${to} ${d.many}`) && found.length > 2) break;
  if (!found.length && input.hands < 4 && input.ovens < 4) tryIt({ hands: input.hands + 1, ovens: input.ovens + 1 }, "One more oven and one more pair of hands");
  return found.slice(0, 3);
}

export const clock = (open, min) => { const t = (((open + min) % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
export const span = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ") || "0 min"; };
