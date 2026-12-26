// node make-pictures.mjs [base url]: photographs the room for the pages that stand without 3D, and every part for the basket.
// Needs Playwright (PLAYWRIGHT=/folder/that/has/it/); the browser writes the WebP files itself. Serve the repository first. A third argument picks colours.
//   img/day-*.webp, night-*.webp   the first screen in five colours, by day and by lantern light, wide and for phones
//   img/apart-*.webp               the open lantern      img/parts-*.webp   ten small pictures in one row: the lantern, then the nine parts
//   img/share.jpg                  1200 x 630
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)("playwright"), base = process.argv[2] || "http://localhost:8221/skills/taste-atlas/builds/lomme/", only = process.argv[3]?.split(",");
const here = new URL("./img/", import.meta.url), browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const keep = (name, data) => { const b = Buffer.from(data.split(",")[1], "base64"); writeFileSync(new URL(name, here), b); console.log(name, Math.round(b.length / 1024), "KB"); };
const COLOURS = ["tomato", "yolk", "kelp", "harbour", "chalk"].filter((c) => !only || only.includes(c));

/** Draw the room at a scroll position and hand back the canvas as a picture. */
const shoot = (page, { at = 0, night = false, w, type = "image/webp", q = 0.8 }) => page.evaluate(async ([at, night, w, type, q]) => {
  const { room, user } = window.lomme, s = at ? document.getElementById(at) : null; user.sunOff = night; user.lumens = 170; document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, s ? s.getBoundingClientRect().top + scrollY + 0.55 * (s.offsetHeight - innerHeight) : 0); await new Promise((r) => setTimeout(r, 120)); room.settle();
  const c = room.set.canvas, o = document.createElement("canvas"); o.width = w; o.height = Math.round((w * c.height) / c.width); const x = o.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL(type, q);
}, [at, night, w, type, q]);
const open = async (colour, width, height) => { const page = await browser.newPage({ viewport: { width, height } }); page.on("pageerror", (e) => console.log("error", e.message)); await page.goto(`${base}index.html?colour=${colour}#capture`); await page.waitForFunction(() => window.lomme?.room, { timeout: 60000 }); return page; };

for (const c of COLOURS) {
  let page = await open(c, 1440, 900); keep(`day-${c}.webp`, await shoot(page, { w: 1440 })); keep(`night-${c}.webp`, await shoot(page, { w: 1440, night: true })); await page.close();
  page = await open(c, 1200, 800); keep(`apart-${c}.webp`, await shoot(page, { w: 1200, at: "apart" })); await page.close();
  page = await open(c, 402, 760); keep(`day-${c}-phone.webp`, await shoot(page, { w: 603, q: 0.78 })); keep(`night-${c}-phone.webp`, await shoot(page, { w: 603, q: 0.78, night: true })); 
  // the parts, each alone in the same materials and a small studio, on nothing
  keep(`parts-${c}.webp`, await page.evaluate(async (colour) => {
    const at = (path) => import(new URL(path, location.href).href), { THREE, studio } = await at("../../techniques/recipes/scenes/_stage.js"), { PARTS, COLOURS } = await at("js/parts.js"), { materials, buildParts, assemble } = await at("js/lantern.js");
    const S = 200, r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(2); r.setSize(S, S); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    const M = materials(); M.paint(COLOURS[colour]); const env = studio(r, [{ at: [-7, 6, 7], size: [6, 7], power: 6 }, { at: [8, 3, 4], size: [3, 8], power: 4 }, { at: [0, 10, 0], size: [9, 9], power: 3 }], { room: "#8a8482" }); M.env(env, 1); M.glass.uClear.value = 1;
    const out = document.createElement("canvas"); out.width = S * 10; out.height = S; const x = out.getContext("2d"), cam = new THREE.PerspectiveCamera(18, 1, 0.1, 100);
    ["lantern", ...PARTS.map((p) => p.id)].forEach((id, i) => {
      const parts = buildParts(M), scene = new THREE.Scene(); scene.environment = env; const sun = new THREE.DirectionalLight("#fff3e2", 2.2); sun.position.set(-5, 8, 7); scene.add(sun); const g = id === "lantern" ? assemble(parts) : parts[id]; if (id !== "lantern") g.position.set(0, 0, 0);
      const wrap = new THREE.Group(); wrap.add(g); wrap.rotation.y = id === "battery" ? 0.5 : 0.25; scene.add(wrap); wrap.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(wrap), mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), tilt = ["lantern", "handle"].includes(id) ? 0.1 : 0.5;
      const reach = Math.max(size.x, size.y * Math.cos(tilt) + size.z * Math.sin(tilt)) / 2 / 0.92, d = reach / Math.tan((9 * Math.PI) / 180) + size.z / 2; cam.position.set(mid.x, mid.y + Math.sin(tilt) * d, mid.z + Math.cos(tilt) * d); cam.lookAt(mid); r.render(scene, cam); x.drawImage(r.domElement, i * S, 0, S, S);
    });
    return out.toDataURL("image/webp", 0.86);
  }, c)); await page.close();
}
if (!only || only.includes("tomato")) { const page = await open("tomato", 1200, 630); keep("share.jpg", await shoot(page, { w: 1200, type: "image/jpeg", q: 0.86 })); await page.close(); }
await browser.close();
