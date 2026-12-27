#!/usr/bin/env node
// Captures for web work: screenshots at phone and desktop, idle and main-thread cost, frame strips, live reference captures.
// Needs Playwright (this repo has no dependencies). It looks in your project, then in the global packages; if there is none it
// prints the two commands that fetch one. PLAYWRIGHT_FROM=/path/to/a/package.json and CHROMIUM=/path/to/chrome override.
//
//   node verify.mjs map <page>
//       Start here on a page that exists: its bands in order (heading, words, layout, share of pictures, padding, cards),
//       the spacing, type, corners and colours really used, and a picture of each band at 1440 (band-NN.png) and 390.
//   node verify.mjs beside <page> --with <url or image, comma separated>
//       Your page and other sites on one sheet, at the same size, four places down each. The question it answers: which one
//       would a stranger pick, and why?
//   node verify.mjs shoot <page> [--out dir]
//       390×844 (DPR 2, touch) and 1440×900: first screen + full page; dark, reduced motion, a phone on its side,
//       200 % text and 320 px variants; reports console errors and horizontal overflow. --steps 6 also saves the first screen at 6 scroll
//       positions per viewport (scroll-NN.png): a full-page shot shows a pinned section as empty space.
//   node verify.mjs ref <url> [--out dir] [--steps 6]
//       Capture a live reference for the reviewer: waits for loaders, scrolls in steps with a pause at each, skips
//       frames that are blank (one flat colour), at 1440 and 390. Keep captures private; never commit them.
//   node verify.mjs perf <page> [--sections "section, header, footer"]
//       The performance gate at 390 px with a 4× CPU throttle: rAF callbacks and main-thread ms per second at rest per
//       section and while scrolling, long tasks, WebGL contexts, canvas sizes, decoded image memory. Exit 1 on a fail.
//   node verify.mjs strip <page> --sel <css> [--do flick|hold|idle|tap] [--times 0,80,160,...] [--desktop]
//       A frame strip of one effect for the fresh reviewer. flick = fast horizontal drag; hold = drag, hold still
//       400 ms, release (must not fling); idle = no input (must stop); tap = click the element;
//       scroll = scroll the page through the element in steps (scroll-driven effects); play = from page load, no input
//       (auto-play-once effects).
//
//   node verify.mjs audit <page>
//       Scrolls the whole page, then reads the rendered result at 390 and 1440: "broken" (invisible text, contrast, tap
//       targets, line length, large text under a fixed bar after a menu link or at the end, missing title/alt) and "generic" (patterns that make pages look alike). Exit 1 if broken.
//   node verify.mjs story <page> [--frames 24] [--desktop | --phone]
//       The whole scroll as one contact sheet per viewport, scrolled with a real wheel: judge pacing, contrast between
//       neighbouring screens, dead stretches and where the peak falls. Look at this before single screenshots.
//       Also prints how colourful, how filled and how changing the page is, and names the empty and the look-alike screens.
//
// <page> is a file path or an http(s) URL. Output goes to --out (default ./verify/).
import { inspectMarkers } from "./markers.mjs";
import { covered, inspectLook, noteSeen, readFrames } from "./look.mjs";
import { mapPage } from "./map.mjs";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";

const GATE = { idleRaf: 0, mainMsPerS: 100, longTask: 200 }; // healthy numbers
const [cmd, target, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf("--" + k); return i < 0 ? d : rest[i + 1]; };
const flag = (k) => rest.includes("--" + k);
if (!cmd || !target) { console.error("usage: verify.mjs map|story|beside|audit|shoot|strip|perf|ref <page> [options]  (see the header)"); process.exit(2); }

const chromium = findPlaywright();
function findPlaywright() {
  const places = [process.env.PLAYWRIGHT_FROM, join(process.cwd(), "x.js"), resolve(process.execPath, "../../lib/node_modules/x.js"), join(tmpdir(), "taste-atlas-eyes/x.js")];
  try { places.push(join(execFileSync("npm", ["root", "-g"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(), "x.js")); } catch {}
  for (const from of places.filter(Boolean)) for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
    try { const found = createRequire(from)(name).chromium; if (found) return found; } catch {}
  }
  const dir = join(tmpdir(), "taste-atlas-eyes");
  console.error(`No Playwright found, so nobody can look at the page. Fetch it once, outside your project, then run this again:\n  npm install --prefix ${dir} playwright\n  npx --prefix ${dir} playwright install chromium`);
  process.exit(2);
}
const served = []; // small local servers: modules, fonts and fetch() don't work from file://
const addressOf = async (place) => /^https?:/.test(place) ? place : await serve(resolve(place));
const url = await addressOf(target);
async function serve(file) {
  if (!existsSync(file)) { console.error(`no such page: ${file}`); process.exit(2); }
  if (statSync(file).isDirectory()) file = join(file, "index.html");
  const root = file.startsWith(process.cwd() + sep) ? process.cwd() : dirname(file);
  const TYPES = { html: "text/html", css: "text/css", js: "text/javascript", mjs: "text/javascript", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", avif: "image/avif", gif: "image/gif", woff2: "font/woff2", woff: "font/woff", mp4: "video/mp4", webm: "video/webm", glb: "model/gltf-binary", wasm: "application/wasm" };
  const server = createServer((req, res) => {
    let path = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)); // join() resolves "..": nothing outside root
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
    if (!path.startsWith(root) || !existsSync(path)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": TYPES[path.split(".").pop().toLowerCase()] || "application/octet-stream" }).end(readFileSync(path));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  served.push(server);
  return `http://127.0.0.1:${server.address().port}/${relative(root, file).split(sep).map(encodeURIComponent).join("/")}`;
}
const OUT = resolve(opt("out", "verify")); mkdirSync(OUT, { recursive: true });
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" };
const DESK = { viewport: { width: 1440, height: 900 } };
const launch = (more) => chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"], ...more });
const browser = await launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
  .catch((e) => launch({ channel: "chrome" }).catch(() => { throw e; })); // no bundled browser: use the installed Chrome

// counts rAF callbacks, long tasks and WebGL contexts from the first script on
const PROBE = () => {
  window.__raf = 0; window.__long = []; window.__gl = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => { window.__raf++; cb(t); });
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ type: "longtask", buffered: true }); } catch {}
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = gc.call(this, t, ...a); if (c && /webgl/.test(t) && !this.__gl) { this.__gl = 1; window.__gl++; } return c; };
};

async function open(ctxOpts, { probe = false, throttle = 0 } = {}) {
  const ctx = await browser.newContext(ctxOpts);
  if (probe) await ctx.addInitScript(PROBE);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push("console"));
  page.on("pageerror", () => errors.push("page"));
  let cdp;
  if (throttle) { cdp = await ctx.newCDPSession(page); await cdp.send("Performance.enable"); await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle }); }
  await page.goto(url, { waitUntil: "load" });
  return { ctx, page, errors, cdp };
}

async function shoot() {
  let failed = false;
  const runs = [
    ["390", PHONE, {}], ["1440", DESK, {}],
    ["390-dark", PHONE, { colorScheme: "dark" }], ["1440-dark", DESK, { colorScheme: "dark" }],
    ["390-reduced", PHONE, { reducedMotion: "reduce" }],
    ["320", { ...PHONE, viewport: { width: 320, height: 700 } }, {}],
    ["sideways", { ...PHONE, viewport: { width: 844, height: 390 } }, {}],
    ["390-zoom200", { ...PHONE, viewport: { width: 195, height: 422 }, deviceScaleFactor: 4 }, {}], // 200 % browser zoom at 390 (WCAG 1.4.4)
  ];
  for (const [name, base, extra, css] of runs) {
    const { ctx, page, errors } = await open({ ...base, colorScheme: "light", ...extra });
    if (css) await page.addStyleTag({ content: css });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: join(OUT, `${name}.png`) });
    if (["390", "1440"].includes(name)) {
      await page.screenshot({ path: join(OUT, `${name}-full.png`), fullPage: true });
      await scrollShots(page, `${name}-scroll`, +opt("steps", 0));
    }
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const markers = await page.evaluate(inspectMarkers);
    const issues = [...(over > 0 ? ["overflow " + over + "px"] : []),
      ...(errors.length ? [errors.length + " browser errors"] : []), ...markers.slice(0, 5)];
    if (markers.length > 5) issues.push((markers.length - 5) + " more markers");
    if (issues.length) failed = true;
    console.log(name + ": " + (issues.join(", ") || "no automatic findings"));
    await ctx.close();
  }
  return failed ? 1 : 0;
}

// first-screen shots at evenly spaced scroll positions; skips frames that are one flat colour (loaders, blank WebGL)
async function scrollShots(page, prefix, steps, dwell = 900) {
  if (!steps) return 0;
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  let kept = 0;
  for (let i = 0; i <= steps; i++) {
    await page.evaluate((y) => scrollTo(0, y), Math.round((max * i) / steps));
    await page.waitForTimeout(dwell);
    const buf = await page.screenshot();
    if (await flat(page, buf)) continue;
    writeFileSync(join(OUT, `${prefix}-${String(i).padStart(2, "0")}.png`), buf);
    kept++;
  }
  return kept;
}
async function flat(page, buf) {
  return page.evaluate(async (b64) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = new OffscreenCanvas(48, 48), x = c.getContext("2d"); x.drawImage(img, 0, 0, 48, 48);
    const d = x.getImageData(0, 0, 48, 48).data; let mn = 255, mx = 0;
    for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; mn = Math.min(mn, l); mx = Math.max(mx, l); }
    return mx - mn < 6;
  }, buf.toString("base64"));
}

async function ref() {
  for (const [name, base] of [["1440", DESK], ["390", PHONE]]) {
    const ctx = await browser.newContext(base);
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(6000); // intro loaders and WebGL warm-up
    const kept = await scrollShots(page, `ref-${name}`, +opt("steps", 6), 1500);
    console.log(`${name}: ${kept} frames kept${kept ? "" : " (all blank: capture it by hand or in a real browser)"}`);
    await ctx.close();
  }
}

async function perf() {
  const { ctx, page, cdp } = await open(PHONE, { probe: true, throttle: 4 });
  const busy = async () => (await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "TaskDuration").value;
  const measure = async (ms = 3000) => {
    const r0 = await page.evaluate(() => window.__raf), b0 = await busy();
    await page.waitForTimeout(ms);
    const r1 = await page.evaluate(() => window.__raf), b1 = await busy();
    return { raf: +((r1 - r0) / (ms / 1000)).toFixed(1), ms: Math.round(((b1 - b0) * 1000) / (ms / 1000)) };
  };
  await page.waitForTimeout(6000);
  const sel = opt("sections", "header, section, footer, main > *");
  const n = await page.evaluate((s) => document.querySelectorAll(s).length, sel);
  const rows = [["top", await measure()]];
  for (let i = 0; i < n; i++) {
    const label = await page.evaluate(([s, i]) => { const e = document.querySelectorAll(s)[i]; e.scrollIntoView({ block: "start" });
      return e.tagName.toLowerCase() + (e.id ? "#" + e.id : e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : "") + ` (${i})`; }, [sel, i]);
    await page.waitForTimeout(2000); // 2 s without input, then measure
    rows.push([label, await measure()]);
  }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
  const b0 = await busy(), t0 = Date.now();
  for (let i = 0; i < 24; i++) { await page.mouse.wheel(0, 260); await page.waitForTimeout(120); }
  const scrollMs = Math.round(((await busy()) - b0) * 1000 / ((Date.now() - t0) / 1000));
  const info = await page.evaluate(() => ({ long: window.__long, gl: window.__gl,
    canvases: [...document.querySelectorAll("canvas")].map((c) => `${c.width}x${c.height} (css ${c.clientWidth}x${c.clientHeight})`),
    imageMB: +([...document.images].reduce((a, i) => a + i.naturalWidth * i.naturalHeight * 4, 0) / 1048576).toFixed(1) }));
  await ctx.close();
  const longest = Math.max(0, ...info.long);
  const fails = [];
  for (const [name, m] of rows) {
    if (m.raf > GATE.idleRaf) fails.push(`${name}: ${m.raf} rAF/s at rest`);
    if (m.ms > GATE.mainMsPerS) fails.push(`${name}: ${m.ms} ms/s main thread at rest (E8)`);
  }
  if (scrollMs > GATE.mainMsPerS) fails.push(`scrolling: ${scrollMs} ms/s main thread (E8)`);
  if (longest > GATE.longTask) fails.push(`long task ${longest} ms (E8)`);
  const report = { page: target, rest: Object.fromEntries(rows), scrollMsPerS: scrollMs, longestTask: longest, webglContexts: info.gl, canvases: info.canvases, decodedImageMB: info.imageMB, fails };
  writeFileSync(join(OUT, "perf.json"), JSON.stringify(report, null, 1) + "\n");
  console.log(rows.map(([k, m]) => `${k.padEnd(24)} ${String(m.raf).padStart(5)} rAF/s ${String(m.ms).padStart(5)} ms/s`).join("\n"));
  console.log(`scrolling ${scrollMs} ms/s · longest task ${longest} ms · ${info.gl} WebGL · images ${info.imageMB} MB decoded`);
  console.log(fails.length ? `GATE FAIL\n- ${fails.join("\n- ")}` : "gate: pass");
  return fails.length ? 1 : 0;
}

async function strip() {
  const sel = opt("sel"); if (!sel) { console.error("strip needs --sel <css>"); return 2; }
  const act = opt("do", "flick");
  const times = opt("times", "0,80,160,240,320,480,640,800,1000,1300,1600,2000").split(",").map(Number);
  const { ctx, page } = await open(flag("desktop") ? DESK : PHONE);
  if (act !== "play") await page.waitForTimeout(3000); // play: frames start right after load
  const el = await page.$(sel); if (!el) { console.error(`no element for ${sel}`); return 2; }
  if (act === "scroll") { await el.evaluate((e) => e.scrollIntoView({ block: "start" })); await page.waitForTimeout(600); }
  else if (act !== "play") { await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(600); }
  const vp = page.viewportSize();
  // a scroll-driven element moves while scrolling, so its strip shows the whole viewport
  const box = act === "scroll" ? { x: 0, y: 0, width: vp.width, height: vp.height } : await el.boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const drag = async (dx, holdMs) => {
    await page.mouse.move(cx, cy); await page.mouse.down();
    for (let i = 1; i <= 6; i++) { await page.mouse.move(cx + (dx * i) / 6, cy); await page.waitForTimeout(16); }
    if (holdMs) await page.waitForTimeout(holdMs);
    await page.mouse.up();
  };
  const frames = [];
  const t0 = Date.now();
  if (act === "flick") await drag(-box.width * 0.4, 0);
  if (act === "hold") await drag(-box.width * 0.25, 400);
  if (act === "tap") await el.click();
  const scrolling = act === "scroll" && (async () => { for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, box.height / 6); await page.waitForTimeout(120); } })();
  for (const t of times) {
    const wait = t - (Date.now() - t0); if (wait > 0) await page.waitForTimeout(wait);
    frames.push({ t: Date.now() - t0, b: (await page.screenshot({ clip: box })).toString("base64") });
  }
  await scrolling;
  await ctx.close();
  const c2 = await browser.newContext({ viewport: { width: 1600, height: 400 } });
  const p2 = await c2.newPage();
  await p2.setContent(`<body style="margin:0;background:#777;font:12px system-ui"><div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px">${frames.map((f) => `<figure style="margin:0;background:#fff"><img src="data:image/png;base64,${f.b}" style="height:260px;display:block"><figcaption style="padding:2px 4px">${f.t} ms</figcaption></figure>`).join("")}</div></body>`);
  const name = `strip-${act}-${sel.replace(/[^a-z0-9]+/gi, "_")}.png`;
  await p2.screenshot({ path: join(OUT, name), fullPage: true });
  await c2.close();
  console.log(`${name}: ${frames.length} frames (${act})`);
  return 0;
}

// scroll with the wheel, not scrollTo: smooth-scroll libraries and pinned scenes only react to real input
async function wheelTo(page, y) {
  for (let i = 0; i < 40; i++) {
    const d = y - await page.evaluate(() => scrollY);
    if (Math.abs(d) < 4) break;
    await page.mouse.wheel(0, Math.max(-900, Math.min(900, d)));
    await page.waitForTimeout(60);
  }
}

async function audit() {
  let failed = false;
  for (const [name, base] of [["390", PHONE], ["1440", DESK]]) {
    // a phone context has no wheel, so keep its size and touch flag but not isMobile
    const { ctx, page, errors } = await open({ ...base, isMobile: false });
    await page.waitForTimeout(2500);
    await page.mouse.move(20, 200);
    const h = await page.evaluate(() => innerHeight);
    for (let y = 0; y < await page.evaluate(() => document.documentElement.scrollHeight) && y < 60 * h; y += h * 0.7) { await wheelTo(page, y); await page.evaluate(noteSeen); }
    await page.waitForTimeout(1200);
    await page.evaluate(noteSeen);
    const hidden = new Set((await page.evaluate(covered)).map((t) => `"${t}" at the end of the page`));
    for (const id of await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => a.hash.slice(1)))].filter((id) => id && document.getElementById(decodeURIComponent(id))).slice(0, 12))) {
      await page.evaluate((id) => { document.documentElement.style.scrollBehavior = "auto"; location.hash = ""; location.hash = id; }, id);
      await page.waitForTimeout(250);
      for (const t of await page.evaluate(covered)) hidden.add(`"${t}" after #${id}`);
    }
    const { broken, generic, facts } = await page.evaluate(inspectLook, name === "390");
    const marks = await page.evaluate(inspectMarkers);
    for (const what of ["side stripe", "status dot"]) {
      const at = marks.filter((m) => m.startsWith(what)).map((m) => m.slice(what.length + 1));
      if (at.length) generic.unshift(`${at.length} × ${what}: ${at.slice(0, 3).join("; ")}`);
    }
    if (hidden.size) broken.push(`${hidden.size} × large text under a fixed bar: ${[...hidden].slice(0, 3).join("; ")}`);
    if (errors.length) broken.unshift(`${errors.length} browser errors`);
    if (broken.length) failed = true;
    console.log(`${name}: ${facts.screens} screens · ${facts.fonts.join(" + ")} · ${facts.sizes} sizes, body ${facts.bodyPx}, largest ${facts.largestHeadingPx} (${facts.ratio}×)`);
    for (const x of broken) console.log("  broken  " + x);
    for (const x of generic) console.log("  generic " + x);
    await ctx.close();
  }
  return failed ? 1 : 0;
}

async function story() {
  const n = Math.max(2, +opt("frames", 24));
  const views = flag("desktop") ? [["1440", DESK]] : flag("phone") ? [["390", PHONE]] : [["1440", DESK], ["390", PHONE]];
  for (const [name, base] of views) {
    const { ctx, page } = await open({ ...base, isMobile: false, deviceScaleFactor: 1 });
    await page.waitForTimeout(3500);
    await page.mouse.move(base.viewport.width / 2, base.viewport.height / 2);
    const shots = [];
    for (let i = 0; i < n; i++) {
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const y = Math.round((max * i) / (n - 1));
      await wheelTo(page, y);
      await page.waitForTimeout(700);
      shots.push({ vh: (y / base.viewport.height).toFixed(1), b: (await page.screenshot({ type: "jpeg", quality: 70 })).toString("base64") });
    }
    await ctx.close();
    const c2 = await browser.newContext({ viewport: { width: 1600, height: 400 } }), p2 = await c2.newPage();
    const w = name === "390" ? 190 : 390;
    await p2.setContent(`<body style="margin:0;background:#777;font:12px system-ui"><div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px">${shots.map((s) => `<figure style="margin:0;background:#fff"><img src="data:image/jpeg;base64,${s.b}" style="width:${w}px;display:block"><figcaption style="padding:1px 4px">${s.vh} screens</figcaption></figure>`).join("")}</div></body>`);
    const read = await p2.evaluate(readFrames, [shots.map((s) => "data:image/jpeg;base64," + s.b), Math.max(1, Math.round((n - 1) / shots.at(-1).vh))]);
    await p2.screenshot({ path: join(OUT, `story-${name}.jpg`), type: "jpeg", quality: 82, fullPage: true });
    await c2.close();
    const mean = (k) => Math.round(read.reduce((a, r) => a + (r[k] ?? 0), 0) / read.filter((r) => r[k] !== null).length);
    const where = (test) => shots.filter((_, i) => test(read[i])).map((s) => s.vh).join(", ") || "none";
    console.log(`story-${name}.jpg: ${shots.length} frames over ${shots.at(-1).vh} screens\n  colour ${mean("colour")} · filled ${mean("filled")} % · change ${mean("change")}`
      + `\n  little to look at, at screen: ${where((r) => r.filled < 55)}\n  hardly different from one screen earlier: ${where((r) => r.change !== null && r.change < 25)}`);
  }
  return 0;
}

async function map() {
  for (const [name, base] of [["1440", DESK], ["390", PHONE]]) {
    const { ctx, page } = await open({ ...base, isMobile: false, deviceScaleFactor: 1 });
    await page.waitForTimeout(2500);
    for (let y = 0; y < await page.evaluate(() => document.documentElement.scrollHeight) && y < 40 * base.viewport.height; y += base.viewport.height * 0.8) await wheelTo(page, y);
    const { rows, notes, facts } = await page.evaluate(mapPage);
    if (name === "1440") {
      for (const r of rows) console.log(`${String(r.n).padStart(2)}  ${r.tag}  ${r.screens} screens  "${r.head}"\n    ${r.layout} · ${r.words} words · ${r.pictures} % picture · ground ${r.ground} · padding ${r.pad}${r.cards ? " · " + r.cards : ""}${r.action.length ? " · presses: " + r.action.join(" | ") : ""}`);
      console.log(`\nspacing  ${facts.space}\ntype     ${facts.type}  (px/weight)\ncorners  ${facts.corners || "square"}\ntext     ${facts.text}\nedges    ${facts.edges}  (left edges of text)`);
    }
    if (notes.length) console.log(`\n${name}: ` + notes.join("\n      "));
    for (const r of rows) { await wheelTo(page, r.box.y); await page.waitForTimeout(500); await page.screenshot({ path: join(OUT, `band-${name}-${String(r.n).padStart(2, "0")}.png`) }); }
    await ctx.close();
  }
  console.log(`\npictures of every band: ${OUT}`);
  return 0;
}

async function beside() {
  const others = (opt("with", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!others.length) { console.error("beside needs --with <url or image>[,<url or image>]"); return 2; }
  const strips = [];
  for (const place of [url, ...others]) {
    if (existsSync(place) && /\.(png|jpe?g|webp)$/i.test(place)) { strips.push({ place, shots: [{ type: place.split(".").pop().replace("jpg", "jpeg"), b: readFileSync(place, "base64") }] }); continue; }
    const ctx = await browser.newContext(DESK), page = await ctx.newPage();
    try {
      await page.goto(place === url ? url : await addressOf(place), { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(place === url ? 3500 : 7000); // other sites have loaders
      await page.mouse.move(720, 450);
      const shots = [];
      for (const f of [0, 0.25, 0.5, 0.8]) {
        await wheelTo(page, Math.round(f * await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)));
        await page.waitForTimeout(900);
        shots.push({ type: "jpeg", b: (await page.screenshot({ type: "jpeg", quality: 75 })).toString("base64") });
      }
      strips.push({ place, shots });
    } catch (e) { console.log(`could not open ${place}: ${e.message.split("\n")[0]}`); }
    await ctx.close();
  }
  if (strips.length < 2) { console.log("Nothing to compare with. Give a picture you saved, or judge with bar.md alone."); return 1; }
  const ctx = await browser.newContext({ viewport: { width: 2000, height: 400 } }), page = await ctx.newPage();
  await page.setContent(`<body style="margin:0;background:#777;font:14px system-ui;color:#fff">${strips.map((s, i) => `<div style="padding:8px 8px 0">${i ? s.place : "this page"}</div><div style="display:flex;gap:6px;padding:4px 8px">${s.shots.map((x) => `<img style="width:24.6%;object-fit:contain;object-position:top" src="data:image/${x.type};base64,${x.b}">`).join("")}</div>`).join("")}</body>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT, "beside.png"), fullPage: true });
  await ctx.close();
  console.log(`${join(OUT, "beside.png")}: this page over ${strips.length - 1} other(s)`);
  return 0;
}

const run = { shoot, audit, story, perf, strip, map, beside, ref: async () => (await ref(), 0) };
let code = 2;
try { if (Object.hasOwn(run, cmd)) code = await run[cmd](); else console.error(`unknown command ${cmd}`); }
finally { await browser.close(); served.forEach((s) => s.close()); }
process.exit(code);
