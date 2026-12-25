// The page: the hero, the sections of lib/page.js in its order, the footer.
import { SECTIONS } from "../lib/page.js";
import hero from "./hero.js";
import average from "./average.js";
import builds from "./builds.js";
import elements from "./elements.js";
import ways from "./ways.js";
import shaders from "./shaders.js";
import styles from "./styles.js";
import gradients from "./gradients.js";
import thinks from "./thinks.js";
import refs from "./refs.js";
import works from "./works.js";
import universe from "./universe.js";
import footer from "./footer.js";
const all = { average, builds, elements, ways, shaders, styles, gradients, thinks, refs, works, universe };
export const sections = [hero, ...SECTIONS.map(([id]) => all[id]), footer];
