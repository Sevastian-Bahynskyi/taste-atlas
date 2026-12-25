// Takes the poster of every flow screen and state for the website, from the lab running in a browser:
//   bun run web                                  (or serve the export), then
//   node scripts/posters.mjs [http://localhost:8081] [flow id]
// Writes site/public/flows/<flow>-<screen>.webp at 504 x 1096. Needs Playwright with Chromium. These are browser pictures, not a phone's.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [base = "http://localhost:8081", only] = process.argv.slice(2);
const root = fileURLToPath(new URL("../../", import.meta.url));
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright");
const { flows } = JSON.parse(readFileSync(root + "skills/taste-atlas/native/index.json", "utf8"));
const out = root + "site/public/flows/";
mkdirSync(out, { recursive: true });
const CLOCK = { "f-dawn-list": "05:12", "f-night-berth": "21:40" };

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

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 504 / 402, hasTouch: true, isMobile: true });
for (const flow of flows.filter((f) => !only || f.id === only)) {
  for (const { id } of [...flow.screens, ...flow.states]) {
    const page = await context.newPage();
    await page.goto(`${base.replace(/\/$/, "")}/?demo=${flow.id}&at=${id}&top=59&bottom=34`);
    await page.getByTestId("screen").last().waitFor({ timeout: 90000 });
    await page.waitForTimeout(3000);
    const shot = (await page.screenshot({ clip: { x: 60, y: 20, width: 40, height: 16 } })).toString("base64");
    await page.evaluate(statusBar, { time: CLOCK[flow.id] ?? "09:26", shot });
    const cdp = await context.newCDPSession(page);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 84 });
    writeFileSync(`${out}${flow.id}-${id}.webp`, Buffer.from(data, "base64"));
    await page.close();
  }
  console.log(flow.id, flow.screens.length + flow.states.length);
}
await browser.close();
