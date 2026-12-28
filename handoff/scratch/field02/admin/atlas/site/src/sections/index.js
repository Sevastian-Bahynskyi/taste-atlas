// The page: the hero, the sections of lib/page.js in its order, the footer. The hero comes with the first file, each section in its own.
import { SECTIONS } from "../lib/page.js";
import hero from "./hero.js";
const files = {
  average: () => import("./average.js"), builds: () => import("./builds.js"), elements: () => import("./elements.js"), ways: () => import("./ways.js"),
  shaders: () => import("./shaders.js"), styles: () => import("./styles.js"), thinks: () => import("./thinks.js"), refs: () => import("./refs.js"),
  works: () => import("./works.js"), universe: () => import("./universe.js"), footer: () => import("./footer.js"),
};
export { hero };
/** [id, a function that fetches the section] in page order; a section that phones do not get is never fetched there. */
export const later = [...SECTIONS.map(([id]) => id), "footer"].map((id) => [id, files[id]]);
