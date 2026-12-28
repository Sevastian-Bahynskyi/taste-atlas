// node plans/tick.mjs 02.1 02.2 …   marks findings in audit.md as fixed (and tried again in a browser).
import { readFileSync, writeFileSync } from "node:fs";
const file = new URL("audit.md", import.meta.url); let text = readFileSync(file, "utf8"), n = 0;
for (const id of process.argv.slice(2)) {
  const next = text.replace(new RegExp(`^- \\[ \\] \\*\\*${id.replace(".", "\\.")} `, "m"), (m) => m.replace("[ ]", "[x]"));
  if (next === text) console.log("not open:", id); else n++;
  text = next;
}
writeFileSync(file, text);
console.log(`${n} ticked, ${(text.match(/^- \[x\] /gm) ?? []).length} of ${(text.match(/^- \[[ x]\] /gm) ?? []).length} done`);
