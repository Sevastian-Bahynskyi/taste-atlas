// node prerender.mjs : writes the usual night into the HTML, so the pages are complete before (or without) any script.
// Run it after changing plan.js, nums.js or parts.js. It only touches what stands between baked:… comments and [data-time].
// The planner's drawing is a canvas; without a script two pictures of it stand there (oven/chart.mjs takes them).
import { readFileSync, writeFileSync } from "node:fs";
import { decks, loaves, sheet } from "./parts.js";
import { START, clock, solve } from "./plan.js";
import { timeHtml } from "./nums.js";
import { verdict } from "./words.js";

const plan = solve(START), open = START.open, at = (min) => clock(open, min), here = (name) => new URL(name, import.meta.url);
const times = { open: 0, begin: plan.begin, firstBake: Math.min(...plan.loads.map((l) => l.bake.from)), firstCut: Math.min(...plan.loads.map((l) => l.cut)) };
const chart = '<picture><source media="(width >= 52rem)" srcset="img/chart/wide.webp" width="1312" height="661"><img src="img/chart/phone.webp" width="362" height="474" alt="The usual night as a drawing. The same plan is written out as a list further down." loading="lazy"></picture>';
const baked = { chart, decks: decks(plan, open), loaves: loaves(45), sheet: sheet(plan, open, `${plan.total} pieces, ${plan.loads.length} loads`).replace(/<button.*?<\/button>/, "").replaceAll(' rest"', '"') };
const SIZES = { t1: "(width < 52rem) 43vw, 22vw", t2: "(width < 52rem) 43vw, 22vw" };

for (const file of ["index.html", "404.html", "pricing.html"]) {
  let html = readFileSync(here(file), "utf8");
  for (const [name, markup] of Object.entries(baked)) html = html.replace(new RegExp(`<!--baked:${name}-->[\\s\\S]*?<!--/baked-->`), () => `<!--baked:${name}-->${markup}<!--/baked-->`);
  html = html.replace(/(<p data-verdict="text">)[^<]*/, (all, tag) => tag + verdict(START, plan).text);
  html = html.replace(/(<span(?: class="(\w+)")? data-time="(\w+)"(?: data-at="(\w+)"| data-sum)?>)(?:<span class="sr-only">([^<]*)<\/span><span class="nums"[\s\S]*?<\/span>|([^<]*))<\/span>/g, (all, tag, cls, look, key, was, plain) => `${tag}${timeHtml(key ? at(times[key]) : was ?? plain, look, SIZES[cls] ?? "10rem", file === "index.html" && !cls)}</span>`);
  writeFileSync(here(file), html);
}
console.log("baked:", Object.entries(baked).map(([k, v]) => `${k} ${(v.length / 1024).toFixed(0)} KB`).join(", "));
