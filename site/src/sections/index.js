// Page order (owned by the lead). Builders edit their own section files, not this one.
import loader from "./loader.js";
import hero from "./hero.js";
import average from "./average.js";
import elements from "./elements.js";
import ways from "./ways.js";
import shaders from "./shaders.js";
import styles from "./styles.js";
import gradients from "./gradients.js";
import drawn from "./drawn.js";
import thinks from "./thinks.js";
import refs from "./refs.js";
import works from "./works.js";
import builds, { list as builtList } from "./builds.js";
import universe from "./universe.js";
import footer from "./footer.js";
export const sections = [loader, hero, average, elements, ways, shaders, styles, gradients, drawn, thinks, refs, works, ...(builtList.length ? [builds] : []), universe, footer];
