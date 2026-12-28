#!/usr/bin/env node
// Starts a site from the kit: copies the starter with only the kit parts its page type uses. Never overwrites a file.
//   node start.mjs <target-dir> [--type saas|portfolio|shop|editorial|event|docs] [--vite] [--all]
// --vite adds package.json and vite.config.js and puts static files in public/. --all copies every kit part.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = join(dirname(fileURLToPath(import.meta.url)), "../kit"), STARTER = join(KIT, "starter");
const args = process.argv.slice(2), flag = (name) => args.includes(`--${name}`);
const typeAt = args.indexOf("--type"), type = typeAt < 0 ? "saas" : args[typeAt + 1];
const target = args.find((arg, i) => !arg.startsWith("--") && !(typeAt >= 0 && i === typeAt + 1));
const types = readdirSync(join(STARTER, "types")).map((file) => file.replace(".html", ""));
if (!target || !types.includes(type)) {
  console.error(`node start.mjs <target-dir> [--type ${types.join("|")}] [--vite] [--all]`);
  process.exit(2);
}
const root = resolve(target), read = (...path) => readFileSync(join(...path), "utf8");

// what this page type needs, from the first line of its template
const main = read(STARTER, "types", `${type}.html`);
const wants = (key) => main.match(new RegExp(`${key}: ([^|]*?)\\s*(?:\\||-->)`))[1].trim();
const cssOrder = [...read(KIT, "css/kit.css").matchAll(/@import "(.+?)\.css"/g)].map((m) => m[1]);
const cssParts = flag("all") ? cssOrder : cssOrder.filter((part) => ["tokens", "reset", "base", "layout", "motion", "print", ...wants("css").split(" ")].includes(part));
const js = new Set();
const addJs = (name) => {                                   // and everything it imports
  if (js.has(name)) return;
  js.add(name);
  for (const [, other] of read(KIT, "js", `${name}.js`).matchAll(/^import .*?"\.\/(\w+)\.js"/gm)) addJs(other);
};
(flag("all") ? readdirSync(join(KIT, "js")).map((file) => file.replace(".js", "")) : ["kit", "env", ...wants("js").split(" ")]).forEach(addJs);

const nav = wants("nav").split(", ").map((item) => item.split(":"));
const files = new Map();
const statics = flag("vite") ? "public/" : "";
files.set("index.html", read(STARTER, "index.html")
  .replace("<!--NAV-->", nav.map(([id, text]) => `<a href="#${id}">${text}</a>`).join(""))
  .replace("<!--MENU-->", nav.map(([id, text], i) => `<li style="--i:${i}"><a href="#${id}">${text}</a></li>`).join("\n    "))
  .replace("<!--MAIN-->", main.split("\n").slice(1).join("\n").trim()));
for (const file of ["404.html", "og.html", "site.css", "site.js"]) files.set(file, read(STARTER, file));
for (const file of ["icon.svg", "robots.txt", "sitemap.xml", "site.webmanifest"]) files.set(statics + file, read(STARTER, file));
files.set("kit/kit.css", [`/* Taste Atlas kit, joined from: ${cssParts.join(", ")}. MIT. Change site.css, not this file. */`, read(KIT, "css/kit.css").match(/^@layer .*;$/m)[0], ...cssParts.map((part) => read(KIT, "css", `${part}.css`))].join("\n"));
for (const name of js) {
  let code = read(KIT, "js", `${name}.js`);
  if (name === "kit") code = code.split("\n").filter((line) => { const part = line.match(/^  ".*": "(\w+)",$/); return !part || js.has(part[1]); }).join("\n");
  files.set(`kit/js/${name}.js`, code);
}
if (flag("vite")) {
  files.set("package.json", JSON.stringify({ name: root.split(/[\\/]/).pop().toLowerCase().replace(/[^a-z0-9-]+/g, "-"), private: true, type: "module", scripts: { dev: "vite", build: "vite build", preview: "vite preview" }, devDependencies: { vite: "^8.0.0" } }, null, 2) + "\n");
  files.set("vite.config.js", 'export default { build: { rollupOptions: { input: ["index.html", "404.html"] } } };\n');
}

const kept = [];
for (const [path, content] of files) {
  const to = join(root, path);
  if (existsSync(to)) { kept.push(path); continue; }
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, content);
}
const where = relative(process.cwd(), root) || ".";
console.log(`${type}: ${files.size - kept.length} files in ${where} (css: ${cssParts.length} parts, js: ${js.size} modules).`);
if (kept.length) console.log(`Already there, left alone: ${kept.join(", ")}`);
console.log(flag("vite") ? `Next: cd ${where} && npm install && npm run dev` : `Next: python3 -m http.server --bind 127.0.0.1 -d ${where} 5173`);
console.log("Then: twelve tokens in site.css, the TODOs, and step 8 of make.md before launch.");
