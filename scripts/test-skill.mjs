import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inspectMarkers } from "../skills/taste-atlas/scripts/markers.mjs";
import { covered, inspectLook, noteSeen, readFrames } from "../skills/taste-atlas/scripts/look.mjs";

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
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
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
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const look = async (html, head = '<title>T</title><meta name="description" content="d">') => {
    await page.setContent(`<!doctype html><html lang="en"><head>${head}</head><body style="font-family:Georgia">${html}</body></html>`);
    return page.evaluate(inspectLook, false);
  };
  const names = list => list.join(" | ");

  const sound = await look('<h1 style="font-size:90px">Bread by seven</h1><p style="max-width:60ch">A plain sentence.</p>');
  assert.deepEqual([sound.broken, sound.generic], [[], []]);

  const hidden = await look('<h1>A</h1><h2 style="opacity:0">Never revealed</h2><p style="color:oklch(0.85 0 0)">Pale</p>');
  assert.match(names(hidden.broken), /still invisible.*h2/);
  assert.match(names(hidden.broken), /1 × low contrast text/);
  assert.match(names((await look("<h1>A</h1>", "")).broken), /missing title \| missing description/);

  // text over a picture can't be measured, so it isn't reported
  const photo = await look('<h1>A</h1><div style="background:url(data:,)"><p style="color:#eee">On a photo</p></div>');
  assert.doesNotMatch(names(photo.broken), /contrast/);

  const card = '<div><svg width="24" height="24"></svg><h3>Fast</h3><p>Very fast</p></div>';
  const generic = await look(`<h1 style="background:linear-gradient(90deg,#7c3aed,#6366f1);background-clip:text;color:transparent">Supercharge</h1>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr">${card.repeat(3)}</div>`);
  assert.match(names(generic.generic), /gradient text/);
  assert.match(names(generic.generic), /purple gradient/);
  assert.match(names(generic.generic), /row of equal cards/);
});

test("the audit knows text that fades on leaving, and large text under a fixed label", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.setContent('<!doctype html><html lang="en"><title>T</title><meta name="description" content="d"><h1>A</h1><h2 id="gone">Shown, then faded</h2><h2 style="opacity:0">Never</h2>');
  await page.evaluate(noteSeen);
  await page.evaluate(() => { document.querySelector("#gone").style.opacity = 0; });
  assert.match((await page.evaluate(inspectLook, false)).broken.join(), /1 × text still invisible/);

  const label = (style) => `<body style="margin:0"><a style="position:fixed;left:0;top:0;width:200px;height:60px;${style}">Logo</a><p style="margin:0;font:60px/60px serif">The last line of the page</p>`;
  await page.setContent(label("background:#fff"));
  assert.deepEqual(await page.evaluate(covered), ["The last line of the page"]);
  await page.setContent(label("left:auto;right:0;background:#fff"));
  assert.deepEqual(await page.evaluate(covered), []);
});

test("the story numbers tell a full colourful screen from an empty grey one", browserOptions, async t => {
  const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)("playwright");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 700, height: 440 } });
  const shot = async (css) => { await page.setContent(`<body style="margin:0;height:100vh;background:${css}">`); return "data:image/png;base64," + (await page.screenshot()).toString("base64"); };
  const plain = await shot("#eee"), full = await shot("repeating-conic-gradient(red 0 25%, #06f 0 50%) 0 0/60px 60px");
  const [a, b, c] = await page.evaluate(readFrames, [[plain, plain, full], 1]);
  assert.deepEqual([a.filled, a.change, b.change], [0, null, 0]);
  assert.ok(c.filled > 90 && c.colour > 80 && c.change > 25 && a.colour < 5, JSON.stringify(c));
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
  const add = "mcp add playwright -- " + [command, ...args].join(" ");
  const skill = read("skills/taste-atlas/SKILL.md");
  assert.ok(skill.includes("claude " + add) && skill.includes("codex " + add));
  assert.ok(read("README.md").includes("claude " + add));
});
