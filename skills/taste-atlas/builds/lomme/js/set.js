// set.js: the room. One table, one wall, one lantern, and everything that hangs or stands in its light.
// Day: sun through a window. Night: the only light is the lantern, and the wall works out what that light does:
// falloff with the square of the distance, a belt cut by the cap and the body, and the shadow of whatever is in front of it.
//
// How a shadow is made. Real light would cast it, but a cube shadow map is coarse and slow, and the drawing on top must match to the
// millimetre. So everything in front of the light is drawn once more, flat, at the place and size its shadow has on the wall
// (wall distance ÷ thing distance), and the wall reads that picture. Its blur is the penumbra of a small light, or of a 70 mm globe.
import { THREE, createStage, contactShadow, paint, speckle, lerp, clamp, smooth } from "../../../techniques/recipes/scenes/_stage.js";
import { PARTS, COLOURS, LED_Y } from "./parts.js";
import { U, materials, buildParts, assemble } from "./lantern.js";
import { things } from "./things.js";
import { paintSheet } from "./papercut.js";

export const WALL_Z = -750, LAMP = [-290, 0, 150];    // mm
const SPREAD = LAMP[2] - WALL_Z;                       // light to wall, 900 mm
const MASK = { x: -1250, y: -60, w: 2100, h: 1000 };   // the piece of wall that can hold a shadow
// how many times bigger than the part its shadow is; the part hangs SPREAD ÷ this from the light
export const TIMES = { handle: 3.2, cap: 5, globe: 5.6, seals: 6, light: 7, dial: 5, body: 5, battery: 6, base: 5 };
// how far each part's centre moves along the lantern's axis when it is taken apart, mm: every gap is about 13
export const APART = { base: 0, battery: 11, body: 53, dial: 76, light: 104, lower: 138, globe: 146, upper: 153, cap: 167, handle: 262 };
const SHEET = { x0: -250, y0: -45, w: 1700, h: 565, m: 5, veil: 4.1 };   // the paper: which piece of papercut.js it shows, and its times

// A shot is a camera that never tilts, so walls stay upright: eye position, and the window it sees on a plane at z.
//   { eye: [x, y, z], z, at: [x, y], w }   w = visible width at that plane, all in mm
export const shot = (s) => { const d = s.eye[2] - s.z; return { eye: s.eye, cx: (s.at[0] - s.eye[0]) / d, cy: (s.at[1] - s.eye[1]) / d, w: s.w / d }; };
export const mixShot = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : { eye: a.eye.map((v, i) => lerp(v, b.eye[i], k)), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), w: Math.exp(lerp(Math.log(a.w), Math.log(b.w), k)) });

/** What the lacquer mirrors: this wall, this table, and a window with six panes. At night the lit wall and the lit table instead. */
function surroundings(renderer, c, night) {
  const s = new THREE.Scene(), col = (h, k) => new THREE.Color(h).multiplyScalar(k), warm = new THREE.Color(c.warm);
  const wall = night ? col(c.wall, 0.75).multiply(warm) : col(c.wall, 0.5), table = night ? col(c.table, 0.5).multiply(warm) : col(c.table, 0.42), room = night ? new THREE.Color("#0b0a12") : new THREE.Color("#6d6a6c");
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: wall }, t: { value: table }, r: { value: room } }, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `varying vec3 p; uniform vec3 w, t, r; void main(){ vec3 d = normalize(p); vec3 c = mix(r * (.8 + .7 * d.y), w, smoothstep(.15, -.45, d.z)); c = mix(c, t, smoothstep(.02, -.10, d.y)); gl_FragColor = vec4(c, 1.); }` })));
  const panel = (at, size, power, color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(...at); m.lookAt(0, at[1] * 0.35, 0); s.add(m); return m; };
  if (!night) { // the window: two by three, with bars between, high on the left behind the camera; a paler one far right for the other edge
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) panel([-9.4 + i * 3.5, 3.4 + j * 3.3, 7.6 + i * 2.7], [3.7, 2.8], 8.5, "#fff6e8"); panel([11, 5, 2.5], [2.4, 9], 6, "#eef4ff"); panel([0, 13, 1], [9, 6], 2.6, "#ffffff");
  } else { panel([-7, 6, 9], [4, 5], 0.5, "#ffc890"); panel([9, 3, 3], [2, 8], 0.45, "#7f8fd0"); }
  const gen = new THREE.PMREMGenerator(renderer), tex = gen.fromScene(s, 0.008, 0.1, 100).texture; gen.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); return tex;
}

export function createSet(el, opts = {}) {
  let api;
  const stage = createStage(el, { label: "Lomme, a small lantern with a round opal globe, on a table in front of a painted wall", capture: opts.capture, maxDpr: opts.maxDpr, film: { exposure: 1.5, bloom: 0.05, halation: 0.05, cut: 1.7, grain: 0.012, vignette: 0.12, contrast: 0.2, saturation: 1.06 } }, ({ scene, camera, renderer, film }) => {
    camera.near = 4; camera.far = 120; scene.background = new THREE.Color("#000");
    const M = materials(), T = things(), col = { ...COLOURS[opts.colour ?? "tomato"] };

    // ---- the sun: a far spot light that throws the picture of a window ----
    const FAR = 60, OPEN = Math.atan(26 / FAR), sun = new THREE.SpotLight("#fff0da", 3.2, 0, OPEN, 0, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(opts.small ? 1024 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.camera.near = 20; sun.shadow.camera.far = 90; scene.add(sun, sun.target);
    const pane = document.createElement("canvas"); pane.width = pane.height = 1024; const paneTex = new THREE.CanvasTexture(pane); paneTex.colorSpace = THREE.NoColorSpace; sun.map = paneTex;
    let paned = "";
    /** Paint the window the sun comes through. `panes` is a list of { quad: four corners in mm on the wall, v: 0..1 }, or null for four tall panes. */
    function windowLight(panes) {
      const key = panes ? JSON.stringify([panes, S.sunAt, S.sunFrom]) : "open"; if (key === paned) return; paned = key; const x = pane.getContext("2d"); x.shadowBlur = 0; x.shadowOffsetX = 0; x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 1024);
      x.shadowOffsetX = 3000; x.fillStyle = "#fff"; // only the blurred copy lands on the canvas: soft edges without a filter
      const shape = (pts, v, blur) => { const g = Math.round(255 * v); x.shadowColor = `rgb(${g},${g},${g})`; x.shadowBlur = blur; x.beginPath(); pts.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a - 3000, b)); x.closePath(); x.fill(); };
      if (panes) panes.forEach(({ quad, v }) => shape(quad.map(([a, b]) => toPane(a, b)), v, 4)); else for (const [a, w] of [[-80, 500], [474, 640]]) for (const [b, h] of [[-60, 470], [446, 700]]) shape([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], 1, 15);
      paneTex.needsUpdate = true;
    }
    const lampLight = new THREE.PointLight("#ffc07c", 0, 0, 2); scene.add(lampLight);
    const bounce = new THREE.DirectionalLight("#ffd9b8", 0); bounce.position.set(-6, 5, 14); scene.add(bounce); // light coming back from the room at night

    // ---- wall and table: ordinary painted surfaces, plus the lantern's own light worked out per pixel ----
    const wallMask = new THREE.WebGLRenderTarget(opts.small ? 1792 : 3584, opts.small ? 853 : 1707, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: true });
    const uni = { uLamp: { value: new THREE.Vector3() }, uPower: { value: 0 }, uWarm: { value: new THREE.Color("#ffc58c") }, uMask: { value: wallMask.texture }, uRect: { value: new THREE.Vector4(MASK.x, MASK.y, MASK.w, MASK.h) }, uBlur: { value: 3 }, uMaskOn: { value: 0 }, uDeep: { value: 0 }, uCap: { value: 1 }, uSoft: { value: 1 }, uTorch: { value: 1 }, uPosts: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uWord: { value: null }, uWordRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uWordColour: { value: new THREE.Color() }, uWordOn: { value: 1 } };
    const lit = (mat, isWall) => {
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uni);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMm;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvMm = (modelMatrix * vec4(position, 1.)).xyz * ${(1 / U).toFixed(1)};`);
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
          varying vec3 vMm; uniform vec3 uLamp, uWarm, uWordColour; uniform float uPower, uBlur, uMaskOn, uDeep, uCap, uSoft, uTorch, uWordOn; uniform sampler2D uMask, uWord; uniform vec4 uRect, uWordRect, uPosts[3];
          float shade(vec2 mm){ vec2 uv = (mm - uRect.xy) / uRect.zw; if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 0.;
            float s = 0., n = 0.; vec2 r = uBlur * .5 / uRect.zw; float lod = max(0., log2(uBlur * .32 / uRect.z * float(textureSize(uMask, 0).x)));
            for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 16.); s += textureLod(uMask, uv + vec2(cos(a), sin(a)) * q * r, lod).r; n += 1.; } return s / n; }
          float posts(vec3 p){ float k = 1.; for (int i = 0; i < 3; i++) { vec4 q = uPosts[i]; if (q.w <= 0.) continue; vec2 d = p.xz - uLamp.xz, c = q.xy - uLamp.xz; float t = clamp(dot(c, d) / dot(d, d), 0., 1.); if (t >= 1.) continue;   // round things on the table: does the ray to the lamp pass one below its rim?
            float side = length(c - d * t) - q.z, h = mix(uLamp.y, p.y, t); k *= 1. - (1. - smoothstep(-6. * uSoft - 1., 9. * uSoft + 1., side)) * (1. - smoothstep(q.w - 4., q.w + 8. * uSoft, h)); } return k; }`)
          .replace("#include <color_fragment>", `#include <color_fragment>
          ${isWall ? "vec2 wq = (vMm.xy - uWordRect.xy) / uWordRect.zw; if (wq.x > 0. && wq.x < 1. && wq.y > 0. && wq.y < 1.) diffuseColor.rgb = mix(diffuseColor.rgb, uWordColour, texture2D(uWord, wq).r * uWordOn);" : ""}`)
          .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          vec3 toLamp = uLamp - vMm; float d2 = dot(toLamp, toLamp), flatD = length(toLamp.xz); vec3 l = toLamp / sqrt(d2);
          float up = -toLamp.y / flatD;                                                    // slope of the ray leaving the lamp
          float belt = mix(1., 1. - smoothstep(.68 - .5 * uSoft, .68 + .5 * uSoft, up), uCap);      // the cap cuts the light above 34 degrees
          belt *= smoothstep(-.60 - .02 - .25 * uSoft, -.60 + .02 + .1 * uSoft, up);                // the body cuts it below 31 degrees: a dark ring at the foot
          float e = ${isWall ? "1." : ".42"} * uPower * 1e5 / ${isWall ? "mix(d2, 1.35e6, .34)" : "d2"} * max(dot(l, ${isWall ? "vec3(0., 0., 1.)" : "vec3(0., 1., 0.)"}), ${isWall ? "0." : ".02"}) * belt * posts(vMm);
          ${isWall ? "float dark = shade(vMm.xy) * uMaskOn; e *= 1. - dark; reflectedLight.directDiffuse *= 1. - dark * uDeep; reflectedLight.indirectDiffuse *= 1. - dark * uDeep;" : "e *= mix(1., smoothstep(2600., 200., flatD), .5);"}
          reflectedLight.directDiffuse += diffuseColor.rgb * uWarm * e * uTorch;`);
      };
      return mat;
    };
    const tooth = speckle(12, 112, 144, 256, [60, 60]);
    const wallMat = lit(new THREE.MeshStandardMaterial({ roughness: 0.94, bumpMap: tooth, bumpScale: 0.25 }), true), tableMat = lit(new THREE.MeshStandardMaterial({ roughness: 0.42, bumpMap: tooth, bumpScale: 0.1, transparent: true, opacity: 0.92 }), false);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 80), wallMat); wall.position.set(0, 40, WALL_Z * U); wall.receiveShadow = true; scene.add(wall);
    const table = new THREE.Mesh(new THREE.PlaneGeometry(160, 60).rotateX(-Math.PI / 2), tableMat); table.position.set(0, 0, WALL_Z * U + 30); table.receiveShadow = true; table.renderOrder = -3; scene.add(table);

    // the name, painted on the wall
    const WORD = { w: 640, h: 230 };
    uni.uWord.value = paint(2048, 736, (x, w, h) => { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic"; let s = 760; do { s -= 4; x.font = `900 ${s}px Gabarito, "Arial Black", Arial, sans-serif`; } while (x.measureText("Lomme").width > w * 0.985); x.fillText("Lomme", w / 2, h * 0.93); });

    // ---- the lantern, what stands beside it, and their reflections in the varnished table ----
    const own = buildParts(M), lantern = assemble(own); scene.add(lantern); lantern.position.set(LAMP[0] * U, 0, LAMP[2] * U);
    const upper = own.seals.getObjectByName("upper"), mirrors = [];
    const reflect = (g) => { const twin = g.clone(true), a = [], b = []; twin.traverse((o) => { o.castShadow = o.receiveShadow = false; a.push(o); }); g.traverse((o) => b.push(o)); const under = new THREE.Group(); under.scale.y = -1; under.add(twin); scene.add(under); mirrors.push({ under, g, pairs: a.map((o, i) => [o, b[i]]) }); };
    const still = (g, x, z, turn) => { g.position.set((LAMP[0] + x) * U, 0, z * U); g.rotation.y = turn; scene.add(g); return g; };
    still(T.mug, 208, 60, -0.55); still(T.map, 214, 232, 0.13); still(T.matches, 96, 268, -0.5); scene.add(T.coin); still(T.box, 176, 40, -0.32);
    [lantern, T.mug, T.box].forEach(reflect);

    // ---- the spares: nine on threads, one whole lantern that is switched off, and the cut paper ----
    const plainOpal = new THREE.MeshPhysicalMaterial({ color: "#efe8da", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 }), M2 = { ...M, opal: plainOpal, chip: M.chip.clone(), bead: M.bead.clone() };
    const spares = buildParts(M2, 0.8), rail = new THREE.Group(); scene.add(rail);
    const threadMat = new THREE.MeshStandardMaterial({ color: "#f3e6d2", roughness: 0.9 }), black = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide });
    const shadowScene = new THREE.Scene(); shadowScene.background = new THREE.Color("#000000");
    const flatten = (g) => { const c = g.clone(true); c.traverse((o) => { if (o.isMesh) { o.material = black; if (o.name === "print") o.visible = false; } }); shadowScene.add(c); return c; };
    const maskCam = new THREE.OrthographicCamera(MASK.x, MASK.x + MASK.w, MASK.y + MASK.h, MASK.y, -900, 900);
    const thread = (g, top) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * U, 0.35 * U, 900 * U, 6), threadMat); t.position.y = top + 450 * U; g.add(t); };
    const hung = PARTS.map((p) => {
      const g = new THREE.Group(), body = spares[p.id], turnG = new THREE.Group(); turnG.add(body); g.add(turnG); rail.add(g);
      if (p.id === "seals") { body.children[1].visible = false; body.children[0].position.y = 0; }
      if (p.view === "face") body.rotation.x = Math.PI / 2;
      thread(g, p.id === "handle" ? (152.5 - p.centre) * U : new THREE.Box3().setFromObject(g).max.y);
      const flat = flatten(g); return { p, g, turnG, flat, flatTurn: flat.children[0], times: TIMES[p.id] };
    });
    const twin = assemble(buildParts(M2, 0.6)), whole = new THREE.Group(); twin.position.y = -77 * U; whole.add(twin); thread(whole, 76 * U); scene.add(whole); const wholeFlat = flatten(whole);

    const sheetTex = (veil) => { const c = document.createElement("canvas"); c.width = opts.small ? 2048 : 3400; c.height = Math.round((c.width * SHEET.h) / SHEET.w); paintSheet(c.getContext("2d"), c.width, c.height, veil, { x0: SHEET.x0, span: SHEET.w, y0: SHEET.y0 }); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t; };
    let paper = null; const makePaper = () => { // only when the story gets there: two large textures
      const g = new THREE.Group(), plane = new THREE.PlaneGeometry(SHEET.w * U, SHEET.h * U), a = sheetTex(false), b = sheetTex(true); scene.add(g);
      const front = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ map: a, alphaTest: 0.5, color: "#fff4e2", roughness: 0.9, side: THREE.DoubleSide })), back = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ map: b, alphaTest: 0.5, color: "#e9b98c", roughness: 0.9, side: THREE.DoubleSide })); const foot = (m, z) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(SHEET.w * U, 420 * U), new THREE.MeshStandardMaterial({ color: z ? "#e9b98c" : "#fff4e2", roughness: 0.9 })); f.position.y = (-SHEET.h / 2 - 210) * U; m.add(f); }; foot(front, 0); foot(back, 1); g.add(front, back);  // below the picture the sheets go on, plain, down to the table
      const dark = (map, c, z) => { const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map, color: c, transparent: true, depthTest: false })); m.position.z = z; m.renderOrder = z; m.scale.setScalar(1 / U); shadowScene.add(m); return m; };
      paper = { g, front, back, flat: dark(a, "#ffffff", 2), haze: dark(b, new THREE.Color(0.4, 0.4, 0.4), 1) };
    };

    const pool = contactShadow(renderer, scene, { size: 5, height: 0.6, y: 0, blur: 1.5, opacity: 0.7, color: "#120a10", res: 256 }), pool2 = contactShadow(renderer, scene, { size: 9, height: 0.5, y: 0, blur: 1, opacity: 0.6, color: "#120a10", res: 256 }); scene.add(pool, pool2); pool.renderOrder = pool2.renderOrder = -2;

    // ---- state: the page writes it, render() reads it and keeps nothing else ----
    const S = { day: 1, lumens: 120, apart: 0, lean: 0, axis: [0, 0], bare: 0, spin: 0.35, word: 1, shot: null, aside: [[96, -10], [-92, -40]], notch: 0,
      rail: 0, railIn: 0, swing: 0, turn: 0, shadowAt: [-70, 345], rack: false, railOut: false, times: null, shift: null,     // nine parts, one after the other
      paper: 0, paperAt: [-890, 190, 1], nudge: 0,                                             // [wall x of unit 0, wall y of the ground, scale]
      whole: 0, wholeAt: [340, 330, 2.7], ring: 0, ringTurn: 0, ringAt: [230, 150], box: 0, boxAt: -176, props: 1, panes: null, coinAt: [0, -30], sunFrom: [-0.42, 0.4, 1], sunAt: [-190, 300], glow: 1 };
    let envs = null; const reroom = () => { envs?.forEach((t) => t.dispose()); envs = [surroundings(renderer, col, false), surroundings(renderer, col, true)]; scene.environment = envs[0]; };
    const recolour = (c, done = true) => { Object.assign(col, c); M.paint(col); T.paint(col); wallMat.color.set(col.wall); tableMat.color.set(col.table); uni.uWordColour.value.set(col.word); uni.uWarm.value.set(col.warm); if (done) reroom(); };
    recolour(col);
    const lampX = () => LAMP[0] + S.nudge, v = new THREE.Vector3(), sunCam = new THREE.PerspectiveCamera((OPEN * 360) / Math.PI, 1, 20, 90); let pooled = "", pooled2 = "";
    const aimSun = () => { const [x, y] = S.sunAt, d = v.set(...S.sunFrom).normalize(); sun.target.position.set(x * U, y * U, WALL_Z * U); sun.position.copy(sun.target.position).addScaledVector(d, FAR); sunCam.position.copy(sun.position); sunCam.lookAt(sun.target.position); sunCam.updateMatrixWorld(); sunCam.updateProjectionMatrix(); };
    const toPane = (x, y) => { v.set(x * U, y * U, WALL_Z * U).project(sunCam); return [(v.x + 1) * 512, (1 - v.y) * 512]; };   // a point on the wall → the canvas the sun looks through

    function render() {
      const { day } = S, night = 1 - day, bare = S.bare, power = S.lumens / 240, a = S.apart, L = lampX();
      sun.intensity = 3.1 * day; aimSun(); windowLight(day > 0.002 ? S.panes : null);
      scene.environmentIntensity = lerp(0.07, 0.62, day); bounce.intensity = 1.25 * night * Math.min(1, power * 1.6) * S.glow; const dark = day < 0.5; M.env(envs[+dark], dark ? 0.75 * S.glow : 0.85); T.env(envs[+dark], dark ? 0.35 * S.glow : 0.75); for (const m of [plainOpal, M2.chip, M2.bead]) { m.envMap = envs[+dark]; m.envMapIntensity = 0.5; }

      // the lantern: closed, taken apart along a leaning axis, or open with globe and cap set aside
      const lean = S.lean, mid = 78 + 133 * a; lantern.rotation.set(0, 0, -lean); lantern.position.set((L + S.axis[0] - Math.sin(lean) * mid) * U, (S.axis[1] + (mid - Math.cos(lean) * mid) * 1) * U, LAMP[2] * U);
      const open = (id) => APART[id] * a * U;
      for (const p of PARTS) { const g = own[p.id]; g.position.set(0, p.centre * U + open(p.id === "seals" ? "lower" : p.id), 0); g.rotation.set(0, S.spin, 0); }
      upper.position.set(0, (105.5 - 56.5 + (APART.upper - APART.lower) * a) * U, 0); own.battery.rotation.y = S.spin + 0.25; own.dial.rotation.y = S.spin + S.notch;
      const swing = smooth(clamp(bare * 2.4)), lift = smooth(clamp((bare - 0.25) / 0.75));
      if (bare > 0) {
        const pivot = 30, arm = -swing * 1.86, cs = Math.cos(S.spin), sn = Math.sin(S.spin); own.handle.position.set(Math.sin(arm) * (91 - pivot) * U * sn, (pivot + Math.cos(arm) * (91 - pivot)) * U, Math.sin(arm) * (91 - pivot) * U * cs); own.handle.rotation.set(arm, S.spin, 0, "YXZ");
        const hop = Math.sin(lift * Math.PI) * 60, side = S.aside;
        own.cap.position.set(side[0][0] * U * lift, (111.6 - 104.4 * lift + hop) * U, side[0][1] * U * lift);
        own.globe.position.set(side[1][0] * U * lift, (lerp(81, 23, lift) + hop * 0.8) * U, side[1][1] * U * lift);
        own.seals.rotation.y = 0; upper.position.set(side[1][0] * U * lift, lerp(105.5 - 56.5, 46 + 1.5 - 56.5, lift) * U, side[1][1] * U * lift);
      }
      // light
      const dim = 1 - smooth(clamp(a * 4)); v.set(L, LED_Y, LAMP[2]); uni.uLamp.value.copy(v); uni.uTorch.value = S.glow;
      uni.uPower.value = power * lerp(0.05, 4.8 + 3.4 * lift, night) * dim; uni.uCap.value = 1 - lift; uni.uSoft.value = 1 - lift * 0.96;
      lampLight.position.copy(v).multiplyScalar(U); lampLight.position.y += 3 * U * lift; lampLight.intensity = power * lerp(0.4, 24, night) * dim * S.glow;
      const glow = power * dim * S.glow; M.glass.uClear.value = day * (1 - glow * 0.3);
      M.opal.emissiveIntensity = glow * (1 - lift) * lerp(0.75, 3.2, night) + glow * lift * 0.12 * night; M.chip.emissiveIntensity = glow * 20; M.bead.emissiveIntensity = glow * lerp(3, 26, night) * lerp(0.1, 1, lift);
      const F = film.look; F.bloom.value = lerp(0.04, 0.16, night * power); F.halation.value = lerp(0.04, 0.14, night * power); F.vignette.value = lerp(0.08, 0.28, night); F.exposure.value = lerp(1.5, 1.62, night); F.saturation.value = lerp(1.06, 1.18, day);
      uni.uWordOn.value = S.word; const posts = uni.uPosts.value, away = (1 - smooth(S.props)) * 900, props = S.props > 0.001; // the table is cleared and laid by sliding things along it
      for (const [t, x] of [[T.mug, 208], [T.map, 214], [T.matches, 96]]) { t.visible = props; t.position.x = (LAMP[0] + x + away) * U; }
      const adapt = lerp(2.1, 1, day); T.M.map.color.setScalar(adapt); T.M.match.color.setScalar(adapt * 0.9); T.M.enamel.color.set("#f6f3ea").multiplyScalar(lerp(1.5, 1, day)); // eyes open wider at night
      posts[0].set(T.mug.position.x / U, T.mug.position.z / U, 40, props ? 80 : 0); posts[1].set(T.matches.position.x / U, T.matches.position.z / U, 22, props ? 15 : 0);
      const boxAway = lerp(900, 0, smooth(S.box)); T.box.visible = S.box > 0.001; T.box.position.x = (LAMP[0] + S.boxAt + boxAway) * U; posts[2].set(T.box.position.x / U, T.box.position.z / U, 60, T.box.visible ? 176 : 0);
      // the coin leans on the foot; when the lantern opens it is the tenth thing on the axis
      const lifted = smooth(clamp(lean / 0.3)), [side, ax] = S.coinAt; T.coin.position.set(lerp((L - 25) * U, lantern.position.x + (Math.sin(lean) * ax + Math.cos(lean) * side) * U, lifted), lerp(12.1 * U, lantern.position.y + (Math.cos(lean) * ax - Math.sin(lean) * side) * U, lifted), lerp((LAMP[2] + 35.5) * U, LAMP[2] * U, lifted)); T.coin.rotation.set(lerp(Math.PI / 2 - 0.3, Math.PI / 2, lifted), lerp(-0.62, 0, lifted), 0, "YXZ");

      // ---- what hangs in front of the light, and the picture of its shadow ----
      const railed = S.railIn > 0.001, ringed = S.ring > 0.001, papered = S.paper > 0.001, wholed = S.whole > 0.001, any = railed || ringed || papered || wholed; let mag = 5, near = 9;
      rail.visible = railed || ringed; hung.forEach((h) => { h.g.visible = h.flat.visible = false; h.g.rotation.set(0, 0, 0); h.flat.rotation.set(0, 0, 0); });
      if (ringed) hung.forEach((h, i) => { // nine parts on a ring round the lamp; whatever is behind the lamp throws its shadow on the wall
        const th = S.ringTurn + (i / 9) * Math.PI * 2, [R, y0] = S.ringAt, x = L + Math.sin(th) * R, z = LAMP[2] - Math.cos(th) * R, y = y0 + 15 * Math.sin(i * 2.4) + (1 - smooth(S.ring)) * 700; h.g.visible = true; h.g.position.set(x * U, y * U, z * U); h.turnG.rotation.y = -th * 1.0 + 0.0;
        const far = LAMP[2] - z; if (far < 45) return; const m = SPREAD / far; h.flat.visible = Math.abs((x - L) * m) < 1500; h.flat.position.set(L + (x - L) * m, LED_Y + (y - LED_Y) * m, 0); h.flat.scale.setScalar(m / U); h.flatTurn.rotation.y = h.turnG.rotation.y + Math.atan2(x - L, far);
      }); else if (railed) hung.forEach((h, i) => {
        const off = i - S.rail, m = S.times?.[h.p.id] ?? h.times, [sx, sy] = S.shift?.[h.p.id] ?? [0, 0], away = clamp(Math.abs(off) + 1 - smooth(S.railIn));
        // wide: up on its thread and to the right, clear of the words on the left. Tall: sideways along a rack, under the heading
        const slide = clamp(off + (1 - smooth(S.railIn)) * (S.railOut ? -1 : 1), -1, 1), x = S.shadowAt[0] + sx + (S.rack ? slide * 560 * m : smooth(away * 2.4) * 560), y = S.shadowAt[1] + sy + (S.rack ? 0 : smooth(away * 1.9 - 0.12) * 1150);
        h.g.visible = h.flat.visible = Math.abs(off) < 0.96; if (Math.abs(off) < near) { near = Math.abs(off); mag = m; } if (!h.g.visible) return;
        const swingA = S.swing * (1 + 0.15 * off); h.g.position.set((L + (x - L) / m) * U, (LED_Y + (y - LED_Y) / m) * U, (LAMP[2] - SPREAD / m) * U); h.g.rotation.z = swingA; h.turnG.rotation.y = Math.abs(off) < 0.5 ? S.turn : 0;
        h.flat.position.set(x, y, 0); h.flat.rotation.z = swingA; h.flat.scale.setScalar(m / U); h.flatTurn.rotation.y = h.turnG.rotation.y;
      });
      whole.visible = wholeFlat.visible = wholed; if (wholed) { const [x, y0, m] = S.wholeAt, y = y0 + (1 - smooth(S.whole)) * 1100; whole.position.set((L + (x - L) / m) * U, (LED_Y + (y - LED_Y) / m) * U, (LAMP[2] - SPREAD / m) * U); whole.rotation.z = wholeFlat.rotation.z = S.swing; wholeFlat.position.set(x, y, 0); wholeFlat.scale.setScalar(m / U); if (!railed) mag = m; }
      if (papered && !paper) makePaper(); if (paper) { paper.g.visible = paper.flat.visible = paper.haze.visible = papered; }
      if (papered) { const [x0, ground, k] = S.paperAt, up = (1 - smooth(S.paper)) * -520; // the sheet rises from behind the table; moving the lamp moves its shadow the other way, thin paper less than thick
        for (const [real, flat, m] of [[paper.front, paper.flat, SHEET.m], [paper.back, paper.haze, SHEET.veil]]) { const cx = x0 + (SHEET.x0 + SHEET.w / 2) * k, cy = ground + (300 - (SHEET.y0 + SHEET.h / 2)) * k + up, px = LAMP[0] + (cx - LAMP[0]) / m, py = LED_Y + (cy - LED_Y) / m; real.position.set(px * U, py * U, (LAMP[2] - SPREAD / m) * U); real.scale.setScalar(k / m); flat.position.x = L + (px - L) * m; flat.position.y = cy; flat.scale.setScalar(k / U); } }
      uni.uDeep.value = 0.5 * S.paper; // words stand in the shadow of the paper, so it is darker than the others
      uni.uMaskOn.value = any ? clamp(Math.max(S.railIn, S.ring, S.paper, S.whole) * 4) : 0;
      if (any) { uni.uBlur.value = Math.max(lerp(papered ? 0.55 : 1.9, 70, 1 - lift) * (mag - 1), 1.2); maskCam.updateProjectionMatrix(); const env = renderer.getRenderTarget(); renderer.setRenderTarget(wallMask); renderer.render(shadowScene, maskCam); renderer.setRenderTarget(env); }

      // contact shadows under what stands on the table; baked again only when that changes
      const key = `${bare.toFixed(2)}|${a > 0.02 || lean > 0.02}|${S.aside}|${S.spin.toFixed(1)}`; const hideAll = (keep) => { const l = [wall, table, rail, whole, lantern, T.mug, T.map, T.matches, T.coin, T.box, paper?.g, pool, pool2, ...mirrors.map((m) => m.under)].filter((o) => o && !keep.includes(o)); return l; };
      mirrors.forEach((m) => { m.under.visible = false; });
      if (key !== pooled) { pooled = key; const p0 = lantern.position.clone(); pool.position.set(0, 0.002, 0); lantern.position.set(0, 0, 0); lantern.updateMatrixWorld(true); pool.bake(hideAll([lantern])); lantern.position.copy(p0); }
      const key2 = `${props}|${S.box > 0.001}`; if (key2 !== pooled2) { pooled2 = key2; const list = [T.mug, T.matches, T.map, T.box], p0 = list.map((o) => o.position.x); list.forEach((o) => { o.position.x -= (LAMP[0] + (o === T.box ? S.boxAt + boxAway : 170 + away)) * U; o.position.z -= 160 * U; o.updateMatrixWorld(true); }); pool2.position.set(0, 0.002, 0); pool2.bake(hideAll(list)); list.forEach((o, i) => { o.position.x = p0[i]; o.position.z += 160 * U; }); }
      pool.position.set(L * U, 0.002, LAMP[2] * U); pool.visible = lean < 0.02; pool2.visible = props || T.box.visible; pool2.position.set((LAMP[0] + (props ? 170 + away : S.boxAt + boxAway)) * U, 0.0025, 160 * U); pool.material.uniforms.k.value = pool2.material.uniforms.k.value = lerp(0.35, 0.66, day);
      for (const { under, g, pairs } of mirrors) { under.visible = g.visible; for (const [to, from] of pairs) { to.position.copy(from.position); to.quaternion.copy(from.quaternion); to.scale.copy(from.scale); } }

      const c = S.shot; camera.position.set(c.eye[0] * U, c.eye[1] * U, c.eye[2] * U); camera.rotation.set(0, 0, 0);
      const hT = c.w / camera.aspect; camera.fov = (2 * Math.atan(hT / 2) * 180) / Math.PI; camera.setViewOffset(el.clientWidth, el.clientHeight, (c.cx / c.w) * el.clientWidth, (-c.cy / hT) * el.clientHeight, el.clientWidth, el.clientHeight);
    }
    const toPx = (x, y, z) => { const c = S.shot, d = c.eye[2] - z, W = el.clientWidth, H = el.clientHeight, hT = (c.w * H) / W; return [W / 2 + (((x - c.eye[0]) / d - c.cx) / c.w) * W, H / 2 - (((y - c.eye[1]) / d - c.cy) / hT) * H]; };
    api = {
      S, own, lampX, renderer, scene, colour: recolour, wordAt(x, y, w) { const h = (w * WORD.h) / WORD.w; uni.uWordRect.value.set(x - w / 2, y, w, h); },
      /** mm in the room → CSS pixels on the stage */
      project: toPx,
      /** CSS pixels → mm on the wall */
      wallAt(px, py) { const c = S.shot, d = c.eye[2] - WALL_Z, W = el.clientWidth, H = el.clientHeight, hT = (c.w * H) / W; return [c.eye[0] + ((px / W - 0.5) * c.w + c.cx) * d, c.eye[1] + ((0.5 - py / H) * hT + c.cy) * d]; },
      /** CSS pixels per mm on the wall */
      wallScale() { const c = S.shot; return el.clientWidth / (c.w * (c.eye[2] - WALL_Z)); },
      /** Where a part of the open lantern is now, `out` mm to the side of its axis and `along` mm up it */
      partAt(id, out = 0, along = 0) { const lean = S.lean, y = along + (id === "upper" ? 105.5 : id === "lower" ? 56.5 : PARTS.find((p) => p.id === id).centre) + APART[id] * S.apart, x0 = lantern.position.x / U, y0 = lantern.position.y / U; return toPx(x0 + Math.sin(lean) * y + Math.cos(lean) * out, y0 + Math.cos(lean) * y - Math.sin(lean) * out, LAMP[2] + 20); },
    };
    S.shot = shot({ eye: [LAMP[0], 240, 1900], z: 150, at: [LAMP[0], 90], w: 420 }); api.wordAt(-290, 60, 640);
    return { render, api, dispose() { pool.free(); pool2.free(); wallMask.dispose(); paneTex.dispose(); envs.forEach((t) => t.dispose()); uni.uWord.value.dispose(); shadowScene.traverse((o) => o.material?.dispose()); plainOpal.dispose(); } };
  });
  return { ...stage, ...api, draw: () => stage.frame(0, 0) };
}
