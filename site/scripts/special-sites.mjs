import { cpSync, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("../", import.meta.url));
const out = join(site, "public/special-sites");
const entries = JSON.parse(readFileSync(join(site, "src/data/builds.json"), "utf8"));
const slugs = new Set();
for (const { slug } of entries) {
  if (!/^[a-z0-9-]+$/.test(slug) || slugs.has(slug)) throw new Error("Invalid or duplicate door");
  slugs.add(slug);
}
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
copyFileSync(join(site, "../skills/taste-atlas/builds/way-back.js"), join(out, "way-back.js"));
for (const slug of slugs) {
  const src = join(site, "../special-sites", slug);
  const target = join(out, slug);
  cpSync(src, target, {
    recursive: true,
    filter: path => !["source", "brief.md", ".DS_Store"].includes(basename(path)),
  });
  const page = join(target, "index.html");
  const html = readFileSync(page, "utf8");
  if (!/<\/head>/i.test(html)) throw new Error(`Missing document head for ${slug}`);
  writeFileSync(page, html.replace(/<\/head>/i, '<script defer src="../way-back.js"></script></head>'));
}
