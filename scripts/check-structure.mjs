#!/usr/bin/env node
// Verifies the atlas structure. No dependencies (Node 18+). Exit 1 on any failure.
//   node scripts/check-structure.mjs
// Checks: every rule has its line in RULES.md, a quick entry, a full entry, a fix and evidence; generated files are
// up to date; every relative link and anchor resolves; no orphan pages; size budgets; scanner ids exist; no images
// in references.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { allFiles, slug } from "./build.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ATLAS = join(ROOT, "skills/taste-atlas");
const BUDGET = [ // [path regex relative to ROOT, max lines]
  [/^skills\/taste-atlas\/RULES\.md$/, 400],
  [/^skills\/taste-atlas\/quick\/.+\.md$/, 170], // ~10 lines per rule; effects holds 16 since round 7
  [/^skills\/[^/]+\/SKILL\.md$/, 80],
  [/^skills\/taste-atlas\/references\/README\.md$/, 120],
  [/^skills\/taste-atlas\/techniques\/README\.md$/, 120],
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

// 1. rules: line, quick, full, fix, evidence
const data = JSON.parse(read(join(ROOT, "data/rules.json")));
const rules = data.rules.filter((r) => !r.retired);
const fams = new Map(data.families.map((f) => [f.key, f]));
const rulesMd = read(join(ATLAS, "RULES.md"));
const ids = new Set();
for (const r of rules) {
  if (ids.has(r.id)) fail(`${r.id}: duplicate id`); ids.add(r.id);
  if (!fams.has(r.family)) { fail(`${r.id}: unknown family ${r.family}`); continue; }
  const lines = rulesMd.split("\n").filter((l) => l.startsWith(`- [ ] [${r.id}](`));
  if (lines.length !== 1) fail(`${r.id}: ${lines.length} lines in RULES.md (want 1)`);
  for (const layer of ["quick", "full"]) {
    const p = join(ATLAS, layer, r.family + ".md");
    const n = existsSync(p) ? read(p).split("\n").filter((l) => l === `### ${r.id} ${r.name}`).length : 0;
    if (n !== 1) fail(`${r.id}: ${n} entries in ${layer}/${r.family}.md (want 1)`);
  }
  for (const k of ["rule", "why", "how", "fixline", "what", "why_long", "not_slop"]) if (!r[k]) fail(`${r.id}: missing ${k}`);
  if (!r.fix?.accepted || !r.fix?.verify) fail(`${r.id}: fix needs accepted and verify`);
  if (!r.evidence?.length || r.evidence.some((e) => !/^https?:\/\//.test(e.url))) fail(`${r.id}: needs evidence with http(s) urls`);
  if (!["confirmed", "contested", "unverified"].includes(r.confidence)) fail(`${r.id}: confidence must be confirmed, contested or unverified`);
  if (r.confidence === "contested" && r.severity === "S1") fail(`${r.id}: contested rules are never S1`);
  if (!/^S[123]$/.test(r.severity)) fail(`${r.id}: bad severity`);
}

// 2. generated files up to date
const gen = allFiles();
for (const [p, c] of Object.entries(gen)) if (!existsSync(p) || read(p) !== c) fail(`stale generated file: ${rel(p)} (run node scripts/build.mjs)`);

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
for (const layer of ["quick", "full"]) for (const f of readdirSync(join(ATLAS, layer))) {
  if (!f.endsWith(".md") || f === "sources.md") continue;
  if (!fams.has(f.replace(/\.md$/, ""))) fail(`${layer}/${f}: no family in data/rules.json`);
}

// 5. size budgets
for (const p of mdFiles) {
  const r = rel(p), n = read(p).split("\n").length;
  for (const [re, max] of BUDGET) if (re.test(r) && n > max) fail(`${r}: ${n} lines (budget ${max})`);
}

// 6. scanner ids exist
const scan = read(join(ATLAS, "scripts/scan.mjs"));
for (const m of scan.matchAll(/^\s*\["([A-Z]+\d+)",/gm)) if (!ids.has(m[1])) fail(`scan.mjs: id ${m[1]} is not a rule`);
for (const r of rules) if (r.scan && !new RegExp(`\\["${r.scan}",`).test(scan)) fail(`${r.id}: scan key ${r.scan} not in scan.mjs`);

// 7. references are text and links only
const refDir = join(ATLAS, "references");
if (existsSync(refDir)) for (const p of walk(refDir)) {
  if (!p.endsWith(".md")) { fail(`references: non-markdown file ${rel(p)}`); continue; }
  if (/!\[|<img\b|<video\b/i.test(read(p))) fail(`${rel(p)}: images are not allowed in references`);
}

const count = (sec) => rules.filter((r) => fams.get(r.family)?.section === sec).length;
if (fails.length) { console.error(`check-structure: ${fails.length} problem(s)\n  ` + fails.join("\n  ")); process.exit(1); }
console.log(`check-structure: ok. ${rules.length} rules (taste ${count("taste")}, ux ${count("ux")}, tells ${count("tells")}, effects ${count("effects")}); ${mdFiles.length} pages; ${Object.keys(gen).length} generated files current; links, anchors, budgets and scanner ids ok.`);
