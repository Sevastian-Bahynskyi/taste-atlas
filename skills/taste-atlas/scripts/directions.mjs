#!/usr/bin/env node
// Three deliberately different starting directions for a site, to break the habit of always drawing the same page.
//
//   node directions.mjs "ceramics studio shop" [--level quiet|distinctive|showpiece] [--avoid "serif,scroll"] [--field food] [--seed n]
//   node directions.mjs --check        verify the data file: style names, library ids, text contrast, enough variety
//
// Reads ../sites/directions.json (hand-kept) and ../styles/*.md (for the marks and warnings of each named style).
import { readFileSync, readdirSync } from "node:fs";

const file = (path) => new URL(path, import.meta.url);
const data = JSON.parse(readFileSync(file("../sites/directions.json"), "utf8"));
const LEVELS = ["quiet", "distinctive", "showpiece"];

// "## Swiss Style" headings with their bullet marks and the Avoid line
const styles = new Map();
for (const page of readdirSync(file("../styles/")).filter((name) => name.endsWith(".md"))) {
  for (const block of readFileSync(file("../styles/" + page), "utf8").split(/^## /m).slice(1)) {
    const name = block.slice(0, block.indexOf("\n")).trim();
    styles.set(name, {
      page: "styles/" + page,
      marks: [...block.matchAll(/^- (?!\*\*)(.+)$/gm)].map((m) => m[1]),
      avoid: block.match(/^- \*\*Avoid:\*\* (.+)$/m)?.[1],
    });
  }
}

const fields = [...data.subjects, data.general];
const args = process.argv.slice(2);
if (args.includes("--check")) check();
const option = (name) => { const i = args.indexOf("--" + name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const level = option("level") ?? "distinctive";
const avoid = (option("avoid") ?? "").toLowerCase().split(",").map((word) => word.trim()).filter(Boolean);
const seed = option("seed");
const wanted = option("field");
const subject = args.join(" ").trim();
if (!subject || !LEVELS.includes(level) || (seed !== undefined && !/^\d+$/.test(seed)) || (wanted && !fields.some((f) => f.id === wanted))) {
  console.error('node directions.mjs "ceramics studio shop" [--level quiet|distinctive|showpiece] [--avoid "a,b"] [--field name] [--seed n]');
  console.error("fields: " + fields.map((f) => f.id).join(" "));
  process.exit(2);
}

// A small seeded generator, so the same brief gives the same answer until --seed changes.
let state = [...(subject.toLowerCase() + "/" + (seed ?? 0))].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0;
const random = () => {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuffle = (list) => list.map((item) => [random(), item]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]);

const field = wanted ? fields.find((f) => f.id === wanted) : matchSubject(subject);
const three = findThree(field);
if (!three) {
  console.error("No three directions differ on every axis with these limits. Drop a word from --avoid or try another --seed.");
  process.exit(1);
}
print(three);

// The field whose vocabulary covers most of the brief. In "scheduling software for dentists" the thing itself is the last
// word before the preposition, so that word counts most and whatever follows counts least.
function matchSubject(text) {
  const words = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z]+(-[a-z]+)?/g) ?? [];
  const cut = words.findIndex((word) => ["for", "about", "in", "from", "by", "with", "on"].includes(word));
  const head = (cut < 0 ? words.length : cut) - 1;
  const generic = ["studio", "shop", "store", "app", "platform", "software", "brand", "agency", "project"]; // "yoga studio" is about yoga
  const weight = (i) => (generic.includes(words[i]) || i > head ? 1 : i === head ? 3 : 2);
  let best = data.general, top = 0;
  for (const entry of data.subjects) {
    const known = entry.words.split(" ");
    const score = words.reduce((sum, word, i) =>
      sum + (known.some((k) => word === k || (k.length > 3 && word.startsWith(k))) ? weight(i) : 0), 0);
    if (score > top) { best = entry; top = score; }
  }
  return best;
}

function clashes(...names) { return data.clash.some(([a, b]) => names.includes(a) && names.includes(b)); }
function avoided(...texts) { const text = texts.join(" ").toLowerCase(); return avoid.some((word) => text.includes(word)); }

// Every coherent direction for one style. What belongs together is whitelisted in the data: a field lists its
// structures, a structure its signatures and openings, a style its type classes and palettes.
// `taken` holds what earlier directions used, so the three differ on every axis. Unless `loose`, they also differ in
// kind: scroll against drag against pointer, light ground against dark against colour.
function* directions(styleName, taken, loose) {
  const style = data.styles[styleName];
  if (avoided(styleName) || taken.pages.includes(styles.get(styleName).page)) return;
  const allowed = (item, list) => list.includes(item.id) && item.levels.includes(level) && !avoided(item.id, item.name, item.how);
  const type = shuffle(data.type).find((t) => style.type.includes(t.cls) && !taken.type.includes(t.cls) && !avoided(t.display, t.text, t.cls));
  const colour = shuffle(data.colour).find((c) => style.colours.includes(c.name) && !taken.colour.includes(c.name) && (loose || !taken.ground.includes(c.ground)) && !avoided(c.name, c.ground));
  if (!type || !colour) return;
  for (const structure of shuffle(data.structure)) {
    if (!allowed(structure, field.structures) || taken.structure.includes(structure.id)) continue;
    for (const signature of shuffle(data.signature)) {
      if (!allowed(signature, structure.signatures) || taken.signature.includes(signature.id)) continue;
      if (!loose && taken.trigger.includes(signature.trigger)) continue;
      if (signature.fields && !signature.fields.includes(field.id)) continue;
      for (const opening of shuffle(data.opening)) {
        if (!allowed(opening, structure.openings) || taken.opening.includes(opening.id)) continue;
        if (!clashes(styleName, structure.id, signature.id, opening.id)) yield { styleName, structure, signature, opening, type, colour };
      }
    }
  }
}

// near = what suits the field, side = a neighbour's language, far = something the field never uses.
function findThree(entry) {
  const roles = ["near", "side", "far"];
  let budget;
  const search = (chosen, loose) => {
    if (chosen.length === roles.length) return chosen;
    if (--budget < 0) return null;
    const role = roles[chosen.length];
    const used = (pick) => chosen.map(pick);
    const taken = { pages: used((d) => styles.get(d.styleName).page), structure: used((d) => d.structure.id), opening: used((d) => d.opening.id),
      signature: used((d) => d.signature.id), trigger: used((d) => d.signature.trigger), type: used((d) => d.type.cls),
      colour: used((d) => d.colour.name), ground: used((d) => d.colour.ground) };
    for (const name of shuffle(entry[role])) {
      for (const found of directions(name, taken, loose)) {
        const all = search([...chosen, { role, ...found }], loose);
        if (all) return all;
      }
    }
    return null;
  };
  for (const loose of [false, true]) {
    for (let attempt = 0; attempt < 12; attempt++) { // each attempt reshuffles type and colour
      budget = 400;
      const found = search([], loose);
      if (found) return found;
    }
  }
  return null;
}

function oklch([l, c, h]) { return `oklch(${l} ${c} ${h})`; }

function print(list) {
  const titles = { near: "Close to the field, done exactly", side: "Borrowed from a neighbour", far: "What this field never does" };
  const things = shuffle(field.things);
  console.log(`Brief: ${subject} · read as: ${field.id}${wanted ? "" : " (wrong? --field)"} · level: ${level} · seed: ${seed ?? 0}`);
  console.log("Starting points to argue with, not a verdict. Replace anything the real content contradicts.\n");
  list.forEach((d, i) => {
    const style = styles.get(d.styleName);
    const looks = style.marks.slice(1).filter((mark) => !/#[0-9A-F]{3}/i.test(mark)).slice(0, 2); // its type and hex values would fight the lines below
    const { ground, ink, main, accent } = d.colour.roles;
    const lines = [
      ["Look first at", things[i]],
      ["Structure", `${d.structure.name}: ${d.structure.how}`],
      ["Opening", `${d.opening.name}: ${d.opening.how}`],
      ["Signature", `${d.signature.name} (${d.signature.trigger}): ${d.signature.how}`],
      ["Style", `${d.styleName} (${style.page}): ${looks.join("; ")}`],
      ["Type", `${d.type.display} + ${d.type.text} (${d.type.source}): ${d.type.note}`],
      ["Colour", `${d.colour.name}: ground ${oklch(ground)}, ink ${oklch(ink)}, main ${oklch(main)}${accent ? `, accent ${oklch(accent)}` : ""}. ${d.colour.rule}`],
      ["Phone", `${d.structure.phone}. Signature: ${d.signature.phone}`],
      ["Watch out", style.avoid],
      ["Demos", d.signature.lib.map((id) => `library/view.html?id=${id}`).join(" · ")],
    ];
    console.log(`${"ABC"[i]}. ${titles[d.role]}`);
    for (const [label, text] of lines) if (text) console.log(`   ${label.padEnd(14)}${text}`);
    console.log();
  });
  console.log("Next: write one sentence per direction (\"the site is a … that …\") using a real object from this subject.");
  console.log("Drop any that would still make sense for a competitor, then run the tests in sites/concept.md.");
}

function check() {
  const problems = [];
  const library = new Set(JSON.parse(readFileSync(file("../library/index.json"), "utf8")).entries.map((entry) => entry.id));
  for (const name of new Set([...Object.keys(data.styles), ...fields.flatMap((f) => [...f.near, ...f.side, ...f.far])])) {
    if (!styles.has(name)) problems.push("no such style page heading: " + name);
    if (!data.styles[name]) problems.push("style without data: " + name);
  }
  for (const item of data.signature) for (const id of item.lib) if (!library.has(id)) problems.push(`${item.id}: no library entry ${id}`);
  const known = new Set([...data.structure, ...data.signature, ...data.opening].map((x) => x.id)
    .concat(Object.keys(data.styles), data.colour.map((c) => c.name)));
  for (const s of data.structure) for (const id of [...s.signatures, ...s.openings]) if (!known.has(id)) problems.push(`${s.id}: no item ${id}`);
  for (const f of fields) for (const id of f.structures) if (!known.has(id)) problems.push(`${f.id}: no structure ${id}`);
  for (const [name, style] of Object.entries(data.styles)) for (const c of style.colours) if (!known.has(c)) problems.push(`${name}: no palette ${c}`);
  for (const name of data.clash.flat()) if (!known.has(name)) problems.push("clash names something unknown: " + name);
  const classes = new Set(data.type.map((t) => t.cls));
  for (const [name, style] of Object.entries(data.styles)) for (const cls of style.type) if (!classes.has(cls)) problems.push(`${name}: no type class ${cls}`);
  for (const { name, roles } of data.colour) {
    const ratio = contrast(roles.ink, roles.ground);
    if (ratio < 7) problems.push(`${name}: ink on ground is only ${ratio.toFixed(1)} : 1`);
  }
  console.log(problems.length ? problems.join("\n") : `ok: ${fields.length} fields, ${Object.keys(data.styles).length} styles, ${data.type.length} type pairs, `
    + `${data.colour.length} palettes, ${data.structure.length} structures, ${data.signature.length} signatures, ${data.opening.length} openings`);
  process.exit(problems.length ? 1 : 0);
}

// WCAG contrast of two OKLCH colours, clipped to sRGB
function contrast(a, b) {
  const [light, dark] = [a, b].map(luminance).sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
function luminance([L, C, H]) {
  const x = C * Math.cos(H * Math.PI / 180), y = C * Math.sin(H * Math.PI / 180);
  const l = (L + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const m = (L - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const s = (L - 0.0894841775 * x - 1.291485548 * y) ** 3;
  const clip = (v) => Math.min(1, Math.max(0, v));
  return 0.2126 * clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)
    + 0.7152 * clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)
    + 0.0722 * clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
}
