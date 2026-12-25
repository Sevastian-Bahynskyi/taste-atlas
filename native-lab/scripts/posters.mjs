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

// The clock and battery an iPhone would show there, light on dark and dark on light.
const statusBar = (time) => {
  const bar = document.body.appendChild(document.createElement("div"));
  bar.style = "position:fixed;inset:0 0 auto;height:54px;z-index:9;mix-blend-mode:difference;color:#fff;filter:grayscale(1) contrast(9);font:600 17px/54px Inter,system-ui,sans-serif;pointer-events:none";
  bar.innerHTML = `<span style="position:absolute;left:52px">${time}</span><svg style="position:absolute;right:32px;top:21px" width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="4" fill="none" stroke="#fff" opacity=".5"/><rect x="2" y="2" width="18" height="9" rx="2.5" fill="#fff"/><rect x="25" y="4" width="1.6" height="5" rx=".8" fill="#fff" opacity=".6"/></svg>`;
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 504 / 402, hasTouch: true, isMobile: true });
for (const flow of flows.filter((f) => !only || f.id === only)) {
  for (const { id } of [...flow.screens, ...flow.states]) {
    const page = await context.newPage();
    await page.goto(`${base.replace(/\/$/, "")}/?demo=${flow.id}&at=${id}&top=59&bottom=34`);
    await page.getByTestId("screen").first().waitFor({ timeout: 90000 });
    await page.waitForTimeout(3000);
    await page.evaluate(statusBar, CLOCK[flow.id] ?? "09:26");
    const cdp = await context.newCDPSession(page);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 84 });
    writeFileSync(`${out}${flow.id}-${id}.webp`, Buffer.from(data, "base64"));
    await page.close();
  }
  console.log(flow.id, flow.screens.length + flow.states.length);
}
await browser.close();
