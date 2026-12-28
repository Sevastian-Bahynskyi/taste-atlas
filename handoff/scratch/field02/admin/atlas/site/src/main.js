import "./styles/fonts.css";
import "./styles/base.css";
import "./lib/scrub-data.js";
import { ScrollTrigger, lenis } from "./lib/motion.js";
import { warm, recipeNames, loadShaders } from "./lib/stage.js";
import atlas from "./data/atlas.json";
import { hero, later } from "./sections/index.js";
import { place, returnTo, watch } from "./lib/place.js";
import { page, nowWhole } from "./lib/whole.js";

// Effects the atlas turned down never reach the page: not listed, not counted, never compiled.
const keptShaders = new Set(atlas.effects.filter((e) => !e.rejected && e.shader).map((e) => e.shader));
const droppedShaders = new Set(atlas.effects.filter((e) => e.rejected && e.shader && !keptShaders.has(e.shader)).map((e) => e.shader));
atlas.effects = atlas.effects.filter((e) => !e.rejected);
atlas.stats.effects = atlas.effects.length;
atlas.stats.shaders -= droppedShaders.size;

// Each section builds its own DOM into a <section> and wires its own motion; order is the page order.
// The hero mounts now, while the other files arrive. Their sections mount one per frame once the opening has played (or as
// soon as someone touches the page), so the opening never waits on sections far down the page. A deep link or a return
// mounts everything as soon as it is here.
const app = document.getElementById("app"), linked = location.hash.length > 1;
const stand = (id) => { const el = document.createElement("section"); el.id = id; el.dataset.section = id; app.append(el); return el; };
const mount = (id, s, el) => { try { s.mount(el, atlas); } catch (err) { console.error(`section ${id}:`, err); } };
mount("hero", hero, stand("hero"));
const queue = later.map(([id, load]) => ({ id, el: stand(id), file: load().then((m) => m.default, (err) => console.error(`section ${id}:`, err)) }));
const shaders = loadShaders();

let fontsIn = false, rush = linked || !!place;
const settle = () => { if (page.isWhole && fontsIn) ScrollTrigger.refresh(); };
const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
const opened = new Promise((r) => {
  page.hurry = () => { rush = true; r(); };
  if (rush || window.__atlasOpened) r();
  else { addEventListener("atlas:opened", r, { once: true }); setTimeout(r, 4000); }
  for (const ev of ["wheel", "touchmove", "scroll"]) addEventListener(ev, r, { once: true, passive: true });
  for (const ev of ["pointerdown", "keydown"]) addEventListener(ev, page.hurry, { once: true, capture: true }); // a press may jump to any section
});
(async () => {
  await opened; await shaders;
  if (linked || place) await Promise.all(queue.map((q) => q.file)); // all at once: nothing may move under the place we go to
  for (const { id, el, file } of queue) { const s = await file; if (s) mount(id, s, el); if (!rush) await frame(); }
  nowWhole(); settle(); lenis.resize(); // the page just got its full height, and a jump may be waiting
  const to = linked ? document.querySelector(`[data-section="${CSS.escape(location.hash.slice(1))}"]`) : null;
  if (place) returnTo(place); else if (to) returnTo({ id: to.id, into: 0, h: to.offsetHeight }); else watch();
})();
document.fonts?.ready.then(() => { fontsIn = true; settle(); });

// Compile every recipe that can run while the page is idle after the intro.
setTimeout(() => shaders.then(() => warm(recipeNames.filter((n) => !droppedShaders.has(n)))), 3500);

// ?wear=<Style name> puts a style on at load (shareable looks, and the review sweep uses it).
const wearParam = new URLSearchParams(location.search).get("wear");
if (wearParam) import("./lib/skin.js").then(({ isSkinnable, wearStyle }) => { if (isSkinnable(wearParam)) setTimeout(() => wearStyle(wearParam), 1200); });
