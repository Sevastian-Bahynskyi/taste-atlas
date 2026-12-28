// Tests for scan.mjs. Run: node --test skills/taste-atlas/scripts/test/scan.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SCAN = join(HERE, "..", "scan.mjs");
const FIX = join(HERE, "fixtures");
const run = (...a) => { const r = spawnSync(process.execPath, [SCAN, ...a, "--json"], { encoding: "utf8" }); return { code: r.status, out: r.stdout ? JSON.parse(r.stdout) : null, err: r.stderr }; };
const lines = (out, id) => (out.findings.find((h) => h.id === id)?.places || []).map((p) => p.line);

// The planted tells in fixtures/sloppy.html (from review B, section 3), as [id, line].
// The old scanner caught 8 of these 30 (G2, I1, C1, W1, G4, G5, K2, M2).
const PLANTED = [
  ["C8", 9],  // cream #f5f0e8 + Instrument Serif + terracotta #c2410c
  ["T6", 6],  // Space Grotesk, Instrument Serif, Geist
  ["T5", 12], // h1 em in the accent colour
  ["T3", 14], // eyebrow: 11px, .2em tracking, all-small-caps, no "uppercase"
  ["T10", 31], // 10px text (and 11px on line 14)
  ["G1", 16], // purple gradient in rgb()
  ["G1", 17], // purple gradient in oklch()
  ["G2", 19], // -webkit-background-clip: text
  ["L3", 21], // repeat(3, 1fr) cards
  ["X2", 22], // transition: all
  ["M3", 23], // :hover translateY + scale(1.03)
  ["M7", 25], // outline: none, no :focus-visible
  ["M6", 27], // @keyframes and no reduced-motion query anywhere
  ["M2", 28], // infinite float loop
  ["G4", 28], // blurred orb
  ["C1", 28], // #8b5cf6
  ["G5", 29], // purple glow (contested: reported as ask)
  ["K2", 30], // backdrop-filter glass pill
  ["W9", 36], // javascript:void(0)
  ["K7", 38], // "New:" pill
  ["I2", 38], // &#10024;
  ["W1", 38], // AI-powered (and "effortlessly" on line 40)
  ["W3", 41], // &mdash;
  ["X1", 42], // div onclick button
  ["W5", 42], // Get started / Learn more
  ["D1", 45], // 98% · 3x · 24/7 stat row (L6 too)
  ["T7", 47], // 01 / 02 / 03
  ["I1", 47], // emoji icons
  ["W4", 51], // invented testimonial: Emily Carter, CEO at Northwind
  ["W9", 52], // © 2023
  ["E8", 57], // raw devicePixelRatio, unpaused rAF loop
];
// Line 33 is one minified <style> line holding five tells; the old scanner skipped lines over 2,000 chars.
const MINIFIED = ["G1", "G2", "T3", "T1", "G4"];
// Extra leads the fixture also contains: K4 (border + shadow + fill on .card), P3 (unsplash avatar), U3 (empty go()).

test("sloppy: the planted tells fire", () => {
  const { out } = run(join(FIX, "sloppy.html"));
  const missed = PLANTED.filter(([id, line]) => !lines(out, id).includes(line));
  const caught = PLANTED.length - missed.length;
  console.log(`caught ${caught}/${PLANTED.length} planted tells; missed: ${missed.map((m) => m.join("@")).join(", ") || "none"}`);
  assert.ok(caught >= 22, `only ${caught} caught`);
  assert.deepEqual(missed, []);
});

test("sloppy: all five tells on the minified line keep their file:line", () => {
  const { out } = run(join(FIX, "sloppy.html"));
  for (const id of MINIFIED) assert.ok(lines(out, id).includes(33), `${id} not reported at line 33`);
});

test("severity and confidence come from the rules; contested prints as ask", () => {
  const { out } = run(join(FIX, "sloppy.html"));
  const by = (id) => out.findings.find((h) => h.id === id);
  assert.equal(by("C1").severity, "S1"); // the old scanner said S2
  assert.equal(by("T3").severity, "S1"); // the old scanner said S3
  assert.equal(by("G5").verdict, "ask");
  assert.equal(run(join(FIX, "sloppy.html"), "--only", "G5", "--fail-on", "S3").code, 0);
  assert.equal(run(join(FIX, "sloppy.html"), "--fail-on", "S1").code, 1);
});

test("clean: no S1/S2 leads on near misses", () => {
  const { out, code } = run(join(FIX, "clean.html"), "--fail-on", "S2");
  const bad = out.findings.filter((h) => h.verdict !== "ask" && h.severity !== "S3");
  assert.deepEqual(bad.map((h) => `${h.id}@${h.places.map((p) => p.line)}`), []);
  assert.equal(code, 0);
});

test("a 3 MB inlined page with data: URIs is scanned, not skipped", () => {
  const dir = mkdtempSync(join(tmpdir(), "scan-"));
  try {
    const b64 = "iVBORw0KGgo".repeat(300_000);
    writeFileSync(join(dir, "page.html"), `<style>.a{background:url(data:image/png;base64,${b64})}.b{background:linear-gradient(90deg,#6366f1,#a855f7)}</style>\n<img src="data:image/png;base64,${b64}" alt="">\n<p>Lorem ipsum</p>\n`);
    const { out, code } = run(dir);
    assert.equal(code, 0);
    assert.equal(out.scanned, 1);
    assert.deepEqual(lines(out, "G1"), [1]);
    assert.deepEqual(lines(out, "W9"), [3]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("ignore comments, docs skip and empty roots", () => {
  const dir = mkdtempSync(join(tmpdir(), "scan-"));
  try {
    writeFileSync(join(dir, "a.html"), `<!-- taste-scan-ignore-next-line W1 -->\n<p>Unlock more.</p>\n<p>Unlock more.</p>\n`);
    writeFileSync(join(dir, "b.css"), `/* taste-scan-ignore-file */\n.x { transition: all .2s; }\n`);
    const { out } = run(dir);
    assert.deepEqual(lines(out, "W1"), [3]);
    assert.ok(out.skipped.some((s) => s.file.endsWith("b.css") && /ignore-file/.test(s.reason)));
    mkdirSync(join(dir, "skills"));
    writeFileSync(join(dir, "skills", "doc.md"), "Never write seamless.\n");
    assert.ok(run(dir).out.skipped.some((s) => s.file.endsWith("doc.md")));
    assert.deepEqual(lines(run(dir, "--docs").out, "W1").length, 2);
    const empty = mkdtempSync(join(tmpdir(), "scan-"));
    assert.equal(run(empty).code, 2);
    rmSync(empty, { recursive: true, force: true });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
