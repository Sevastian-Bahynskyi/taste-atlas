#!/usr/bin/env node
// Captures for web work: screenshots at phone and desktop, idle and main-thread cost, frame strips, live reference captures.
// Needs Playwright (this repo has no dependencies). It looks in your project, then in the global packages; if there is none it
// prints the two commands that fetch one. PLAYWRIGHT_FROM=/path/to/a/package.json and CHROMIUM=/path/to/chrome override.
//
//   node verify.mjs gate <page> [--job new|change|part|fix|audit] [--check]
//       Runs audit, story, shoot and motion. See scripts/README.md for the evidence and exceptions.
//   node verify.mjs motion <page> [--sel <css> --do tap|hover|scroll] [--phone|--desktop]
//       Rendered timings, frame gaps, shifts, reveals, reduced motion and alignment at rest.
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
//   node verify.mjs film <page> [--press <css>[,<css>…] | --drag <css> --by 300,0 | --key ArrowRight] [--at 0.4] [--times 0,120,…]
//       The WHOLE screen at both sizes while something happens, as one sheet: the arrival when you give no action, or what
//       a press, a drag or a key does to the picture. Several presses run one after the other and only the last is filmed.
//       --at scrolls to that share of the page first. strip shows one element; film shows what it does to everything else.
//
//   node verify.mjs audit <page>
//       Checks the page at 390 and 1440. Only broken lines fail. Long lines and style hints are for review.
//   node verify.mjs story <page> [--frames 24] [--desktop | --phone]
//       The whole scroll as one contact sheet per viewport, scrolled with a real wheel: judge pacing, contrast between
//       neighbouring screens, dead stretches and where the peak falls. Look at this before single screenshots.
//       Names stretches with little detail or change.
//
// <page> is a file path or an http(s) URL. Output goes to --out (default ./verify/).
import { decision, digest, findings, pageVersion, picturesIntact, requirements, sourceVersion, visitProof } from "./proof.mjs";
import { inspectAlignment } from "./alignment.mjs";
import { observeMotion, reviewMotion } from "./motion.mjs";
import { inspectMarkers } from "./markers.mjs";
import { overflow, covered, inspectLook, noteSeen, readFrames, measureInk } from "./look.mjs";
import { mapPage } from "./map.mjs";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";

const GATE = { idleRaf: 0, mainMsPerS: 100, longTask: 200 }; // healthy numbers
const [cmd, target, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf("--" + k); return i < 0 ? d : rest[i + 1]; };
const flag = (k) => rest.includes("--" + k);
if (!cmd || !target) { console.error("usage: verify.mjs gate|map|story|beside|audit|shoot|motion|strip|film|perf|ref <page> [options]  (see the header)"); process.exit(2); }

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
    let path;
    try { path = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)); }
    catch { res.writeHead(400).end(); return; }
    if (path === join(root, "favicon.ico") && !existsSync(path)) { res.writeHead(204).end(); return; }
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
    if (!path.startsWith(root + sep) || !existsSync(path)) { res.writeHead(404).end(); return; }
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
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: "chromium" })
  .catch(e => chromium.launch({ channel: "chrome" }).catch(() => { throw e; }));
const probe = await browser.newPage();
const gpu = await probe.evaluate(() => {
  const gl = document.createElement("canvas").getContext("webgl");
  const ext = gl?.getExtension("WEBGL_debug_renderer_info");
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
});
await probe.close();
const software = /swiftshader|llvmpipe|software|unknown|basic render/i.test(gpu);
if (software) console.warn("Hardware graphics unavailable. Check WebGL and timing on a device.");

const must = new Set(), look = new Set(), pictures = [];
function results(view, broken, generic) {
  for (const [items, dest, kind] of [[broken, must, "broken"], [generic, look, "look"]]) for (const item of items) {
    dest.add(view + " " + item);
    if (cmd !== "gate") console.log(view + " " + kind + "  " + item);
  }
}
async function picture(page, name, options = {}) {
  await page.screenshot({ path: join(OUT, name), ...options });
  pictures.push(name);
}

async function settle(page, ms) {
  const active = await page.evaluate(() => document.scripts.length || document.getAnimations().length);
  if (active) await page.waitForTimeout(ms);
  else await page.evaluate(async () => { await document.fonts.ready; });
}

// counts rAF callbacks, long tasks and WebGL contexts from the first script on
const PROBE = () => {
  window.__raf = 0; window.__long = []; window.__gl = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => { window.__raf++; cb(t); });
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ type: "longtask", buffered: true }); } catch {}
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = gc.call(this, t, ...a); if (c && /webgl/.test(t) && !this.__gl) { this.__gl = 1; window.__gl++; } return c; };
};

async function open(ctxOpts, { probe = false, throttle = 0, motion = false } = {}) {
  const ctx = await browser.newContext(ctxOpts);
  if (probe) await ctx.addInitScript(PROBE);
  if (motion) await ctx.addInitScript(observeMotion);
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
  const runs = [
    ["390", PHONE, {}], ["1440", DESK, {}],
    ["390-dark", PHONE, { colorScheme: "dark" }], ["1440-dark", DESK, { colorScheme: "dark" }],
    ["390-reduced", PHONE, { reducedMotion: "reduce" }],
    ["320", { ...PHONE, viewport: { width: 320, height: 700 } }, {}],
    ["sideways", { ...PHONE, viewport: { width: 844, height: 390 } }, {}],
    ["390-zoom200", { ...PHONE, viewport: { width: 195, height: 422 }, deviceScaleFactor: 4 }, {}], // 200 % browser zoom at 390 (WCAG 1.4.4)
  ];
  for (const [name, base, extra] of runs) {
    const { ctx, page, errors } = await open({ ...base, colorScheme: "light", ...extra });
    await settle(page, 1800);
    await picture(page, `${name}.png`);
    if (["390", "1440"].includes(name)) {
      await picture(page, `${name}-full.png`, { fullPage: true });
      await scrollShots(page, `${name}-scroll`, +opt("steps", 0));
    }
    const over = await page.evaluate(overflow);
    const markers = cmd === "gate" ? [] : await page.evaluate(inspectMarkers);
    const issues = [];
    if (over > 0) issues.push("overflow " + over + "px");
    if (errors.length) issues.push(errors.length + " browser errors");
    results(name, issues, markers.slice(0, 5));
    await ctx.close();
  }
  return must.size ? 1 : 0;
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
    const file = `${prefix}-${String(i).padStart(2, "0")}.png`;
    writeFileSync(join(OUT, file), buf);
    pictures.push(file);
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
  await picture(p2, name, { fullPage: true });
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
  for (const [name, base] of [["390", PHONE], ["1440", DESK]]) {
    const { ctx, page, errors } = await open({ ...base, isMobile: false });
    await settle(page, 1800);
    await page.mouse.move(20, 200);
    const hidden = new Set(), h = base.viewport.height;
    const atRest = async (label, anchor) => {
      const end = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2);
      for (const line of await page.evaluate(covered, { end, anchor })) hidden.add(`${line} ${label}`);
    };
    await atRest("at the start");
    let widest = 0;
    for (let i = 0; i < 100; i++) {
      if (i) {
        const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        const step = Math.max(h * .45, max / 99);
        await wheelTo(page, Math.min(max, Math.round(step * i)));
        await page.waitForTimeout(320);
      }
      await page.evaluate(noteSeen);
      await measureInk(page);
      widest = Math.max(widest, await page.evaluate(overflow));
      const end = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 3);
      if (end) break;
    }
    await page.waitForTimeout(550);
    await page.evaluate(noteSeen);
    const reached = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 3);
    if (reached) await atRest("at the end");
    await picture(page, `audit-${name}.jpg`);
    const { broken, generic, facts } = await page.evaluate(inspectLook, name === "390");
    if (!reached) broken.push("incomplete scroll. Check the end of the page.");
    const marks = await page.evaluate(inspectMarkers);
    for (const what of ["side stripe", "status dot"]) {
      const at = marks.filter(m => m.startsWith(what)).map(m => m.slice(what.length + 1));
      if (at.length) generic.unshift(`${at.length} × ${what}: ${at.slice(0, 3).join(", ")}`);
    }
    const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#"]')].flatMap(a => {
      try {
        const id = decodeURIComponent(a.hash.slice(1));
        return id && a.getClientRects().length && document.getElementById(id) ? [id] : [];
      } catch { return []; }
    }))]);
    for (const id of ids) {
      await page.evaluate(id => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }), id);
      await page.waitForTimeout(400);
      await atRest("after #" + id, id);
    }
    if (widest) broken.push("overflow " + widest + "px");
    if (hidden.size) broken.push("text under a fixed bar: " + [...hidden].slice(0, 3).join(", "));
    if (errors.length) broken.push(errors.length + " browser errors");
    results(name, broken, generic);
    if (cmd !== "gate") console.log(`${name}: ${facts.screens} screens · ${facts.fonts.join(" + ")} · ${facts.sizes} sizes, body ${facts.bodyPx}, largest ${facts.largestHeadingPx} (${facts.ratio}×)`);
    await ctx.close();
  }
  return must.size ? 1 : 0;
}

async function playback(base, reduce, name) {
  const { ctx, page, errors } = await open({ ...base, isMobile: false, reducedMotion: reduce ? "reduce" : "no-preference" }, { motion: true });
  const selected = cmd === "motion" && opt("sel");
  if (selected) {
    const target = page.locator(selected).first();
    await target.scrollIntoViewIfNeeded();
    if (opt("do") === "tap") await target.click();
    else if (opt("do") === "hover") await target.hover();
  }
  await page.waitForTimeout(reduce ? 450 : 1200);
  if (!selected || opt("do") === "scroll") {
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
    const length = selected ? Math.min(max, base.viewport.height * 2) : max;
    const steps = Math.min(64, Math.ceil(length / (base.viewport.height * .45)));
    for (let i = 0; i < steps; i++) {
      await page.mouse.wheel(0, Math.ceil(length / steps));
      await page.waitForTimeout(95);
    }
    if (steps) await page.waitForTimeout(reduce ? 450 : 1200);
  }
  const data = await page.evaluate(() => window.__atlasMotion());
  if (!reduce) {
    data.alignment = await page.evaluate(inspectAlignment);
    await picture(page, "motion-" + name + ".jpg");
  }
  if (errors.length) results(name, [errors.length + " browser errors"], []);
  await ctx.close();
  return data;
}

async function motion() {
  const views = {};
  for (const [name, base] of [["1440", DESK], ["390", PHONE]]) {
    if (cmd === "motion" && (flag("phone") && name !== "390" || flag("desktop") && name !== "1440")) continue;
    const normal = await playback(base, false, name);
    const reduced = await playback(base, true, name);
    const stats = reviewMotion(normal, reduced, !software);
    views[name] = { ...stats, alignment: normal.alignment };
    if (cmd !== "gate") {
      const set = key => [...new Set(stats.timings.map(t => t[key]))];
      console.log(name + " durations (ms) " + set("ms").sort((a, b) => a - b).join(", "));
      console.log(name + " curves " + set("curve").join(" · "));
    }
    results(name, [], [...stats.notes, ...normal.alignment]);
  }
  writeFileSync(join(OUT, "motion.json"), JSON.stringify({ gpu, views }, null, 2) + "\n");
  return must.size ? 1 : 0;
}


async function story() {
  const n = Math.max(2, +opt("frames", 24));
  const views = cmd !== "gate" && flag("desktop") ? [["1440", DESK]] : cmd !== "gate" && flag("phone") ? [["390", PHONE]] : [["1440", DESK], ["390", PHONE]];
  for (const [name, base] of views) {
    const { ctx, page, errors } = await open({ ...base, isMobile: false, deviceScaleFactor: 1 });
    await settle(page, 2000);
    await page.mouse.move(base.viewport.width / 2, base.viewport.height / 2);
    const shots = [];
    const count = await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight) ? 1 : n;
    for (let i = 0; i < count; i++) {
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const y = Math.round((max * i) / (n - 1));
      await wheelTo(page, y);
      await page.waitForTimeout(450);
      const vh = await page.evaluate(() => (scrollY / innerHeight).toFixed(1));
      shots.push({ vh, b: (await page.screenshot({ type: "jpeg", quality: 70 })).toString("base64") });
    }
    await ctx.close();
    const c2 = await browser.newContext({ viewport: { width: 1600, height: 400 } }), p2 = await c2.newPage();
    const w = name === "390" ? 190 : 390;
    await p2.setContent(`<body style="margin:0;background:#777;font:12px system-ui"><div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px">${shots.map((s) => `<figure style="margin:0;background:#fff"><img src="data:image/jpeg;base64,${s.b}" style="width:${w}px;display:block"><figcaption style="padding:1px 4px">${s.vh} screens</figcaption></figure>`).join("")}</div></body>`);
    const read = await p2.evaluate(readFrames, [shots.map((s) => "data:image/jpeg;base64," + s.b), Math.max(1, Math.round((n - 1) / shots.at(-1).vh))]);
    await picture(p2, `story-${name}.jpg`, { quality: 82, fullPage: true });
    await c2.close();
    const hints = [];
    const where = (label, test) => {
      const stops = shots.filter((_, i) => test(read[i])).map(s => s.vh);
      if (stops.length) hints.push(label + " at screen " + stops.slice(0, 4).join(", ") + (stops.length > 4 ? "…" : ""));
    };
    where("little detail", r => r.filled < 55);
    where("looks like the previous screen", r => r.change !== null && r.change < 25);
    results(name, errors.length ? [errors.length + " browser errors"] : [], hints);
    if (cmd !== "gate") console.log(`story-${name}.jpg: ${shots.length} frames over ${shots.at(-1).vh} screens`);
  }
  return must.size ? 1 : 0;
}

async function map() {
  for (const [name, base] of [["1440", DESK], ["390", PHONE]]) {
    const { ctx, page } = await open({ ...base, isMobile: false, deviceScaleFactor: 1 });
    await settle(page, 2500);
    for (let y = 0; y < await page.evaluate(() => document.documentElement.scrollHeight) && y < 40 * base.viewport.height; y += base.viewport.height * 0.8) await wheelTo(page, y);
    const { rows, notes, facts } = await page.evaluate(mapPage);
    if (name === "1440") {
      for (const r of rows) console.log(`${String(r.n).padStart(2)}  ${r.tag}  ${r.screens} screens  "${r.head}"\n    ${r.layout} · ${r.words} words · ${r.pictures} % picture · ground ${r.ground} · padding ${r.pad}${r.cards ? " · " + r.cards : ""}${r.action.length ? " · presses: " + r.action.join(" | ") : ""}`);
      console.log(`\nspacing  ${facts.space}\ntype     ${facts.type}  (px/weight)\ncorners  ${facts.corners || "square"}\ntext     ${facts.text}\nedges    ${facts.edges}  (left edges of text)`);
    }
    if (notes.length) console.log(`\n${name}: ` + notes.join("\n      "));
    for (const r of rows) { await wheelTo(page, r.box.y); await page.waitForTimeout(500); await picture(page, `band-${name}-${String(r.n).padStart(2, "0")}.png`); }
    await ctx.close();
  }
  console.log(`\npictures of every band: ${OUT}`);
  return 0;
}

async function beside() {
  const others = (opt("with", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!others.length) { console.error("beside needs --with <url or image>[,<url or image>]"); return 2; }
  const strips = [];
  for (const place of [url, ...others.filter(o => o !== url && o !== target)]) {
    if (existsSync(place) && /\.(png|jpe?g|webp)$/i.test(place)) { strips.push({ place, shots: [{ type: place.split(".").pop().replace("jpg", "jpeg"), b: readFileSync(place, "base64") }] }); continue; }
    const ctx = await browser.newContext(DESK), page = await ctx.newPage();
    try {
      const res = await page.goto(place === url ? url : await addressOf(place), { waitUntil: "domcontentloaded", timeout: 30000 });
      if (!res?.ok()) throw Error("Page did not load");
      await settle(page, place === url ? 3500 : 7000);
      await page.mouse.move(720, 450);
      const shots = [];
      for (const f of [0, 0.25, 0.5, 0.8]) {
        await wheelTo(page, Math.round(f * await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)));
        await settle(page, 900);
        shots.push({ type: "jpeg", b: (await page.screenshot({ type: "jpeg", quality: 75 })).toString("base64") });
      }
      strips.push({ place, shots });
    } catch { if (place === url) throw Error("Page did not load"); console.log("Could not open a reference"); }
    await ctx.close();
  }
  if (strips.length < 2) { console.log("Nothing to compare with. Give a picture you saved."); return 1; }
  const ctx = await browser.newContext({ viewport: { width: 2000, height: 400 } }), page = await ctx.newPage();
  await page.setContent(`<style>
    body{margin:8px;background:#777;font:14px system-ui;color:#fff;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
    section{min-width:0} section.row{grid-column:1/-1}
    div{display:flex;gap:8px;margin-top:4px} img{flex:1;min-width:0;object-fit:contain;object-position:top;align-self:start}
  </style>${strips.map((s, i) => `<section class="${s.shots.length > 1 ? "row" : ""}">${i ? "reference " + i : "this page"}
    <div>${s.shots.map(x => `<img src="data:image/${x.type};base64,${x.b}">`).join("")}</div></section>`).join("")}`);
  await page.evaluate(async () => {
    for (const img of document.images) {
      await img.decode();
      if (img.naturalWidth > img.naturalHeight * 2.5) img.closest("section").classList.add("row");
    }
  });
  await page.screenshot({ path: join(OUT, "beside.png"), fullPage: true });
  await ctx.close();
  console.log(`${join(OUT, "beside.png")}: this page over ${strips.length - 1} other(s)`);
  return 0;
}

// Use a separate output directory for each job. Receipts contain hashes and filenames, never session text.
const proofFile = join(OUT, "proof.json"), reportFile = join(OUT, "gate.txt");
const pageKey = digest(/^https?:/.test(target) ? target : resolve(target));
function readProof() {
  const previous = existsSync(proofFile) ? JSON.parse(readFileSync(proofFile, "utf8")) : null;
  return previous?.page === pageKey ? previous : { page: pageKey, steps: [] };
}
// Story and beside can run together. Only the brief read, merge and rename must be exclusive.
async function updateProof(change) {
  const temp = join(OUT, ".proof.tmp");
  for (let attempt = 0; ; attempt++) {
    try { writeFileSync(temp, "", { flag: "wx" }); break; }
    catch (error) {
      if (error.code !== "EEXIST" || attempt >= 100) throw error;
      await wait(20);
    }
  }
  try {
    const proof = readProof();
    change(proof);
    writeFileSync(temp, JSON.stringify(proof, null, 2) + "\n");
    renameSync(temp, proofFile);
  } catch (error) {
    rmSync(temp, { force: true });
    throw error;
  }
}
const versionOf = () => opt("source") ? sourceVersion(resolve(opt("source")), OUT) : pageVersion(browser, url);
async function record(tool, version) {
  const files = pictures.splice(0).map(file => ({ file, hash: digest(readFileSync(join(OUT, file))) }));
  const data = tool === "motion" ? [{ file: "motion.json", hash: digest(readFileSync(join(OUT, "motion.json"))) }] : [];
  await updateProof(proof => {
    proof.steps = proof.steps.filter(s => s.tool !== tool || (tool === "beside" && s.version !== version));
    proof.steps.push({ tool, version, time: new Date().toISOString(), pictures: files, data });
  });
}
const checks = { audit, story, shoot, motion };
const list = items => (items.length ? items : ["None"]).map(item => "- " + item).join("\n");

async function gate() {
  if (flag("check")) {
    const proof = readProof();
    const last = proof.gate;
    const job = opt("job", last?.job);
    if (!last || !existsSync(reportFile)) { console.error("No gate report for this page."); return 1; }
    const report = readFileSync(reportFile, "utf8");
    const fresh = last.job === job && (last.direction ?? null) === decision(OUT).key && (!last.passed || !decision(OUT).missing) && digest(report) === last.report && last.version === await versionOf()
      && Object.keys(checks).every(tool => proof.steps.some(s => s.tool === tool && s.version === last.version && picturesIntact(OUT, s)))
      && (!last.passed || !requirements(job, proof.steps, OUT, last.version, last.visit).missing.length);
    if (!fresh) {
      const stale = "OUT OF DATE. Run gate again.\n";
      if (!report.startsWith(stale)) writeFileSync(reportFile, stale + report);
      console.error(stale.trim());
      return 1;
    }
    console.log(report.trim());
    return last.passed ? 0 : 1;
  }
  const job = opt("job", "new");
  if (!["new", "change", "part", "fix", "audit"].includes(job)) throw Error("Use --job new, change, part, fix or audit");
  const exceptions = new Map();
  for (const [i, arg] of rest.entries()) if (arg === "--allow") {
    const match = rest[i + 1]?.match(/^([a-f0-9]{8})=(.+)$/);
    if (!match?.[2].trim()) throw Error("Use --allow 'id=written reason'");
    exceptions.set(match[1], match[2].trim());
  }
  const reason = opt("no-mcp")?.trim();
  if (flag("no-mcp") && (!reason || reason.startsWith("--") || /[\r\n]/.test(reason))) throw Error("Give a reason for --no-mcp");
  const readVisit = () => reason ? { reason } : visitProof(opt("mcp-url", url), opt("session"));
  const pending = readVisit().missing;
  if (pending?.length) console.warn("Before checks: Playwright MCP needs " + pending.join(", ") + ". Finish the visit on this URL while checks run.");
  const version = await versionOf();
  await updateProof(proof => { delete proof.gate; });
  writeFileSync(reportFile, "INCOMPLETE. Checks in progress.\n");
  for (const [tool, run] of Object.entries(checks)) {
    await run();
    await record(tool, version);
  }
  const visit = readVisit();
  const { missing, rounds } = requirements(job, readProof().steps, OUT, version, visit);
  const chosen = decision(OUT);
  if (chosen.missing) missing.push(chosen.missing);
  if (version !== await versionOf()) missing.push("Page changed during the checks. Run gate again.");
  const { allowed, broken } = findings(must, exceptions);
  const fixes = [...missing, ...broken], passed = !fixes.length;
  const stamp = new Date().toISOString();
  const report = [
    reason && "NO PLAYWRIGHT MCP. " + reason,
    `${passed ? "PASS" : "FAIL"} · ${job === "audit" ? "audit only" : job} · ${stamp} · ${version.slice(0, 10)}`,
    Object.keys(checks).join(", ") + " · " + (software ? "no hardware graphics" : "hardware graphics") + (["new", "change"].includes(job) ? " · " + rounds + " compare rounds" : ""),
    chosen.line || job === "new" && "Direction not on record",
    visit.session && "MCP " + visit.session + " · " + Object.keys(visit.calls).join(", "),
    ...allowed.map(item => "Allowed " + item),
    "\nMUST FIX\n" + list(fixes),
    "\nLOOK AT THIS\n" + list([...look]),
  ].filter(Boolean).join("\n") + "\n";
  await updateProof(proof => {
    proof.gate = { job, version, direction: chosen.key, time: stamp, gpu, visit, rounds, passed, report: digest(report) };
    writeFileSync(reportFile, report);
  });
  console.log(report.trim());
  return passed ? 0 : 1;
}

async function film() {
  const press = (opt("press", "") || "").split(",").map((x) => x.trim()).filter(Boolean);
  const grab = opt("drag"), by = opt("by", "300,0").split(",").map(Number), key = opt("key");
  const acts = [press.length, grab, key].filter(Boolean).length;
  const times = opt("times", acts ? "0,120,240,400,600,850,1200,2000" : "0,200,450,800,1200,1800,2600,4000").split(",").map(Number);
  if (acts > 1 || (grab && (by.length !== 2 || !by.every(Number.isFinite))) ||
      times.some((t, i) => !Number.isFinite(t) || t < 0 || t < times[i - 1])) {
    console.error("film expects one action at most, --by dx,dy and increasing nonnegative times");
    return 2;
  }
  const rows = [];
  for (const [view, base] of [["desktop", DESK], ["phone", PHONE]]) {
    const { ctx, page } = await open({ ...base, deviceScaleFactor: 1 });
    const frames = [];
    const place = async (css) => { const el = page.locator(css).first(); await el.scrollIntoViewIfNeeded({ timeout: 4000 }); await page.waitForTimeout(300); return el; };
    try {
      if (acts) await page.waitForTimeout(3000);
      if (opt("at")) { await page.evaluate((k) => scrollTo({ top: k * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" }), +opt("at")); await page.waitForTimeout(900); }
      for (const css of press.slice(0, -1)) { await (await place(css)).click({ timeout: 4000 }); await page.waitForTimeout(2200); }
      const last = press.at(-1) || grab, el = last && await place(last);
      const shot = async (t) => frames.push({ t, b: (await page.screenshot({ type: "jpeg", quality: 72 })).toString("base64") });
      if (acts) await shot("before");
      const t0 = Date.now();
      let going;
      if (press.length) going = el.click({ timeout: 4000 });
      else if (key) going = page.keyboard.press(key);
      else if (grab) going = (async () => {
        const b = await el.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
        await page.mouse.move(x, y); await page.mouse.down();
        for (let i = 1; i <= 24; i++) { await page.mouse.move(x + by[0] * i / 24, y + by[1] * i / 24); await page.waitForTimeout(22); }
        await page.mouse.up();
      })();
      const capture = async () => {
        for (const t of times) {
          const rest = t - (Date.now() - t0);
          if (rest > 0) await page.waitForTimeout(rest);
          await shot(Date.now() - t0 + " ms");
        }
      };
      await Promise.all([going, capture()]);
    } catch (e) {
      console.error(view + ": " + e.message.split("\n")[0]);
      return 1;
    } finally { await ctx.close(); }
    rows.push({ view, frames });
  }
  const c2 = await browser.newContext({ viewport: { width: 1860, height: 600 } }), p2 = await c2.newPage();
  await p2.setContent(`<body style="margin:0;padding:6px;background:#777;color:#fff;font:12px system-ui">` + rows.map(({ view, frames }) => `<div style="display:grid;grid-template-columns:repeat(${view === "phone" ? 9 : 3},1fr);gap:6px;margin-bottom:10px">${frames.map((f) => `<figure style="margin:0"><img src="data:image/jpeg;base64,${f.b}" style="width:100%;display:block"><figcaption>${view} ${f.t}</figcaption></figure>`).join("")}</div>`).join(""));
  const name = `film-${(press.at(-1) || grab || key || "arrival").replace(/[^a-z0-9]+/gi, "_")}.png`;
  await picture(p2, name, { fullPage: true });
  await c2.close();
  console.log(`${name}: ${rows.map((r) => r.frames.length + " " + r.view).join(", ")} frames`);
  return rows.every((r) => r.frames.length) ? 0 : 1;
}

const run = { gate, ...checks, perf, strip, film, map, beside, ref: async () => (await ref(), 0) };
let code = 2;
try {
  if (!Object.hasOwn(run, cmd)) throw Error("Unknown command");
  if (cmd === "gate") code = await gate();
  else {
    const version = ["beside", "map"].includes(cmd) ? await versionOf() : null;
    code = await run[cmd]();
    if (cmd === "beside" && !code) {
      if (version !== await versionOf()) throw Error("Page changed during beside. Compare again.");
      const name = `beside-${version.slice(0, 12)}.png`;
      copyFileSync(join(OUT, "beside.png"), join(OUT, name));
      pictures.push(name);
    }
    if (pictures.length || cmd === "perf") await record(cmd, version);
  }
} catch (error) {
  code = 2;
  console.error(error.message.split("\n")[0]);
} finally { await browser.close(); served.forEach(s => s.close()); }
process.exit(code);
