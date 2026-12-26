// node oven/chart.mjs <address of the home page> : two pictures of the usual night (img/chart), for visitors without scripts. Needs Playwright, like bake.mjs,
// and writes the sizes that prerender.mjs puts on the pictures.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright"), out = new URL("../img/chart/", import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [name, width, height] of [["wide", 1440, 1000], ["phone", 402, 800]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.goto(process.argv[2]); await page.waitForSelector("[data-night] canvas"); await page.waitForTimeout(800);
  await page.addStyleTag({ content: ".panel, .count, .top, .way-back, [data-pick]::before { display: none !important; } .head[aria-pressed] { background: none !important; color: inherit !important; }" }); await page.waitForTimeout(300);
  const box = await page.evaluate(() => { const r = document.querySelector("[data-night]").getBoundingClientRect(), up = innerWidth < 832 ? 6 : 40; return { x: r.left, y: r.top + scrollY - up, width: r.width, height: r.height + up + 6 }; });
  const png = (await page.screenshot({ clip: box, fullPage: true })).toString("base64");
  const url = await page.evaluate(async (data) => { const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode(); const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }); c.getContext("2d").drawImage(img, 0, 0); return c.toDataURL("image/webp", 0.8); }, png);
  writeFileSync(new URL(`${name}.webp`, out), Buffer.from(url.split(",")[1], "base64")); console.log(name, Math.round(box.width), Math.round(box.height)); await page.close();
}
await browser.close();
