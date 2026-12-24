#!/usr/bin/env node
// Captures for web work: screenshots at phone and desktop, idle and main-thread cost, frame strips, live reference captures.
// Needs Playwright from your own project (this repo has no dependencies): run it from a folder whose node_modules has
// `playwright`, or set PLAYWRIGHT_FROM=/path/to/a/package.json. CHROMIUM=/path/to/chrome overrides the browser binary.
//
//   node verify.mjs shoot <page> [--out dir]
//       390×844 (DPR 2, touch) and 1440×900: first screen + full page; dark, reduced motion, 200 % text and 320 px
//       variants; reports console errors and horizontal overflow. --steps 6 also saves the first screen at 6 scroll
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
//       targets, line length, missing title/alt) and "generic" (patterns that make pages look alike). Exit 1 if broken.
//   node verify.mjs story <page> [--frames 24] [--desktop | --phone]
//       The whole scroll as one contact sheet per viewport, scrolled with a real wheel: judge pacing, contrast between
//       neighbouring screens, dead stretches and where the peak falls. Look at this before single screenshots.
//
// <page> is a file path or an http(s) URL. Output goes to --out (default ./verify/).
import { inspectMarkers } from "./markers.mjs";
import { inspectLook } from "./look.mjs";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

const GATE = { idleRaf: 0, mainMsPerS: 100, longTask: 200 }; // healthy numbers
const [cmd, target, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf("--" + k); return i < 0 ? d : rest[i + 1]; };
const flag = (k) => rest.includes("--" + k);
if (!cmd || !target) { console.error("usage: verify.mjs shoot|audit|story|ref|perf|strip <page> [options]  (see the header)"); process.exit(2); }

const from = process.env.PLAYWRIGHT_FROM || join(process.cwd(), "package.json");
let chromium;
try { ({ chromium } = createRequire(from)("playwright")); }
catch { console.error(`playwright not found from ${from}. Install it in your project or set PLAYWRIGHT_FROM.`); process.exit(2); }
const url = /^https?:/.test(target) ? target : pathToFileURL(resolve(target)).href;
const OUT = resolve(opt("out", "verify")); mkdirSync(OUT, { recursive: true });
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" };
const DESK = { viewport: { width: 1440, height: 900 } };
const browser = await chromium.launch({ ...(process.env.CHROMIUM && { executablePath: process.env.CHROMIUM }),
  args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });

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
    for (let y = 0; y < await page.evaluate(() => document.documentElement.scrollHeight) && y < 60 * h; y += h * 0.7) await wheelTo(page, y);
    await page.waitForTimeout(1200);
    const { broken, generic, facts } = await page.evaluate(inspectLook, name === "390");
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
    await p2.screenshot({ path: join(OUT, `story-${name}.jpg`), type: "jpeg", quality: 82, fullPage: true });
    await c2.close();
    console.log(`story-${name}.jpg: ${shots.length} frames over ${shots.at(-1).vh} screens`);
  }
  return 0;
}

const run = { shoot, audit, story, perf, strip, ref: async () => (await ref(), 0) };
let code = 2;
try { if (Object.hasOwn(run, cmd)) code = await run[cmd](); else console.error(`unknown command ${cmd}`); }
finally { await browser.close(); }
process.exit(code);
