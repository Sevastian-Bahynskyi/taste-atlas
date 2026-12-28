// Takes the stills of the website's phones, from the lab running in a browser: every flow screen and state, and every demo.
//   bun run web                                  (or serve the export), then
//   node scripts/posters.mjs [http://localhost:8081] [id,id]
// Writes 504 x 1096 for the shelves (site/public/flows, site/public/previews) and 804 x 1748 for the player's cover
// (site/public/covers). Needs Playwright with Chromium. These are browser pictures, not a phone's.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [base = "http://localhost:8081", only] = process.argv.slice(2);
const root = fileURLToPath(new URL("../../", import.meta.url));
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright");
const { flows } = JSON.parse(readFileSync(root + "skills/taste-atlas/native/index.json", "utf8"));
const shelf = JSON.parse(readFileSync(root + "site/src/data/mobile.json", "utf8")).demos;
const out = root + "site/public/";
for (const dir of ["flows", "previews", "covers"]) mkdirSync(out + dir, { recursive: true });
// the same times as in site/mobile/mobile.js
const CLOCK = { "f-dawn-list": "5:12", "f-night-berth": "21:40" };

// The clock and battery an iPhone would show there, white on dark and black on light.
const statusBar = async ({ time, shot }) => {
  const image = new Image();
  image.src = "data:image/png;base64," + shot;
  await image.decode();
  const pen = new OffscreenCanvas(1, 1).getContext("2d");
  pen.drawImage(image, 0, 0, 1, 1);
  const [r, g, b] = pen.getImageData(0, 0, 1, 1).data, ink = 0.3 * r + 0.59 * g + 0.11 * b < 130 ? "#fff" : "#000";
  const bar = document.body.appendChild(document.createElement("div"));
  bar.style = `position:fixed;inset:0 0 auto;height:54px;z-index:9;color:${ink};font:600 17px/54px Inter,system-ui,sans-serif`;
  bar.innerHTML = `<span style="position:absolute;left:52px">${time}</span><svg style="position:absolute;right:32px;top:21px" width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="4" fill="none" stroke="${ink}" opacity=".5"/><rect x="2" y="2" width="18" height="9" rx="2.5" fill="${ink}"/><rect x="25" y="4" width="1.6" height="5" rx=".8" fill="${ink}" opacity=".6"/></svg>`;
};

const shots = [
  ...flows.flatMap((flow) => [...flow.screens, ...flow.states].map(({ id }) => ({ id: flow.id, at: id, file: `flows/${flow.id}-${id}` }))),
  ...shelf.map(({ id }) => ({ id, file: `previews/${id}` })),
].filter(({ id }) => !only || only.split(",").includes(id));

const WIDTH = 402, HEIGHT = 874;
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const shoot = async ({ id, at, file }) => {
  const page = await context.newPage();
  await page.goto(`${base.replace(/\/$/, "")}/?demo=${id}${at ? `&at=${at}` : ""}&top=59&bottom=34`);
  if (at) await page.getByTestId("screen").last().waitFor({ timeout: 90000 });
  await page.waitForTimeout(at ? 3000 : 5000);
  const shot = (await page.screenshot({ clip: { x: 60, y: 20, width: 40, height: 16 } })).toString("base64");
  await page.evaluate(statusBar, { time: CLOCK[id] ?? "9:41", shot });
  const cdp = await context.newCDPSession(page);
  const save = async (name, scale) => {
    const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale } });
    writeFileSync(`${out}${name}.webp`, Buffer.from(data, "base64"));
  };
  await save(file, 504 / WIDTH);
  await save(`covers/${file.split("/")[1]}`, 2);
  await page.close();
};
let done = 0;
await Promise.all([1, 2, 3].map(async () => { while (shots.length) { await shoot(shots.shift()); done++; } }));
console.log(done, "stills, twice each");
await browser.close();
