// Regenerates src/demos.ts from the skill's demos before the dev server or an export starts, and links this app's
// node_modules next to the demos (git-ignored) so TypeScript and editors resolve their imports.
import { execFileSync } from "node:child_process";
import { existsSync, symlinkSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

execFileSync(process.execPath, [fileURLToPath(new URL("../../scripts/build-native.mjs", import.meta.url))], { stdio: "inherit" });
const link = fileURLToPath(new URL("../../skills/taste-atlas/native/node_modules", import.meta.url));
if (!existsSync(link)) symlinkSync("../../../native-lab/node_modules", link);
const open = fileURLToPath(new URL("../src/open.ts", import.meta.url));
if (!existsSync(open)) writeFileSync(open, 'export const open = { id: "", at: 0 };\n');
