#!/usr/bin/env node
// Verifies the atlas structure. No dependencies (Node 18+). Exit 1 on any failure.
//   node scripts/check-structure.mjs
// Checks: generated files are up to date; every relative link and anchor resolves; no orphan pages; size budgets;
// every reference names known elements; no images in references.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { allFiles, slug } from "./build.mjs";
import { libraryFiles } from "./build-library.mjs";
import { nativeFiles } from "./build-native.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ATLAS = join(ROOT, "skills/taste-atlas");
const BUDGET = [ // [path regex relative to ROOT, max lines]
  [/^skills\/[^/]+\/SKILL\.md$/, 150],
  [/^skills\/taste-atlas\/elements\/.+\.md$/, 90], // generated reference block included
  [/^skills\/taste-atlas\/styles\.md$/, 140],
  [/^skills\/taste-atlas\/styles\/.+\.md$/, 240], // one family per page, read one at a time; digital eras hold 13
  [/^skills\/taste-atlas\/(make|change|special|bar|slop|sources|brief|small-parts)\.md$/, 130], // the pages every job goes through: keep them short
  [/^skills\/taste-atlas\/mobile\.md$/, 65],
  [/^skills\/taste-atlas\/references\/README\.md$/, 120],
  [/^skills\/taste-atlas\/techniques\/README\.md$/, 120],
  [/^skills\/taste-atlas\/library\/INDEX\.md$/, 600], // grep it or read one element block; never whole (540: 25 app references, 14 Dec 2026)
  [/^skills\/taste-atlas\/library\/README\.md$/, 80],
  [/^skills\/taste-atlas\/native\/README\.md$/, 80],
  [/^skills\/taste-atlas\/native\/INDEX\.md$/, 200],
  [/^skills\/taste-atlas\/mobile\/.+\.md$/, 150],
  [/^skills\/taste-atlas\/sites\/.+\.md$/, 150],
  [/^skills\/taste-atlas\/(kit|native\/kit)\/README\.md$/, 150],
  [/^skills\/taste-atlas\/techniques\/(svg|scenes|choreography)\.md$/, 160],
  [/^skills\/taste-atlas\/builds\/.+\.md$/, 90],
];
const fails = [];
const fail = (m) => fails.push(m);
const rel = (p) => relative(ROOT, p);
const read = (p) => readFileSync(p, "utf8");

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    if (e.startsWith(".") || e === "node_modules") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// 2. generated files up to date
const gen = allFiles();
for (const [p, c] of Object.entries(gen)) if (!existsSync(p) || read(p) !== c) fail(`stale generated file: ${rel(p)} (run node scripts/build.mjs)`);

// 2b. library index up to date, every demo it names exists, no code for a rejected entry
const lib = libraryFiles();
for (const [p, c] of Object.entries(lib)) if (!existsSync(p) || read(p) !== c) fail(`stale library file: ${rel(p)} (run node scripts/build-library.mjs)`);
const libIdx = JSON.parse(Object.values(lib)[1]);
for (const e of libIdx.entries) {
  if (e.demo && !existsSync(join(ATLAS, "library", e.demo))) fail(`library: ${e.id} names a missing demo ${e.demo}`);
  if (e.status === "rejected" && existsSync(join(ATLAS, "library/demos", e.family || "-", e.id + ".js"))) fail(`library: ${e.id} is rejected but its code is still in demos/`);
  if (e.hand && e.demo && existsSync(join(ATLAS, "library", e.demo))) { // hand-made: same module contract as the generated demos
    const src = read(join(ATLAS, "library", e.demo));
    if (!src.includes(`id: "${e.id}"`) || !/export const tile\b/.test(src) || !/export const mount\b/.test(src)) fail(`library: ${e.demo} must export tile (id "${e.id}") and mount`);
  }
}

// 2c. native (React Native) index and the lab registry up to date
for (const [p, c] of Object.entries(nativeFiles())) if (!existsSync(p) || read(p) !== c) fail(`stale native file: ${rel(p)} (run node scripts/build-native.mjs)`);

// 3. links and anchors
const mdFiles = [join(ROOT, "README.md"), join(ROOT, "AGENTS.md"), ...walk(join(ROOT, "skills")).filter((p) => p.endsWith(".md"))];
const anchorCache = new Map();
function anchors(p) {
  if (anchorCache.has(p)) return anchorCache.get(p);
  const set = new Set(), seen = new Map();
  let fence = false;
  for (const l of read(p).split("\n")) {
    if (l.startsWith("```")) fence = !fence;
    const m = !fence && l.match(/^#{1,6}\s+(.*)$/);
    if (m) { let s = slug(m[1].replace(/[*_`]/g, "")); const n = seen.get(s) || 0; seen.set(s, n + 1); set.add(n ? `${s}-${n}` : s); }
    for (const a of l.matchAll(/<a (?:id|name)="([^"]+)"/g)) set.add(a[1]);
  }
  anchorCache.set(p, set);
  return set;
}
const inbound = new Map();
for (const p of mdFiles) {
  let fence = false;
  const text = read(p).split("\n").filter((l) => { if (l.startsWith("```")) { fence = !fence; return false; } return !fence; }).join("\n");
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const href = m[1];
    if (/^(https?:|mailto:)/.test(href)) continue;
    const [file, hash] = href.split("#");
    const target = file ? resolve(dirname(p), decodeURIComponent(file)) : p;
    if (!existsSync(target)) { fail(`${rel(p)}: broken link ${href}`); continue; }
    if (target !== p) { if (!inbound.has(target)) inbound.set(target, new Set()); inbound.get(target).add(p); }
    if (hash && extname(target) === ".md" && !anchors(target).has(hash)) fail(`${rel(p)}: missing anchor ${href}`);
  }
}

// 4. orphans: every page under skills/ is reachable from a SKILL.md or README.md
const entry = [join(ROOT, "README.md"), ...readdirSync(join(ROOT, "skills")).map((s) => join(ROOT, "skills", s, "SKILL.md")).filter(existsSync)];
const reach = new Set(entry);
const queue = [...entry];
const outLinks = (p) => [...read(p).matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((h) => !/^(https?:|mailto:)/.test(h)).map((h) => resolve(dirname(p), decodeURIComponent(h)));
while (queue.length) {
  const p = queue.shift();
  if (!p.endsWith(".md") || !existsSync(p)) continue;
  for (const t of outLinks(p)) {
    const target = existsSync(t) && statSync(t).isDirectory() ? join(t, "README.md") : t;
    if (!reach.has(target)) { reach.add(target); queue.push(target); }
  }
}
for (const p of mdFiles) if (!reach.has(p) && p !== join(ROOT, "AGENTS.md")) fail(`orphan page (no link reaches it): ${rel(p)}`);

// 5. size budgets
for (const p of mdFiles) {
  const r = rel(p), n = read(p).split("\n").length;
  for (const [re, max] of BUDGET) if (re.test(r) && n > max) fail(`${r}: ${n} lines (budget ${max})`);
}

// 6. every reference names elements that have a page
const elDir = join(ATLAS, "elements");
const elPages = new Set(existsSync(elDir) ? readdirSync(elDir).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")) : []);
const refsPath = join(ROOT, "data/refs.json");
const refs = existsSync(refsPath) ? JSON.parse(read(refsPath)) : [];
for (const r of refs) {
  if (!r.elements?.length) fail(`data/refs.json: ${r.id} has no elements`);
  for (const e of r.elements || []) if (!elPages.has(e)) fail(`data/refs.json: ${r.id} names element ${e}, which has no page`);
}

// 7. references are text and links only
const refDir = join(ATLAS, "references");
if (existsSync(refDir)) for (const p of walk(refDir)) {
  if (!p.endsWith(".md")) { fail(`references: non-markdown file ${rel(p)}`); continue; }
  if (/!\[|<img\b|<video\b/i.test(read(p))) fail(`${rel(p)}: images are not allowed in references`);
}

if (fails.length) { console.error(`check-structure: ${fails.length} problem(s)\n  ` + fails.join("\n  ")); process.exit(1); }
console.log(`check-structure: ok. ${elPages.size - 1} element pages, ${refs.length} references; ${mdFiles.length} pages; ${Object.keys(gen).length} generated files.`);
