import { readFileSync } from "node:fs";
import { basename } from "node:path";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("node review.mjs <UI source files...>");
  process.exit(2);
}

const patterns = [
  ["side stripe", /border(?:-(?:left|right|inline-(?:start|end))(?:-width)?|(?:Left|Right|Start|End)Width)\s*:\s*['"]?(?:[2-9]|\d{2,}|0?\.\d+rem|var\()|\bborder-[lrse]-(?:[2-9]|\[)|\binset\s+-?[2-9]\d*(?:px|rem)\s+0/i],
  ["status dot", /(?:status|live|online|state|pulse|ping)[-_ ]?(?:dot|beacon|indicator)|\banimate-ping\b|[●🟢🔴🟡🔵🟠🟣]/i],
  ["round marker", /\brounded-full\b|border(?:-radius|Radius)\s*:\s*['"]?(?:50%|999|[2-8]\b)/],
];
let findings = 0;
for (const file of files) {
  let lines;
  try { lines = readFileSync(file, "utf8").split(/\r?\n/); }
  catch {
    console.error("Cannot read " + basename(file));
    process.exitCode = 2;
    continue;
  }
  for (const [i, line] of lines.entries()) {
    for (const [kind, pattern] of patterns) {
      if (!pattern.test(line)) continue;
      if (kind === "round marker") {
        const nearby = lines.slice(Math.max(0, i - 3), i + 4).join(" ");
        if (!/\b(?:size|[hw])-(?:[1-3](?:\.5)?\b|\[)|\b(?:width|height|inline-size)\s*:\s*['"]?(?:[3-9]|1[0-6])(?:px\b|\b)/i.test(nearby)) continue;
      }
      if (++findings <= 12) console.log(basename(file) + ":" + (i + 1) + " review " + kind);
    }
  }
}
console.log(findings + " source hints. Confirm in context. Keep meaningful data marks.");
