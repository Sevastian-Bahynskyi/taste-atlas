#!/usr/bin/env node
// App checks on the iOS Simulator. No dependencies (Node 18+, Xcode). The app must already be open on the screen to check.
//   node verify-native.mjs shoot [--device <udid>] [--out <dir>] [--name <label>]
// Captures the current screen in light, dark and the largest accessibility text size, then restores the simulator.
// With the agent-device CLI installed it also lists touch targets smaller than 44 × 44 pt (exit 1 if any).
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
if (args[0] !== "shoot") {
  console.error("node verify-native.mjs shoot [--device <udid>] [--out <dir>] [--name <label>]");
  process.exit(2);
}
const sh = (cmd, a, quiet) => execFileSync(cmd, a, { encoding: "utf8", stdio: quiet ? ["ignore", "pipe", "ignore"] : ["ignore", "pipe", "inherit"] }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let device = opt("device");
if (!device) {
  const booted = Object.values(JSON.parse(sh("xcrun", ["simctl", "list", "devices", "booted", "-j"])).devices).flat();
  if (!booted.length) { console.error("No booted simulator. Boot one and open the app first."); process.exit(2); }
  device = booted[0].udid;
  if (booted.length > 1) console.log(`${booted.length} simulators booted; using ${booted[0].name} (${device}). Pass --device to choose.`);
}
const out = resolve(opt("out", "verify-native"));
const name = opt("name", "screen");
mkdirSync(out, { recursive: true });

const read = (what) => { try { return sh("xcrun", ["simctl", "ui", device, what], true).split(/\s+/).pop(); } catch { return null; } };
const set = (what, v) => sh("xcrun", ["simctl", "ui", device, what, v]);
const shot = (label) => { const p = join(out, `${name}-${label}.png`); sh("xcrun", ["simctl", "io", device, "screenshot", p], true); return p; };

const appearance = read("appearance") || "light";
const size = read("content_size") || "large";
const files = [];
try {
  set("appearance", "light"); set("content_size", "large"); await sleep(1200);
  files.push(shot("light"));
  set("appearance", "dark"); await sleep(1200);
  files.push(shot("dark"));
  set("appearance", "light"); set("content_size", "accessibility-extra-extra-extra-large"); await sleep(2300);
  files.push(shot("text-xxxl"));
  set("appearance", "dark"); await sleep(1200);
  files.push(shot("text-xxxl-dark"));
} finally {
  set("appearance", appearance); set("content_size", size); await sleep(1200);
}
console.log("Screenshots (inspect each: clipped or overlapping text, contrast in dark, layout at the largest text):\n  " + files.join("\n  "));
console.log("React Native applies a new text size on the next render: if the text-xxxl shot looks unchanged, reopen the screen and run again.");

// touch targets, from the accessibility tree
let small = [];
try {
  await sleep(1200);
  const snap = JSON.parse(sh("agent-device", ["snapshot", "-i", "--json", "--udid", device], true));
  const tappable = /^(Button|Link|Switch|Toggle|TextField|SecureTextField|SearchField|Cell|Slider|SegmentedControl|Tab|Stepper)$/;
  small = (snap.data?.nodes || []).filter((n) => n.rect && n.hittable !== false && tappable.test(n.type) && n.identifier !== "BackButton"
    && (n.rect.width < 44 || n.rect.height < 44) && n.rect.width > 0);
  console.log(small.length
    ? `${small.length} touch target(s) under 44 × 44 pt (add hitSlop or padding):\n  ` + small.slice(0, 12).map((n) => `${n.type} "${(n.label || "").slice(0, 40)}" ${Math.round(n.rect.width)}×${Math.round(n.rect.height)} at ${Math.round(n.rect.x)},${Math.round(n.rect.y)}`).join("\n  ")
    : "Touch targets: none under 44 × 44 pt among the controls the accessibility tree exposes.");
} catch {
  console.log("Touch targets: skipped (install the agent-device CLI to check them).");
}
console.log("Not checked here: haptics, gesture feel and frame rate (use a device), VoiceOver order, Android. Say what you tested.");
process.exit(small.length ? 1 : 0);
