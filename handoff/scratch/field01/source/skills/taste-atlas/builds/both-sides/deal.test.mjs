import { CLAUSES, MAX, MIN, euros, move, words } from "./js/deal.js"; import assert from "node:assert/strict";
const sum = (v) => v.reduce((a, b) => a + b, 0); let v = Array(6).fill(0.5), stops = 0, spared = 0; const held = new Set(); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
for (let i = 0; i < 20000; i++) {
  if (i % 40 === 0) held.clear(); const k = Math.floor(rnd() * 6), to = rnd(), was = v; v = move(v, k, to, held);
  assert.ok(Math.abs(sum(v) - 3) < 1e-9, "the sum moved"); for (const x of v) assert.ok(x >= MIN - 1e-9 && x <= MAX + 1e-9);
  const want = Math.min(MAX, Math.max(MIN, to)); if (Math.abs(v[k] - want) > 1e-9) stops++;
  const up = v[k] > was[k]; if ([...held].some((h) => h !== k && Math.abs(v[h] - was[h]) > 1e-9)) for (let j = 0; j < 6; j++) if (j !== k && !held.has(j)) assert.ok(up ? v[j] < MIN + 1e-9 : v[j] > MAX - 1e-9, "a held clause paid too early"); else spared++;
  held.add(k); for (const [j, c] of CLAUSES.entries()) assert.ok(words(c, v[j]));
}
assert.equal(euros(CLAUSES[5], MIN), 95); assert.equal(euros(CLAUSES[5], MAX), 15);
console.log(`20000 pulls: the sum stayed at one half every time. ${stops} pulls had to stop early. Held clauses paid last.`);
