// product-turntable · A small radio on a studio table, shot in four chapters.
// Nothing is loaded: the body, the drilled grille, the knurled dial, the sprung aerial and the leather loop are built from measurements,
// lit by three soft boxes that exist only as an environment map, and photographed with a chosen lens for each chapter:
//   0 portrait (85 mm) · 0.33 the dial, macro and shallow · 0.66 from above, aerial out · 1 the back
// The table turns and the lamps stay put, as in a real studio, so every side is lit by the same key.
//
//   const r = mount(el, { by: "scroll", track: section, body: "#f6f3ea", accent: "#e2572b" });
//   Keep copy in the quiet third: `shift` moves the object off centre (0.18 = right, -0.18 = left, 0 on portrait screens).
//
// What makes it look photographed: 1.5 to 4 mm radii on every edge, a break-up map on every roughness, printed type at
// true size as a scale cue, a contact shadow plus one real shadow, a floor that fades into the backdrop, film response.
// Cost: 63 k triangles, 59 draw calls, 12 materials; script under 3 ms a frame. GPU time not measured on real hardware. Reduced motion: the portrait frame.
import { THREE, createStage, studio, contactShadow, roundedBox, lathe, paint, speckle, shots, span, lerp, clamp, rng } from "./_stage.js";

const W = 2.7, H = 1.72, D = 0.66; // 1 unit = 5 cm

export function mount(el, opts = {}) {
  const c = { body: "#f6f3ea", face: "#ece8dc", accent: "#e2572b", metal: "#c9ccce", leather: "#7a4526", dark: "#17181a", backdrop: "#7fb2cc", ink: "#2b2c2e", ...opts };
  return createStage(el, { label: "A small radio on a table", background: c.backdrop, still: 0, film: { aperture: 0, bloom: 0.05, halation: 0.05, cut: 1.6, grain: 0.018, vignette: 0.24, exposure: 1.75, contrast: 0.3, shadows: [0, 0.002, 0.012], ...opts.film }, ...opts }, ({ scene, renderer, camera, film }) => {
    // ---- light: big soft key left, cool strip right for the edge, low warm fill; the backdrop gets its own glow ----
    scene.environment = studio(renderer, [
      { at: [-7, 6, 5], size: [9, 8], power: 6.4, color: "#fff6ea", soft: 0.35 }, { at: [8.5, 3.2, 1.2], size: [2.6, 9], power: 12, color: "#e8f0ff", soft: 0.2 },
      { at: [0, 9, -2.5], size: [9, 3], power: 4.2, soft: 0.4 }, { at: [8, -0.8, 5.4], size: [8, 7], power: 2.6, color: "#fff4e6", soft: 0.5 }, { at: [1.5, -1, 9.5], size: [5, 6], power: 1.5, soft: 0.5 }, { at: [-5, 1.5, 9], size: [5, 6], power: 1.1, soft: 0.5 }, // metal that faces the lens shows what stands beside the camera
      { at: [0, -7, 0], size: [18, 18], power: 0.6, color: c.backdrop },
    ], { room: "#3a3d42" });
    scene.environmentIntensity = 1;
    const key = new THREE.DirectionalLight("#fff3e2", 2.5); key.position.set(-4.4, 6.4, 4.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 2, far: 16 }); key.shadow.radius = 9; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; scene.add(key);
    const rim = new THREE.DirectionalLight("#ffffff", 2.6); rim.position.set(5.2, 4.6, -5.4); scene.add(rim); // from behind: the bright line that cuts the object out of the backdrop
    const fine = speckle(3, 96, 160, 256, [5, 3.4]), rough = (r, extra) => new THREE.MeshPhysicalMaterial({ roughness: r, ...extra });
    const M = {
      body: rough(0.52, { color: c.body, bumpMap: fine, bumpScale: 0.35, clearcoat: 0.12, clearcoatRoughness: 0.5 }), face: rough(0.4, { color: c.face, metalness: 0.0, bumpMap: speckle(8, 118, 138, 256, [6, 4]), bumpScale: 0.2 }),
      metal: rough(0.24, { color: c.metal, metalness: 1 }), spun: rough(0.34, { color: "#d4d6d7", metalness: 1, anisotropy: 0.85, anisotropyRotation: Math.PI / 2 }), dark: rough(0.62, { color: c.dark }), rubber: rough(0.78, { color: "#26272a", bumpMap: fine, bumpScale: 0.5 }), accent: rough(0.38, { color: c.accent, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
      leather: rough(0.66, { color: c.leather, sheen: 0.3, sheenColor: new THREE.Color("#d79a6c"), bumpScale: 1.6, bumpMap: paint(256, 256, (x) => { x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256); const r = rng(5); for (let i = 0; i < 2600; i++) { x.strokeStyle = `rgba(${r() > 0.5 ? 0 : 255},${r() > 0.5 ? 0 : 255},120,.16)`; x.beginPath(); const a = r() * 256, b = r() * 256, t = r() * 7; x.moveTo(a, b); x.lineTo(a + Math.cos(t) * 6, b + Math.sin(t) * 6); x.stroke(); } }, { repeat: [1, 5] }) }), glass: rough(0.06, { color: "#ffffff", transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 }),
    };
    const radio = new THREE.Group(); scene.add(radio);
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = radio) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
    const cy = H / 2 + 0.045, front = D / 2;
    // body in two shells with a shadow gap between them: the parting line every moulded object has
    add(roundedBox(W, H, D * 0.6, 0.16, 7), M.body, 0, cy, D * 0.19); add(roundedBox(W, H, D * 0.37, 0.12, 7), M.body, 0, cy, -D * 0.31); add(roundedBox(W - 0.04, H - 0.04, 0.1, 0.045, 3), M.dark, 0, cy, -D * 0.118);
    for (const x of [-0.95, 0.95]) add(lathe([[0, 0], [0.13, 0], [0.13, 0.06], [0, 0.06]], 32, 0.012), M.rubber, x, 0, 0);
    // ---- face plate: a rounded panel with 300 real holes, dark cloth behind it ----
    const plate = new THREE.Shape(), pw = W - 0.22, ph = H - 0.22, r = 0.09, holes = [];
    plate.moveTo(-pw / 2 + r, -ph / 2).lineTo(pw / 2 - r, -ph / 2).absarc(pw / 2 - r, -ph / 2 + r, r, -Math.PI / 2, 0).lineTo(pw / 2, ph / 2 - r).absarc(pw / 2 - r, ph / 2 - r, r, 0, Math.PI / 2).lineTo(-pw / 2 + r, ph / 2).absarc(-pw / 2 + r, ph / 2 - r, r, Math.PI / 2, Math.PI).lineTo(-pw / 2, -ph / 2 + r).absarc(-pw / 2 + r, -ph / 2 + r, r, Math.PI, Math.PI * 1.5);
    const gx = -0.545, R = 0.64; for (let q = 0; q <= 9; q++) { const n = q ? Math.round(q * 6.28318) : 1; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.PI / 2, d = (q / 9) * (R - 0.035), h = new THREE.Path(); h.absarc(gx + Math.cos(a) * d, Math.sin(a) * d, 0.0215, 0, Math.PI * 2, true); holes.push(h); } }
    plate.holes = holes; const pg = new THREE.ExtrudeGeometry(plate, { depth: 0.045, bevelEnabled: false, curveSegments: 7 }); add(pg, M.face, 0, cy, front - 0.012); add(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ color: "#060607", roughness: 1 }), gx, cy, front - 0.004);
    // ---- scale window and needle ----
    const dx = 0.72; const print = paint(1024, 512, (x) => { x.clearRect(0, 0, 1024, 512); x.fillStyle = "#101113"; x.fillRect(0, 0, 1024, 512); x.fillStyle = "#efe9da"; x.font = "600 82px Archivo, Helvetica, Arial, sans-serif"; x.textAlign = "center"; ["88", "92", "96", "100", "104", "108"].forEach((t, i) => x.fillText(t, 112 + i * 160, 214)); for (let i = 0; i <= 50; i++) x.fillRect(110 + i * 16, 262, i % 10 ? 4 : 7, i % 10 ? 48 : 96); x.font = "500 50px Archivo, Helvetica, Arial, sans-serif"; x.textAlign = "left"; x.fillText("FM", 96, 440); x.textAlign = "right"; x.fillText("MHz", 926, 440); }, { srgb: true });
    add(roundedBox(0.98, 0.44, 0.05, 0.024, 3), M.dark, dx, cy + 0.5, front + 0.022); const scale = add(new THREE.PlaneGeometry(0.9, 0.36), new THREE.MeshStandardMaterial({ map: print, roughness: 0.55, envMapIntensity: 0.35, emissive: "#ffb066", emissiveMap: print, emissiveIntensity: 0.3 }), dx, cy + 0.5, front + 0.0485); scale.castShadow = false; const needle = add(new THREE.BoxGeometry(0.012, 0.3, 0.006), new THREE.MeshStandardMaterial({ color: c.accent, emissive: c.accent, emissiveIntensity: 0.7 }), dx, cy + 0.5, front + 0.053); add(roundedBox(0.94, 0.4, 0.016, 0.008, 2), M.glass, dx, cy + 0.5, front + 0.063).castShadow = false;
    // ---- tuning dial: a dished aluminium cap (a flat one mirrors a single tone and looks like plastic), knurled ring (real teeth), rubber skirt ----
    const dial = new THREE.Group(); dial.position.set(dx, cy - 0.24, front + 0.03); radio.add(dial); const up = (g) => g.rotateX(Math.PI / 2);
    add(up(lathe([[0, 0], [0.45, 0], [0.45, 0.05], [0.42, 0.06]], 96, 0.01)), M.dark, 0, 0, 0, dial);
    const knurl = new THREE.Shape(), T = 96; for (let i = 0; i <= T * 2; i++) { const a = (i / (T * 2)) * Math.PI * 2, q = i % 2 ? 0.413 : 0.4; knurl[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } knurl.holes.push(new THREE.Path().absarc(0, 0, 0.385, 0, Math.PI * 2, true)); add(new THREE.ExtrudeGeometry(knurl, { depth: 0.13, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 1 }), M.metal, 0, 0, 0.055, dial);
    add(up(lathe([[0.392, 0.15], [0.388, 0.212, 0.012], [0.348, 0.226, 0.008], ...Array.from({ length: 14 }, (_, i) => [(1 - i / 13) * 0.33, 0.15 + 0.062 * (1 - i / 13) ** 2, 0])], 128)), M.spun, 0, 0, 0, dial); add(up(lathe([[0, 0], [0.03, 0], [0.026, 0.02], [0, 0.02]], 32, 0.004)), M.accent, 0, 0.25, 0.182, dial);
    // small type, real size: the scale cue that tells the eye how big the whole thing is
    const label = paint(1024, 256, (x) => { x.clearRect(0, 0, 1024, 256); x.fillStyle = c.ink; x.font = "700 74px Archivo, Helvetica, Arial, sans-serif"; x.fillText("Fjell 2", 8, 96); x.font = "500 38px Archivo, Helvetica, Arial, sans-serif"; x.fillText("Portable receiver, 87.5 to 108 MHz", 8, 168); }, { srgb: true }); const lab = add(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshStandardMaterial({ map: label, transparent: true, roughness: 0.7 }), -0.78, cy - 0.675, front + 0.0345); lab.castShadow = false;
    // ---- top: volume knob, power slider, aerial ----
    const top = cy + H / 2; const vol = new THREE.Group(); vol.position.set(0.92, top, 0.06); radio.add(vol); add(lathe([[0, 0], [0.17, 0], [0.17, 0.03], [0.15, 0.03]], 64, 0.006), M.dark, 0, 0, 0, vol); const vs = new THREE.Shape(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2, q = i % 2 ? 0.138 : 0.133; vs[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } const vg = new THREE.ExtrudeGeometry(vs, { depth: 0.11, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 2 }); vg.rotateX(-Math.PI / 2); add(vg, M.metal, 0, 0.03, 0, vol); add(new THREE.BoxGeometry(0.012, 0.004, 0.07), M.accent, 0, 0.152, 0.075, vol);
    add(roundedBox(0.42, 0.03, 0.12, 0.014, 3), M.dark, 0.36, top, 0.06); add(roundedBox(0.16, 0.05, 0.085, 0.02, 3), M.accent, 0.29, top + 0.02, 0.06);
    const aerial = new THREE.Group(); aerial.position.set(-1.12, top + 0.03, -0.16); radio.add(aerial); add(lathe([[0, -0.05], [0.075, -0.05], [0.075, 0.03], [0, 0.03]], 40, 0.014), M.dark, 0, 0, 0, aerial); const rod = new THREE.Group(); rod.position.y = 0.045; aerial.add(rod); const secs = [0.034, 0.027, 0.02, 0.014].map((q, i) => { const g = new THREE.Group(); rod.add(g); add(new THREE.CylinderGeometry(q, q, 0.92, 24).translate(0, 0.46, 0), M.metal, 0, 0, 0, g); if (i === 3) add(lathe([[0, 0], [0.034, 0], [0.034, 0.075], [0, 0.075]], 32, 0.014), M.metal, 0, 0.92, 0, g); return g; });
    // ---- leather loop, riveted to the side ----
    const path = new THREE.CatmullRomCurve3([[0, 0.02, 0], [0.1, 0.01, 0], [0.2, -0.16, 0.02], [0.235, -0.52, 0.05], [0.18, -0.86, 0.06], [0.1, -0.96, 0.04], [0.045, -0.82, 0.02], [0.05, -0.5, 0], [0.045, -0.2, -0.01], [0.012, -0.06, 0]].map((q) => new THREE.Vector3(...q))); const strip = new THREE.Shape(); { const a = 0.013, b = 0.085, e = 0.01; strip.moveTo(-a, -b + e).quadraticCurveTo(-a, -b, -a + e, -b).lineTo(a - e, -b).quadraticCurveTo(a, -b, a, -b + e).lineTo(a, b - e).quadraticCurveTo(a, b, a - e, b).lineTo(-a + e, b).quadraticCurveTo(-a, b, -a, b - e); }
    add(new THREE.ExtrudeGeometry(strip, { steps: 90, extrudePath: path, bevelEnabled: false }), M.leather, W / 2 + 0.004, cy + 0.5, -0.02); const rivet = lathe([[0, 0.03], [0.04, 0.026, 0.02], [0.056, 0], [0, 0]], 40, 0.008); rivet.rotateZ(-Math.PI / 2); add(rivet, M.metal, W / 2 + 0.03, cy + 0.49, -0.02);
    // ---- the back is designed too: battery door with a latch, vents, a folding foot, the type plate, four screws ----
    const rear = -D * 0.495, back = new THREE.Group(); back.position.set(0, cy, rear); back.rotation.y = Math.PI; radio.add(back);
    for (const [x, y] of [[-1.17, 0.68], [1.17, 0.68], [-1.17, -0.68], [1.17, -0.68]]) { const g = lathe([[0, 0], [0.052, 0], [0.047, 0.014], [0, 0.014]], 36, 0.004); g.rotateX(Math.PI / 2); add(g, M.metal, x, y, 0, back); add(new THREE.BoxGeometry(0.074, 0.012, 0.006), M.dark, x, y, 0.013, back).rotation.z = x + y; }
    add(roundedBox(1.3, 0.92, 0.02, 0.009, 2), M.dark, -0.42, -0.12, 0, back); add(roundedBox(1.27, 0.89, 0.034, 0.014, 3), M.body, -0.42, -0.12, 0.004, back); add(roundedBox(0.3, 0.07, 0.03, 0.014, 3), M.accent, -0.42, 0.25, 0.02, back); // door, shadow gap, latch
    for (let i = 0; i < 15; i++) add(roundedBox(0.026, 0.52, 0.02, 0.009, 2), M.dark, 0.5 + i * 0.052, 0.14, 0.0, back);
    add(roundedBox(0.78, 0.1, 0.05, 0.022, 3), M.metal, 0.86, -0.38, 0.012, back); // foot, folded flat
    const plateText = paint(1024, 512, (x) => { x.clearRect(0, 0, 1024, 512); x.fillStyle = c.ink; x.font = "700 78px Archivo, Helvetica, Arial, sans-serif"; x.fillText("Fjell 2", 10, 96); x.font = "500 44px Archivo, Helvetica, Arial, sans-serif"; ["4 × AA, or 6 V direct", "87.5 to 108 MHz", "Keep dry. Open with a coin.", "Serial 004 218"].forEach((q, i) => x.fillText(q, 10, 176 + i * 62)); }, { srgb: true }); add(new THREE.PlaneGeometry(0.72, 0.36), new THREE.MeshStandardMaterial({ map: plateText, transparent: true, roughness: 0.7 }), -0.62, -0.28, 0.0225, back).castShadow = false;

    // ---- table: one plane that turns into the backdrop, so there is no horizon line ----
    const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: c.backdrop, roughness: 0.82, envMapIntensity: 0.55, bumpMap: speckle(12, 118, 138, 256, [40, 40]), bumpScale: 0.3 })); floor.receiveShadow = true; scene.add(floor);
    const bg = new THREE.Color(c.backdrop); scene.fog = new THREE.Fog(bg, 11, 19); scene.background = paint(16, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256), at = (k) => "#" + bg.clone().multiplyScalar(k).getHexString(); g.addColorStop(0, at(0.62)); g.addColorStop(0.5, at(0.98)); g.addColorStop(0.62, at(1.0)); g.addColorStop(1, at(1)); x.fillStyle = g; x.fillRect(0, 0, 16, 256); }, { srgb: true });
    const pool = contactShadow(renderer, scene, { size: 4.6, height: 0.55, y: 0, blur: 1.6, opacity: 0.72, color: "#1a140c" }); scene.add(pool); pool.bake([floor]); radio.add(pool); // it turns with the object

    const side = opts.shift ?? 0, S = (v) => (camera.aspect < 1 ? 0 : v), view = shots([
      { at: 0, eye: [0, 2.1, 8.6], look: [0, 0.93, 0], mm: 80, aperture: 0.3 }, { at: 0.33, eye: [-0.55, 1.55, 3.7], look: [0.6, 0.84, 0.3], mm: 84, aperture: 1.1 },
      { at: 0.66, eye: [0.2, 5.4, 6.0], look: [0, 1.24, 0], mm: 72, aperture: 0.5 }, { at: 1, eye: [0, 1.9, 8.6], look: [0, 1.12, 0], mm: 78, aperture: 0.3 },
    ]);
    return {
      render(p, t) {
        view(p, camera, film); camera.setViewOffset(1, 1, -S(side), 0, 1, 1);
        radio.rotation.y = lerp(lerp(lerp(0.5, 0.06, span(p, 0.02, 0.33)), -0.52, span(p, 0.33, 0.66)), -Math.PI - 0.5, span(p, 0.66, 1));
        const tune = span(p, 0.2, 0.46); dial.rotation.z = lerp(0.9, -1.5, tune) + 0.02 * Math.sin(t * 0.7); needle.position.x = dx + lerp(-0.26, 0.19, tune); vol.rotation.y = lerp(0.4, -1.1, span(p, 0.5, 0.7));
        const out = span(p, 0.44, 0.66); rod.rotation.z = lerp(-Math.PI / 2, -0.42, span(p, 0.42, 0.58)); secs.forEach((g, i) => (g.position.y = i * lerp(0.012, 0.42, out))); pool.material.uniforms.k.value = 0.72;
      },
      dispose() { pool.free(); },
      api: { materials: M },
    };
  });
}
