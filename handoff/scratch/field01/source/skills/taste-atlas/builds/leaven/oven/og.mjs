// node oven/og.mjs <address of the home page> : the picture that is shown when the page is shared (og.png). Needs Playwright, like bake.mjs.
import { createRequire } from "node:module";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright"), browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await page.goto(process.argv[2]); await page.addStyleTag({ content: ".top, .say, .set, .way-back, [data-way-back] { display: none !important; } .two { min-block-size: 630px; padding: 0; } .two-grid { --h: 268px; } .first-loaf { grid-area: 1 / 2 / 5 / 3; align-self: center; margin: 0 -22% 0 -26%; }" });
await page.waitForTimeout(1200); await page.screenshot({ path: new URL("../og.png", import.meta.url).pathname }); await browser.close();
