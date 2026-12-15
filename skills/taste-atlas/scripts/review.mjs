import { readFileSync } from "node:fs";
import { basename } from "node:path";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("node review.mjs <UI source files...>");
  process.exit(2);
}

const patterns = [
  ["side stripe", /border(?:-(?:left|right|inline-(?:start|end))(?:-width)?|(?:Left|Right|Start|End)Width)\s*:\s*['"]?(?:[2-9]|\d{2,}|0?\.\d+rem|var\()|\bborder-[lrse]-(?:[2-9]|\[)|\binset\s+-?[2-9]\d*(?:px|rem)\s+0/i],
  ["status dot", /(?:status|live|online|state|pulse|ping)[-_ ]?(?:dot|beacon|indicator)|\banimate-ping\b|[●🟢🔴🟡🔵🟠🟣]/iu],
  ["round marker", /\brounded-full\b|border(?:-radius|Radius)\s*:\s*['"]?(?:50%|999|[2-8]\b)/],
];
// React Native hints: only for files that import from "react-native"; each kind once per file (see ../mobile/slop.md).
const native = [
  ["expo starter leftover", /\b(?:ParallaxScrollView|HelloWave|ThemedText|ThemedView)\b/],
  ["TouchableOpacity fade (use a pressed style or PressableScale)", /\bTouchableOpacity\b/],
  ["Alert.alert (destructive confirmations only)", /\bAlert\.alert\s*\(/],
  ["allowFontScaling false", /allowFontScaling\s*(?:=\s*\{\s*false\s*\}|:\s*false)/],
  ["magic top inset (use safe-area insets)", /\bpadding(?:Top|Vertical)\s*:\s*(?:[4-6]\d)\b|StatusBar\.currentHeight/],
  ["useNativeDriver false", /useNativeDriver\s*:\s*false/],
  ["runOnJS (removed in Reanimated 4: scheduleOnRN)", /\brunOnJS\b/],
  ["indigo accent", /#(?:6366F1|7C3AED|8B5CF6)\b/i],
  ["emoji as icon", /<Text\b[^>]*>\s*\p{Extended_Pictographic}|\bicon\s*[:=]\s*\{?\s*['"]\p{Extended_Pictographic}/u],
  ["back gesture disabled", /gestureEnabled\s*:\s*false/],
];
const PERMISSION = /\brequest\w*Permissions?(?:Async)?\s*\(/;
let findings = 0;
const report = (file, line, kind) => { if (++findings <= 12) console.log(basename(file) + ":" + line + " review " + kind); };

for (const file of files) {
  let text;
  try { text = readFileSync(file, "utf8"); }
  catch {
    console.error("Cannot read " + basename(file));
    process.exitCode = 2;
    continue;
  }
  const lines = text.split(/\r?\n/);
  for (const [i, line] of lines.entries()) {
    for (const [kind, pattern] of patterns) {
      if (!pattern.test(line)) continue;
      if (kind === "round marker") {
        const nearby = lines.slice(Math.max(0, i - 3), i + 4).join(" ");
        if (!/\b(?:size|[hw])-(?:[1-3](?:\.5)?\b|\[)|\b(?:width|height|inline-size)\s*:\s*['"]?(?:[3-9]|1[0-6])(?:px\b|\b)/i.test(nearby)) continue;
      }
      report(file, i + 1, kind);
    }
  }
  if (!/from\s*['"]react-native['"]/.test(text)) continue;
  const seen = new Set();
  const once = (line, kind) => { if (!seen.has(kind)) { seen.add(kind); report(file, line, kind); } };
  for (const m of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]react-native['"]/g)) {
    const at = m[1].search(/\bSafeAreaView\b/);
    if (at >= 0) once(text.slice(0, m.index + m[0].indexOf("{") + 1 + at).split("\n").length, "SafeAreaView from react-native (use react-native-safe-area-context)");
  }
  const rootLayout = /_layout\.[jt]sx?$/.test(file);
  for (const [i, line] of lines.entries()) {
    if (/^\s*(?:import\b|\/\/|\*)/.test(line)) continue;
    for (const [kind, pattern] of native) if (pattern.test(line) && !(kind === "emoji as icon" && patterns[1][1].test(line))) once(i + 1, kind);
    if (PERMISSION.test(line)) {
      const before = lines.slice(Math.max(0, i - 8), i + 1).join("\n"), after = lines.slice(i, i + 12).join("\n");
      if (rootLayout || (/useEffect\s*\(/.test(before) && /\}\s*,\s*\[\s*\]\s*\)/.test(after))) once(i + 1, "permission asked at launch (ask at the moment of intent)");
    }
  }
}
console.log(findings + " source hints. Confirm in context. Keep meaningful data marks.");
