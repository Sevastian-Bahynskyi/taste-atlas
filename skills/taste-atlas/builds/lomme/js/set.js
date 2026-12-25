// set.js: the room. One table, one wall, one lantern, and nine spares hanging on threads.
// Day: a studio sun. Night: the only light is the lantern, and the wall works out what that light does:
// falloff with the square of the distance, a belt cut by the cap and the body, and the shadow of whatever hangs in front of it.
//
// How the shadow is made. Real light would cast it, but a cube shadow map is coarse and slow, and the drawing on top must match to the
// millimetre. So every spare is drawn once more, flat black on white, at the place and size its shadow has on the wall
// (wall distance ÷ part distance), and the wall reads that picture. Its blur is the true penumbra: 3 mm of light, or 70 mm with the globe on.
import { THREE, createStage, studio, contactShadow, paint, speckle, lerp, clamp, smooth, span } from "../../../techniques/recipes/scenes/_stage.js";
import { PARTS, COLOURS, LED_Y } from "./parts.js";
import { U, materials, buildParts, assemble } from "./lantern.js";

const WALL_Z = -750, LAMP = [-290, 0, 150];           // mm
export const SPREAD = LAMP[2] - WALL_Z;               // light to wall, 900 mm
const MASK = { x: -900, y: -60, w: 1800, h: 1000 };   // the piece of wall that can hold a shadow
// how many times bigger than the part its shadow is; the part hangs SPREAD ÷ this from the light
export const TIMES = { handle: 3.2, cap: 5, globe: 5.6, seals: 6, light: 7, dial: 5, body: 5, battery: 6, base: 5 };
// how far each part's centre rises when the lantern is taken apart, mm
const APART = { base: 0, battery: 34, body: 66, dial: 104, light: 134, lower: 158, globe: 180, upper: 204, cap: 226, handle: 262 };

// A shot is a camera that never tilts, so walls stay upright: eye position, and the window it sees on a plane at z.
//   { eye: [x, y, z], z, at: [x, y], w }   w = visible width at that plane, all in mm
const window_ = (s) => { const d = s.eye[2] - s.z; return { eye: s.eye, cx: (s.at[0] - s.eye[0]) / d, cy: (s.at[1] - s.eye[1]) / d, w: s.w / d }; };
const mixShot = (a, b, k) => ({ eye: a.eye.map((v, i) => lerp(v, b.eye[i], k)), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), w: Math.exp(lerp(Math.log(a.w), Math.log(b.w), k)) });

export function createSet(el, opts = {}) {
  let api;
  const stage = createStage(el, { label: "Lomme, a small lantern with a round opal globe, on a table in front of a painted wall", capture: opts.capture, maxDpr: opts.maxDpr, film: { exposure: 1.5, bloom: 0.05, halation: 0.05, cut: 1.7, grain: 0.012, vignette: 0.12, contrast: 0.2, saturation: 1.06 } }, ({ scene, camera, renderer, film }) => {
    camera.near = 4; camera.far = 120; scene.background = new THREE.Color("#000");
    const M = materials(), col = { ...COLOURS[opts.colour ?? "tomato"] };
    scene.environment = studio(renderer, [
      { at: [-8, 7, 7], size: [10, 9], power: 5.4, color: "#fff7ec", soft: 0.35 }, { at: [9, 3, 2], size: [2.4, 10], power: 9, color: "#eef4ff", soft: 0.2 },
      { at: [0, 10, 0], size: [9, 5], power: 3.4, soft: 0.4 }, { at: [6, 1, 9], size: [5, 7], power: 1.5, soft: 0.5 }, { at: [-3, -1, 10], size: [5, 5], power: 0.9, soft: 0.5 },
    ], { room: "#55575c" });
    const sun = new THREE.DirectionalLight("#fff1dc", 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 11, bottom: -3, near: 1, far: 40 });
    const lampLight = new THREE.PointLight("#ffc07c", 0, 0, 2); scene.add(lampLight);

    // ---- wall and table: ordinary painted surfaces, plus the lantern's own light worked out per pixel ----
    const wallMask = new THREE.WebGLRenderTarget(opts.small ? 1152 : 2048, opts.small ? 640 : 1138, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: true });
    const uni = { uLamp: { value: new THREE.Vector3() }, uPower: { value: 0 }, uWarm: { value: new THREE.Color("#ffc58c") }, uMask: { value: wallMask.texture }, uRect: { value: new THREE.Vector4(MASK.x, MASK.y, MASK.w, MASK.h) }, uBlur: { value: 3 }, uMaskOn: { value: 0 }, uCap: { value: 1 }, uSoft: { value: 1 }, uWord: { value: null }, uWordRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uWordColour: { value: new THREE.Color() }, uWordOn: { value: 1 } };
    const lit = (mat, isWall) => {
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uni);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMm;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvMm = (modelMatrix * vec4(position, 1.)).xyz * ${(1 / U).toFixed(1)};`);
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
          varying vec3 vMm; uniform vec3 uLamp, uWarm, uWordColour; uniform float uPower, uBlur, uMaskOn, uCap, uSoft, uWordOn; uniform sampler2D uMask, uWord; uniform vec4 uRect, uWordRect;
          float shade(vec2 mm){ vec2 uv = (mm - uRect.xy) / uRect.zw; if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 0.;
            float s = 0., n = 0.; vec2 r = uBlur * .5 / uRect.zw; float lod = max(0., log2(uBlur * .32 / uRect.z * float(textureSize(uMask, 0).x)));
            for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 16.); s += textureLod(uMask, uv + vec2(cos(a), sin(a)) * q * r, lod).r; n += 1.; } return s / n; }`)
          .replace("#include <color_fragment>", `#include <color_fragment>
          ${isWall ? "vec2 wq = (vMm.xy - uWordRect.xy) / uWordRect.zw; if (wq.x > 0. && wq.x < 1. && wq.y > 0. && wq.y < 1.) diffuseColor.rgb = mix(diffuseColor.rgb, uWordColour, texture2D(uWord, wq).r * uWordOn);" : ""}`)
          .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          vec3 toLamp = uLamp - vMm; float d2 = dot(toLamp, toLamp), flatD = length(toLamp.xz); vec3 l = toLamp / sqrt(d2);
          float up = -toLamp.y / flatD;                                                    // slope of the ray leaving the lamp
          float belt = mix(1., 1. - smoothstep(.68 - .5 * uSoft, .68 + .5 * uSoft, up), uCap);      // the cap cuts the light above 34 degrees
          belt *= smoothstep(-.60 - .02 - .25 * uSoft, -.60 + .02 + .1 * uSoft, up);                // the body cuts it below 31 degrees: a dark ring at the foot
          float e = ${isWall ? "1." : ".42"} * uPower * 1e5 / d2 * max(dot(l, ${isWall ? "vec3(0., 0., 1.)" : "vec3(0., 1., 0.)"}), ${isWall ? "0." : ".02"}) * belt;
          ${isWall ? "e *= 1. - shade(vMm.xy) * uMaskOn;" : ""}
          reflectedLight.directDiffuse += diffuseColor.rgb * uWarm * e;`);
      };
      return mat;
    };
    const tooth = speckle(12, 112, 144, 256, [60, 60]);
    const wallMat = lit(new THREE.MeshStandardMaterial({ roughness: 0.94, envMapIntensity: 0.62, bumpMap: tooth, bumpScale: 0.25 }), true), tableMat = lit(new THREE.MeshStandardMaterial({ roughness: 0.66, envMapIntensity: 0.62, bumpMap: tooth, bumpScale: 0.18 }), false);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), wallMat); wall.position.set(0, 30, WALL_Z * U); wall.receiveShadow = true; scene.add(wall);
    const table = new THREE.Mesh(new THREE.PlaneGeometry(120, 60).rotateX(-Math.PI / 2), tableMat); table.position.set(0, 0, WALL_Z * U + 30); table.receiveShadow = true; scene.add(table);

    // the name, painted on the wall
    const WORD = { w: 640, h: 230 };
    const word = paint(2048, 736, (x, w, h) => { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic"; let s = 760; do { s -= 4; x.font = `900 ${s}px Gabarito, "Arial Black", Arial, sans-serif`; } while (x.measureText("Lomme").width > w * 0.985); x.fillText("Lomme", w / 2, h * 0.93); });
    uni.uWord.value = word;

    // ---- the lantern, and the spares ----
    const own = buildParts(M), lantern = assemble(own); scene.add(lantern); lantern.position.set(LAMP[0] * U, 0, LAMP[2] * U);
    const upper = own.seals.getObjectByName("upper"), lower = own.seals.getObjectByName("lower");
    const spares = buildParts(M, 0.8), rail = new THREE.Group(); scene.add(rail);
    const threadMat = new THREE.MeshStandardMaterial({ color: "#f3e6d2", roughness: 0.9 }), black = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide });
    const shadowScene = new THREE.Scene(); shadowScene.background = new THREE.Color("#000000"); shadowScene.overrideMaterial = black;
    const maskCam = new THREE.OrthographicCamera(MASK.x, MASK.x + MASK.w, MASK.y + MASK.h, MASK.y, -900, 900);
    const hung = PARTS.map((p) => {
      const g = new THREE.Group(), body = spares[p.id], turnG = new THREE.Group(); turnG.add(body); g.add(turnG); rail.add(g);
      if (p.id === "seals") { body.children[1].visible = false; body.children[0].position.y = 0; }
      if (p.view === "face") body.rotation.x = Math.PI / 2;
      const box = new THREE.Box3().setFromObject(g), top = p.id === "handle" ? (152.5 - p.centre) * U : box.max.y;
      const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * U, 0.35 * U, 700 * U, 6), threadMat); thread.position.y = top + 350 * U; g.add(thread);
      const flat = g.clone(true); shadowScene.add(flat); flat.traverse((o) => { if (o.isMesh && o.name === "print") o.visible = false; });
      return { p, g, turnG, flat, flatTurn: flat.children[0], times: TIMES[p.id] };
    });

    const pool = contactShadow(renderer, scene, { size: 5, height: 0.6, y: 0, blur: 1.5, opacity: 0.7, color: "#120a10", res: 256 }); scene.add(pool); pool.position.x = 0;

    // ---- state: the page writes it, render() reads it and keeps nothing else ----
    const S = { day: 1, lumens: 120, on: 1, apart: 0, bare: 0, rail: 0, railIn: 0, swing: 0, turn: 0, spin: 0.35, tilt: 0, word: 1, shot: null, target: [0, 0, 0], shadowAt: [-70, 345], step: 980 };
    const recolour = (c) => { Object.assign(col, c); M.paint(col); wallMat.color.set(col.wall); tableMat.color.set(col.table); uni.uWordColour.value.set(col.word); uni.uWarm.value.set(col.warm); };
    recolour(col);
    let pooled = "";
    const v = new THREE.Vector3();
    function render() {
      const { day } = S, night = 1 - day, bare = S.bare, power = S.on * S.lumens / 240, a = S.apart;
      // room light. At night a little blue stays, or the room would be a hole
      sun.intensity = 3.3 * day; sun.position.set((LAMP[0] - 260) * U, 620 * U, (LAMP[2] + 420) * U); sun.target.position.set(LAMP[0] * U, 0, LAMP[2] * U);
      scene.environmentIntensity = lerp(0.09, 0.72, day); M.steel.envMapIntensity = M.alu.envMapIntensity = lerp(3, 1, day);
      // the lantern: closed, taken apart, or open with globe and cap set aside
      lantern.position.set(LAMP[0] * U, 0, LAMP[2] * U); lantern.rotation.set(S.tilt, 0, 0);
      const open = (id, k) => (APART[id] * k) * U, e = a;
      for (const p of PARTS) { const g = own[p.id]; g.position.set(0, p.centre * U + open(p.id === "seals" ? "lower" : p.id, e), 0); g.rotation.set(0, S.spin, 0); }
      upper.position.y = (105.5 - 56.5 + (APART.upper - APART.lower) * e) * U; own.battery.rotation.y = S.spin + 0.25;
      const swing = smooth(clamp(bare * 2.4)), lift = smooth(clamp((bare - 0.25) / 0.75));
      if (bare > 0) {
        const pivot = 30, arm = -swing * 1.86; own.handle.position.set(0, (pivot + Math.cos(arm) * (91 - pivot)) * U, Math.sin(arm) * (91 - pivot) * U); own.handle.rotation.set(arm, 0, 0);
        const hop = Math.sin(lift * Math.PI) * 60, side = S.aside ?? [[96, -10], [-92, -40]];
        own.cap.position.set(side[0][0] * U * lift, (lerp(111.6, 111.6 - 104.4, lift) + hop) * U, side[0][1] * U * lift);
        own.globe.position.set(side[1][0] * U * lift, (lerp(81, 23, lift) + hop * 0.8) * U, side[1][1] * U * lift);
        upper.position.y = lerp(105.5 - 56.5, 1.5 + 104.6 - 104.4 + 46 - 56.5, lift) * U; upper.position.x = side[1][0] * U * lift; upper.position.z = side[1][1] * U * lift;
        own.seals.rotation.y = 0;
      } else { upper.position.x = upper.position.z = 0; }
      const lampUp = LED_Y + open("light", e) / U; v.set(LAMP[0], lampUp, LAMP[2]);
      uni.uLamp.value.copy(v); uni.uPower.value = power * lerp(0.05, 4.8 + 3.4 * lift, night) * (1 - smooth(clamp(a * 4))); uni.uCap.value = 1 - lift; uni.uSoft.value = 1 - lift * 0.96;
      lampLight.position.copy(v).multiplyScalar(U); lampLight.position.y += 3 * U * lift; lampLight.intensity = power * lerp(0.4, 13, night) * (1 - smooth(clamp(a * 4)));
      const glow = power * (1 - smooth(clamp(a * 4)));
      M.opal.emissiveIntensity = glow * (1 - lift) * lerp(0.75, 3.4, night) + glow * lift * 0.12 * night; M.chip.emissiveIntensity = glow * 20; M.bead.emissiveIntensity = glow * lerp(3, 26, night) * lerp(0.1, 1, lift);
      film.look.bloom.value = lerp(0.04, 0.16, night * power); film.look.halation.value = lerp(0.04, 0.14, night * power); film.look.vignette.value = lerp(0.1, 0.3, night); film.look.exposure.value = lerp(1.78, 1.62, night);
      film.look.saturation.value = lerp(1.06, 1.24, day); uni.uWordOn.value = S.word;

      // spares on the rail
      const inn = S.railIn; rail.visible = inn > 0.001; uni.uMaskOn.value = clamp(inn * 3);
      if (rail.visible) {
        let mag = 5, near = 9;
        hung.forEach((h, i) => {
          const off = i - S.rail, x = S.shadowAt[0] + off * S.step, y = S.shadowAt[1] + (1 - smooth(inn)) * 900, m = h.times;
          h.g.visible = h.flat.visible = Math.abs(off) < 1.6; if (Math.abs(off) < near) { near = Math.abs(off); mag = m; }
          if (!h.g.visible) return;
          const at = [LAMP[0] + (x - LAMP[0]) / m, LED_Y + (y - LED_Y) / m, LAMP[2] - SPREAD / m], swingA = S.swing * (1 + 0.15 * off);
          h.g.position.set(at[0] * U, at[1] * U, at[2] * U); h.g.rotation.z = swingA; h.turnG.rotation.y = Math.abs(off) < 0.5 ? S.turn : 0;
          h.flat.position.set(x, y, 0); h.flat.rotation.z = swingA; h.flat.scale.setScalar(m / U); h.flatTurn.rotation.y = h.turnG.rotation.y;
        });
        uni.uBlur.value = lerp(3, 70, 1 - lift) * (mag - 1); maskCam.updateProjectionMatrix();
        const env = renderer.getRenderTarget(); renderer.setRenderTarget(wallMask); renderer.render(shadowScene, maskCam); renderer.setRenderTarget(env);
      }
      // contact shadow under what stands on the table; baked again only when that changes
      const key = `${bare.toFixed(2)}|${(a > 0.02) | 0}|${S.aside}`;
      if (key !== pooled) { pooled = key; const rv = rail.visible; rail.visible = false; pool.position.set(0, 0.002, 0); lantern.position.set(0, 0, 0); lantern.updateMatrixWorld(true); pool.bake([wall, table]); lantern.position.set(LAMP[0] * U, 0, LAMP[2] * U); rail.visible = rv; }
      pool.position.set(LAMP[0] * U, 0.002, LAMP[2] * U); pool.material.uniforms.k.value = lerp(0.3, 0.62, day);

      const c = S.shot; camera.position.set(c.eye[0] * U, c.eye[1] * U, c.eye[2] * U); camera.rotation.set(0, 0, 0);
      const hT = c.w / camera.aspect; camera.fov = (2 * Math.atan(hT / 2) * 180) / Math.PI; camera.setViewOffset(el.clientWidth, el.clientHeight, (c.cx / c.w) * el.clientWidth, (-c.cy / hT) * el.clientHeight, el.clientWidth, el.clientHeight); // three resets aspect from the first two film.look.aperture.value = 0;
    }
    api = {
      S, colour: recolour, wordAt(x, y, w) { const h = (w * WORD.h) / WORD.w; uni.uWordRect.value.set(x - w / 2, y, w, h); }, renderer, scene, own,
      /** mm in the room → CSS pixels on the stage */
      project(x, y, z) { const c = S.shot, d = c.eye[2] - z, W = el.clientWidth, H = el.clientHeight, hT = c.w / camera.aspect; return [W / 2 + (((x - c.eye[0]) / d - c.cx) / c.w) * W, H / 2 - (((y - c.eye[1]) / d - c.cy) / hT) * H]; },
      /** CSS pixels per mm on the wall */
      wallScale() { const c = S.shot; return el.clientWidth / (c.w * (c.eye[2] - WALL_Z)); },
    };
    S.shot = window_({ eye: [LAMP[0], 240, 1900], z: 150, at: [LAMP[0], 90], w: 420 }); api.wordAt(-290, 60, 640);
    return { render, api, dispose() { pool.free(); wallMask.dispose(); M.all().forEach((m) => m.dispose()); } };
  });
  return { ...stage, ...api, draw: () => stage.frame(0, 0), shot: window_, mixShot, LAMP, WALL_Z, APART };
}
