// Pulls the atlas content into src/data/atlas.json and copies the shader recipes into src/shaders/.
// The site shows the atlas as it is; edit the atlas, then run `npm run data`.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const atlasRepo = process.env.ATLAS ?? join(homedir(), "Developer/personal/taste-atlas");
const skill = join(atlasRepo, "skills/taste-atlas");
const read = (p) => readFileSync(join(skill, p), "utf8");

/** The line under a way, for a visitor: no sources, capital first, full stop last. */
const plain = (s) => { const t = strip(s).replace(/\s*\([^)]*(?:Kopp|Dzianis|Arshan|reel|https?:)[^)]*\)/g, "").replace(/ \(\d:\d\d\)/g, ""); return t && t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? "" : "."); };
const strip = (s) => s.replace(/\*\*/g, "").replace(/\*([^*\s][^*]*)\*/g, "$1").replace(/`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();

// Elements: order from the index, ways from each page's tables (or bullets).
const index = read("elements/README.md");
const files = [...index.matchAll(/\]\(([a-z0-9-]+\.md)\)/g)].map((m) => m[1]).filter((f, i, a) => a.indexOf(f) === i);
const mobilePages = new Set(["headers-search", "feedback-toasts", "haptics-sound", "notifications", "live-activities-widgets", "camera-media", "ai-chat", "paywalls"]);
const elements = files.filter(f => !mobilePages.has(f.slice(0, -3))).map((f) => {
  const src = read(`elements/${f}`).split(/<!-- refs:start|## Where it is live on iOS/)[0];
  const lines = src.split(/^## Native$|^- \*\*App specifics/m)[0].split("\n");
  const title = lines[0].replace(/^#\s*/, "").replace(/\s*\((web|mobile)\)/, "").trim();
  const job = strip((src.match(/\*\*Job:\*\*\s*(.+)/) ?? [, ""])[1]);
  const twoPlusOne = plain((src.match(/\*\*2 \+ 1 here:\*\*\s*(.+)/) ?? [, ""])[1]);
  const reels = [...src.matchAll(/https:\/\/www\.instagram\.com\/reel\/[A-Za-z0-9_-]+\/?/g)].map((m) => m[0]);
  const ways = [];
  let says = false; // does the second column of this table tell what you see?
  for (const l of lines) {
    const cells = l.match(/^\|(.+)\|\s*$/)?.[1].split("|").map((c) => c.trim());
    if (cells && /^(Way|Element|Problem)$/i.test(cells[0])) says = /^What (happens|you see)$/i.test(cells[1] ?? "");
    if (!cells || /^[-: ]+$/.test(cells[0]) || /^(Way|Element|Problem)$/i.test(cells[0])) continue;
    const name = strip(cells[0]);
    if (!name) continue;
    const [head, ...rest] = name.replace(/\s*★/, "").split(/:\s/);
    ways.push({ name: head.replace(/\s*\([^)]*\)\.?\s*$/, "").replace(/\.$/, ""), desc: plain(rest.join(": ") || (says ? cells[1] : "")), star: name.includes("★"), seen: strip((says ? "" : cells[1]) ?? "") });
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

// The parts that are not lookups: the whole-site method, the kits, the finished builds.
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
  builds: list("builds", /^[a-z0-9-]+$/).filter((d) => existsSync(join(skill, "builds", d, "index.html"))).length,
};

const ways = elements.reduce((n, e) => n + e.ways.length, 0);
const stats = {
  elements: elements.length, ways, stars: elements.reduce((n, e) => n + e.ways.filter((w) => w.star).length, 0),
  styles: styles.length, families: new Set(styles.map((s) => s.family)).size, refs: refs.length,
  shaders: shaders.filter((f) => f.endsWith(".frag")).length, effects: effects.length,
  ...parts,
};

// The one drawing the page shows (the lake of "One job"): copied untouched to public/recipes/ and imported from there
// when it is needed, so it does not weigh on the first load.
const recipeSrc = join(skill, "techniques/recipes"), recipeOut = join(root, "public/recipes");
rmSync(recipeOut, { recursive: true, force: true });
const lake = JSON.parse(read("techniques/recipes/visuals.json")).find((v) => v.id === "day-lake");
for (const f of [...lake.files, lake.poster]) {
  mkdirSync(dirname(join(recipeOut, f)), { recursive: true });
  copyFileSync(join(recipeSrc, f), join(recipeOut, f));
}

mkdirSync(join(root, "src/data"), { recursive: true });
writeFileSync(join(root, "src/data/atlas.json"), JSON.stringify({ stats, elements, styles, refs, effects, inputs }, null, 1));
console.log("atlas.json:", JSON.stringify(stats));
if (!existsSync(join(root, "src/shaders/_common.glsl"))) throw new Error("missing _common.glsl");

// ---- the Mobile tab: the flows, the screens that were judged worth keeping, and the picked apps. The rest stays in the skill.
const nativeIndex = JSON.parse(read("native/index.json"));
const poster = (path) => { if (!existsSync(join(root, "public", path))) throw new Error("Missing poster: " + path); };
const flowOrder = ["f-night-berth", "f-post-a-card", "f-dawn-list", "f-off-the-wall"], place = (id) => (flowOrder.indexOf(id) + 1 || 99);
const flows = nativeIndex.flows.filter((f) => f.status !== "bad").sort((a, b) => place(a.id) - place(b.id))
  .map(({ id, name, job, feel, file, screens, states }) => ({ id, name, job, feel, file, screens, states }));
for (const f of flows) for (const s of [...f.screens, ...f.states]) { poster(`flows/${f.id}-${s.id}.webp`); poster(`covers/${f.id}-${s.id}.webp`); }
// Still in the skill, not on the website's shelf: a second screen with the same trick, or one with nothing drawn on it.
const OFF = ["n-drag-segments", "n-swipe-deck", "n-skeleton-swap", "n-chart-scrub", "n-island-toast", "n-hold-to-send", "n-pull-sunrise", "n-tab-shrink", "n-card-expand", "n-peek-carousel", "n-swipe-actions", "n-drag-reorder", "n-code-cells", "n-pay-button", "n-harbour-tide"];
const demos = nativeIndex.entries.filter((d) => ["loved", "good"].includes(d.status) && !OFF.includes(d.id))
  .map(({ id, name, element, feel, file, status }) => ({ id, name, element, feel, file, star: status === "loved" }));
for (const d of demos) { poster(`previews/${d.id}.webp`); poster(`covers/${d.id}.webp`); }
const appRefs = allRefs.filter((r) => r.kind === "app" && (!r.status || ["loved", "good"].includes(r.status)));
// counted in the page the sentence links to
const notedApps = new Set(read("mobile/apps.md").match(/apps\.apple\.com\/[^\s)]*?id\d+/g).map((u) => u.match(/id\d+/)[0])).size;
const apps = appRefs.filter((r) => r.owner_mark).map((r) => ({ name: r.title, url: r.url }));
writeFileSync(join(root, "src/data/mobile.json"), JSON.stringify({ flows, demos, apps, total: { apps: notedApps } }, null, 1) + "\n");
