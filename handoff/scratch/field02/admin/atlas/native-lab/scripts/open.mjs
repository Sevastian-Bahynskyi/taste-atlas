// node scripts/open.mjs <demo id>: the running lab navigates to that demo (through Fast Refresh). No id resets it.
import { writeFileSync } from "node:fs";
const id = process.argv[2] ?? "";
writeFileSync(new URL("../src/open.ts", import.meta.url), `// Written by scripts/open.mjs: the lab jumps to this demo when the file changes (handy for scripted screenshots).\nexport const open = { id: ${JSON.stringify(id)}, at: ${Date.now()} };\n`);
