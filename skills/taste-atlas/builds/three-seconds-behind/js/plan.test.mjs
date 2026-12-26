// node plan.test.mjs
import assert from "node:assert/strict";
globalThis.document = { documentElement: { classList: { contains: () => false } } };
const { quote, shifts } = await import("./plan.js");
const cost = { voice: 940, booth: 620, tech: 480, set: 4.5 };
assert.deepEqual(quote({ langs: ["de", "en"], hours: 6, guests: 80 }, cost), { booths: 1, each: 2, voices: 2, total: 1880 + 620 + 480 + 360 });
assert.deepEqual(quote({ langs: ["de", "en", "fr"], hours: 8, guests: 101 }, cost), { booths: 3, each: 3, voices: 9, total: 8460 + 1860 + 480 + 454.5 });
const d = shifts("09:30", 2, 2);
assert.deepEqual(d.map(x => x.time + x.voice), ["9:300", "10:001", "10:300", "11:001"]);
console.log("prices and shifts are right");
