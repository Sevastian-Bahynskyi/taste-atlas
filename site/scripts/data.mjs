// Pulls the atlas content into src/data/atlas.json and copies the shader recipes into src/shaders/.
// The site shows the atlas as it is; edit the atlas, then run `npm run data`.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const atlasRepo = process.env.ATLAS ?? join(homedir(), "Developer/personal/taste-atlas");
const skill = join(atlasRepo, "skills/taste-atlas");
const read = (p) => readFileSync(join(skill, p), "utf8");

const strip = (s) => s.replace(/\*\*/g, "").replace(/`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();

// Elements: order from the index, ways from each page's tables (or bullets).
const index = read("elements/README.md");
const files = [...index.matchAll(/\]\(([a-z0-9-]+\.md)\)/g)].map((m) => m[1]).filter((f, i, a) => a.indexOf(f) === i);
const mobilePages = new Set(["headers-search", "feedback-toasts", "haptics-sound", "notifications", "live-activities-widgets", "camera-media", "ai-chat", "paywalls"]);
const elements = files.filter(f => !mobilePages.has(f.slice(0, -3))).map((f) => {
  const src = read(`elements/${f}`).split(/<!-- refs:start|## Where it is live on iOS/)[0];
  const lines = src.split(/^## Native$|^- \*\*App specifics/m)[0].split("\n");
  const title = lines[0].replace(/^#\s*/, "").replace(/\s*\((web|mobile)\)/, "").trim();
  const job = strip((src.match(/\*\*Job:\*\*\s*(.+)/) ?? [, ""])[1]);
  const twoPlusOne = strip((src.match(/\*\*2 \+ 1 here:\*\*\s*(.+)/) ?? [, ""])[1]);
  const reels = [...src.matchAll(/https:\/\/www\.instagram\.com\/reel\/[A-Za-z0-9_-]+\/?/g)].map((m) => m[0]);
  const ways = [];
  for (const l of lines) {
    const cells = l.match(/^\|(.+)\|\s*$/)?.[1].split("|").map((c) => c.trim());
    if (!cells || /^[-: ]+$/.test(cells[0]) || /^(Way|Element|Problem)$/i.test(cells[0])) continue;
    const name = strip(cells[0]);
    if (!name) continue;
    const [head, ...rest] = name.replace(/\s*★/, "").split(/:\s/);
    ways.push({ name: head.replace(/\s*\([^)]*\)\.?\s*$/, "").replace(/\.$/, ""), desc: rest.join(": "), star: name.includes("★"), seen: strip(cells[1] ?? "") });
  }
  if (!ways.length) {
    for (const l of lines) if (/^- /.test(l)) {
      const name = strip(l.slice(2)).split(/[:—–]\s/)[0];
      ways.push({ name: name.replace(/\s*★/, "").replace(/\s*\([^)]*\)\.?\s*$/, "").replace(/\.$/, ""), desc: "", star: l.includes("★"), seen: "" });
    }
  }
  return { id: f.replace(".md", ""), title, job, twoPlusOne, reels, ways };
});

// Styles.
const allStyles = JSON.parse(readFileSync(join(atlasRepo, "data/styles.json"), "utf8"));
const styles = allStyles.filter(s => !s.mobile_only).map((s) => ({
  name: s.name, family: s.family, marks: s.marks, words: s.prompt_words, fits: s.fits, avoid: s.avoid,
  web: s.web_build, slop: s.slop_risk, examples: (s.examples ?? []).filter((e) => /ok/.test(e.check ?? "ok")).map((e) => ({ title: e.title, url: e.url })),
}));

// References.
const allRefs = JSON.parse(readFileSync(join(atlasRepo, "data/refs.json"), "utf8"));
const refs = allRefs.filter(r => r.kind !== "app" || !r.status).map((r) => ({
  id: r.id, title: r.title, url: r.url, by: r.by, why: r.why_good, technique: r.technique, elements: (r.elements ?? []).filter(id => !mobilePages.has(id)),
}));

// Effects from the catalog, with the shader each one uses and the owner's ✗.
const catalog = read("techniques/catalog.md");
const effects = [];
let family = "";
for (const l of catalog.split("\n")) {
  const h = l.match(/^## (.+)/); if (h) { family = h[1].trim(); continue; }
  const m = l.match(/^\| (✗ )?\*\*(.+?)\*\*<br>(.+?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|/);
  if (!m) continue;
  const shader = (m[7].match(/shader `([a-z0-9-]+)\.frag`/) ?? [])[1] ?? null;
  effects.push({ name: m[2], rejected: !!m[1], what: strip(m[3]), feeling: strip(m[4]), fits: strip(m[5]), family, shader });
}

// Shaders: copy every recipe so the build has no outside paths.
const shaderSrc = join(skill, "techniques/recipes/shaders");
const shaderOut = join(root, "src/shaders");
mkdirSync(shaderOut, { recursive: true });
const shaders = readdirSync(shaderSrc).filter((f) => f.endsWith(".frag") || f.endsWith(".glsl"));
for (const f of shaders) copyFileSync(join(shaderSrc, f), join(shaderOut, f));

// What each shader takes as input (generator, filter, transition, type) and the pictures that suit it.
const inputs = Object.fromEntries(Object.entries(JSON.parse(read("techniques/recipes/inputs.json")).shaders).map(([k, v]) => [k, { kind: v.kind, suits: v.suits ?? [] }]));

// The parts that are not lookups: the whole-site method, the kits, the drawing recipes, the finished builds.
// Counted from the skill's folders and tables, so the site never states a number nobody keeps; a missing part is 0.
const list = (dir, re) => (existsSync(join(skill, dir)) ? readdirSync(join(skill, dir)).filter((f) => re.test(f)) : []);
const rows = (page, re) => (existsSync(join(skill, page)) ? [...read(page).matchAll(re)].length : 0);
const native = JSON.parse(read("native/index.json")).entries;
const parts = {
  steps: rows("sites.md", /^\| \d+ \|/gm),                         // brief to finished page
  studied: rows("sites/teardowns/README.md", /^\| \[/gm),          // sites taken apart
  starters: list("kit/starter/types", /\.html$/).length,            // page types to start from
  appParts: list("native/kit", /\.tsx$/).length,                    // React Native kit components
  screens: native.filter((d) => ["loved", "good"].includes(d.status)).length,
  drawings: list("techniques/recipes/svg", /^[a-z][a-z0-9-]*\.js$/).length,
  scenes: list("techniques/recipes/scenes", /^[a-z][a-z0-9-]*\.js$/).length,
  builds: list("builds", /^[a-z0-9-]+$/).filter((d) => existsSync(join(skill, "builds", d, "index.html"))).length,
};

const ways = elements.reduce((n, e) => n + e.ways.length, 0);
const stats = {
  elements: elements.length, ways, stars: elements.reduce((n, e) => n + e.ways.filter((w) => w.star).length, 0),
  styles: styles.length, families: new Set(styles.map((s) => s.family)).size, refs: refs.length,
  shaders: shaders.filter((f) => f.endsWith(".frag")).length, effects: effects.length,
  ...parts,
};

// Drawings and scenes: the files go to public/recipes/ untouched and the page imports them from there when it needs them,
// so none of it weighs on the first load. The list that describes them travels with the rest of the data.
const recipeSrc = join(skill, "techniques/recipes"), recipeOut = join(root, "public/recipes");
const visuals = JSON.parse(read("techniques/recipes/visuals.json"));
rmSync(recipeOut, { recursive: true, force: true });
for (const f of new Set(visuals.flatMap((v) => [...v.files, v.poster]))) {
  mkdirSync(dirname(join(recipeOut, f)), { recursive: true });
  copyFileSync(join(recipeSrc, f), join(recipeOut, f));
}
const drawn = visuals.map(({ id, kind, name, see, story, touch, files, poster, opts, at, ground, scrub }) => ({
  id, kind, name, see, story, touch, file: files[0], bytes: statSync(join(recipeSrc, files[0])).size, poster, opts, at, ground, scrub: scrub !== false,
}));

mkdirSync(join(root, "src/data"), { recursive: true });
writeFileSync(join(root, "src/data/atlas.json"), JSON.stringify({ stats, elements, styles, refs, effects, inputs, drawn }, null, 1));
console.log("atlas.json:", JSON.stringify(stats));
if (!existsSync(join(root, "src/shaders/_common.glsl"))) throw new Error("missing _common.glsl");

const demos = JSON.parse(read("native/index.json")).entries
  .filter(d => ["loved", "good"].includes(d.status))
  .map(({ id, name, element, feel, file, status }) => ({ id, name, element, feel, file, star: status === "loved" }));
for (const demo of demos) {
  if (!existsSync(join(root, "public/previews", demo.id + ".webp"))) throw new Error("Missing demo preview: " + demo.id);
}
const apps = allRefs.filter(r => r.kind === "app" && (!r.status || ["loved", "good"].includes(r.status)))
  .map(r => ({ name: r.title, url: r.url, description: r.why_good.replace(/[^.]*\bthe owner\b[^.]*\./gi, "").trim(), build: r.technique, elements: r.elements, star: !!r.owner_mark }));
const mobileStyles = allStyles.filter(s => s.rn_build && (!s.mobile_only || ["loved", "good"].includes(s.status)))
  .map(s => ({ name: s.name, marks: s.marks, build: s.rn_build, examples: s.apps, fit: s.on_mobile, layer: s.layer, star: s.status === "loved" }));
writeFileSync(join(root, "src/data/mobile.json"), JSON.stringify({ demos, apps, styles: mobileStyles }, null, 1) + "\n");
