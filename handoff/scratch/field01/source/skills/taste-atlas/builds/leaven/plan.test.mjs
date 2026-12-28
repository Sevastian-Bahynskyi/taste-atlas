// node plan.test.mjs : 3,000 random nights. Whatever is asked for, the plan must add up and must not hide anything.
import assert from "node:assert/strict";
import { BY_ID, DOUGHS, LIMITS, START, gap, remedies, solve } from "./plan.js";

let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const overlap = (list) => [...list].sort((a, b) => a.from - b.from).some((s, i, all) => i && s.from < all[i - 1].to);
function check(input) {
  const plan = solve(input), asked = DOUGHS.reduce((n, d) => n + input.orders[d.id], 0);
  if (!asked) return assert.equal(plan, null);
  assert.equal(plan.total, asked, "every piece ordered is baked once");
  for (const d of DOUGHS) assert.equal(plan.pieces[d.id], input.orders[d.id]);
  assert.ok(plan.ovens.length === input.ovens && plan.tasks.length === input.hands);
  plan.tasks.forEach((t) => assert.ok(!overlap(t), "nobody does two things at once"));
  assert.ok(!overlap(plan.batches.flatMap((b) => b.steps.filter((s) => s.kind === "mix"))), "one mixer");
  for (const bakes of plan.ovens) bakes.forEach((b, i) => { if (i) assert.ok(b.from - bakes[i - 1].to >= gap(bakes[i - 1].heat, b.heat), "the oven has time to change temperature"); });
  let hidden = 0;
  for (const load of plan.loads) {
    const d = BY_ID[load.dough], batch = plan.batches.find((b) => b.loads.includes(load)), mix = batch.steps.find((s) => s.kind === "mix");
    assert.ok(load.pieces > 0 && load.pieces <= d.deck, "a load fits the deck");
    assert.equal(load.bake.to - load.bake.from, d.bake, "baking time is never shortened");
    assert.ok(load.bake.to <= -d.cool, "cool before the doors");
    if (mix) assert.ok(load.cut - mix.to >= d.steps.find((s) => s.kind === "bulk").min, "bulk is never cut short");
    const own = load.steps.filter((s) => s.kind !== "load"); own.forEach((s, i) => { if (i) assert.equal(s.from, own[i - 1].to, "no hole between two steps"); });
    for (const s of load.steps) { const rule = d.steps.find((q) => q.kind === s.kind && q.min != null); if (!rule) continue; const long = s.to - s.from; assert.ok(long >= rule.min, `${s.kind} is never cut short`); assert.equal(s.over, Math.max(0, long - rule.max)); hidden += s.over ? 1 : 0; }
    if (-load.bake.to > d.fresh) hidden++;
  }
  hidden += plan.batches.flatMap((b) => b.steps).filter((s) => s.over).length + plan.shifts.filter((s) => s && s.to - s.from > LIMITS.shift).length;
  assert.equal(plan.clashes.length, hidden, "every problem is reported"); assert.equal(plan.fits, hidden === 0);
}
let fits = 0; const N = 3000;
for (let i = 0; i < N; i++) { const input = { ovens: 1 + rnd(4), hands: 1 + rnd(4), orders: Object.fromEntries(DOUGHS.map((d) => [d.id, rnd(4) ? rnd(d.max + 1) : 0])) }; check(input); if (solve(input)?.fits) fits++; }
check(START); assert.ok(solve(START).fits, "the night on the front page fits");
const tight = { ...START, hands: 1 }; for (const r of remedies(tight)) assert.ok(solve({ ...tight, ...r.change, orders: { ...tight.orders, ...r.change.orders } }).fits, "an offered way out really works");
console.log(`${N} nights add up, ${fits} of them fit.`);
