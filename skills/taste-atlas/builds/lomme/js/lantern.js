// lantern.js: builds the nine parts from the measurements in parts.js. Used twice in the set: once whole, once hung up as spares.
import { THREE, speckle, paint } from "../../../techniques/recipes/scenes/_stage.js";
import { PARTS, WIRE, LED_Y, soften } from "./parts.js";

export const U = 0.02; // 1 unit = 50 mm

/** Turn an outline on a lathe with exact normals: flats stay flat, corners roll. */
export function turn(outline, seg = 96) {
  const pts = soften(outline), n = pts.length, pos = [], nor = [], uv = [], idx = [];
  let run = 0; const along = pts.map((p, i) => (i ? (run += Math.hypot(p.r - pts[i - 1].r, p.y - pts[i - 1].y)) : 0));
  for (let j = 0; j <= seg; j++) { const a = (j / seg) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); for (let i = 0; i < n; i++) { const p = pts[i]; pos.push(p.r * s * U, p.y * U, p.r * c * U); nor.push(p.nr * s, p.ny, p.nr * c); uv.push(j / seg, along[i] / 200); } }
  for (let j = 0; j < seg; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, a = j * n + i, b = j * n + k, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

function ringShape(r, teeth, depth) {
  const s = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, q = r - (i % 4 < 2 ? 0 : depth); s[i ? "lineTo" : "moveTo"](Math.cos(a) * q * U, Math.sin(a) * q * U); }
  return s;
}

/** Shared materials. `paint(colour)` recolours every lantern at once; `env(texture, k)` gives them the room to reflect. */
export function materials() {
  const fine = speckle(3, 96, 160, 256, [9, 3]), std = (o) => new THREE.MeshPhysicalMaterial(o);
  const M = {
    // two coats of lacquer: colour with a faint tooth, then a clear hard one that mirrors the window
    a: std({ roughness: 0.46, bumpMap: fine, bumpScale: 0.12, clearcoat: 1, clearcoatRoughness: 0.07 }),
    b: std({ roughness: 0.5, bumpMap: fine, bumpScale: 0.3, clearcoat: 0.25, clearcoatRoughness: 0.3 }),
    steel: std({ color: "#dfe2e4", metalness: 1, roughness: 0.16 }),
    alu: std({ color: "#d9dadb", metalness: 1, roughness: 0.3 }),
    cut: std({ color: "#f2efe8", metalness: 1, roughness: 0.2 }),         // edges cut bright after lacquering
    silicone: std({ roughness: 0.55, sheen: 0.4 }),
    board: std({ color: "#f3f1ea", roughness: 0.5 }), chip: std({ color: "#ffce5a", roughness: 0.4, emissive: "#ffb65c", emissiveIntensity: 0 }),
    bead: std({ color: "#fff4e0", roughness: 0.08, clearcoat: 1, emissive: "#ffc27a", emissiveIntensity: 0 }),
    dark: std({ color: "#17181a", roughness: 0.6 }), brass: std({ color: "#d9a94e", metalness: 1, roughness: 0.28 }),
    // flashed opal glass: a milky layer inside a clear one. Looked at straight on, the post behind it shows a little;
    // towards the edge the glass is seen lengthwise, gets dense and mirrors the room.
    opal: std({ color: "#f6f1e8", roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.025, emissive: "#ffffff", emissiveIntensity: 0, transparent: true, side: THREE.FrontSide }),
    print: new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }),
  };
  M.glass = { uClear: { value: 1 } };
  M.opal.onBeforeCompile = (sh) => {
    sh.uniforms.uClear = M.glass.uClear;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj; uniform float uClear;")
      .replace("#include <emissivemap_fragment>", `float dh = vObj.y - ${((LED_Y - 81) * U).toFixed(4)}; float face = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.);
      float hot = exp(-dh * dh * 6.5) * (.3 + .7 * pow(face, 1.8)); totalEmissiveRadiance *= mix(vec3(.66, .27, .075), vec3(1., .74, .43), hot) * (.4 + 1.6 * hot);
      float ends = smoothstep(.36, .455, abs(vObj.y)); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .80, .80), .55 * pow(1. - face, 2.2) + .5 * ends); // clear glass at the rims reads grey-green
      diffuseColor.a = mix(1., mix(1., .80, pow(face, 1.4)) , uClear); roughnessFactor = mix(roughnessFactor, .12, ends);`);
  };
  const sleeve = paint(1024, 512, (x) => { // a printed cell, no brand
    x.fillStyle = "#2f6f5e"; x.fillRect(0, 0, 1024, 512); x.fillStyle = "#f1efe6"; x.fillRect(0, 0, 90, 512); x.font = "700 92px Gabarito, Arial, sans-serif"; x.fillText("18650", 150, 150); x.font = "500 44px Gabarito, Arial, sans-serif"; x.fillText("3.6 V   3500 mAh   12.6 Wh", 150, 224); x.fillText("Lithium-ion. Recycle it.", 150, 286); x.font = "700 110px Arial, sans-serif"; x.fillStyle = "#2f6f5e"; x.fillText("+", 14, 180);
  }, { srgb: true });
  M.cell = std({ map: sleeve, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  // the print on the body: the name at reading size, and under the dial the scale its notch points at
  M.print.map = paint(2048, 512, (x) => { const w = 4096, h = 1024; x.clearRect(0, 0, w, h); x.scale(0.5, 0.5); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.font = "850 430px Gabarito, Arial, sans-serif"; x.fillText("Lomme", w / 2, 760); x.font = "560 104px Gabarito, Arial, sans-serif"; x.fillText("nine parts, one coin", w / 2, 930);
    for (let i = 0; i <= 24; i++) { const u = w / 2 + (i - 12) * 92, big = i % 6 === 0; x.fillRect(u - (big ? 11 : 6), 44, big ? 22 : 12, big ? 96 : 56); } x.font = "700 92px Gabarito, Arial, sans-serif"; x.fillText("5", w / 2 - 12 * 92 - 78, 138); x.fillText("240", w / 2 + 12 * 92 + 118, 138); }, { srgb: true });
  M.paint = (c) => { M.a.color.set(c.a); M.b.color.set(c.b); M.print.color.set(c.b); M.silicone.color.set(c.b).lerp(new THREE.Color(c.a), 0.55); };
  M.all = () => Object.values(M).filter((m) => m?.isMaterial);
  M.env = (tex, k) => M.all().forEach((m) => { m.envMap = tex; m.envMapIntensity = k * (m.metalness > 0.5 ? 1.25 : 1); });
  return M;
}

const wireCurve = () => {
  const pts = WIRE.points, full = [...pts, ...pts.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  return new THREE.CatmullRomCurve3(full.map(([x, y]) => new THREE.Vector3(x * U, y * U, 0)), false, "catmullrom", 0.35);
};

/** Each part is a group whose own origin is the part's centre, so it can be carried, turned and hung without knowing the lantern. */
export function buildParts(M, lod = 1) {
  const seg = Math.round(112 * lod), out = {};
  const add = (g, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const turned = (p, outline = p.outline) => turn(outline.map(([r, y, k]) => [r, y - p.centre, k]), seg);
  for (const p of PARTS) {
    const g = new THREE.Group(); g.name = p.id; out[p.id] = g;
    if (p.id === "handle") { const m = add(g, new THREE.TubeGeometry(wireCurve(), Math.round(220 * lod), (WIRE.d / 2) * U, 14), M.steel); m.position.y = -p.centre * U; for (const s of [-1, 1]) { const tip = add(g, new THREE.SphereGeometry((WIRE.d / 2) * U, 14, 10), M.steel); tip.position.set(s * 34 * U, (30 - p.centre) * U, 0); } }
    if (p.id === "cap") { add(g, turned(p), M.a); add(g, turn([[37.4, 105.7, 0], [38.12, 105.7, 0.2], [38.12, 104.3, 0.3], [37.4, 104.3, 0]].map(([r, y, k]) => [r, y - p.centre, k]), seg), M.cut); }
    if (p.id === "globe") add(g, turned(p), M.opal).castShadow = true;
    if (p.id === "seals") for (const y of [p.centre, p.pair]) { const m = add(g, new THREE.TorusGeometry(p.ring.r * U, (p.ring.d / 2) * U, 14, seg), M.silicone); m.rotation.x = Math.PI / 2; m.position.y = (y - p.centre) * U; m.name = y === p.centre ? "lower" : "upper"; }
    if (p.id === "light") {
      add(g, turned(p), M.alu);
      const top = (y) => (y - p.centre) * U;
      add(g, turn([[0, 76.4, 0], [8.4, 76.4, 0.2], [8.4, 76, 0.1], [0, 76, 0]].map(([r, y, k]) => [r, y - p.centre, k]), 40), M.board);
      const chip = add(g, new THREE.BoxGeometry(3 * U, 0.8 * U, 3 * U), M.chip); chip.position.y = top(76.8);
      const bead = add(g, new THREE.SphereGeometry(3.6 * U, 24, 16), M.bead); bead.position.y = top(LED_Y - 0.6); bead.castShadow = false;
      for (const x of [-6.2, 6.2]) { const pad = add(g, new THREE.BoxGeometry(2 * U, 0.5 * U, 3 * U), M.brass); pad.position.set(x * U, top(76.6), 0); }
      add(g, turn([[0, 46.5, 0], [22, 46.5, 0.2], [22, 46, 0.1], [0, 46, 0]].map(([r, y, k]) => [r, y - p.centre, k]), 48), M.dark);
      for (let i = 0; i < 5; i++) { const c = add(g, new THREE.BoxGeometry((i % 2 ? 5 : 3) * U, 1.8 * U, 3 * U), M.dark), a = 0.5 + i * 1.18; c.position.set(Math.sin(a) * 15 * U, top(47.2), Math.cos(a) * 15 * U); c.rotation.y = a; }
      add(g, new THREE.CylinderGeometry(3 * U, 3 * U, 1.6 * U, 24), M.brass).position.y = top(38.6);
    }
    if (p.id === "dial") {
      const s = ringShape(p.ring.outer, p.ring.teeth, 0.9), hole = new THREE.Path(); hole.absarc(0, 0, p.ring.inner * U, 0, Math.PI * 2, true); s.holes.push(hole);
      const bevel = 0.7 * U, geo = new THREE.ExtrudeGeometry(s, { depth: p.ring.h * U - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 64 });
      geo.translate(0, 0, (-p.ring.h * U) / 2 + bevel); geo.rotateX(-Math.PI / 2); add(g, geo, M.b);
      const mark = add(g, new THREE.BoxGeometry(2.2 * U, 9.2 * U, 1.2 * U), M.cut); mark.position.set(0, 0, 37.8 * U); mark.name = "notch";
    }
    if (p.id === "body") {
      add(g, turned(p), M.a);
      add(g, turn([[36.4, 44.95, 0], [37.2, 44.35, 0.2], [38.1, 43.2, 0.2], [37.4, 43, 0]].map(([r, y, k]) => [r, y - p.centre, k]), seg), M.cut);
      const label = add(g, new THREE.CylinderGeometry(38.05 * U, 38.05 * U, 30 * U, 64, 1, true, -1.58, 3.16), M.print); label.position.y = (26.6 - p.centre) * U; label.castShadow = false; label.name = "print";
    }
    if (p.id === "battery") {
      const r = (p.cell.d / 2) * U, l = p.cell.l * U, tube = turn([[0, l / U / 2 - 0.8, 0], [6.6, l / U / 2 - 0.8, 0.2], [6.8, l / U / 2 - 0.2, 0.2], [9.2, l / U / 2 - 0.2, 1.1], [9.2, -l / U / 2, 1.1], [0, -l / U / 2, 0]], 48);
      const q = tube.attributes.position, t = tube.attributes.uv; for (let i = 0; i < q.count; i++) t.setXY(i, 1 - (q.getY(i) / l + 0.5), Math.atan2(q.getX(i), q.getZ(i)) / Math.PI / 1.2 + 0.62);
      const inner = new THREE.Group(); inner.rotation.z = Math.PI / 2; g.add(inner); add(inner, tube, M.cell);
      add(inner, new THREE.CylinderGeometry(3.6 * U, 3.6 * U, 1.6 * U, 28), M.steel).position.y = l / 2 - 0.2 * U; add(inner, new THREE.CylinderGeometry(6.4 * U, 6.4 * U, 0.4 * U, 32), M.steel).position.y = -l / 2; void r;
    }
    if (p.id === "base") {
      add(g, turned(p), M.b); add(g, turn([[33.9, 1.4, 0.5], [36.9, 1.4, 0.5], [36.9, -0.5, 0.5], [33.9, -0.5, 0.5]].map(([r, y, k]) => [r, y - p.centre, k]), seg), M.dark); // rubber foot
      const port = new THREE.Group(); port.rotation.y = 0.62; g.add(port); const hole = (w, h, d, mat, z) => { const s = new THREE.Shape(), q = h / 2; s.absarc((w / 2 - q) * U, 0, q * U, -Math.PI / 2, Math.PI / 2).absarc(-(w / 2 - q) * U, 0, q * U, Math.PI / 2, Math.PI * 1.5); const m = add(port, new THREE.ExtrudeGeometry(s, { depth: d * U, bevelEnabled: false, curveSegments: 12 }), mat); m.position.set(0, (5.2 - p.centre) * U, z * U); return m; };
      hole(10.4, 4.6, 1.4, M.steel, 36.9); hole(9, 3.2, 1.5, M.dark, 36.9); hole(6.4, 0.8, 1.6, M.brass, 36.9);
    }
  }
  return out;
}

/** The closed lantern: every part at its measured height. */
export function assemble(parts) { const g = new THREE.Group(); for (const p of PARTS) { parts[p.id].position.y = p.centre * U; g.add(parts[p.id]); } return g; }
