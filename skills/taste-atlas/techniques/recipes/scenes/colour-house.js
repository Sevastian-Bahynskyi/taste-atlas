// colour-house · A walk through a small house of coloured walls at eleven in the morning.
// Pink court, yellow door, a blue passage striped by its beams, a garden with one orange tree. The colour in the shadows is real:
// sky light and bounced sun were path traced once (colour-house.bake.mjs) into one 512 px map, so pink warms the paving and the blue
// wall cools the beams. The sun itself is live, for crisp shadows. This is the cheapest way to a room that does not look computed.
//
//   const h = mount(el, { by: "scroll", track: section });      // p walks 30 m; it slows at each court
//   stops: 0 the pink wall (copy sits left) · 0.36 the yellow door · 0.6 in the passage · 1 the tree (copy sits right, on violet)
//
// To design another house edit colour-house.plan.js (boxes, colours, sun) and bake again. Bake even for a colour change.
// Cost: the house is ONE draw call and 1 100 triangles; the rest adds 15 draws and 47 000 triangles, most of them leaves and jars. Light map 150 KB.
import { THREE, createStage, studio, lathe, paint, speckle, rng, lerp, clamp, smooth, lens } from "./_stage.js";
import { BOXES, SUN, CANOPY, ATLAS, faces } from "./colour-house.plan.js";

function house() {
  const P = [], N = [], C = [], U = [], L = [], col = new THREE.Color(); // U: metres, for the plaster's texture; L: place in the light map
  for (const f of faces()) {
    col.set(BOXES[f.box][7]); const n = [0, 0, 0]; n[f.a] = f.s; const at = (i, j) => { const p = [0, 0, 0]; p[f.a] = (f.s > 0 ? f.hi : f.lo)[f.a]; p[f.u] = i ? f.hi[f.u] : f.lo[f.u]; p[f.v] = j ? f.hi[f.v] : f.lo[f.v]; return { p, l: [(f.x + 0.5 + i * (f.w - 1)) / ATLAS, 1 - (f.y + 0.5 + j * (f.h - 1)) / ATLAS], m: [p[f.u], p[f.v]] }; };
    const q = f.s > 0 ? [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] : [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]; for (const [i, j] of q) { const v = at(i, j); P.push(...v.p); N.push(...n); C.push(col.r, col.g, col.b); U.push(...v.m); L.push(...v.l); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v, s] of [["position", P, 3], ["normal", N, 3], ["color", C, 3], ["uv", U, 2], ["uv1", L, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); return g;
}
/** Hand-trowelled plaster: broad unevenness plus sand, as a bump map in metres. */
const plaster = () => paint(512, 512, (x, w) => { x.fillStyle = "#808080"; x.fillRect(0, 0, w, w); const r = rng(4); x.lineCap = "round"; for (let i = 0; i < 900; i++) { const a = r() * w, b = r() * w, t = r() * 6.3, l = 20 + r() * 70, v = r() > 0.5 ? 255 : 0; x.strokeStyle = `rgba(${v},${v},${v},.035)`; x.lineWidth = 6 + r() * 26; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { x.beginPath(); x.moveTo(a + dx, b + dy); x.quadraticCurveTo(a + dx + Math.cos(t) * l, b + dy + Math.sin(t) * l, a + dx + Math.cos(t + 0.8) * l * 1.4, b + dy + Math.sin(t + 0.8) * l * 1.4); x.stroke(); } } const d = x.getImageData(0, 0, w, w); for (let i = 0; i < d.data.length; i += 4) { const n = (r() - 0.5) * 34; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } x.putImageData(d, 0, 0); }, { repeat: [0.45, 0.45] });

// The walk: where you are, where you look, and when. Eye height 1.6 m throughout: that is what makes it a walk and not a drone.
const WALK = [
  { at: 0, eye: [1.5, 1.6, 6.6], look: [-2.1, 1.95, -4], mm: 27 }, { at: 0.2, eye: [0.9, 1.6, 1.2], look: [-1.0, 1.8, -8], mm: 27 }, { at: 0.38, eye: [0.05, 1.6, -5.2], look: [-0.1, 1.62, -14], mm: 28 },
  { at: 0.52, eye: [0.05, 1.6, -9.6], look: [-0.5, 1.6, -18], mm: 24 }, { at: 0.7, eye: [-0.25, 1.6, -14.6], look: [0.3, 1.6, -24], mm: 25 }, { at: 0.86, eye: [-1.1, 1.6, -18.4], look: [0.9, 1.75, -26], mm: 25 }, { at: 1, eye: [-3.1, 1.62, -19.4], look: [1.35, 1.9, -25.4], mm: 25 },
];

export async function mount(el, opts = {}) { // waits for the light map: a frame without it is a room at midnight, so the poster stays until then
  const light = await new THREE.TextureLoader().loadAsync(opts.light ?? new URL("./colour-house.light.png", import.meta.url).href);
  light.colorSpace = THREE.SRGBColorSpace; light.channel = 1; light.generateMipmaps = false; light.minFilter = THREE.LinearFilter;
  return createStage(el, { label: "A house of coloured walls with an orange tree in its garden", idle: true, still: 0, film: { exposure: 0.98, bloom: 0.03, halation: 0.03, cut: 1.5, grain: 0.02, vignette: 0.16, contrast: 0.22, saturation: 1.08, shadows: [0, 0.002, 0.01] }, ...opts }, ({ scene, renderer, camera }) => {
    const walls = new THREE.Mesh(house(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, lightMap: light, lightMapIntensity: 6, bumpMap: plaster(), bumpScale: 1.5 })); walls.castShadow = walls.receiveShadow = true; scene.add(walls);
    // ---- the same sun and sky the baker used ----
    const d = new THREE.Vector3(...SUN.dir).normalize(), sun = new THREE.DirectionalLight(new THREE.Color(...SUN.color), SUN.power); sun.position.set(d.x * 30, d.y * 30, -10 + d.z * 30); sun.target.position.set(0, 0, -10); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 4096); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 20, bottom: -20, near: 5, far: 60 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; sun.shadow.radius = 2.2; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec3 p; void main(){ float k = 1. - max(0., normalize(p).y); gl_FragColor = vec4(vec3(.09 + .42*k*k*k, .30 + .45*k*k*k, .86 + .12*k), 1.); }" })); dome.position.z = -10; scene.add(dome);
    const env = studio(renderer, [{ at: [d.x * 9, d.y * 9, d.z * 9], size: [3, 3], power: 9, color: "#fff2dc" }, { at: [0, 9, 0], size: [18, 18], power: 1.5, color: "#a9cdf5", soft: 0.5 }, { at: [-9, 0, 0], size: [14, 8], power: 0.9, color: "#ff6a4a", soft: 0.4 }, { at: [9, 0, 0], size: [14, 8], power: 0.8, color: "#fff2e2", soft: 0.4 }, { at: [0, -9, 0], size: [18, 18], power: 0.75, color: "#d9a878", soft: 0.4 }], { room: "#7d8fa8" });
    const std = (o) => new THREE.MeshStandardMaterial({ envMap: env, ...o }), add = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; scene.add(q); return q; };
    // ---- the orange tree: a forked trunk, 3 400 folded leaves, 34 oranges ----
    const r = rng(12), bark = std({ color: "#8a6a4e", roughness: 0.95, bumpMap: speckle(2, 40, 215, 128, [2, 6]), bumpScale: 2 }), limb = (pts, r0, r1) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, 24, 1, 10), p = g.attributes.position, v = new THREE.Vector3(), o = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 11) / 24; c.getPointAt(u, o); v.fromBufferAttribute(p, i).sub(o).multiplyScalar(lerp(r0, r1, u)).add(o); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); add(g, bark); };
    limb([[2, 0.3, -24], [1.96, 0.9, -23.98], [2.04, 1.5, -24.02], [2, 2.1, -24]], 0.095, 0.07); limb([[2, 1.9, -24], [1.7, 2.35, -23.8], [1.3, 2.8, -23.6]], 0.062, 0.02); limb([[2, 1.9, -24], [2.35, 2.3, -24.2], [2.75, 2.75, -24.35]], 0.06, 0.02); limb([[2, 2, -24], [2.05, 2.6, -24.02], [2, 3.4, -24]], 0.065, 0.015);
    const leafG = new THREE.BufferGeometry(); leafG.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.028, 0.05, 0.012, 0, 0.055, 0, 0, 0.13, -0.01, -0.028, 0.05, 0.012, 0, 0.055, 0].flatMap((v) => v), 3)); leafG.setIndex([0, 1, 2, 2, 1, 3, 0, 2, 4, 4, 2, 3]); leafG.computeVertexNormals();
    const leaves = new THREE.InstancedMesh(leafG, std({ color: "#ffffff", roughness: 0.42, side: THREE.DoubleSide, envMapIntensity: 0.75 }), 3400), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), tint = new THREE.Color(), tones = ["#3f8332", "#62a53a", "#2c6a2c", "#93c24a"], big = CANOPY.map((c) => c[3] ** 3), sum = big.reduce((a, b) => a + b);
    for (let i = 0; i < 3400; i++) { let k = r() * sum, j = 0; while (k > big[j]) k -= big[j++]; const c = CANOPY[j], a = r() * 6.2832, b = Math.acos(2 * r() - 1), R = c[3] * Math.cbrt(0.28 + 0.8 * r()); v3.set(c[0] + Math.sin(b) * Math.cos(a) * R, c[1] + Math.cos(b) * R * 0.86, c[2] + Math.sin(b) * Math.sin(a) * R); e3.set(r() * 1.6 - 0.2, a + r(), r() * 2 - 1); m4.compose(v3, q4.setFromEuler(e3), new THREE.Vector3().setScalar(0.9 + r() * 0.8)); leaves.setMatrixAt(i, m4); leaves.setColorAt(i, tint.set(tones[Math.floor(r() * 3.5)])); } leaves.castShadow = leaves.receiveShadow = true; scene.add(leaves);
    const fruit = new THREE.InstancedMesh(new THREE.SphereGeometry(0.062, 18, 12), std({ color: "#ff8a12", roughness: 0.42, bumpMap: speckle(7, 90, 165, 128, [6, 4]), bumpScale: 0.6 }), 34); for (let i = 0; i < 34; i++) { const c = CANOPY[i % 3], a = i * 2.4, b = 0.7 + r() * 1.7; m4.makeTranslation(c[0] + Math.sin(b) * Math.cos(a) * c[3] * 1.01, c[1] + Math.cos(b) * c[3] * 0.86, c[2] + Math.sin(b) * Math.sin(a) * c[3] * 1.01); fruit.setMatrixAt(i, m4); } fruit.castShadow = true; scene.add(fruit);
    // ---- clay jars: the things that say how big a wall is ----
    const clay = std({ color: "#b5512e", roughness: 0.86, bumpMap: speckle(9, 70, 185, 256, [3, 3]), bumpScale: 1.2, envMapIntensity: 0.7 }), jar = [[0, 0], [0.13, 0], [0.24, 0.22], [0.27, 0.42], [0.22, 0.62], [0.13, 0.72], [0.12, 0.79], [0.165, 0.83], [0.15, 0.845], [0.1, 0.8], [0.1, 0.6]]; add(lathe(jar, 64, 0.05), clay, -3.62, 0, -8.0).scale.setScalar(1.15); add(lathe(jar, 64, 0.05), clay, -3.2, 0, -7.35).scale.set(0.8, 0.62, 0.8); add(lathe(jar, 64, 0.05), clay, 4.9, 0, -26.6).scale.setScalar(1.35);
    for (const [x, z, k] of [[-3.62, -8, 0.36], [-3.2, -7.35, 0.26], [4.9, -26.6, 0.42]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(k * 2.6, k * 2.6).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec2 v; void main(){ gl_FragColor = vec4(.12, .05, .03, .7 * exp(-dot(v, v) * 22.)); }" })); m.position.set(x, 0.004, z); scene.add(m); }
    // ---- water: still, dark, mirroring the pink wall; one thin fall from the spout ----
    const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), eye = new THREE.CubeCamera(0.1, 100, cube); eye.position.set(3.2, 0.7, -3.8);
    const pond = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 8.1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { env: { value: cube.texture }, T: { value: 0 } }, vertexShader: "varying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position,1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }",
      fragmentShader: "varying vec3 w; uniform samplerCube env; uniform float T; void main(){ vec2 c = w.xz - vec2(3.95, -4.); float r = length(c), k = .05 * exp(-r * .9), a = r * 26. - T * 7.; vec3 n = normalize(vec3(c / max(r, .05) * k * cos(a) + .006 * vec2(sin(w.z * 9. + T), sin(w.x * 11. - T * 1.2)), 1.).xzy); vec3 v = normalize(w - cameraPosition), q = reflect(v, n); vec3 o = vec3(3.2, .7, -3.8), p = w - o; vec3 t = (vec3(q.x > 0. ? 4.6 : -4.4, q.y > 0. ? 60. : -60., q.z > 0. ? 60. : -9.) - w) / q; vec3 s = w + q * min(t.x, min(t.y, t.z)) - o; float f = .04 + .96 * pow(1. - max(0., dot(-v, n)), 5.); vec3 m = textureCube(env, vec3(-s.x, s.yz)).rgb; gl_FragColor = vec4(mix(vec3(.015, .10, .13), m, clamp(f * 1.5 + .12, 0., 1.)), 1.); }" })); pond.position.set(3.35, 0.335, -3.75); scene.add(pond);
    const fall = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(4.1, 1.62, -4), new THREE.Vector3(3.98, 1.5, -4), new THREE.Vector3(3.95, 0.33, -4)), 16, 0.022, 8), new THREE.MeshPhysicalMaterial({ color: "#eaf6ff", roughness: 0.08, transparent: true, opacity: 0.5, envMap: env })); scene.add(fall);

    const E = new THREE.Vector3(), L = new THREE.Vector3(), eyes = new THREE.CatmullRomCurve3(WALK.map((k) => new THREE.Vector3(...k.eye)), false, "centripetal"), looks = new THREE.CatmullRomCurve3(WALK.map((k) => new THREE.Vector3(...k.look)), false, "centripetal"); let mirrored = false;
    return {
      render(p, t) {
        if (!mirrored) { pond.visible = false; eye.update(renderer, scene); pond.visible = true; mirrored = true; sun.shadow.needsUpdate = true; }
        let i = 1; while (i < WALK.length - 1 && p > WALK[i].at) i++; const a = WALK[i - 1], b = WALK[i], k = clamp((p - a.at) / (b.at - a.at)), u = (i - 1 + k) / (WALK.length - 1); eyes.getPoint(u, E); looks.getPoint(u, L); const step = Math.sin(p * 150) * 0.012 * smooth(p * 12) * smooth((1 - p) * 8); // the faintest footfall
        camera.position.set(E.x, E.y + step, E.z); camera.lookAt(L); const mm = lerp(a.mm, b.mm, k); camera.fov = camera.aspect < 1 ? 58 : lens(mm, camera.aspect); camera.near = 0.15; camera.far = 120; pond.material.uniforms.T.value = t;
      },
      dispose() { cube.dispose(); env.dispose(); light.dispose(); },
    };
  });
}
