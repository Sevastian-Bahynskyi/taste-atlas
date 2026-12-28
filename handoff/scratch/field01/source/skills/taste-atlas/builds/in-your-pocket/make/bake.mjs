// PLAYWRIGHT_FROM=/some/folder/ node make/bake.mjs <out folder> <size> [things…] : draws the goods. Never runs on the site.
import { createRequire } from "node:module"; import { mkdirSync, writeFileSync } from "node:fs";
import { head, tail } from "./lacquer.glsl.js"; import { THINGS, SCENES, sceneSource } from "./things.mjs";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright"), [out, size, ...names] = process.argv.slice(2), S = +size; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => /GPU stall/.test(m.text()) || console.log(m.text()));
await page.setContent("<canvas></canvas>");
for (const name of names.length ? names : Object.keys(THINGS)) for (const [only, turn, tag] of process.env.WHOLE ? [[-1, +process.env.WHOLE, ""]] : [[0, 0, ""], [1, 0, "-lamp"]]) {
  const t = Date.now(), def = SCENES[name] ?? THINGS[name], body = typeof def === "string" ? def : def.map, set = { zoom: 1.62, tall: 1, look: [0, 0.72, 0], eye: [0, 3.0, 9.2], step: 0.9, ...(typeof def === "string" ? {} : def) };
  const s = only > 0.5 ? Math.round(S * 0.75) : S, src = head + (SCENES[name] ? sceneSource(def) : `float map(vec3 p){${body}}`) + tail.replace("GROUND", SCENES[name] ? "length(p.xz*vec2(.3,.72))" : "length(p.xz)").replace("EDGE", SCENES[name] ? "1." : "smoothstep(1.,.72,abs(uv.x*zoom))").replace("FLOOR", set.floor ?? "vec4(.16,.0,.004,d*.95)").replace("GHOST", set.ghost ? "true" : "false").replaceAll("STEP", set.step.toFixed(2)).replaceAll("AA", process.env.AA ?? "2");
  const url = await page.evaluate(async ({ src, S, H, set, only, turn }) => {
    const c = document.querySelector("canvas"); c.width = S; c.height = H; const g = c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    const sh = (type, s) => { const x = g.createShader(type); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.log(g.getShaderInfoLog(x)); return x; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}")); g.attachShader(p, sh(g.FRAGMENT_SHADER, src)); g.linkProgram(p); g.useProgram(p);
    const u = (n) => g.getUniformLocation(p, n); g.uniform2f(u("res"), S, H); g.uniform2f(u("tile"), 0, 0); g.uniform1f(u("zoom"), set.zoom); g.uniform1f(u("only"), only); g.uniform1f(u("turn"), turn); g.uniform3fv(u("look"), set.look); g.uniform3fv(u("eye"), set.eye); g.viewport(0, 0, S, H); g.enable(g.SCISSOR_TEST);
    for (let y = 0; y < H; y += 128) for (let x = 0; x < S; x += 128) { g.scissor(x, y, 128, 128); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); }
    return c.toDataURL("image/png");
  }, { src, S: s, H: Math.round(s * set.tall), set, only, turn });
  writeFileSync(`${out}/${name}${tag}.png`, Buffer.from(url.split(",")[1], "base64")); if (!tag) console.log(name, Date.now() - t, "ms");
}
await browser.close();
