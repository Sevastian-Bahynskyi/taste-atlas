import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inspectMarkers } from "../skills/taste-atlas/scripts/markers.mjs";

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
  assert.equal(lines.filter(l => !/React Native demos? for/.test(l)).length, 3);
  assert.match(lines.at(-1), /find\.mjs --app cards-galleries/); // points to the app demos when there are some
  assert.ok(gallery.length < 1200);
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
