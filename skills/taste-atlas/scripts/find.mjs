import { readFileSync, readdirSync } from "node:fs";

const argv = process.argv.slice(2);
const app = argv.includes("--app"); // the React Native demos in native/ instead of the web library

// --draw searches only the drawn recipes: SVG, 3D scenes and shaders you mount on a page.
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
const drawn = JSON.parse(readFileSync(new URL("../techniques/recipes/visuals.json", import.meta.url), "utf8")).map(v => ({
  id: v.id, name: v.name, aliases: v.aliases || [], feel: v.see, tech: v.fits, element: "scenes", status: "good", live: [], page: "special.md",
}));
const entries = app ? native : [...load("../library/index.json"), ...drawn];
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

// special.md sorts the best pieces by what someone has to show, in ordinary words. A piece answers to its line and heading there.
const menu = new Map();
let heading = "";
for (const line of app ? [] : readFileSync(new URL("../special.md", import.meta.url), "utf8").split("\n")) {
  if (line.startsWith("## ")) heading = line;
  for (const [, id] of line.matchAll(/`([a-z0-9-]+)`/g)) menu.set(id, heading + " " + (line.startsWith("| ") ? line.split("|")[1] : ""));
}

// Small words say nothing about the piece; a few ordinary ones mean another.
const SMALL = new Set("a an and the my our of to in on for with that this some something show make want need website site page cool nice great wow one two three four five six seven eight nine ten".split(" "));
const MEANS = { shop: "products", store: "products", sell: "products", collection: "products", portfolio: "projects", bottle: "flavours", jar: "flavours", can: "flavours", drink: "flavours", sauce: "flavours", food: "dishes", menu: "dishes", team: "people", "3d": "object", photo: "photographs", image: "photographs", text: "words", headline: "words", map: "route", explain: "works", steps: "journey", landscape: "place", water: "lake" };
const strong = args.filter(word => !SMALL.has(word) && !/^\d+$/.test(word));
const starts = (text, word) => (" " + text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")).includes(" " + word.replace(/s$/, ""));

function match(entry) {
  const names = [entry.name, ...entry.aliases].map(s => s.toLowerCase());
  if (!query) return 1;
  if (entry.id === query || names.includes(query)) return 100;
  const title = [entry.id, ...names].join(" "), place = menu.get(entry.id) || "", text = [entry.feel, entry.tech, entry.element].join(" ");
  let score = title.includes(query) ? 10 : 0;
  for (const word of strong) {
    const also = MEANS[word] || MEANS[word.replace(/s$/, "")];
    score += starts(title, word) ? 4 : starts(place, word) || (also && starts(place, also)) ? 3 : starts(text, word) || (also && starts(title, also)) ? 1 : 0;
  }
  return score && score + (entry.status === "loved" ? 0.5 : 0) + (menu.has(entry.id) ? 0.4 : 0);
}

const matches = entries.filter(e => !element || e.element === element)
  .map(e => ({ e, score: match(e) })).filter(x => x.score)
  .sort((a, b) => b.score - a.score);
const exact = matches.filter(x => x.score === 100);
const candidates = exact.length ? exact : matches.filter(x => (app ? x.e.status !== "bad" : ["good", "loved"].includes(x.e.status)));

const groups = JSON.parse(readFileSync(new URL("../techniques/recipes/gallery.json", import.meta.url), "utf8"));
const recipe = !app && !element && groups.flatMap(group => group.items).find(item => item.shader && [item.id, item.name.toLowerCase(), item.shader].includes(query));
if (recipe) console.log(recipe.name + " (local recipe) · techniques/recipes/shaders/" + recipe.shader + ".frag · see techniques/README.md");
else if (!candidates.length) console.log("No match. Look through special.md by what you have to show, or " + page + ".");

// Up to six, from different sources first; every flow, because there are only a few.
const LIMIT = element === "flows" ? Infinity : 6;
const source = e => e.live[0] || e.source?.url;
const key = e => source(e)?.split(" ")[0] || e.id;
const first = candidates.filter(({ e }, i) => candidates.findIndex(x => key(x.e) === key(e)) === i);
for (const { e } of [...first, ...candidates.filter(x => !first.includes(x))].slice(0, LIMIT)) {
  if (e.status === "rejected") {
    console.log(e.id + " — rejected. Exclude from suggestions.");
    continue;
  }
  const action = ["good", "loved"].includes(e.status) ? e.status : e.status + " — preview and confirm first";
  const demo = e.app ? "native/" + e.file : e.demo ? "library/view.html?id=" + e.id : e.code ? "library/" + e.code : "";
  const detail = e.feel || e.tech || "";
  console.log([e.id + " (" + action + ")", e.name, detail.length > 150 ? detail.slice(0,147) + "…" : detail,
    source(e), demo, e.page || (e.element === "flows" ? "mobile/flows.md" : "elements/" + e.element + ".md")].filter(Boolean).join(" · "));
}
if (!app && candidates.some(x => x.e.demo || x.e.page)) console.log("Into your project: node take.mjs <id> <folder>");
const appCount = !app && element ? native.filter(e => e.element === element).length : 0;
if (appCount) console.log(appCount + " React Native demo" + (appCount > 1 ? "s" : "") + " for " + element + ": node find.mjs --app " + element);
