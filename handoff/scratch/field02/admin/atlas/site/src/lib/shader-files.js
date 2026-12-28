// Every shader as text, about half of all the code here. It is its own file so that the first screen does not wait for it.
export { default as common } from "../shaders/_common.glsl?raw";
export const recipes = import.meta.glob("../shaders/*.frag", { query: "?raw", import: "default", eager: true });
// The site's own shaders (not atlas recipes, so they stay out of recipeNames and survive `npm run data`).
export const siteShaders = import.meta.glob("../shaders-site/*.frag", { query: "?raw", import: "default", eager: true });
