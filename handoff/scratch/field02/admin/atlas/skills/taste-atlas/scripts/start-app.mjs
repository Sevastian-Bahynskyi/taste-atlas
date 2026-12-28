#!/usr/bin/env node
// Copies the native kit (native/kit) into an existing Expo app. Never overwrites: it stops if the target folder exists.
//   node start-app.mjs <app dir> [--theme regatta|buoy|logbook] [--example] [--to src/kit]
// Without --theme all three themes are copied, so you can compare them on your own screen and delete two.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = join(dirname(fileURLToPath(import.meta.url)), "../native/kit");
const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const flag = (name) => { const i = args.indexOf(name); if (i >= 0) args.splice(i, 1); return i >= 0; };
const stop = (message) => { console.error(message); process.exit(1); };

const theme = option("--theme"), to = option("--to"), example = flag("--example");
const app = args[0] && resolve(args[0]);
if (!app) stop("node start-app.mjs <app dir> [--theme regatta|buoy|logbook] [--example] [--to src/kit]");
const manifest = join(app, "package.json");
if (!existsSync(manifest)) stop(`No package.json in ${app}. Create the app first: npx create-expo-app@latest`);
const pkg = JSON.parse(readFileSync(manifest, "utf8"));
const installed = { ...pkg.dependencies, ...pkg.devDependencies };
if (!installed.expo) stop(`${app} does not depend on expo`);

const themes = readdirSync(join(KIT, "themes")).map((f) => basename(f, ".ts"));
if (theme && !themes.includes(theme)) stop(`No theme "${theme}". Choose one of: ${themes.join(", ")}`);
const target = join(app, to ?? (existsSync(join(app, "src")) ? "src/kit" : "kit"));
if (existsSync(target)) stop(`${target} exists. Move it away or pass --to <folder>; nothing was changed`);

// With one theme, take only the font files that theme names.
const wanted = theme ? [...readFileSync(join(KIT, "themes", `${theme}.ts`), "utf8").matchAll(/fonts\/([\w-]+\.ttf)/g)].map((m) => m[1]) : null;
mkdirSync(target, { recursive: true });
cpSync(KIT, target, {
  recursive: true,
  filter: (path) => {
    const [top, file] = relative(KIT, path).split(/[\\/]/);
    if (top === "README.md" || (top === "example" && !example)) return false;
    if (top === "themes" && file && theme) return file === `${theme}.ts`;
    if (top === "fonts" && file?.endsWith(".ttf") && wanted) return wanted.includes(file);
    return true;
  },
});

const needs = ["expo-font", "expo-haptics", "expo-symbols", "react-native-gesture-handler", "react-native-reanimated", "react-native-safe-area-context", "react-native-svg", "react-native-worklets"];
const missing = needs.filter((name) => !installed[name]);
const name = theme ?? "regatta";
console.log(`Copied the kit to ${relative(process.cwd(), target) || target}\n`);
if (missing.length) console.log(`1. npx expo install ${missing.join(" ")}\n`);
console.log(`${missing.length ? 2 : 1}. In the root layout, inside GestureHandlerRootView:

  import { ThemeProvider, ToastProvider } from "@/kit";      // or a relative path
  import { ${name} } from "@/kit/themes/${name}";

  <ThemeProvider spec={${name}}><ToastProvider><Stack /></ToastProvider></ThemeProvider>

Then edit themes/${name}.ts: that one file is the look. How to re-theme and what to take from the system instead: ${join(KIT, "README.md")}`);
