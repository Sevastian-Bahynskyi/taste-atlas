// Takes share.jpg from the page itself while the can pours: node share.mjs <address of the page>   (needs Playwright)
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(join(process.env.NODE_PATH ?? process.cwd(), "/"))("playwright");
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.addInitScript(() => addEventListener("DOMContentLoaded", () => document.head.insertAdjacentHTML("beforeend", `<style>
  .top, .first .words > :not(h1), .stake, .wall { visibility: hidden !important; }
  .first .plot { margin-top: -5.5rem !important; } .first .words { padding: 6.6rem 0 0 3.6rem !important; } h1 { font-size: 7.4rem !important; }
</style>`)));
await page.goto(process.argv[2]);
await page.waitForFunction(() => document.querySelector(".can") && document.querySelectorAll(".bed .rise").length > 2);
await page.waitForTimeout(Number(process.argv[3] ?? 2700));
await page.screenshot({ path: join(dirname(fileURLToPath(import.meta.url)), "../share.jpg"), type: "jpeg", quality: 86 });
await browser.close();
