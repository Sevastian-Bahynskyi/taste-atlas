// Turns the app into plain files a website can show in a frame: node export-web.mjs <target folder>
// Uses the lab's installed packages (native-lab/node_modules) and a throwaway project, so the app itself needs no config files.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const app = dirname(fileURLToPath(import.meta.url)), native = resolve(app, "../..");
const lab = resolve(native, "../../../native-lab"), out = resolve(process.argv[2] ?? join(native, "../builds/havelod/app"));
const dir = mkdtempSync(join(tmpdir(), "havelod-"));
const { version, dependencies } = JSON.parse(readFileSync(join(lab, "package.json"), "utf8"));
writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "havelod-web", version, main: "index.js", dependencies }));
writeFileSync(join(dir, "app.json"), JSON.stringify({ expo: { name: "Havelod", slug: "havelod", platforms: ["web"], web: { bundler: "metro", output: "single" } } }));
writeFileSync(join(dir, "index.js"), `import ${JSON.stringify(join(app, "web.tsx"))};\n`);
writeFileSync(join(dir, "metro.config.js"), `const c = require("expo/metro-config").getDefaultConfig(__dirname);
c.watchFolders = [${JSON.stringify(native)}, ${JSON.stringify(join(lab, "node_modules"))}];
c.resolver.nodeModulesPaths = [${JSON.stringify(join(lab, "node_modules"))}];
module.exports = c;\n`);
symlinkSync(join(lab, "node_modules"), join(dir, "node_modules"));
execFileSync("npx", ["expo", "export", "--platform", "web", "--output-dir", "dist"], { cwd: dir, stdio: "inherit", env: { ...process.env, CI: "1", EXPO_NO_TELEMETRY: "1" } });

// Fixed names and relative addresses, so the files work from any folder of any site.
const all = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? all(join(d, f)) : [join(d, f)]));
const files = all(join(dir, "dist"));
let js = readFileSync(files.find((f) => extname(f) === ".js"), "utf8");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of files.filter((f) => /\.(ttf|woff2?|webp)$/.test(f))) {
  const name = f.split("/").pop().replace(/\.[0-9a-f]{32}(?=\.)/, "");
  const served = f.slice(join(dir, "dist").length);
  if (!js.includes(served)) continue;
  js = js.replaceAll(served, `./${name}`);
  cpSync(f, join(out, name));
}
// The icon font has 3,000 symbols and the app shows five. With fonttools installed (pip install fonttools) it shrinks to 2 KB.
const icons = join(out, "MaterialSymbols_400Regular.ttf");
try { execFileSync("pyftsubset", [icons, "--unicodes=e145,e5c4,e5cd,e5cc,e5ca", `--output-file=${icons}.small`]); renameSync(`${icons}.small`, icons); } catch { console.warn("fonttools not found: the icon font stays whole"); }
writeFileSync(join(out, "app.js"), js);
writeFileSync(join(out, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex"><title>Havelod, the app</title>
<!-- Written by native/apps/havelod/export-web.mjs. Edit the app, not this. -->
<style>html,body,#root{height:100%;margin:0}#root{display:flex}body{overflow:hidden;background:#6fb62c;overscroll-behavior:contain}</style></head><body><div id="root"></div><script src="./app.js" defer></script></body></html>\n`);
rmSync(dir, { recursive: true, force: true });

// The website's own garden plays by the app's rules: model.ts and seed.ts as one plain module.
const entry = join(app, "model.entry.ts");
writeFileSync(entry, `export * from "./model";\nexport * from "./seed";\n`);
try { execFileSync("bun", ["build", entry, "--format=esm", "--target=browser", `--outfile=${join(out, "../js/model.js")}`], { stdio: "inherit" }); } finally { rmSync(entry); }
writeFileSync(join(out, "../js/model.js"), `// Written by native/apps/havelod/export-web.mjs from model.ts and seed.ts. Edit those, not this.\n${readFileSync(join(out, "../js/model.js"), "utf8")}`);
for (const f of readdirSync(out)) console.log(f, Math.round(statSync(join(out, f)).size / 1024) + " KB");
