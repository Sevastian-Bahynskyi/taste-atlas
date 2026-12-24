import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// One self-contained HTML file: the page is hosted where it cannot fetch anything but Google Fonts.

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

/** The inlined script and styles weigh megabytes; in <head> they would hold the first paint until the last byte.
    At the end of <body> the first frame shows as soon as its own few kilobytes are here. */
const inlineLast = {
  name: "inline-last", enforce: "post", apply: "build",
  generateBundle: { order: "post", handler(_, bundle) {
    for (const f of Object.values(bundle)) {
      if (!f.fileName.endsWith(".html")) continue;
      const html = String(f.source), a = html.indexOf('<script type="module" crossorigin>'), style = html.indexOf('<style rel="stylesheet" crossorigin>'), end = html.lastIndexOf("</head>");
      if (a < 0 || style < a || end < style) { this.warn(`${f.fileName}: nothing moved`); continue; }
      const body = html.lastIndexOf("</body>");
      f.source = html.slice(0, a) + html.slice(end, body) + html.slice(style, end) + html.slice(a, style) + html.slice(body);
    }
  } },
};

export default defineConfig({
  plugins: [firstLetters, viteSingleFile(), inlineLast],
  build: { target: "es2022", assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 4000 },
});
