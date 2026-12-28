#!/usr/bin/env node
// Takes one running piece out of the atlas into your project, with everything it needs, and prints how to mount it.
//   node take.mjs <id> <folder>        a library piece (r4-sphere-index), a scene or drawing (ridge-flight), a gallery
//                                      (curved-wall) or a shader (caustics). The files land in <folder>/<id>/
//   node take.mjs <id>                 only says what it is and what it needs
// The copy is yours: change its words, colours, speed and size. Pieces show painted stand-ins until you pass `pictures`.
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RECIPES = join(SKILL, "techniques/recipes");
const json = (path) => JSON.parse(readFileSync(join(SKILL, path), "utf8"));
const [id, into] = process.argv.slice(2);
if (!id) { console.error("node take.mjs <id> [folder]   (ids: special.md, or node find.mjs <words>)"); process.exit(2); }

const piece = library() || drawing() || gallery() || shader();
if (!piece) { console.error(`Nothing runnable called "${id}". Ids are in special.md; or search: node find.mjs <words>`); process.exit(1); }
console.log(`${id}: ${piece.what}`);
if (!into) { console.log(`Files: ${piece.files.map((f) => relative(SKILL, f)).join(", ")}\n\n${piece.use}`); process.exit(0); }
const out = resolve(into, id);
if (existsSync(out)) { console.error(`${out} exists already: it may hold your changes, so nothing was copied.`); process.exit(1); }
for (const f of piece.files) { const to = join(out, relative(piece.root, f)); mkdirSync(dirname(to), { recursive: true }); cpSync(f, to); }
console.log(`Copied ${piece.files.length} files to ${out}\n\n${piece.use}`);

// A module and what it imports or links beside it.
function withImports(file, seen = new Set()) {
  if (seen.has(file) || !existsSync(file)) return seen;
  seen.add(file);
  if (file.endsWith(".js")) for (const [, path] of readFileSync(file, "utf8").replace(/^\s*\/\/.*$/gm, "").matchAll(/(?:from |import |import\(|new URL\()\s*["'](\.[^"']+)["']/g)) withImports(resolve(dirname(file), path), seen);
  return seen;
}

function library() {
  const e = json("library/index.json").entries.find((x) => x.id === id);
  if (!e) return null;
  const demo = e.demo || json("library/index.json").entries.find((x) => x.id === e.rebuilt_as?.[0])?.demo;
  if (!demo) { console.error(`${id} has no code here${e.live?.length ? ". See it at " + e.live[0] : "."}`); process.exit(1); }
  const root = join(SKILL, "library"), files = [...withImports(join(root, demo))], code = files.map((f) => f.endsWith(".js") ? readFileSync(f, "utf8") : "");
  const own = /api\.photo|\.(cv|img)\(api/.test(code[0]) || files.some((f) => f.endsWith("_align.js"));
  const scrolls = code[0].includes("scrollArea") || /S3\.(pin|scroll)/.test(code[0]);
  const opts = [own && `pictures: ["a.jpg", "b.jpg", …]`, scrolls && "track: section"].filter(Boolean).join(", ");
  return { what: `${e.name}. ${e.feel || ""}`, root, files, use: `  import { mount } from "./${id}/${demo}";
  const piece = await mount(stage${opts && `, { ${opts} }`});   // stage needs a size; piece.destroy() ends it

${own ? "It shows your own pictures when you pass them." : "Its pictures or shapes are drawn in the file: replace that drawing with your own."}${scrolls ? `
The page's scroll drives it through \`section\`: section { height: 400vh } and inside it stage { position: sticky; top: 0; height: 100svh }. Without \`track\` it scrolls inside its own box.` : ""}
It draws itself as large as its box allows (\`zoom\` sets the scale by hand). Its words, colours and speed are in the file: change them to your subject.${e.libs?.length ? `
Loads ${e.libs.join(", ")} from a CDN (runtime.js, top); point that at your own copy if the project bundles.` : ""}` };
}

function drawing() {
  const v = json("techniques/recipes/visuals.json").find((x) => x.id === id);
  return v && { what: `${v.see} Fits: ${v.fits}`, root: RECIPES, files: [...v.files, v.poster].map((f) => join(RECIPES, f)), use: `  import { mount } from "./${id}/${v.files[0]}";
  const piece = await mount(stage, { by: "scroll", track: section });   // or by: "time"; piece.seek(0.5), piece.destroy()

Paint ${v.poster} behind it first. Options and colours are at the top of the file.` };
}

function gallery() {
  const file = join(RECIPES, "galleries", id + ".js");
  if (!existsSync(file)) return null;
  const files = [file, join(RECIPES, "galleries/galleries.css"), join(RECIPES, "galleries/release-velocity.js")];
  return { what: "a gallery for real pictures, no libraries", root: join(RECIPES, "galleries"), files, use: `Load release-velocity.js, then ${id}.js as plain scripts, and galleries.css. The call and its options are in the comment at the top of ${id}.js.` };
}

function shader() {
  const file = join(RECIPES, "shaders", id + ".frag");
  if (!existsSync(file)) return null;
  const kind = json("techniques/recipes/inputs.json").shaders[id]?.kind || "generator";
  return { what: `a ${kind} shader`, root: RECIPES, files: [file, join(RECIPES, "shaders/_common.glsl"), join(RECIPES, "fx-runner.js")], use: `  import { ${kind === "transition" ? "mountTransition" : "mountShader"} } from "./${id}/fx-runner.js";
  const read = (f) => fetch(f).then((r) => r.text()), code = await read("${id}/shaders/_common.glsl") + await read("${id}/shaders/${basename(file)}");
  const fx = ${kind === "transition" ? "mountTransition(el, code, { from: imageA, to: imageB });   // fx.seek(0.4), fx.play()" : kind === "generator" ? "mountShader(el, code, { pointer: true });" : "mountShader(el, code, { texture: image });   // it works on a picture: give it one"}

Its numbers (colours, speed, scale) are at the top of the .frag. fx.dispose() ends it.` };
}
