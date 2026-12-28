#!/usr/bin/env node
// The Playwright MCP from a shell, for a session that has not loaded its tools. One server and one page stay open between calls.
//
//   node browser.mjs serve [folder] [--port 8931] [--headed]     keep it running in the background; it says when it is ready
//   node browser.mjs <tool> '<json>' [<tool> '<json>' ...]       browser_navigate '{"url":"http://localhost:5173/"}'
//
// serve writes the session log to <folder>/.playwright-mcp, where the gate of verify.mjs looks for it: use the folder you run the gate from.
// --port also goes with the calls. The server answers on this computer only.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2), at = args.indexOf("--port"), port = at < 0 ? 8931 : +args.splice(at, 2)[1];
const headed = args.includes("--headed"), [first, ...rest] = args.filter(a => a !== "--headed");
if (!first || !port) { console.error("node browser.mjs serve [folder] | <tool> '<json>' ...   (see the top of the file)"); process.exit(2); }

if (first === "serve") {
  const cwd = resolve(rest[0] || "."); mkdirSync(cwd, { recursive: true });
  const [command, ...options] = process.env.BROWSER_MCP ? JSON.parse(process.env.BROWSER_MCP) : ["npx", "-y", "@playwright/mcp@latest", "--caps=vision", "--isolated", "--save-session", ...(headed ? [] : ["--headless"])];
  const mcp = spawn(command, options, { cwd, stdio: ["pipe", "pipe", "inherit"], shell: process.platform === "win32" });
  const waiting = new Map(), send = message => mcp.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n");
  let text = "", id = 0;
  mcp.stdout.on("data", part => {
    const lines = (text += part).split("\n"); text = lines.pop();
    for (const line of lines) if (line.trim()) {
      const message = JSON.parse(line);
      if (message.method === "roots/list") send({ id: message.id, result: { roots: [{ uri: "file://" + cwd, name: "project" }] } });
      else { waiting.get(message.id)?.(message); waiting.delete(message.id); }
    }
  });
  mcp.on("error", error => { console.error(error.message); process.exit(1); }).on("exit", code => process.exit(code || 1));
  const call = (method, params) => new Promise(ok => { waiting.set(++id, ok); send({ id, method, params }); });
  await call("initialize", { protocolVersion: "2025-06-18", capabilities: { roots: {} }, clientInfo: { name: "taste-atlas", version: "1" } });
  send({ method: "notifications/initialized" });
  const { tools } = (await call("tools/list", {})).result;
  createServer(async (req, res) => {
    if (req.headers["x-from"] !== "browser.mjs") return res.writeHead(403).end(); // a web page cannot send this header here
    let body = ""; for await (const part of req) body += part;
    const { name, args } = JSON.parse(body);
    res.end(JSON.stringify(await call("tools/call", { name, arguments: args })));
  }).listen(port, "127.0.0.1", () => console.log("ready on " + port + ": " + tools.map(t => t.name).join(" ")));
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { mcp.kill(); process.exit(0); });
} else {
  let failed = false;
  const steps = [first, ...rest];
  for (let i = 0; i < steps.length; i += 2) {
    let input; try { input = JSON.parse(steps[i + 1] || "{}"); } catch { console.error(steps[i] + ": the arguments are not JSON"); process.exit(2); }
    const res = await fetch("http://127.0.0.1:" + port, { method: "POST", headers: { "x-from": "browser.mjs" }, body: JSON.stringify({ name: steps[i], args: input }) }).catch(() => null);
    if (!res) { console.error("Nothing is running on " + port + ". Start it first: node browser.mjs serve"); process.exit(1); }
    const { result, error } = await res.json(), words = (result?.content || []).map(c => c.type === "text" ? c.text : `[${c.type}: give the tool a "filename" to keep it]`).join("\n") || error?.message || "";
    failed ||= !!(error || result?.isError);
    // The page address, the answer and errors are enough; the code Playwright ran and snapshot files are noise here.
    console.log(steps[i] + (error || result?.isError ? " FAILED" : "") + "\n" + words.replace(/### Ran Playwright code\n```js\n[\s\S]*?```\n?/g, "").replace(/^(### .*|- \[Snapshot\].*|- Page Title:.*)\n?/gm, "").trim().slice(0, 1500) + "\n");
  }
  process.exit(failed ? 1 : 0);
}
