import "./styles/fonts.css";
import "./styles/base.css";
import "./lib/scrub-data.js";
import { ScrollTrigger } from "./lib/motion.js";
import { warm, recipeNames } from "./lib/stage.js";
import atlas from "./data/atlas.json";
import { sections } from "./sections/index.js";

// Effects the atlas turned down never reach the page: not listed, not counted, never compiled.
const keptShaders = new Set(atlas.effects.filter((e) => !e.rejected && e.shader).map((e) => e.shader));
const droppedShaders = new Set(atlas.effects.filter((e) => e.rejected && e.shader && !keptShaders.has(e.shader)).map((e) => e.shader));
atlas.effects = atlas.effects.filter((e) => !e.rejected);
atlas.stats.effects = atlas.effects.length;
atlas.stats.shaders -= droppedShaders.size;

const app = document.getElementById("app");
// Each section builds its own DOM into a <section> and wires its own motion; order is the page order.
// The first screens mount now; the rest mount one per frame behind the loader, so the first paint and the
// loader's own motion never wait on sections far down the page. A deep link mounts everything at once.
const EAGER = location.hash.length > 1 ? Infinity : 3; // loader, hero, average
const mount = (s, el) => { try { s.mount(el, atlas); } catch (err) { console.error(`section ${s.id}:`, err); } };
const later = [];
sections.forEach((s, i) => {
  const el = document.createElement(s.tag ?? "section");
  el.id = s.id; el.dataset.section = s.id;
  app.append(el);
  if (i < EAGER) mount(s, el); else later.push([s, el]);
});
let fontsIn = false;
const settle = () => { if (!later.length && fontsIn) ScrollTrigger.refresh(); };
const next = () => {
  const job = later.shift();
  if (job) { mount(...job); requestAnimationFrame(() => setTimeout(next, 0)); }
  else settle();
};
if (later.length) requestAnimationFrame(() => setTimeout(next, 0));
document.fonts?.ready.then(() => { fontsIn = true; settle(); });

// Compile every recipe that can run while the page is idle after the intro.
setTimeout(() => warm(recipeNames.filter((n) => !droppedShaders.has(n))), 3500);

// ?wear=<Style name> puts a style on at load (shareable looks, and the review sweep uses it).
const wearParam = new URLSearchParams(location.search).get("wear");
if (wearParam) import("./lib/skin.js").then(({ isSkinnable, wearStyle }) => { if (isSkinnable(wearParam)) setTimeout(() => wearStyle(wearParam), 1200); });
