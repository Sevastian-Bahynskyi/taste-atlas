// The pictures behind the doors: PLAYWRIGHT_FROM=/some/folder/ node scripts/doors.mjs [slug …]
// Each build as it stands three seconds after opening, untouched, so the picture and the running site look the same when they swap.
// Tall is a big phone (402 x 930, more than any phone shows; it is cropped from the bottom), wide is 1440 x 900.
import { createRequire } from "node:module"; import { createServer } from "node:http"; import { readFile, writeFile } from "node:fs/promises"; import { extname, join, normalize } from "node:path"; import { execFileSync } from "node:child_process";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright"), here = new URL("..", import.meta.url).pathname, skill = join(here, "../skills/taste-atlas");
const all = JSON.parse(await readFile(join(here, "src/data/builds.json"), "utf8")), list = process.argv.length > 2 ? all.filter((b) => process.argv.includes(b.slug)) : all;
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".mp4": "video/mp4", ".wasm": "application/wasm" };
const server = createServer(async (q, r) => { let p = normalize(decodeURIComponent(q.url.split("?")[0])); if (p.endsWith("/")) p += "index.html"; try { const b = await readFile(join(skill, p)); r.writeHead(200, { "content-type": TYPE[extname(p)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), base = `http://localhost:${server.address().port}`;
for (const b of list) for (const [name, w, h, out, phone] of [["", 402, 930, [640, 1480], true], ["-wide", 1440, 900, [1200, 750], false]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
  await page.goto(`${base}/builds/${b.slug}/${b.page ?? ""}`, { waitUntil: "load" }); await page.waitForTimeout(3000);
  const png = `/${process.env.TMPDIR ?? "tmp"}/door-${b.slug}${name}.png`.replace("//", "/"); await page.screenshot({ path: png }); await page.close();
  execFileSync("python3", ["-c", "import sys;from PIL import Image;a=Image.open(sys.argv[1]).convert('RGB').resize((int(sys.argv[3]),int(sys.argv[4])),Image.LANCZOS);a.save(sys.argv[2],quality=84,method=4)", png, join(here, `public/doors/${b.slug}${name}.webp`), ...out.map(String)]);
  console.log(b.slug + name);
}
await browser.close(); server.close();
