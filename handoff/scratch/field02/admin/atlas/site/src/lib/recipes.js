// The skill's drawings and scenes, served as they are from recipes/ (scripts/data.mjs copies them there).
export const recipeUrl = (file) => new URL("recipes/" + file, document.baseURI).href;
export const recipe = (file) => import(/* @vite-ignore */ recipeUrl(file));

const FONTS = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..800&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&display=swap";
/** The two families the recipes letter with, asked for once and only when one of them is near. */
export function recipeFonts() {
  if (document.querySelector("link[data-recipes]")) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS; l.dataset.recipes = ""; document.head.append(l);
}
