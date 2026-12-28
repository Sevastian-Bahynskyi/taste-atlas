#!/usr/bin/env node
// Shows running directions one at a time, keeps the decision and freezes the chosen sample. No dependencies.
//
//   node choose.mjs <folder> --out <job folder> [--port 5180]     serve them and wait. Ends when a person presses Build
//   node choose.mjs <folder> --out <job folder> --pack <file>     one HTML file to send, or to show in the host's own preview
//   node choose.mjs <folder> --out <job folder> --pick <id> --said "<their words>" [--keep "..."] [--without "..."]
//   node choose.mjs <folder> --out <job folder> --pick <id> --delegated "<the words that handed you the decision>"
//   node choose.mjs --out <job folder> --directed "<the words that already gave the direction>"
//   node choose.mjs --out <job folder>                            what was decided, for a fresh session
//
// <folder> holds directions.json and one folder with an index.html per direction. Files they share go beside those folders.
//   { "ask": "Which one is yours?", "recommend": "ink", "why": "...", "directions": [{ "id": "ink", "name": "Ink", "promise": "..." }] }
// Optional "words" translates the buttons. The job folder is the --out of verify.mjs, whose gate reads the decision.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { decision, folderHash, promiseOf } from "./proof.mjs";

const argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf("--" + k); return i < 0 ? undefined : argv[i + 1]; };
const quit = message => { console.error(message); process.exit(2); };
const OUT = resolve(opt("out") || "verify"), RECORD = join(OUT, "direction.json");
const from = argv[0] && !argv[0].startsWith("--") ? resolve(argv[0]) : null;
const words = k => { const v = opt(k)?.trim(); if (argv.includes("--" + k) && (!v || v.startsWith("--"))) quit(`--${k} needs the person's words`); return v; };
const read = () => existsSync(RECORD) ? JSON.parse(readFileSync(RECORD, "utf8")) : { earlier: [] };
const write = record => { mkdirSync(OUT, { recursive: true }); writeFileSync(RECORD, JSON.stringify(record, null, 2) + "\n"); };
const said = () => { const d = decision(OUT); console.log(d.line || "No direction on record."); if (d.missing) console.log(d.missing); };

if (!from) {
  const direct = words("directed");
  if (direct) { rmSync(join(OUT, "chosen"), { recursive: true, force: true }); write({ kind: "directed", said: direct, time: new Date().toISOString(), earlier: read().earlier }); }
  said();
  process.exit(0);
}

const set = JSON.parse(readFileSync(join(from, "directions.json"), "utf8"));
const list = set.directions || [], ids = list.map(d => d.id);
for (const d of list) if (!/^[a-z0-9-]+$/.test(d.id || "") || !d.name || !d.promise || !existsSync(join(from, d.id, "index.html"))) quit(`directions.json: "${d.id}" needs a simple id, a name, a promise and ${d.id}/index.html`);
if (list.length < 2 || new Set(ids).size < ids.length) quit("Give at least two different directions. With one there is nothing to choose.");
if (!ids.includes(set.recommend) || !set.why) quit("Say which one you recommend and why.");

function choose(id, how) {
  const d = list.find(x => x.id === id);
  if (!d) quit("No such direction. There is " + ids.join(", "));
  const last = read(), same = last.id === id && last.promise === promiseOf(d);
  if (!how.said && !same) quit('A choice needs the person\'s own words: --said "..." or --delegated "..."');
  const frozen = join(OUT, "chosen");
  rmSync(frozen, { recursive: true, force: true });
  for (const name of readdirSync(from)) if ((name === id || !ids.includes(name)) && !name.startsWith(".")) cpSync(join(from, name), join(frozen, name), { recursive: true });
  const { earlier = [], ...before } = last;
  write({
    ...(same ? before : {}), kind: how.kind || before.kind, id, name: d.name, promise: promiseOf(d), from,
    said: how.said || before.said, via: how.via || before.via, keep: how.keep || (same ? before.keep : undefined), without: how.without || (same ? before.without : undefined),
    sample: folderHash(frozen), time: new Date().toISOString(), earlier: !same && before.id ? [...earlier, before] : earlier,
  });
}

if (opt("pick")) {
  const handed = words("delegated");
  choose(opt("pick"), { kind: handed ? "delegated" : words("said") && "picked", said: handed || words("said"), via: "reply", keep: words("keep"), without: words("without") });
  said();
  process.exit(0);
}

// Showing a set opens the decision, unless the earlier choice is still in it unchanged.
const last = read(), still = list.some(d => d.id === last.id && promiseOf(d) === last.promise);
if (!still) write({ kind: "open", offered: ids, from, earlier: last.id ? [...(last.earlier || []), (({ earlier, ...x }) => x)(last)] : last.earlier || [] });

const TYPES = { html: "text/html", css: "text/css", js: "text/javascript", mjs: "text/javascript", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", avif: "image/avif", gif: "image/gif", woff2: "font/woff2", woff: "font/woff", mp4: "video/mp4", webm: "video/webm", mp3: "audio/mpeg", glb: "model/gltf-binary", wasm: "application/wasm" };
const typeOf = file => TYPES[file.split(".").pop().toLowerCase()] || "application/octet-stream";
const shell = inside => readFileSync(new URL("choose.html", import.meta.url), "utf8").replace("/*DATA*/", () => "window.SET = " + JSON.stringify({ ...set, chosen: still ? last.id : null, ...inside }).replaceAll("<", "\\u003c"));

if (opt("pack")) {
  const used = new Set();
  // Any quoted or url() path that names a file of the sample becomes that file.
  const inline = (file, seen = [], text = readFileSync(file, "utf8")) => {
    used.add(file);
    const near = path => { const f = resolve(dirname(file), decodeURIComponent(path.split(/[?#]/)[0])); return path && !/^([a-z]+:|\/|#)/i.test(path) && f.startsWith(from + sep) && existsSync(f) && statSync(f).isFile() && !seen.includes(f) ? f : null; };
    if (file.endsWith(".html")) text = text
      .replace(/<link\b[^>]*rel="?stylesheet"?[^>]*>/gi, tag => { const f = near(tag.match(/href="([^"]+)"/)?.[1] || ""); return f ? `<style>${inline(f, [...seen, file])}</style>` : tag; })
      .replace(/<script\b([^>]*?)\ssrc="([^"]+)"([^>]*)><\/script>/gi, (tag, a, path, b) => { const f = near(path); return f ? `<script${a}${b}>${(/module/.test(a + b) ? join_(f) : inline(f, [...seen, file])).replaceAll("</script", "<\\/script")}</script>` : tag; })
      .replace(/(<script\b[^>]*type="?module"?[^>]*>)([\s\S]*?)(<\/script>)/gi, (tag, open, code, close) => code.trim() && !code.startsWith("/*joined*/") ? open + join_(file, code) + close : tag);
    return text.replace(/(["'`(])([^"'`()\s<>]+\.[a-z0-9]{2,5}(?:[?#][^"'`()\s]*)?)(?=["'`)])/gi, (all, open, path) => { const f = near(path); return f ? open + data(f, [...seen, file]) : all; });
  };
  // Hosts refuse scripts from data addresses, so the modules of a page are joined into its one script, each in its own scope.
  const join_ = (file, code = readFileSync(file, "utf8")) => {
    const made = new Map(), parts = [], outside = new Set();
    const take = (file, code) => {
      const local = path => /^\.{0,2}\//.test(path) && resolve(path[0] === "/" ? from : dirname(file), path.replace(/^\//, ""));
      code = code.replace(/^[ \t]*import\s+(?:([\w$*{}\s,]+?)\s+from\s+)?["']([^"']+)["'];?/gm, (line, names, path) => {
        const f = local(path);
        if (!f) return outside.add(line.trim()), "";
        const key = part(f);
        return names ? names.trim().replace(/^\*\s+as\s+([\w$]+)$/, `const $1 = ${key};`).replace(/^([\w$]+)\s*(,|$)/, `const $1 = ${key}.default;$2`).replace(/^(.*?;)?,?\s*\{([\s\S]*)\}$/, (_, first, list) => `${first || ""}const {${list.replace(/\s+as\s+/g, ": ")}} = ${key};`) : "";
      }).replace(/\bimport\(\s*["'](\.[^"']+)["']\s*\)/g, (_, path) => `Promise.resolve(${part(local(path))})`);
      return inline(file, [], code);
    };
    const part = f => {
      if (made.has(f)) return made.get(f);
      const key = "part" + made.size, names = []; made.set(f, key);
      const body = take(f, readFileSync(f, "utf8"))
        .replace(/^([ \t]*)export\s+default\s+/gm, (_, space) => (names.push("default: main_"), space + "const main_ = "))
        .replace(/^([ \t]*)export\s+((?:async\s+)?(?:function\*?|const|let|var|class)\s+)([\w$]+)/gm, (_, space, kind, name) => (names.push(name), space + kind + name))
        .replace(/^[ \t]*export\s*\{([^}]*)\};?/gm, (_, list) => (names.push(...list.split(",").map(n => n.trim()).filter(Boolean).map(n => n.replace(/^([\w$]+)\s+as\s+([\w$]+)$/, "$2: $1"))), ""));
      parts.push(`const ${key} = await (async () => {\n${body}\nreturn { ${names.join(", ")} };\n})();`);
      return key;
    };
    const main = take(file, code);
    return ["/*joined*/", ...outside, ...parts, main].join("\n");
  };
  const data = (file, seen) => { used.add(file); return `data:${typeOf(file)};base64,` + (/\.(css|m?js|svg|html)$/i.test(file) ? Buffer.from(inline(file, seen)) : readFileSync(file)).toString("base64"); };
  const pages = Object.fromEntries(ids.map(id => [id, inline(join(from, id, "index.html"))]));
  writeFileSync(resolve(opt("pack")), shell({ pages }));
  const left = readdirSync(from, { recursive: true }).map(f => join(from, f)).filter(f => statSync(f).isFile() && !used.has(f) && !/\.(md|txt)$|^directions\.json$/.test(basename(f)) && !relative(from, f).split(sep).some(p => p.startsWith(".")));
  console.log(`${opt("pack")}: ${ids.length} directions, ${(statSync(resolve(opt("pack"))).size / 1e6).toFixed(1)} MB`);
  if (left.length) console.log("Not packed, because no page names them in full: " + left.map(f => relative(from, f)).join(", "));
  said();
  process.exit(0);
}

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (req.method === "POST") {
    let body = "";
    for await (const part of req) if ((body += part).length > 1e4) return res.writeHead(413).end();
    let press; try { press = JSON.parse(body); } catch { return res.writeHead(400).end(); }
    if (path !== "/choice" || req.headers.origin !== `http://${req.headers.host}` || press.id && !ids.includes(press.id)) return res.writeHead(400).end();
    // An agent trying its own buttons must not end up as the person's approval. The Playwright MCP hides that it is automated, hence /?test.
    if (press.test) { console.log("A test press. Nothing recorded."); return res.writeHead(202).end(); }
    const note = String(press.note || "").trim().slice(0, 600);
    if (press.id) choose(press.id, { kind: "picked", via: "press", said: press.reply + (note ? ". " + note : "") });
    else write({ ...read(), kind: "open", said: press.reply + (note ? ". " + note : "") });
    res.writeHead(200).end();
    said();
    return server.close(() => process.exit(0)), server.closeAllConnections();
  }
  if (path === "/") return res.writeHead(200, { "content-type": "text/html" }).end(shell({ live: true }));
  if (path === "/favicon.ico") return res.writeHead(204).end();
  let file = join(from, path);
  if (file.startsWith(from + sep) && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(from + sep) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": typeOf(file), "cache-control": "no-store" }).end(readFileSync(file));
});
server.on("error", e => quit(e.message));
server.listen(+(opt("port") || 5180), "127.0.0.1", () => {
  const address = `http://127.0.0.1:${server.address().port}/`;
  console.log(`${address}  for the person\n${address}?test  for you: presses there are never saved\n${list.map(d => d.name + (d.id === set.recommend ? " (recommended)" : "")).join(" · ")}\nWaiting for a press here or a reply in the chat.`);
  if (argv.includes("--open")) spawnSync(process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open", [address]);
});
