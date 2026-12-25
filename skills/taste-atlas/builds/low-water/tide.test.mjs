// What the page promises about the sea. Run: node tide.test.mjs
import assert from "node:assert/strict";
import { level, dry, crossings, turns, HIGHEST, ROAD, DAY, HOUR } from "./js/tide.js";

const from = Date.UTC(2026, 0, 1), to = from + 730 * DAY;
const windows = dry(from, to), hours = windows.map((w) => (w.to - w.from) / HOUR), shut = windows.slice(1).map((w, i) => (w.from - windows[i].to) / HOUR);
const all = turns(from, to), highs = all.filter((x) => x.high).map((x) => x.level), lows = all.filter((x) => !x.high);
const list = crossings(from, to), perDay = Array.from({ length: 730 }, (_, i) => list.filter((c) => c.from >= from + i * DAY && c.from < from + (i + 1) * DAY).length);

assert.ok(Math.max(...highs) < HIGHEST, "the sea stays below the rooms");
assert.ok(Math.min(...perDay) >= 1 && Math.max(...perDay) <= 2, "one or two crossings begin every day");
assert.ok(list.every((c) => level(c.from) < ROAD && level(c.to) < ROAD && c.to - c.from >= HOUR), "every crossing is dry from end to end");
// springs follow a full or new moon by a day or two: 21 August 2017 was a new moon
const week = turns(Date.UTC(2017, 7, 14), Date.UTC(2017, 8, 1)).filter((x) => x.high).sort((a, b) => b.level - a.level)[0];
assert.ok(week.t > Date.UTC(2017, 7, 21) && week.t < Date.UTC(2017, 7, 25), "springs come just after the new moon");

const r = (l) => `${Math.min(...l).toFixed(1)} to ${Math.max(...l).toFixed(1)}`;
console.log(`dry ${r(hours)} h, shut ${r(shut)} h, highs ${r(highs)} m, lows ${r(lows.map((x) => x.level))} m`);
for (const [dish, at] of [["razor clams", 0.4], ["mussels", 1.35], ["cockles", 2.2]]) console.log(dish, Math.round((100 * new Set(lows.filter((x) => x.level < at).map((x) => Math.floor(x.t / DAY))).size) / 730) + "% of days");
console.log("days with two crossings", Math.round(perDay.filter((n) => n === 2).length / 7.3) + "%");
