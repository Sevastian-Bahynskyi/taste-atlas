// node oven/bake.mjs [numerals|loaf|leaven|breads] [from] [to] : draws the pictures in img/ again. Needs Playwright (PLAYWRIGHT_FROM=/folder/ if it lives elsewhere).
// About ten seconds a picture without a graphics card. The site itself never runs any of this.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { breads, leavenFrames, loafFrames, LOOKS } from "./states.mjs";
import { HIGH, WIDE, PAD } from "./digits.js";

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright");
const [what = "all", a = 0, z = 999] = process.argv.slice(2), here = new URL(".", import.meta.url), out = new URL("../img/", here), two = (n) => String(n).padStart(2, "0");
const list = [], want = (k) => what === "all" || what === k;
if (want("numerals")) for (const look of ["crust", "dough"]) for (const ch of look === "crust" ? "0123456789:€" : "0123456789:") { const w = WIDE[ch] + PAD * 2, name = { ":": "colon", "€": "euro" }[ch] ?? ch; list.push({ file: `${look}/${name}`, w: Math.round(w * 3.2), h: HIGH * 3.2, widths: [3.2, 1.4].map((k) => Math.round(w * k)), names: ["", "-s"], ch, set: LOOKS[look] }); }
const view = { w: 1100, h: 800, widths: [1100, 720], names: ["", "-s"] };
if (want("loaf")) loafFrames.forEach((set, i) => list.push({ ...view, file: `loaf/${two(i)}`, set }));
if (want("leaven")) leavenFrames.forEach((set, i) => list.push({ ...view, file: `leaven/${two(i)}`, set }));
if (want("breads")) for (const [id, states] of Object.entries(breads)) states.forEach((set, i) => list.push({ file: `breads/${id}-${i}`, w: 600, h: 440, widths: i ? [600] : [600, 200], names: ["", "-s"], set }));

const server = createServer((q, r) => { try { const body = q.url === "/" ? "<!doctype html>" : readFileSync(new URL(q.url.slice(1), here)); r.writeHead(200, { "content-type": q.url === "/" ? "text/html" : "text/javascript" }).end(body); } catch { r.writeHead(404).end(); } }).listen(0);
await new Promise((r) => server.once("listening", r));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage();
await page.goto(`http://localhost:${server.address().port}/`);
for (const job of list.slice(+a, +z)) {
  const made = await page.evaluate(async ({ w, h, set, widths, ch }) => {
    const { picture, strands } = await import("/page.js");
    if (ch) { const g = (await import("/digits.js")).numeral(ch); strands(g.groups, g.box); set = { ...set, uBox: g.box, cuts: set.uCut ? g.cuts : [], uCam: [1.36, 0, 30, g.box[0]] }; }
    return picture(w, h, set, widths);
  }, job);
  mkdirSync(new URL(`${job.file.split("/")[0]}/`, out), { recursive: true });
  made.forEach(([, url], i) => writeFileSync(new URL(`${job.file}${job.names[i]}.webp`, out), Buffer.from(url.split(",")[1], "base64")));
  console.log(job.file);
}
await browser.close(); server.close();
