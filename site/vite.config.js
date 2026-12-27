import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sirv from "sirv";
import { defineConfig } from "vite";

// Pages copies these files at deploy time. Serve the originals locally, outside Vite's HTML fallback.
function serveExamples({ middlewares }) {
  const mount = (route, folder) => {
    const files = sirv(fileURLToPath(new URL(`../skills/taste-atlas/${folder}/`, import.meta.url)), { dev: true });
    middlewares.use(route, (req, res) => files(req, res));
  };
  for (const folder of ["builds", "kit", "techniques/recipes"]) mount(`/gallery/skills/taste-atlas/${folder}`, folder);
  mount("/recipes", "techniques/recipes");
}

const examples = { name: "atlas-examples", configureServer: serveExamples, configurePreviewServer: serveExamples };

/** Draws the ten grey letters of the first frame (index.html) from the same outlines the hero uses. */
const firstLetters = {
  name: "first-letters",
  transformIndexHtml(html) {
    if (!html.includes("<!--first-letters-->")) return html;
    const face = JSON.parse(readFileSync(new URL("./src/data/letters.json", import.meta.url), "utf8")).average;
    const tile = (l) => `<i><svg viewBox="0 0 ${face[l][0]} 1000"><path fill="#8b8b90" d="${face[l][1]}"/></svg></i>`;
    return html.replace("<!--first-letters-->", [..."TASTEATLAS"].map(tile).join(""));
  },
};

/** A stylesheet in <head> holds the first paint. After the first frame (the markup at the top of <body>) it holds only what follows. */
const stylesAfterFirstFrame = {
  name: "styles-after-first-frame", enforce: "post", apply: "build",
  transformIndexHtml: { order: "post", handler(html) {
    const links = html.match(/<link rel="stylesheet"[^>]*>/g) ?? [], at = '<main id="app">';
    if (!html.includes(at)) return html;
    for (const l of links) html = html.replace(l, "");
    return html.replace(at, links.join("") + at);
  } },
};

export default defineConfig({
  base: "./", // the site lives in a folder of its host
  plugins: [examples, firstLetters, stylesAfterFirstFrame],
  build: { target: "es2022", chunkSizeWarningLimit: 1000 },
});
