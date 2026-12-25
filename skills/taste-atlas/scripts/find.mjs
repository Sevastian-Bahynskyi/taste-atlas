import { readFileSync, readdirSync } from "node:fs";

const argv = process.argv.slice(2);
const app = argv.includes("--app"); // the React Native demos in native/ instead of the web library

// --draw searches the drawn recipes: SVG, 3D scenes and shaders you mount on a page. None is judged by the owner yet.
if (argv.includes("--draw")) {
  const words = argv.filter(a => a !== "--draw").join(" ").toLowerCase().split(/\s+/).filter(Boolean);
  const all = JSON.parse(readFileSync(new URL("../techniques/recipes/visuals.json", import.meta.url), "utf8"));
  const text = v => [v.id, v.kind, v.name, v.see, v.fits, ...(v.aliases || [])].join(" ").toLowerCase();
  const found = all.map(v => ({ v, hits: words.filter(w => text(v).includes(w)).length + words.filter(w => v.id.includes(w)).length }))
    .filter(x => x.hits || !words.length).sort((a, b) => b.hits - a.hits);
  if (!words.length) console.log(all.map(v => v.id + " (" + v.kind + ")").join(" · "));
  else if (!found.length) console.log("No drawn recipe matches. Draw your own: techniques/svg.md, techniques/scenes.md");
  else for (const { v } of found.slice(0, 3)) console.log([v.id + " (" + v.kind + ")", v.see, "Fits: " + v.fits, "techniques/recipes/" + v.files[0]].join(" · "));
  process.exit(0);
}

const nativeIndex = JSON.parse(readFileSync(new URL("../native/index.json", import.meta.url), "utf8"));
const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")).entries;
const flows = nativeIndex.flows.map(f => ({ ...f, element: "flows", feel: f.job + ". " + f.feel, deps: [...f.deps, ...[...f.screens, ...f.states].map(s => s.name)] }));
const native = [...flows, ...nativeIndex.entries].map(e => ({
  ...e, aliases: [], tech: e.deps.join(" ") + " " + e.when, live: [], app: true,
  status: { none: "not judged", unseen: "not judged" }[e.status] || e.status,
}));
const entries = app ? native : load("../library/index.json");
const elements = readdirSync(new URL("../elements/", import.meta.url))
  .filter(name => name.endsWith(".md") && name !== "README.md").map(name => name.slice(0, -3));
const args = argv.filter(a => a !== "--app").join(" ").trim().toLowerCase().split(/\s+/).filter(Boolean);
const appPages = new Map([
  ["live activity", "live-activities-widgets"], ["live activities", "live-activities-widgets"],
  ["widgets", "live-activities-widgets"], ["widget", "live-activities-widgets"],
  ["camera", "camera-media"], ["media", "camera-media"], ["ai chat", "ai-chat"], ["chat", "ai-chat"],
  ["haptics", "haptics-sound"], ["sound", "haptics-sound"], ["push notifications", "notifications"],
  ["app store page", "onboarding"], ["app-store-page", "onboarding"],
]);
const alias = app && appPages.get(args.join(" "));
if (alias) args.splice(0, args.length, alias);
if (app && args[0] === "flow") args[0] = "flows";
const element = elements.includes(args[0]) || (app && args[0] === "flows") ? args.shift() : null;
const query = args.join(" ");
const page = element === "flows" ? "mobile/flows.md" : element ? "elements/" + element + ".md" : "elements/README.md";
if (!query && !element) {
  console.error("node find.mjs [--app] [element] [English keywords, alias or id]\n" + elements.join(" "));
  process.exit(2);
}

function match(entry) {
  const names = [entry.name, ...entry.aliases].map(s => s.toLowerCase());
  if (!query) return 1;
  if (entry.id === query) return 6;
  if (names.includes(query)) return 5;
  const title = [entry.id, ...names].join(" ");
  if (title.includes(query)) return 4;
  if (args.every(word => title.includes(word))) return 3;
  const text = [title, entry.feel, entry.tech, entry.element].join(" ").toLowerCase();
  return args.every(word => text.includes(word)) ? 2 : 0;
}

const matches = entries.filter(e => !element || e.element === element)
  .map(e => ({ e, score: match(e) })).filter(x => x.score)
  .sort((a, b) => b.score - a.score);
const exact = matches.filter(x => x.score >= 5);
const candidates = exact.length ? exact : matches.filter(x => (app ? x.e.status !== "bad" : ["good", "loved"].includes(x.e.status)));
if (!candidates.length) {
  const groups = JSON.parse(readFileSync(new URL("../techniques/recipes/gallery.json", import.meta.url), "utf8"));
  const recipe = !element && groups.flatMap(group => group.items)
    .find(item => item.shader && [item.id, item.name.toLowerCase(), item.shader].includes(query));
  if (recipe) {
    console.log(recipe.name + " (local recipe) · techniques/recipes/shaders/" + recipe.shader + ".frag · see techniques/README.md");
  } else {
    console.log("No curated matches. Try " + page + " or a shorter English query.");
  }
}
const seen = new Set();
const source = e => e.live[0] || e.source?.url;
const selected = [];
for (const { e } of candidates) {
  const key = source(e)?.split(" ")[0] || e.id;
  if (!seen.has(key)) selected.push(e);
  seen.add(key);
  if (selected.length === 3) break;
}
for (const { e } of candidates) {
  if (selected.length === 3) break;
  if (!selected.includes(e)) selected.push(e);
}
if (element === "flows") selected.splice(0, 3, ...candidates.map(x => x.e)); // there are only a few: show every match
for (const e of selected) {
  if (e.status === "rejected") {
    console.log(e.id + " — rejected. Exclude from suggestions.");
    continue;
  }
  const action = ["good", "loved"].includes(e.status) ? e.status : e.status + " — preview and confirm first";
  const demo = e.app ? "native/" + e.file : e.demo ? "library/view.html?id=" + e.id : e.code ? "library/" + e.code : "";
  const detail = e.feel || e.tech || "";
  console.log([e.id + " (" + action + ")", e.name, detail.length > 150 ? detail.slice(0,147) + "…" : detail,
    source(e), demo, e.element === "flows" ? "mobile/flows.md" : "elements/" + e.element + ".md"].filter(Boolean).join(" · "));
}
const appCount = !app && element ? native.filter(e => e.element === element).length : 0;
if (appCount) console.log(appCount + " React Native demo" + (appCount > 1 ? "s" : "") + " for " + element + ": node find.mjs --app " + element);
