// _stage.js: what every three.js scene here stands on. One place decides colour, light, lens and film; the scenes only build things.
// In Vite or Next, change the next line to `import * as THREE from "three"` (0.170.0) and nothing else.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
import { drive } from "../drive.js";
export { THREE };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const span = (p, a, b, ease = smooth) => ease(clamp((p - a) / (b - a)));
export const rng = (seed = 1) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Focal length in mm (full frame, 36 mm wide) → vertical field of view. Think in lenses: 24 wide, 50 plain, 85 product, 135 flat. */
export const lens = (mm, aspect) => (2 * Math.atan(36 / 2 / mm / aspect) * 180) / Math.PI;

// ---- film: one pass that does what a camera and a print do ---------------------------------------------------------
const QUAD = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const DOWN = `varying vec2 v; uniform sampler2D tex; uniform vec2 px; uniform float cut;
void main(){ vec3 c = vec3(0.); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) c += min(texture2D(tex, v + (vec2(x, y) - .5) * 2. * px).rgb, vec3(24.)); c *= .25;
  float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(cut * .6, cut * 1.6, l), 1.); }`;
const BLUR = `varying vec2 v; uniform sampler2D tex; uniform vec2 dir;
void main(){ vec3 c = texture2D(tex, v).rgb * .2; float w = .2; for (int i = 1; i < 7; i++) { float k = exp(-float(i * i) / 16.) * .2; c += (texture2D(tex, v + dir * float(i)).rgb + texture2D(tex, v - dir * float(i)).rgb) * k; w += 2. * k; } gl_FragColor = vec4(c / w, 1.); }`;
const PRINT = `varying vec2 v; uniform sampler2D tex, tight, wide, depth; uniform vec2 px; uniform float near, far, focus, aperture, bloom, halation, grain, vignette, exposure, time, contrast, saturation; uniform vec3 shadows, lights;
float eye(vec2 u){ float z = texture2D(depth, u).r; return near * far / (far - z * (far - near)); }
float coc(vec2 u){ float d = eye(u); return clamp(aperture * abs(d - focus) / d, 0., 1.); }
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// a filmic curve with a soft toe and a long shoulder; highlights lose colour on the way to white, as on film
vec3 curve(vec3 x){ vec3 a = x * (x + .0245786) - .000090537, b = x * (.983729 * x + .4329510) + .238081; return a / b; }
vec3 film(vec3 c){ const mat3 I = mat3(.59719,.076,.0284, .35458,.90834,.13383, .04823,.01566,.83777), O = mat3(1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602); return clamp(O * curve(I * c), 0., 1.); }
void main(){
  vec3 c = texture2D(tex, v).rgb;
  if (aperture > 0.) { // golden-angle disc, 34 taps; a sample only counts if it is itself out of focus or further away, so sharp things keep their edge
    float r0 = coc(v), d0 = eye(v); vec3 sum = c; float w = 1.;
    for (int i = 1; i < 34; i++) { float r = sqrt(float(i) / 34.), a = float(i) * 2.39996; vec2 u = v + vec2(cos(a), sin(a)) * r * 22. * px * max(r0, .12); float rs = coc(u), k = smoothstep(r * max(r0, .12) - .12, r * max(r0, .12) + .02, rs) * (eye(u) > d0 - .02 * d0 || rs > .25 ? 1. : .2); vec3 q = texture2D(tex, u).rgb; k *= 1. + min(3., max(0., dot(q, vec3(.33)) - 1.2)); sum += min(q, vec3(12.)) * k; w += k; }
    c = mix(c, sum / w, smoothstep(.02, .16, r0));
  }
  vec3 g = texture2D(tight, v).rgb, s = texture2D(wide, v).rgb;
  c += g * bloom + s * vec3(1., .32, .12) * halation; // halation: light that went through the film, hit its back and returned red
  c *= exposure * mix(1., smoothstep(1.25, .25, length((v - .5) * vec2(1.05, 1.))), vignette);
  c = film(c); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, saturation);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), contrast); l = dot(c, vec3(.299, .587, .114)); c += shadows * (1. - l) * (1. - l) + lights * l * l;
  vec2 p = floor(gl_FragCoord.xy / max(1., 1. / px.y / 1100.)); float n = (h(p + time) + h(p + 17.3 + time) + h(p * .5 + 3.1 + time) - 1.5) * .8; c += n * grain * (.35 + 2.6 * l * (1. - l)); c += (h(gl_FragCoord.xy + 5.) - .5) / 255.;
  gl_FragColor = vec4(c, 1.); }`;

function filmPass(renderer, look) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), scene = new THREE.Scene(); scene.add(quad);
  const mat = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false });
  const v2 = () => new THREE.Vector2(), hdr = { type: THREE.HalfFloatType, colorSpace: THREE.NoColorSpace }, main = new THREE.WebGLRenderTarget(4, 4, { ...hdr, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }), small = Array.from({ length: 4 }, () => new THREE.WebGLRenderTarget(4, 4, hdr));
  const down = mat(DOWN, { tex: null, px: v2(), cut: look.cut }), blur = mat(BLUR, { tex: null, dir: v2() }), print = mat(PRINT, { tex: main.texture, tight: small[0].texture, wide: small[2].texture, depth: main.depthTexture, px: v2(), near: 1, far: 100, time: 0, ...look, shadows: new THREE.Color(...look.shadows), lights: new THREE.Color(...look.lights) });
  const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(scene, cam); };
  return {
    look: print.uniforms,
    size(w, h) { main.setSize(w, h); small.forEach((t, i) => t.setSize(Math.ceil(w / (i < 2 ? 4 : 8)), Math.ceil(h / (i < 2 ? 4 : 8)))); print.uniforms.px.value.set(1 / w, 1 / h); },
    render(world, camera, t) {
      renderer.setRenderTarget(main); renderer.render(world, camera);
      down.uniforms.tex.value = main.texture; down.uniforms.px.value.set(1 / main.width, 1 / main.height); pass(down, small[0]);
      for (const [a, b, k] of [[0, 1, 1], [2, 3, 1.6]]) { const A = small[a], B = small[b]; if (a) { blur.uniforms.tex.value = small[0].texture; blur.uniforms.dir.value.set(0, 0); pass(blur, A); } blur.uniforms.tex.value = A.texture; blur.uniforms.dir.value.set(k / A.width, 0); pass(blur, B); blur.uniforms.tex.value = B.texture; blur.uniforms.dir.value.set(0, k / A.height); pass(blur, A); }
      Object.assign(print.uniforms.near, { value: camera.near }); print.uniforms.far.value = camera.far; print.uniforms.time.value = Math.floor(t * 18) % 97; // grain at 18 fps, like film, not 60
      pass(print, null);
    },
    dispose() { main.dispose(); small.forEach((t) => t.dispose()); [down, blur, print].forEach((m) => m.dispose()); quad.geometry.dispose(); },
  };
}

// ---- stage ---------------------------------------------------------------------------------------------------------
const LOOK = { cut: 1.1, focus: 6, aperture: 0, bloom: 0.12, halation: 0.1, grain: 0.05, vignette: 0.35, exposure: 1, contrast: 0.12, saturation: 1, shadows: [0, 0, 0], lights: [0, 0, 0] };
/**
 * createStage(el, opts, build) → the mount handle.
 * build({ scene, camera, renderer, film, el }) returns { render(p, t, dt), resize?(w, h), dispose?() }.
 * opts: film (any key of LOOK), background, maxDpr, label, plus everything drive() takes.
 */
export function createStage(el, opts, build) {
  const canvas = document.createElement("canvas"); canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  if (opts.label) { canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", opts.label); } else canvas.setAttribute("aria-hidden", "true");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: !!opts.capture }); } catch { el.dataset.scene = "poster"; return { ok: false, seek() {}, play() {}, pause() {}, frame() {}, redraw() {}, destroy() {} }; } // the poster behind the canvas stays
  el.append(canvas);
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the film pass owns tone and gamma
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.info.autoReset = true;
  const scene = new THREE.Scene(); if (opts.background) scene.background = new THREE.Color(opts.background);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100), film = filmPass(renderer, { ...LOOK, ...opts.film }), it = build({ scene, camera, renderer, film, el });
  const fit = () => { const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight), phone = w < 640; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opts.maxDpr ?? (phone ? 1.5 : 1.75))); renderer.setSize(w, h, false); film.size(canvas.width, canvas.height); camera.aspect = w / h; camera.updateProjectionMatrix(); it.resize?.(w, h); };
  fit();
  const d = drive(el, { by: "none", ...opts, render(p, t, dt) { it.render(p, t, dt); camera.updateProjectionMatrix(); film.render(scene, camera, t); } });
  const ro = new ResizeObserver(() => { fit(); d.redraw(); }); ro.observe(el);
  const lost = (e) => { e.preventDefault(); d.pause(); el.dataset.scene = "poster"; canvas.style.visibility = "hidden"; }; canvas.addEventListener("webglcontextlost", lost);
  return {
    ok: true, ...d, get progress() { return d.progress; }, canvas, scene, camera, film, api: it.api,
    destroy() {
      d.destroy(); ro.disconnect(); canvas.removeEventListener("webglcontextlost", lost); it.dispose?.();
      scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material ?? [])) { for (const k in m) if (m[k]?.isTexture) m[k].dispose(); m.dispose(); } }); scene.environment?.dispose();
      film.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}

// ---- light ---------------------------------------------------------------------------------------------------------
/** A studio as an environment map: soft boxes in a dark room. Reflections are what make metal, lacquer and glass look real.
 *  panels: [{ at: [x,y,z], size: [w,h], power, color?, soft? }], all facing the origin. Same list, same light, every time. */
export function studio(renderer, panels, { room = "#0b0c0e", power = 1 } = {}) {
  const s = new THREE.Scene(), shell = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { c: { value: new THREE.Color(room) } }, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec3 p; uniform vec3 c; void main(){ gl_FragColor = vec4(c * (1. + .9 * normalize(p).y), 1.); }" })); s.add(shell);
  for (const q of panels) { // a real soft box is brighter in the middle: that falloff is what shapes a highlight
    const m = new THREE.Mesh(new THREE.PlaneGeometry(...q.size), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { c: { value: new THREE.Color(q.color ?? "#ffffff").multiplyScalar(q.power * power) }, soft: { value: q.soft ?? 0.25 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec2 v; uniform vec3 c; uniform float soft; void main(){ vec2 e = smoothstep(vec2(0.), vec2(soft), v) * smoothstep(vec2(0.), vec2(soft), 1. - v); gl_FragColor = vec4(c * e.x * e.y * (1.15 - .6 * length(v - .5)), 1.); }" }));
    m.position.set(...q.at); m.lookAt(0, 0, 0); s.add(m);
  }
  const gen = new THREE.PMREMGenerator(renderer), tex = gen.fromScene(s, 0.012, 0.1, 100).texture; gen.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); return tex;
}
/** The dark, soft patch where a thing touches the floor: the scene seen from below, blurred. Baked once; call again if the pose changes. */
export function contactShadow(renderer, scene, { size = 6, height = 1.2, y = 0, blur = 1, opacity = 0.75, color = "#000000", res = 256 } = {}) {
  const rt = [0, 1].map(() => new THREE.WebGLRenderTarget(res, res)), cam = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, height); cam.position.set(0, y, 0); cam.up.set(0, 0, 1); cam.lookAt(0, y + 1, 0);
  const deep = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { h: { value: height } }, vertexShader: "varying float d; void main(){ vec4 q = modelViewMatrix * vec4(position,1.); d = -q.z; gl_Position = projectionMatrix * q; }", fragmentShader: "varying float d; uniform float h; void main(){ gl_FragColor = vec4(vec3(1. - smoothstep(0., h, d)), 1.); }" });
  const wash = new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: QUAD, fragmentShader: "varying vec2 v; uniform sampler2D tex; uniform vec2 dir; void main(){ float s = 0., w = 0.; for (int i = -8; i <= 8; i++) { float k = exp(-float(i * i) / 24.); s += texture2D(tex, v + dir * float(i)).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }", depthTest: false });
  const flat = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), wash); flat.add(quad); const o = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tex: { value: rt[0].texture }, k: { value: opacity }, c: { value: new THREE.Color(color) } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec2 v; uniform sampler2D tex; uniform float k; uniform vec3 c; void main(){ gl_FragColor = vec4(c, texture2D(tex, vec2(1. - v.x, 1. - v.y)).r * k); }" }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = y + 0.002; mesh.renderOrder = -1;
  mesh.bake = (hidden = []) => { const bg = scene.background, vis = [mesh, ...hidden].map((m) => m.visible); [mesh, ...hidden].forEach((m) => (m.visible = false)); scene.background = null; scene.overrideMaterial = deep; const old = renderer.getClearColor(new THREE.Color()), oa = renderer.getClearAlpha(); renderer.setClearColor(0, 1); renderer.setRenderTarget(rt[0]); renderer.clear(); renderer.render(scene, cam); scene.overrideMaterial = null; for (let i = 0; i < 2; i++) { const k = (blur * (i ? 0.5 : 1)) / res; wash.uniforms.tex.value = rt[0].texture; wash.uniforms.dir.value.set(k, 0); renderer.setRenderTarget(rt[1]); renderer.render(flat, o); wash.uniforms.tex.value = rt[1].texture; wash.uniforms.dir.value.set(0, k); renderer.setRenderTarget(rt[0]); renderer.render(flat, o); } renderer.setRenderTarget(null); renderer.setClearColor(old, oa); scene.background = bg; [mesh, ...hidden].forEach((m, i) => (m.visible = vis[i])); };
  mesh.free = () => { rt.forEach((t) => t.dispose()); deep.dispose(); wash.dispose(); quad.geometry.dispose(); }; return mesh;
}

// ---- form ----------------------------------------------------------------------------------------------------------
/** A box with real rounded edges: a subdivided cube pulled onto a sphere-swept box, so normals are exact. Nothing made has a razor edge. */
export function roundedBox(w, h, d, r, seg = 5) {
  const n = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, m = g.attributes.normal, half = [w / 2, h / 2, d / 2], v = new THREE.Vector3(), c = new THREE.Vector3();
  const grid = (u, L) => { const k = Math.round((u + 0.5) * n), t = k <= seg ? k / seg : (k - seg - 1) / seg, a = (t * Math.PI) / 4; return k <= seg ? -L + r - r * Math.tan(Math.PI / 4 - a) : L - r + r * Math.tan(a); };
  for (let i = 0; i < p.count; i++) { v.set(grid(p.getX(i), half[0]), grid(p.getY(i), half[1]), grid(p.getZ(i), half[2])); c.set(clamp(v.x, -half[0] + r, half[0] - r), clamp(v.y, -half[1] + r, half[1] - r), clamp(v.z, -half[2] + r, half[2] - r)); v.sub(c).normalize(); m.setXYZ(i, v.x, v.y, v.z); c.addScaledVector(v, r); p.setXYZ(i, c.x, c.y, c.z); }
  const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const nx = Math.abs(m.getX(i)), ny = Math.abs(m.getY(i)), nz = Math.abs(m.getZ(i)); if (nz >= nx && nz >= ny) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); else if (ny >= nx) uv.setXY(i, p.getX(i) / w + 0.5, p.getZ(i) / w + 0.5); else uv.setXY(i, p.getZ(i) / h + 0.5, p.getY(i) / h + 0.5); } g.computeBoundingSphere(); return g;
}
/** Turn a profile [[radius, y, round?], …] on a lathe; corners with `round` get a small bevel. */
export function lathe(profile, seg = 96, bevel = 0.02) {
  const pts = []; profile.forEach((q, i) => { const a = profile[i - 1], b = profile[i + 1]; if (!a || !b || q[2] === 0) return pts.push(new THREE.Vector2(q[0], q[1])); const cut = (o) => { const dx = o[0] - q[0], dy = o[1] - q[1], l = Math.hypot(dx, dy), k = Math.min(q[2] ?? bevel, l * 0.49); return [q[0] + (dx / l) * k, q[1] + (dy / l) * k]; }, A = cut(a), B = cut(b); for (let j = 0; j <= 4; j++) { const t = j / 4, u = 1 - t; pts.push(new THREE.Vector2(u * u * A[0] + 2 * u * t * q[0] + t * t * B[0], u * u * A[1] + 2 * u * t * q[1] + t * t * B[1])); } });
  return new THREE.LatheGeometry(pts, seg);
}
/** Draw a texture in 2D. srgb for colour, linear for roughness, bump and masks. */
export function paint(w, h, draw, { srgb = false, repeat } = {}) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
/** Fine even noise for bump and roughness: the first thing that stops a surface looking like plastic. */
export const speckle = (seed = 1, lo = 110, hi = 145, size = 256, repeat = [4, 4]) => paint(size, size, (x, w, h) => { const r = rng(seed), d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = lo + (hi - lo) * (r() + r()) * 0.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }, { repeat });

/** Camera chapters: keys [{ at: p, eye, look, mm, focus?, aperture? }] → pose(p). Smooth through keys, slow at each one. */
export function shots(keys, portrait = 0.5) { // portrait: how much of the lens is kept on a tall screen; lower it for wide subjects
  const E = new THREE.Vector3(), L = new THREE.Vector3();
  return (p, camera, film) => { let i = 1; while (i < keys.length - 1 && p > keys[i].at) i++; const a = keys[i - 1], b = keys[i], k = smooth((p - a.at) / (b.at - a.at || 1)); E.set(...a.eye.map((v, j) => lerp(v, b.eye[j], k))); L.set(...a.look.map((v, j) => lerp(v, b.look[j], k))); if (a.arc || b.arc) { const r = lerp(Math.hypot(a.eye[0] - a.look[0], a.eye[2] - a.look[2]), Math.hypot(b.eye[0] - b.look[0], b.eye[2] - b.look[2]), k), t0 = Math.atan2(a.eye[0] - a.look[0], a.eye[2] - a.look[2]), t1 = Math.atan2(b.eye[0] - b.look[0], b.eye[2] - b.look[2]), t = lerp(t0, t1, k); E.x = L.x + Math.sin(t) * r; E.z = L.z + Math.cos(t) * r; } // travel round the object, never through it
    camera.position.copy(E); camera.lookAt(L); const mm = Math.exp(lerp(Math.log(a.mm), Math.log(b.mm), k)); camera.fov = lens(mm * (camera.aspect < 1 ? portrait + 0.5 * camera.aspect : 1), Math.max(camera.aspect, 1)); if (film) { film.look.focus.value = lerp(a.focus ?? E.distanceTo(L), b.focus ?? E.distanceTo(L), k); film.look.aperture.value = lerp(a.aperture ?? 0, b.aperture ?? 0, k); } };
}
