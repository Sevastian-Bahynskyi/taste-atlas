import test from "node:test";
import assert from "node:assert/strict";
import { execFile, spawn, spawnSync } from "node:child_process";
import { promisify } from "node:util";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inspectAlignment } from "../skills/taste-atlas/scripts/alignment.mjs";
import { observeMotion, reviewMotion } from "../skills/taste-atlas/scripts/motion.mjs";
import { inspectMarkers } from "../skills/taste-atlas/scripts/markers.mjs";
import { covered, inspectLook, measureInk, noteSeen, overflow, readFrames } from "../skills/taste-atlas/scripts/look.mjs";
import { decision, digest, findings, readSession, requirements, sourceVersion, visitProof } from "../skills/taste-atlas/scripts/proof.mjs";

const script = name => fileURLToPath(new URL("../skills/taste-atlas/scripts/" + name + ".mjs", import.meta.url));
function run(name, ...args) {
  return spawnSync(process.execPath, [script(name), ...args], { cwd: tmpdir(), encoding: "utf8" });
}
function find(...args) {
  const result = run("find", ...args);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

test("lookup works outside the repo, gives short results and honours verdicts", () => {
  const gallery = find("cards-galleries");
  const lines = gallery.split("\n");
  assert.equal(lines.filter(l => l.includes(" · ")).length, 6);
  assert.match(lines.at(-1), /find\.mjs --app cards-galleries/); // points to the app demos when there are some
  assert.ok(gallery.length < 2400);
  assert.match(find("CYLINDER"), /view.html\?id=r4-tilted-drum/);
  assert.match(find("buttons-controls", "copied"), /r4-btn-copied/);
  assert.match(find("forms-inputs"), /elements\/forms-inputs.md/);
  assert.match(find("burning dissolve"), /burning-dissolve.frag/);
  assert.match(find("image accordion"), /confirm first/);
  const rejected = find("r4-btn-bouncy-switch");
  assert.match(rejected, /rejected/);
  assert.doesNotMatch(rejected, /view.html|https:/);
  assert.doesNotMatch(find("buttons-controls"), /bouncy-switch/);
  assert.equal(run("find").status, 2);
});

test("app lookup returns React Native demos with their file", () => {
  const sheets = find("--app", "sheets-modals");
  assert.match(sheets, /n-morph-tray .*native\/demos\/sheets-modals\/n-morph-tray\.tsx/);
  assert.match(sheets, /n-morph-tray \(good\)/);
  assert.match(find("--app", "hold"), /n-hold-to-send/);
  assert.doesNotMatch(find("--app", "buttons-controls"), /library\/view\.html/);
});

test("app lookup returns whole flows, unjudged until someone judges them", () => {
  const flows = find("--app", "flows").trim().split("\n");
  assert.ok(flows.length >= 4 && flows.every(line => /^f-.*native\/flows\/f-[a-z-]+\.tsx · mobile\/flows\.md$/.test(line)));
  assert.match(find("--app", "card refused"), /f-night-berth/);
});

test("app queries reach mobile pages even without a demo", () => {
  for (const [query, slug] of Object.entries({
    "live activity": "live-activities-widgets", camera: "camera-media", chat: "ai-chat",
    sound: "haptics-sound", "push notifications": "notifications", "app store page": "onboarding",
  })) assert.ok(find("--app", query).includes("elements/" + slug + ".md"), query);
});

test("source hints cover CSS, JSX, Tailwind and native styles without printing code", t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-test-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = join(dir, "sample.tsx");
  writeFileSync(file, [
    ".card { border-left: 5px solid purple; }",
    '<span className="size-2 rounded-full bg-green-500" />',
    '<View style={{ borderStartWidth: 3 }} />',
    '<StatusDot label="do not print" />',
    ".quote { box-shadow: inset -4px 0 0 red; }",
    '<div className="border-r-4" />',
  ].join("\n"));
  const result = run("review", file);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /6 source hints/);
  assert.doesNotMatch(result.stdout, /do not print/);
  assert.equal(run("review", join(dir, "absent")).status, 2);
});

test("finish hints and counts stay inside native files and omit source values", t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-native-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = join(dir, "sample.tsx");
  const header = 'import { Text, TextInput } from "react-native";\n';
  const sample = [
    'const style = { borderRadius: 16, tintColor: "#ee4422" };',
    '<Text>{seconds}</Text><Text>{price}</Text>',
    '<TextInput value={code}\n  onChangeText={x => change(x)} />',
    'fetch("/private/payments", {\n  method: "POST" });',
    'usePanGesture({}); withRepeat(pulse);',
    '<Text>Get started</Text><Text>Begin</Text><LinearGradient />',
  ].join("\n");
  writeFileSync(file, sample);
  assert.match(run("review", "--counts", file).stdout, /0 tints, 0 radii, 0 gradients, 0 emoji, 0 start labels\.\n0 source hints/);
  writeFileSync(file, header + sample);
  const result = run("review", "--counts", file);
  assert.equal(result.status, 0, result.stderr);
  for (const hint of ["borderCurve", "tabular-nums", "textContentType", "Idempotency-Key", "accessibilityActions", "Reduce Motion"])
    assert.ok(result.stdout.includes(hint), hint);
  assert.match(result.stdout, /sample.tsx:4 review code field/);
  assert.match(result.stdout, /1 tints, 1 radii, 1 gradients, 0 emoji, 2 start labels\.\n6 source hints/);
  assert.doesNotMatch(result.stdout, /private|ee4422|Get started/);
  const handled = sample.replace(" />", ' textContentType="oneTimeCode" />')
    .replace("method:", 'headers: { "Idempotency-Key": key }, method:');
  writeFileSync(file, header + handled + '\nconst a = { borderCurve: "continuous", fontVariant: ["tabular-nums"], accessibilityActions, reduceMotion };');
  assert.match(run("review", file).stdout, /0 source hints/);
  writeFileSync(file, header + '<TextInput value={otp} autoComplete="sms-otp" />\n<TextInput value={code} />\nfetch("/orders");');
  assert.match(run("review", file).stdout, /sample.tsx:3 review code field.*\n1 source hints/);
});

const browserOptions = { skip: !process.env.PLAYWRIGHT_FROM && "Set PLAYWRIGHT_FROM for browser tests" };
test("rendered CSS detects decoration while keeping data marks and ordinary controls", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const css = '<style>article{position:relative;padding:16px}i,span::before{display:inline-block;width:9px;height:9px;background:green;border-radius:50%}span::before{content:""}</style>';
  const cases = [
    ["<span>Online</span>", "status dot"],
    ['<span class="state">Envoyé</span>', "status dot"],
    ['<div>Live<svg width="200" height="50"><circle cx="10" cy="12" r="4"/></svg></div>', null],
    ["<div><i></i> В сети</div>", "status dot"],
    ["<div>● Live</div>", "status dot"],
    ['<div><svg width="12" height="12"><circle cx="6" cy="6" r="4"/></svg> Active</div>', "status dot"],
    ['<article style="border-left:5px solid purple">Item</article>', "side stripe"],
    ['<article style="box-shadow:inset -4px 0 0 red">Item</article>', "side stripe"],
    ['<article><b style="position:absolute;right:0;top:0;width:4px;height:100%;background:red"></b>Item</article>', "side stripe"],
    ['<article style="border:2px solid">Online</article><button>New</button><input type="radio">', null],
    ['<div class="chart"><i></i> Live</div><div class="swatch"><i></i> New</div><div class="map"><i></i> Online</div>', null],
    ['<div hidden><span>Online</span></div><div><i style="background:transparent"></i> Active</div>', null],
  ];
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const [html, expected] of cases) {
      await page.setContent(css + html);
      const issues = await page.evaluate(inspectMarkers);
      assert.deepEqual(issues.map(s => s.split(" ").slice(0, 2).join(" ")), expected ? [expected] : [], html);
    }
  }
});

test("the look audit separates broken pages from generic ones and passes a sound page", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const look = async (html, head = '<title>T</title><meta name="description" content="d">') => {
    await page.setContent(`<!doctype html><html lang="en"><head>${head}</head><body style="font-family:Georgia">${html}</body></html>`);
    await measureInk(page);
    return page.evaluate(inspectLook, false);
  };
  const names = list => list.join(" | ");

  const sound = await look('<h1 style="font-size:90px">Bread by seven</h1><p style="max-width:60ch">A plain sentence.</p>');
  assert.deepEqual([sound.broken, sound.generic], [[], []]);

  const hidden = await look('<h1>A</h1><h2 style="opacity:0">Never revealed</h2><p style="color:oklch(0.85 0 0)">Pale</p>');
  assert.match(names(hidden.broken), /still invisible.*h2/);
  assert.match(names(hidden.broken), /1 × low contrast text/);
  assert.match(names((await look("<h1>A</h1>", "")).broken), /missing title \| missing description/);

  const over = colour => look(`<div style="position:absolute;inset:0;background:linear-gradient(${colour},${colour})"></div><p style="position:relative;color:#eee">On a picture</p>`);
  assert.deepEqual((await over("#111")).broken, []);
  assert.match(names((await over("#fff")).broken), /low contrast/);
  const scene = colour => look(`<canvas width="900" height="200" style="position:absolute;inset:0"></canvas>
    <script>document.querySelector("canvas").getContext("2d").fillRect(0,0,900,200)</script>
    <h1 style="position:relative;color:${colour}">On a canvas</h1>`);
  assert.deepEqual((await scene("#fff")).broken, []);
  assert.match(names((await scene("#111")).broken), /low contrast/);
  const copy = await look('<div style="background:white"><p style="color:white;margin:0">Two colours</p><p style="position:absolute;left:8px;top:8px;color:black;margin:0" inert>Two colours</p></div>');
  assert.deepEqual(copy.broken, []);

  const card = '<div><svg width="24" height="24"></svg><h3>Fast</h3><p>Very fast</p></div>';
  const generic = await look(`<h1 style="background:linear-gradient(90deg,#7c3aed,#6366f1);background-clip:text;color:transparent">Supercharge</h1>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr">${card.repeat(3)}</div>`);
  assert.match(names(generic.generic), /gradient text/);
  assert.match(names(generic.generic), /purple gradient/);
  assert.match(names(generic.generic), /row of equal cards/);
  assert.match(names(generic.generic), /stock phrases/);
  const defaults = await look(`<style>body{background:#fff5e3}h1,h2{text-align:center;font-family:serif}small{font:12px monospace}button{height:44px}</style>
    <main><h1>Title</h1><button>🚀 Go</button><button>Read</button></main>
    ${"<small>LABEL</small><h2>Section</h2>".repeat(3)}
    <div><p>100 teams</p><p>50 cities</p><p>3x faster</p></div>
    ${Array.from({ length: 10 }, (_, i) => `<span style="font-size:${12 + i}px">size</span>`).join("")}`);
  assert.deepEqual(defaults.broken, []);
  for (const hint of ["small label", "centred headline", "section headings are centred", "emoji", "big numbers", "font sizes", "cream ground"]) {
    assert.ok(names(defaults.generic).includes(hint), hint);
  }
  const plain = await look('<p style="font-family:Arial">Words</p>');
  assert.match(names(plain.generic), /default typefaces/);
  assert.deepEqual(plain.broken, []);
});

test("the audit knows text that fades on leaving, and large text under a fixed label", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.setContent('<!doctype html><html lang="en"><title>T</title><meta name="description" content="d"><h1>A</h1><h2 id="gone">Shown, then faded</h2><h2 style="opacity:0">Never</h2>');
  await page.evaluate(noteSeen);
  await page.evaluate(() => { document.querySelector("#gone").style.opacity = 0; });
  assert.match((await page.evaluate(inspectLook, false)).broken.join(), /1 × text still invisible/);

  const label = (style) => `<body style="margin:0"><a style="position:fixed;left:0;top:0;width:200px;height:60px;${style}">Logo</a><p style="margin:0;font:60px/60px serif">The last line of the page</p>`;
  await page.setContent(label("background:#fff"));
  assert.deepEqual(await page.evaluate(covered), ["p at 0,0"]);
  await page.setContent(label("left:auto;right:0;background:#fff"));
  assert.deepEqual(await page.evaluate(covered), []);
});

test("the story numbers tell a full colourful screen from an empty grey one", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 700, height: 440 } });
  const shot = async (css) => { await page.setContent(`<body style="margin:0;height:100vh;background:${css}">`); return "data:image/png;base64," + (await page.screenshot()).toString("base64"); };
  const plain = await shot("#eee"), full = await shot("repeating-conic-gradient(red 0 25%, #06f 0 50%) 0 0/60px 60px");
  const [a, b, c] = await page.evaluate(readFrames, [[plain, plain, full], 1]);
  assert.deepEqual([a.filled, a.change, b.change], [0, null, 0]);
  assert.ok(c.filled > 90 && c.colour > 80 && c.change > 25 && a.colour < 5, JSON.stringify(c));
});

test("reading size, tap area, metadata and line length stay separate", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const doc = '<!doctype html><html lang="en"><title>Bakery</title><meta name="description" content="Hours"><body>';
  await page.setContent(doc + '<h1 style="display:contents"><span>Opening</span></h1><p style="font-size:11px">Open today</p><button style="width:44px;height:44px">Buy</button><img alt="">');
  assert.deepEqual((await page.evaluate(inspectLook, true)).broken, []);
  await page.setContent('<html lang=" "><title> </title><meta name="description" content=" "><p style="font-size:10px">Some text</p><button style="width:12px;height:12px;padding:0"></button><img>');
  const bad = await page.evaluate(inspectLook, true);
  for (const what of ["missing title", "missing lang", "missing description", "without alt", "under 11 px", "tap target"]) assert.ok(bad.broken.some(s => s.includes(what)), what);
  for (const width of [400, 1200]) {
    await page.setContent(doc + `<p style="max-width:${width}px">${"Baking bread by hand. ".repeat(14)}</p>`);
    const { broken, generic } = await page.evaluate(inspectLook, true);
    assert.deepEqual(broken, []);
    assert.equal(generic.some(s => s.includes("line longer")), width === 1200);
  }
  await page.setContent(doc + '<a href="#main" style="position:absolute;clip-path:inset(50%);width:1px;height:1px">Skip</a><div style="width:1500px;height:40px"></div>');
  assert.deepEqual((await page.evaluate(inspectLook, true)).broken, []);
  assert.ok(await page.evaluate(overflow) > 0);
  await page.addStyleTag({ content: "body {overflow-x: clip}" });
  assert.equal(await page.evaluate(overflow), 0);
});

test("rotating steps, collapsed answers and the bottom edge before the last stop", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.setContent(`<style>ol {display:grid} li {grid-area:1/1} li+li,#answer {opacity:0}</style>
    <ol><li><h3>One</h3></li><li><h3>Two</h3></li></ol>
    <button aria-controls="answer" aria-expanded="false">More</button><p id="answer">Details</p>
    <a aria-current="true">Home</a><p style="opacity:0">Missing</p>`);
  await page.evaluate(noteSeen);
  assert.match((await page.evaluate(inspectLook)).broken.join(), /1 × text still invisible.*p at/);
  const bar = '<nav style="position:fixed;inset:auto 0 0;background:black;height:64px;z-index:2"></nav>';
  await page.setContent(bar + '<button style="position:absolute;top:800px">Copy command</button>');
  assert.deepEqual(await page.evaluate(covered, { end: false }), []);
  assert.match((await page.evaluate(covered, { end: true })).join(), /button/);
  await page.setContent(bar + '<a style="position:absolute;top:800px;clip-path:inset(50%)">Skip</a>');
  assert.deepEqual(await page.evaluate(covered), []);
  await page.setContent('<section data-step="0"><button>Show</button><p class="reply" style="opacity:0">Yes</p><p class="reply" style="opacity:0">No</p><p style="opacity:0">Broken</p></section>');
  assert.match((await page.evaluate(inspectLook)).broken.join(), /1 × text still invisible/);
});

function sessionLog(url) {
  const call = (name, args, result = { code: "ok" }) => [
    "### Tool call: browser_" + name, "- Args", "```json", JSON.stringify(args), "```",
    "- Result", "```json", JSON.stringify(result), "```", "",
  ].join("\n");
  return call("resize", { width: 390, height: 844 }) + call("navigate", { url }) +
    call("mouse_wheel", { deltaY: 500 }) + call("click", { target: "button" }) +
    call("type", { text: "private input" }) + call("console_messages", {}, { result: "Total messages: 0" });
}

test("only completed calls on this page count, without copying typed input", () => {
  const url = "http://localhost:5000/test/", other = url + "next/";
  const log = sessionLog(url + "#item");
  const calls = readSession(log, url);
  assert.deepEqual(Object.keys(calls).sort(), ["click", "console", "keyboard", "phone", "scroll"]);
  assert.doesNotMatch(JSON.stringify(calls), /private/);
  assert.equal(readSession(log, other), null);
  const partial = log.replace('"deltaY":500', '"deltaY":0').replace('"width":390', '"width":1440')
    .replace("browser_click", "browser_snapshot").replace("browser_type", "browser_hover").replace('{"result":"Total messages: 0"}', '{"error":"failed"}');
  assert.deepEqual(readSession(partial + sessionLog(other), url), {});
  assert.equal(visitProof(url, "no-such-session.md").missing.length, 5);
});

test("distinct edits with pictures count as rounds, and an exception is specific to one finding", t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-proof-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const src = join(dir, "src"), file = join(src, "page.html"), steps = [];
  mkdirSync(src);
  const check = job => requirements(job, steps, dir, sourceVersion(src, dir), { calls: {} });
  writeFileSync(file, "<p>Open now</p>");
  assert.deepEqual(check("fix").missing, []);
  assert.deepEqual(check("part").missing, []);
  assert.equal(check("new").missing.length, 1);
  assert.equal(check("change").missing.length, 2);
  for (const word of ["one", "one", "two", "three"]) {
    writeFileSync(file, "<p>" + word + "</p>");
    const version = sourceVersion(src, dir);
    const shot = word + ".png";
    writeFileSync(join(dir, shot), word);
    steps.push({ tool: "beside", version, pictures: [{ file: shot, hash: digest(word) }] });
  }
  assert.equal(check("new").rounds, 3);
  assert.equal(check("change").missing.length, 1);
  steps.push({ ...steps[0], tool: "map" });
  assert.deepEqual(check("change").missing, []);
  rmSync(join(dir, "two.png"));
  assert.equal(check("new").rounds, 2);
  const items = ["390 small control", "1440 small control"];
  const { allowed, broken } = findings(items, new Map([[digest(items[0]).slice(0, 8), "A diagram key"]]));
  assert.match(allowed.join(), /A diagram key/);
  assert.match(broken.join(), /1440/);
});

test("gate checks the pictures and the live revision, never fails on decoration alone", browserOptions, t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-gate-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = join(dir, "index.html"), css = join(dir, "page.css"), out = join(dir, "verify");
  const gate = (...args) => run("verify", "gate", file, "--out", out, ...args);
  writeFileSync(css, "article { border-left:5px solid purple; padding:16px }");
  writeFileSync(file, '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><meta name="description" content="Bread"><title>Bakery</title><link rel="stylesheet" href="page.css"><article>Open at seven</article>');
  const good = gate("--job", "fix", "--no-mcp", "Automated fixture");
  assert.equal(good.status, 0, good.stdout + good.stderr);
  assert.match(good.stdout, /^NO PLAYWRIGHT MCP. Automated fixture[\s\S]*MUST FIX\n- None[\s\S]*LOOK AT THIS[\s\S]*side stripe/);
  assert.equal(gate("--check").status, 0);
  const proof = JSON.parse(readFileSync(join(out, "proof.json")));
  assert.deepEqual(proof.steps.map(s => s.tool), ["audit", "story", "shoot", "motion"]);
  assert.ok(proof.steps.every(s => s.pictures.length >= 2));
  assert.ok(proof.gate.gpu);
  writeFileSync(css, "article { color: red }");
  assert.match(gate("--check").stderr, /OUT OF DATE/);
  const bad = gate("--no-mcp", " ");
  assert.equal(bad.status, 2);
  assert.equal(gate("--allow", "12345678= ").status, 2);
  writeFileSync(file, '<div style="width:2000px">Overflow</div><script>console.error("private debug text")</script>');
  const fail = gate("--session", join(dir, "missing.md"));
  assert.equal(fail.status, 1, fail.stderr);
  assert.match(fail.stderr, /Before checks: Playwright MCP needs/);
  for (const issue of ["overflow", "browser errors", "compare rounds 0/3", "Playwright MCP needs"]) assert.ok(fail.stdout.includes(issue), issue);
  assert.doesNotMatch(fail.stdout, /private debug text/);
});

test("film captures both screens and rejects a failed input even after taking frames", browserOptions, t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-film-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const page = join(dir, "page.html");
  writeFileSync(page, '<meta name="viewport" content="width=device-width"><button id="open" onclick="document.body.style.background=\'red\'">Open</button>');
  const film = (...args) => run("verify", "film", page, "--out", dir, "--times", "0,150", ...args);
  const good = film("--press", "#open");
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /3 desktop, 3 phone/);
  assert.ok(existsSync(join(dir, "film-_open.png")));
  const failed = film("--key", "NoSuchKey");
  assert.equal(failed.status, 1, failed.stderr);
  assert.ok(!existsSync(join(dir, "film-NoSuchKey.png")));
});

test("story and beside keep both records when they finish in the same folder", browserOptions, async t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-parallel-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const page = join(dir, "page.html"), ref = join(dir, "ref.html"), out = join(dir, "out");
  writeFileSync(page, "<title>Press</title><h1>Two inks</h1><script></script>");
  writeFileSync(ref, "<title>Type</title><h1>One ink</h1>");
  const verify = (tool, ...args) => promisify(execFile)(process.execPath,
    [script("verify"), tool, page, "--out", out, "--source", dir, ...args], { cwd: dir });
  await Promise.all([verify("story", "--frames", "2", "--phone"), verify("beside", "--with", ref)]);
  const read = () => JSON.parse(readFileSync(join(out, "proof.json")));
  const proof = read();
  assert.deepEqual(proof.steps.map(s => s.tool).sort(), ["beside", "story"]);
  for (const step of proof.steps) {
    assert.ok(step.pictures.length);
    for (const pic of step.pictures) assert.equal(digest(readFileSync(join(out, pic.file))), pic.hash);
  }
  await assert.rejects(verify("beside", "--with", page));
  assert.deepEqual(read(), proof);
});

// Two small directions with a shared module, a stylesheet and a picture.
function directions(t) {
  const dir = mkdtempSync(join(tmpdir(), "taste-choose-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const from = join(dir, "directions"), out = join(dir, "job");
  const set = { ask: "Which one?", recommend: "ink", why: "It fits.", directions: [{ id: "ink", name: "Ink", promise: "Words you can smudge." }, { id: "bell", name: "Bell", promise: "A bell you can ring." }] };
  const save = () => writeFileSync(join(from, "directions.json"), JSON.stringify(set));
  for (const d of ["ink", "bell", "shared"]) mkdirSync(join(from, d), { recursive: true });
  save();
  writeFileSync(join(from, "shared/dot.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect width="9" height="9"/></svg>');
  writeFileSync(join(from, "shared/type.css"), "body { margin: 0; padding: 12px; background: url(dot.svg) }");
  writeFileSync(join(from, "shared/count.js"), 'export const start = 2;\nexport default function next(n) { return n + 1; }\n');
  writeFileSync(join(from, "shared/say.js"), 'import next, { start as from } from "./count.js";\nexport function say() { return "heard " + next(from); }\n');
  for (const d of ["ink", "bell"]) writeFileSync(join(from, d, "index.html"), `<!doctype html><html lang="en"><title>${d}</title><link rel="stylesheet" href="../shared/type.css"><h1>${d}</h1><img src="../shared/dot.svg" alt=""><script type="module">import { say } from "../shared/say.js"; document.querySelector("h1").textContent = "${d} " + say();</script></html>`);
  return { dir, from, out, set, save, choose: (...args) => run("choose", from, "--out", out, ...args), status: () => run("choose", "--out", out).stdout };
}

test("a direction counts only with the person's words, and only while it is what they saw", t => {
  const { from, out, set, save, choose, status } = directions(t);
  assert.equal(decision(out).line, null); // callers from before there were directions
  assert.match(status(), /No direction on record/);
  assert.equal(choose("--pick", "ink").status, 2);
  assert.equal(choose("--pick", "ink", "--said", " ").status, 2);
  assert.equal(choose("--pick", "drum", "--said", "The drum").status, 2);
  assert.equal(decision(out).line, null);
  assert.equal(choose("--pack", join(out, "../choices.html")).status, 0); // shown, not answered
  assert.match(decision(out).missing, /still open/);

  assert.equal(choose("--pick", "bell", "--said", "The bell").status, 0);
  assert.equal(decision(out).missing, null);
  assert.equal(choose("--pick", "ink", "--said", "No, the ink", "--keep", "the ring of the bell", "--without", "the blue").status, 0);
  const kept = JSON.parse(readFileSync(join(out, "direction.json")));
  assert.deepEqual([kept.id, kept.kind, kept.earlier.map(e => e.said)], ["ink", "picked", ["The bell"]]);
  assert.match(status(), /Ink · picked · "No, the ink" · keep the ring of the bell · without the blue/); // enough for a new session
  assert.ok(existsSync(join(out, "chosen/ink/index.html")) && existsSync(join(out, "chosen/shared/say.js")) && !existsSync(join(out, "chosen/bell")));

  writeFileSync(join(from, "ink/index.html"), "<h1 style='margin:4px'>ink</h1>"); // spacing
  assert.equal(decision(out).missing, null);
  assert.equal(choose("--pack", join(out, "../choices.html")).status, 0); // looking again keeps the answer
  assert.equal(decision(out).missing, null);
  set.directions[0].promise = "Words that burn."; save();
  assert.match(decision(out).missing, /changed after it was chosen/);
  assert.equal(choose("--pack", join(out, "../choices.html")).status, 0); // a new promise asks again
  assert.match(decision(out).missing, /still open/);
  assert.equal(choose("--pick", "ink", "--delegated", "you decide").status, 0);
  assert.match(decision(out).line, /delegated/);
  assert.equal(decision(out).missing, null);
  writeFileSync(join(out, "chosen/ink/index.html"), "<h1>something else</h1>");
  assert.match(decision(out).missing, /changed or lost/);

  assert.equal(run("choose", "--out", out, "--directed").status, 2);
  assert.match(run("choose", "--out", out, "--directed", "all black, one huge zipper").stdout, /Direction given in the request · "all black/);
  assert.equal(decision(out).missing, null);
  set.directions.pop(); save();
  assert.match(choose().stderr, /at least two/);
});

test("a press by the person is saved and ends the wait; a test press or another site is not", async t => {
  const { from, out } = directions(t);
  const server = spawn(process.execPath, [script("choose"), from, "--out", out, "--port", "0"]);
  t.after(() => server.kill());
  let said = ""; server.stdout.on("data", d => { said += d; });
  const ended = new Promise(ok => server.on("exit", ok));
  while (!/Waiting/.test(said)) await new Promise(ok => server.stdout.once("data", ok));
  const url = said.match(/http:\S+/)[0], origin = url.slice(0, -1);
  const press = (body, headers = { origin }) => fetch(url + "choice", { method: "POST", headers, body: JSON.stringify(body) }).then(r => r.status);
  assert.equal(await fetch(url).then(r => r.status), 200);
  assert.equal(await fetch(url + "ink/index.html").then(r => r.status), 200);
  assert.equal(await fetch(url + "..%2f..%2fjob%2fdirection.json").then(r => r.status), 404);
  assert.equal(await press({ id: "ink", reply: "Build Ink" }, { origin: "http://elsewhere.test" }), 400);
  assert.equal(await press({ id: "drum", reply: "Build Drum" }), 400);
  assert.equal(await press({ id: "ink", reply: "Build Ink", test: true }), 202);
  assert.match(decision(out).missing, /still open/);
  assert.equal(await press({ id: "ink", reply: "Build Ink", note: "bigger" }), 200);
  assert.equal(await ended, 0);
  assert.match(decision(out).line, /Ink · picked by a press · "Build Ink. bigger"/);
  assert.equal(decision(out).missing, null);
});

test("the packed choices run in a strict host, one direction at a time, with keys and on a phone", browserOptions, async t => {
  const { dir, choose } = directions(t), file = join(dir, "choices.html");
  assert.doesNotMatch(choose("--pack", file).stdout, /Not packed/);
  const strict = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">`;
  writeFileSync(file, readFileSync(file, "utf8").replace('<meta charset="utf-8">', '<meta charset="utf-8">' + strict));
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch(); t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } }), errors = [];
  page.on("console", m => m.type() === "error" && errors.push(m.text())); page.on("pageerror", e => errors.push(e.message));
  await page.goto("file://" + file);
  await page.frameLocator("iframe").getByText("ink heard 3").waitFor(); // the modules were joined
  await page.getByRole("tab", { name: /Ink/ }).focus();
  await page.keyboard.press("ArrowRight");
  await page.frameLocator("iframe").getByText("bell heard 3").waitFor();
  assert.equal(await page.locator("iframe").count(), 1);
  assert.equal(await page.getByRole("tab", { selected: true }).innerText(), "Bell");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole("button", { name: "Build Bell" }).click();
  await page.getByLabel(/Anything to keep/).fill("quieter");
  await page.getByRole("button", { name: "Copy" }).click();
  await page.getByText("Build Bell. quieter").waitFor(); // words to send when nobody is listening
  assert.deepEqual(errors, []);
});

test("the gate waits for an open direction and notices when the choice changes", browserOptions, t => {
  const { dir, out, choose } = directions(t), file = join(dir, "page.html");
  writeFileSync(file, '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><meta name="description" content="Bread"><title>Bakery</title><p>Open at seven</p>');
  const gate = (...args) => run("verify", "gate", file, "--source", file.replace("page.html", "directions"), "--out", out, ...args);
  const fixture = ["--job", "part", "--no-mcp", "Automated fixture"];
  assert.doesNotMatch(gate(...fixture).stdout, /Direction/);
  choose("--pack", join(dir, "choices.html"));
  const open = gate(...fixture);
  assert.equal(open.status, 1);
  assert.match(open.stdout, /MUST FIX\n- The direction is still open/);
  choose("--pick", "ink", "--said", "The ink");
  const good = gate(...fixture);
  assert.equal(good.status, 0, good.stdout + good.stderr);
  assert.match(good.stdout, /Direction Ink · picked · "The ink"/);
  assert.equal(gate("--check").status, 0);
  choose("--pick", "bell", "--said", "The bell after all");
  assert.match(gate("--check").stderr, /OUT OF DATE/);
});

test("the shell client keeps one MCP open, passes calls on and reports a failed one", async t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-browser-")), stub = join(dir, "stub.mjs");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(stub, `import { createInterface } from "node:readline"; let n = 0;
    for await (const line of createInterface({ input: process.stdin })) { const { id, method, params } = JSON.parse(line); if (!id) continue;
      const result = method === "tools/list" ? { tools: [{ name: "browser_click" }] } : method === "tools/call" ? { content: [{ type: "text", text: "call " + ++n + " " + JSON.stringify(params.arguments) }], isError: params.name === "bad" } : {};
      console.log(JSON.stringify({ jsonrpc: "2.0", id, result })); }`);
  const port = String(20000 + process.pid % 20000), env = { ...process.env, BROWSER_MCP: JSON.stringify([process.execPath, stub]) };
  assert.equal(run("browser").status, 2);
  assert.match(run("browser", "browser_click", "{}", "--port", port).stderr, /Nothing is running/);
  const server = spawn(process.execPath, [script("browser"), "serve", dir, "--port", port], { env });
  t.after(() => server.kill());
  await new Promise(ok => server.stdout.on("data", d => /ready on .*browser_click/.test(d) && ok()));
  const good = run("browser", "browser_click", '{"target":"a"}', "browser_click", "--port", port);
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /call 1 {"target":"a"}[\s\S]*call 2 {}/);
  assert.equal(run("browser", "bad", "{}", "--port", port).status, 1);
  assert.equal(await fetch("http://127.0.0.1:" + port, { method: "POST", body: "{}" }).then(r => r.status), 403);
});

test("change uses an original map, three comparison pictures, the MCP visit and written reasons", browserOptions, t => {
  const dir = mkdtempSync(join(tmpdir(), "taste-compare-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = join(dir, "page.html"), session = join(dir, "session.md"), out = join(dir, "proof");
  const url = "http://localhost:5000/test/";
  const verify = (tool, ...args) => run("verify", tool, file, "--source", dir, "--out", out, ...args);
  const write = words => writeFileSync(file, `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Bakery</title><h1>${words}</h1>`);
  writeFileSync(session, sessionLog(url));
  write("Original");
  assert.equal(verify("map").status, 0);
  const reference = join(out, "band-390-01.png");
  for (const version of ["First", "First", "Second", "Third"]) {
    write(version);
    const result = verify("beside", "--with", reference);
    assert.equal(result.status, 0, result.stderr);
  }
  const allow = ["390", "1440"].flatMap(view => ["--allow", digest(view + " missing description").slice(0, 8) + "=Private preview"]);
  const report = verify("gate", "--job", "change", "--session", session, "--mcp-url", url, ...allow);
  assert.equal(report.status, 0, report.stdout + report.stderr);
  assert.doesNotMatch(report.stderr, /Playwright MCP needs/);
  assert.match(report.stdout, /3 compare rounds/);
  assert.match(report.stdout, /Allowed .*Private preview/);
  const proof = JSON.parse(readFileSync(join(out, "proof.json")));
  assert.doesNotMatch(JSON.stringify(proof), /private input/);
  assert.equal(verify("gate", "--check").status, 0);
  rmSync(join(out, proof.steps.find(step => step.tool === "beside").pictures[0].file));
  assert.equal(verify("gate", "--check").status, 1);
});

test("ordinary words find something to show", () => {
  for (const words of ["show five products", "hot sauce shop", "3d product", "collection", "bottle", "how it is made", "portfolio", "a map of the route"])
    assert.ok(find(...words.split(" ")).split("\n").filter(l => l.includes(" · ")).length >= 2, words);
  assert.match(find("lake"), /day-lake/); // drawings too
});

test("every piece on the menu can be taken, with all its files", t => {
  const menu = readFileSync(new URL("../skills/taste-atlas/special.md", import.meta.url), "utf8");
  for (const [, id] of menu.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g)) assert.equal(run("take", id).status, 0, id);
  const dir = mkdtempSync(join(tmpdir(), "taste-take-"));
  t.after(() => rmSync(dir, { recursive: true }));
  assert.match(run("take", "r4-cover-flow", dir).stdout, /track: section/);
  assert.ok(existsSync(join(dir, "r4-cover-flow/runtime.js")));
  assert.equal(run("take", "r4-cover-flow", dir).status, 1); // never over your changes
});

test("drawn recipes can be found and their files exist", () => {
  const recipes = new URL("../skills/taste-atlas/techniques/recipes/", import.meta.url);
  for (const v of JSON.parse(readFileSync(new URL("visuals.json", recipes), "utf8")))
    for (const f of [...v.files, v.poster]) assert.ok(existsSync(new URL(f, recipes)), v.id + ": " + f);
  assert.match(find("--draw", "lake"), /^day-lake \(svg\)/);
});

test("everyone gets the same Playwright MCP: this repo, the skill's commands and the README", () => {
  const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const { command, args } = JSON.parse(read(".mcp.json")).mcpServers.playwright;
  assert.ok(args.includes("--save-session"));
  const add = "mcp add playwright -- " + [command, ...args].join(" ");
  const skill = read("skills/taste-atlas/SKILL.md");
  assert.ok(skill.includes("claude " + add) && skill.includes("codex " + add));
  assert.ok(read("README.md").includes("claude " + add));
});

test("alignment compares repeated boxes and single-line type at rest", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const inspect = async (parent, child, odd = "", extra = "") => {
    await page.setContent(`<!doctype html><style>main{${parent}}span{${child}}span:nth-child(3){${odd}}${extra}</style>
      <main>${["Summer", "Behind", "Private", "Winter"].map(s => `<span>${s}</span>`).join("")}</main>`);
    return page.evaluate(inspectAlignment);
  };
  const row = "display:flex;gap:12px", col = row + ";flex-direction:column";
  const box = "width:70px;height:30px";
  for (const [layout, style, fault, expected] of [
    [col, "", "margin-left:1px", /left edge span at \d+,\d+: 1px/],
    [row, "", "margin-left:3px", /gap before span at \d+,\d+: 3px/],
    [col, "", "margin-top:4px", /gap before span at \d+,\d+: 4px/],
    [row, box, "padding-top:2px;box-sizing:border-box", /baseline span at \d+,\d+: 2px/],
    [row, box, "width:64px", /width span at \d+,\d+: 6px/],
    [col, box, "height:35px", /height span at \d+,\d+: 5px/],
  ]) {
    assert.deepEqual(await inspect(layout, style), []);
    const hints = await inspect(layout, style, fault);
    assert.equal(hints.length, 1, hints.join());
    assert.match(hints[0], expected);
    assert.doesNotMatch(hints[0], /Private/);
  }
  for (const fault of ["margin-left:.5px", "margin-left:7px", "transform:translateX(3px)", "translate:3px",
      "margin-left:3px;visibility:hidden", "margin-left:3px;opacity:0", "margin-left:3px;animation:pulse 2s infinite"]) {
    assert.deepEqual(await inspect(col, box, fault, "@keyframes pulse{to{opacity:.9}}"), [], fault);
  }
  assert.deepEqual(await inspect(row, "", "font-size:18px"), []);
  assert.deepEqual(await inspect(row + ";width:200px;flex-wrap:wrap", box, "width:68px"), []);
  assert.deepEqual(await inspect(row, box, "margin-left:3px", "span:last-child{display:none}"), []);
  assert.deepEqual(await inspect(col + ";align-items:center", ""), []);
  assert.deepEqual(await inspect(row, box, "margin-left:3px", "span:last-child{margin-left:5px}"), []);
  assert.deepEqual(await inspect(row, box, "width:68px", "main{transform:translateY(3px)}"), []);
  await page.setContent(`<style>main{display:flex}span{font:16px monospace}span:nth-child(3){letter-spacing:1px}</style>
    <main><span>aa</span><span>aa</span><span>ab</span></main>
    <main inert><span>aa</span><span>aa</span><span style="padding-top:2px">aa</span></main>
    <main aria-hidden="true"><span>aa</span><span>aa</span><span style="padding-top:3px">aa</span></main>
    <main><span>aa</span><span style="padding-top:4px">aa</span></main>`);
  assert.deepEqual(await page.evaluate(inspectAlignment), []);
});

test("alignment checks a lone child only with clear centring intent", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const inspect = async (parent, extra = "") => {
    await page.setContent(`<!doctype html><style>main{width:50px;height:50px;${parent}}i{width:20px;height:20px;display:block}${extra}</style><main><i></i></main>`);
    return page.evaluate(inspectAlignment);
  };
  const grid = "display:grid;place-items:center", flex = "display:flex;align-items:center;justify-content:center";
  for (const layout of [grid, flex]) {
    assert.deepEqual(await inspect(layout), []);
    assert.match((await inspect(layout, "i{margin-left:6px}")).join(), /off centre i at \d+,\d+: 3px right/);
    assert.match((await inspect(layout, "i{position:relative;top:-2px}")).join(), /off centre i at \d+,\d+: 2px up/);
  }
  assert.deepEqual(await inspect("", "i{margin:17px}"), []);
  assert.deepEqual(await inspect(grid + ";padding-left:6px"), []);
  assert.deepEqual(await inspect(grid + ";grid-template-columns:46px 4px"), []);
  assert.deepEqual(await inspect(grid, "i{width:54px;margin-left:4px}"), []);
  assert.deepEqual(await inspect(flex, "main::before{content:'';width:6px}"), []);
  assert.deepEqual(await inspect(grid, "i{transform:translateX(2px)}"), []);
});

test("motion measures playback, repeat choices, endpoints, late and colliding entrances and reduced motion", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ channel: "chromium", executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const capture = async (bad, reduce) => {
    const page = await browser.newPage({ reducedMotion: reduce ? "reduce" : "no-preference" });
    await page.addInitScript(observeMotion);
    await page.goto("data:text/html," + encodeURIComponent(`<!doctype html><style>
      main { height:130px } i { display:block; transition:color .25s ease-out }
      i.last { transition:color ${bad ? ".257s ease-in" : ".25s ease-out"} }
      b { display:block; width:160px; animation: appear .65s linear both }
      b + b { ${bad ? "position:absolute;top:8px" : ""} }
      div { animation:appear .24s ${bad ? ".86s" : ".05s"} both }
      @keyframes appear { from {opacity:0} to {opacity:1} }
      @keyframes slide { from {transform:translateX(60px)} to {transform:translateX(${bad ? 4 : 0}px)} }
      p { animation:slide .48s cubic-bezier(.15, .55, .4, 1) both }
      ${bad ? "" : "@media(prefers-reduced-motion:reduce){ p {animation:none} }"}
      </style><main><b>First note</b><b>Second note</b><div>Later</div><p>Arrival</p></main>
      <i class="a">One</i><i class="b">Two</i><i class="c">Three</i><i class="d">Four</i><i class="last">Five</i>
      <article>Example</article><script>
      const article = document.querySelector("article");
      article.animate([{color:"red"},{color:"black"}], { duration:134, easing:"ease-in-out" });
      let x = 0;
      function frame(){
        x++;
        article.style.transform = "translateX(" + (x + (${bad} && x >= 9 ? 75 : 0)) + "px)";
        if(x < 22) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
      if (${bad}) setTimeout(() => {
        document.querySelector("main").style.marginTop="130px";
        const end = performance.now() + 180;
        while (performance.now() < end) {}
      }, 530);
      </script>`));
    await page.waitForTimeout(1250);
    const data = await page.evaluate(() => window.__atlasMotion());
    await page.close();
    return data;
  };
  const [clean, safe, faults, ignored] = await Promise.all([capture(false, false), capture(false, true), capture(true, false), capture(true, true)]);
  const good = reviewMotion(clean, safe, false), bad = reviewMotion(faults, ignored, true);
  assert.ok(good.timings.some(e => e.ms === 134 && e.source === "web" && e.curve === "ease-in-out"));
  assert.ok(good.timings.some(e => e.ms === 480 && e.curve.startsWith("cubic-bezier(")));
  assert.equal(good.missed, null);
  const match = /unusual (duration|curve)/;
  for (const what of ["ends off origin", "late reveal", "reveals overlap", "frame jump", "layout shift", "unchanged with reduced motion", "frame gaps"]) {
    assert.ok(!good.notes.some(note => note.includes(what)), good.notes.join());
    assert.ok(bad.notes.some(note => note.includes(what)), what + " missing: " + bad.notes.join());
  }
  const transitions = data => ({ ...data, effects: data.effects.filter(e => e.source === "style") });
  assert.doesNotMatch(reviewMotion(transitions(clean), safe, false).notes.join(), match);
  const odd = reviewMotion(transitions(faults), ignored, false).notes.join();
  assert.match(odd, /unusual duration 257ms/);
  assert.match(odd, /unusual curve ease-in/);
  const steady = Array(30).fill(1000 / 60);
  assert.equal(reviewMotion({ ...clean, intervals: steady }, safe, true).missed, 0);
  assert.doesNotMatch(reviewMotion(faults, ignored, false).notes.join(), /frame gaps/);
});
