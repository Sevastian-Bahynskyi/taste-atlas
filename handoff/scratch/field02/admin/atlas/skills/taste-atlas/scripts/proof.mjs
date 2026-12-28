import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";

export const digest = value => createHash("sha256").update(value).digest("hex");

// A source tree also catches routes and lazy imports outside the opening view.
export function sourceVersion(root, out) {
  const files = [];
  function visit(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name);
      if (file === out || entry.name.startsWith(".") || entry.name === "node_modules") continue;
      if (entry.isDirectory()) visit(file);
      if (entry.isFile() && /\.(html?|[cm]?[jt]sx?|css|scss|less|vue|svelte|astro|json|svg|png|jpe?g|avif|webp|gif|woff2?|ttf|webm|mp4|glb|glsl|frag|vert)$/i.test(file)) {
        files.push([relative(root, file), digest(readFileSync(file))]);
      }
    }
  }
  visit(root);
  if (!files.length) throw Error("No page files in --source");
  return digest(JSON.stringify(files.sort()));
}

// Use the bytes served to the browser. A moving picture is not a new edit.
export async function pageVersion(browser, url) {
  const page = await browser.newPage();
  const files = [];
  page.on("response", response => {
    const req = response.request();
    if (new URL(response.url()).origin !== new URL(url).origin || req.method() !== "GET") return;
    if (!["document", "script", "stylesheet", "font", "image"].includes(req.resourceType()) || !response.ok()) return;
    files.push(response.body().then(bytes => digest(bytes)).catch(() => null));
  });
  try {
    const res = await page.goto(url);
    if (!res?.ok()) throw Error("Could not load the page");
    await page.waitForLoadState("networkidle", { timeout: 3000 }).catch(() => {});
    const hashes = await Promise.all(files);
    if (!hashes.length || !hashes[0]) throw Error("Could not read the page version");
    return digest(hashes.filter(Boolean).sort().join(""));
  } finally { await page.close(); }
}

// What was put to the person. Other words are another direction; spacing or colour in the build is not.
export const promiseOf = d => digest(JSON.stringify([d.id, d.name, d.promise]));
export function folderHash(root) {
  const files = readdirSync(root, { recursive: true }).map(String).filter(f => statSync(join(root, f)).isFile()).sort();
  return digest(JSON.stringify(files.map(f => [f.split(sep).join("/"), digest(readFileSync(join(root, f)))])));
}
// Reads the record choose.mjs keeps. It can tell that somebody decided and that nothing moved since, never whether the choice was good.
export function decision(out) {
  const file = join(out, "direction.json");
  if (!existsSync(file)) return { line: null, missing: null, key: null };
  const r = JSON.parse(readFileSync(file, "utf8")), key = digest(JSON.stringify([r.kind, r.id, r.promise, r.said, r.keep, r.without, r.sample]));
  const line = "Direction " + [r.kind === "open" ? "open, offered " + r.offered?.join(", ") : r.name, r.kind === "directed" ? "given in the request" : r.kind !== "open" && r.kind + (r.via === "press" ? " by a press" : ""), r.said && `"${r.said}"`,
    r.keep && "keep " + r.keep, r.without && "without " + r.without].filter(Boolean).join(" · ");
  const fail = missing => ({ line, missing, key });
  if (r.kind === "open") return fail("The direction is still open. Wait for the person's choice.");
  if (!["picked", "delegated", "directed"].includes(r.kind) || !r.said?.trim()) return fail("The direction has no words from the person.");
  if (r.kind === "directed") return { line, missing: null, key };
  if (!existsSync(join(out, "chosen")) || folderHash(join(out, "chosen")) !== r.sample) return fail("The chosen sample was changed or lost. Show the directions again.");
  const set = join(r.from, "directions.json");
  if (existsSync(set) && !JSON.parse(readFileSync(set, "utf8")).directions?.some(d => promiseOf(d) === r.promise)) return fail("The direction changed after it was chosen. Show it again.");
  return { line, missing: null, key };
}

function samePage(a, b) {
  try {
    const key = value => {
      const u = new URL(value);
      return u.origin + u.pathname.replace(/\/index\.html$/, "/") + u.search;
    };
    return key(a) === key(b);
  } catch { return false; }
}

const actions = ["scroll", "click", "keyboard", "phone", "console"];
// Playwright writes arguments and snapshots, including form values. Keep only the call numbers.
export function readSession(log, url) {
  const calls = {};
  let here = false, phone = false, visited = false, number = 0;
  const blocks = /^### Tool call: (browser_\w+)\n- Args\n```json\n([\s\S]*?)\n```\n- Result\n```json\n([\s\S]*?)\n```/gm;
  for (const [, tool, input, output] of log.replaceAll("\r\n", "\n").matchAll(blocks)) {
    number++;
    let args, result;
    try { args = JSON.parse(input); result = JSON.parse(output); } catch { continue; }
    if (!args || !result || result.error || result.isError) continue;
    const dest = result.page?.match(/^- Page URL: (.+)$/m)?.[1];
    if (tool === "browser_navigate") here = samePage(dest || args.url, url);
    if (tool === "browser_resize" && result.code) phone = args.width > 0 && args.width <= 480 && args.height > args.width ? number : 0;
    if (here) {
      visited = true;
      if (phone && tool !== "browser_resize") calls.phone = phone;
      if (result.code) {
        if (tool === "browser_mouse_wheel" && (args.deltaX || args.deltaY)) calls.scroll = number;
        if (["browser_click", "browser_mouse_click_xy"].includes(tool)) calls.click = number;
        if (tool === "browser_press_key" && args.key || tool === "browser_type" && args.text) calls.keyboard = number;
      }
      if (tool === "browser_console_messages" && result.result) calls.console = number;
    }
    if (dest) here = samePage(dest, url);
    if (tool === "browser_close" || tool === "browser_tabs" && !dest) here = false;
  }
  return visited ? calls : null;
}

export function visitProof(url, session) {
  const folder = resolve(".playwright-mcp");
  const files = session ? [resolve(session)] : existsSync(folder)
    ? readdirSync(folder).filter(name => /^session-\d+$/.test(name)).sort().reverse().map(name => join(folder, name, "session.md")) : [];
  for (const file of files) {
    if (!existsSync(file) || !statSync(file).isFile()) continue;
    const calls = readSession(readFileSync(file, "utf8"), url);
    if (calls) return { session: basename(dirname(file)), calls, missing: actions.filter(a => !calls[a]) };
  }
  return { calls: {}, missing: actions };
}

export function picturesIntact(out, step) {
  return step.pictures.length > 0 && [...step.pictures, ...(step.data || [])].every(({ file, hash }) => {
    const path = resolve(out, file);
    return path.startsWith(out + sep) && existsSync(path) && statSync(path).isFile() && digest(readFileSync(path)) === hash;
  });
}

export function requirements(job, steps, out, version, visit) {
  const missing = [];
  const completed = name => steps.filter(step => step.tool === name && picturesIntact(out, step));
  const rounds = new Set(completed("beside").map(step => step.version)).size;
  if (["new", "change"].includes(job) && rounds < 3) missing.push(`compare rounds ${rounds}/3. Run beside after each edit.`);
  if (job === "change" && !completed("map").some(step => step.version !== version)) missing.push("map the original page");
  if (visit.missing?.length) missing.push("Playwright MCP needs " + visit.missing.join(", "));
  return { rounds, missing };
}

export function findings(items, exceptions) {
  const allowed = [], broken = [];
  for (const item of items) {
    const id = digest(item).slice(0, 8), reason = exceptions.get(id);
    if (reason) allowed.push(`${item} (${reason})`);
    else broken.push(`[${id}] ${item}`);
  }
  return { allowed, broken };
}
