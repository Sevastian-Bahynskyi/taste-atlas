// node prerender.mjs : writes the default night into the HTML, so the pages are complete before (or without) any script.
// Run it after changing plan.js, digits.js, chart.js or parts.js. It only touches what stands between baked:… comments and [data-time].
import { readFileSync, writeFileSync } from "node:fs";
import { bread } from "./breads.js";
import { DEFS, hours, lanes, model, names as labels, rooms, scale, strands } from "./chart.js";
import { timeSvg } from "./digits.js";
import { decks, loaves, sheet } from "./parts.js";
import { DOUGHS, START, clock, solve } from "./plan.js";

const plan = solve(START), open = START.open, at = (min) => clock(open, min), here = (name) => new URL(name, import.meta.url);
const times = { open: 0, begin: plan.begin, firstBake: Math.min(...plan.loads.map((l) => l.bake.from)), firstCut: Math.min(...plan.loads.map((l) => l.cut)), feed: plan.first };
const W = 1312, H = 576, lane = lanes(plan, H), x = scale(W, false);
const names = DOUGHS.map((d) => `<text x="0" y="${Math.round(lane.doughs[d.id].mid - (d.id === "country" ? 16 : -7))}" style="font:900 23px var(--font-display)">${START.orders[d.id]} ${d.many}</text>`).join("");
const wide = `<svg class="baked-wide" viewBox="0 0 ${W} ${H}" role="img" aria-label="The night as a chart. The same plan is written out as a list further down.">${DEFS}${hours({ x, length: W, across: H })}${names}${strands(model(plan, lane), { x, open })}${rooms(plan, lane, { x, open })}${labels(plan, lane, { x, open })}<rect x="${x(open) - 2.5}" width="5" height="${H}" fill="#2b1710"/></svg>`;
const PW = 312, PH = 584, columns = lanes(plan, PW, { part: "doughs", even: true }), y = scale(PH, true);
const phone = `<svg class="baked-phone" viewBox="0 0 ${PW} ${PH}" aria-hidden="true">${hours({ x: y, up: true, across: PW })}${DOUGHS.map((d) => `<text x="${columns.doughs[d.id].mid}" y="${y(open) - 12}" text-anchor="middle" style="font:900 23px var(--font-display)">${START.orders[d.id]}</text><g transform="translate(${columns.doughs[d.id].mid - 25} ${y(open) - 74}) scale(.42)">${bread(d.id)}</g>`).join("")}${strands(model(plan, columns), { x: y, up: true, open })}<rect y="${y(open) - 2.5}" width="${PW}" height="5" fill="#2b1710"/></svg>`;
const chart = wide + phone;
const baked = { chart, decks: decks(plan, open), loaves: loaves(45), sheet: sheet(plan, open, `${plan.total} pieces, ${plan.loads.length} loads`).replace(/<button.*?<\/button>/, "").replaceAll(" rest\"", "\"") };

for (const file of ["index.html", "404.html"]) {
  let html = readFileSync(here(file), "utf8");
  for (const [name, markup] of Object.entries(baked)) html = html.replace(new RegExp(`<!--baked:${name}-->[\\s\\S]*?<!--/baked-->`), () => `<!--baked:${name}-->${markup}<!--/baked-->`);
  html = html.replace(/(<span[^>]*data-time="(\w+)"(?: data-at="(\w+)")?>)(?:<span class="sr-only">)?([^<]*)(?:<\/span><svg[\s\S]*?<\/svg>)?<\/span>/g, (all, tag, look, key, text) => { const t = key ? at(times[key]) : text; return /t1|t2|404/.test(tag + t) ? `${tag}<span class="sr-only">${t}</span>${timeSvg(t, look)}</span>` : `${tag}${t}</span>`; });   // the first screen as a picture, the others as type: 30 KB each
  writeFileSync(here(file), html);
}
console.log("baked:", Object.entries(baked).map(([k, v]) => `${k} ${(v.length / 1024).toFixed(0)} KB`).join(", "));
