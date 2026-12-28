// Hand-written (not generated): the shared engine of the r11-align-* demos, rebuilt from watching aligncanvas.com's
// gallery and carousel templates (look only: no code, images or fonts taken). Original code; three.js MIT.
//
// What the reference turned out to be: ONE parametric card system. Every layout is a function that places card i
// in 3D for the current scroll position u (in cards) and time t, returning position, rotation, scale, opacity,
// brightness, depth blur and a cylinder bend. Everything else is shared:
//   1. cards: rounded rectangles (or circles) with a picture, optionally bent onto a cylinder in the vertex shader,
//      blurred by mip bias, motion-blurred along their row, mirrored on the back face;
//   2. a soft light ground (#f4f4f4) and a perspective camera whose frame is 2 units tall at z = 0;
//   3. a post pass of "edge glass": the frame's own rims (left/right, top/bottom or all four) act as thick liquid
//      glass. Inside a band of the frame, content is pulled from the band's inner edge out across it (streaks along
//      the rim normal), magnified along the rim (the cards swell into the corners), split into seven wavelengths
//      (chromatic fringe), softened by mip blur and clouded toward the rim;
//   4. one motion controller: 'flow' layouts glide at a constant speed, 'step' layouts hold, then ease one card on.
//      Drag, wheel and arrow keys scrub the same u with inertia; on release a flow coasts back to its glide and a
//      step layout springs to the nearest card.
// A layout file is a thin preset: { fov, cardH, aspect, glass, motion, count(E), layout(i, E), camera?(E), pose? }.
//
// Use: export const tile = alignTile({...meta, preset}); mount via run(tile, el, { css: [_align.css] }).
import { clamp, damp } from "./_kit.js";
export { clamp, damp };
import { picture } from "./_align-pics.js";

export const TAU = Math.PI * 2, PI = Math.PI, D2R = PI / 180;
export const wrap = (v, m) => ((v % m) + m) % m;
export const rel = (i, u, m) => wrap(i - u + m / 2, m) - m / 2;        // signed slot offset of card i, in [-m/2, m/2)
export const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sgn = (v) => (v < 0 ? -1 : 1);
// A card's picture must follow the card, not the frame: the index of the slot it shows, from its wrapped position and
// the scroll. pos − u is a whole number up to float noise, so round it (never floor it, and never round a .5 offset).
export const slotId = (pos, u, offset = 0) => Math.round(pos - u - offset);
export const edgeFade = (r, m, k = 1.4) => clamp((m / 2 - Math.abs(r)) * k); // fade over the last slot before a wrap
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const VERT = `
uniform vec2 uSize; uniform float uBend, uEdge, uFlare, uFw;
varying vec2 vUv; varying float vG;
void main(){
  vUv = uv;
  vec3 p = vec3(position.x * uSize.x, position.y * uSize.y, 0.);
  vG = 0.;
  if (uFlare > 0.001) {             // flare: the card swells and lifts toward its leading edge
    float g = smoothstep(uEdge - uFw, uEdge, uv.x); g = g * g; vG = g;
    p.y *= 1. + uFlare * .16 * g; p.z += uFlare * .22 * g * uSize.y;
  }
  if (abs(uBend) > 1e-4) { float a = p.x * uBend; p.z += (cos(a) - 1.) / uBend; p.x = sin(a) / uBend; }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;
const FRAG = `
uniform sampler2D uTex; uniform vec2 uSize; uniform vec4 uCrop;
uniform float uRad, uO, uB, uBlur, uMb, uEdge, uFrom, uFlare, uPre, uBack, uShadow;
varying vec2 vUv; varying float vG;
void main(){
  float g = clamp(vG, 0., 1.); // interpolation can push it a hair below 0, and pow() of that is NaN: a dark seam
  vec2 q = (vUv - .5) * uSize, hs = uSize * .5; float rr = uRad * min(uSize.x, uSize.y);
  if (uShadow > 0.) {                // a soft contact shadow under the card (the quad is drawn larger)
    float sd = length(max(abs(q) - hs * .8 + rr, 0.)) - rr;
    gl_FragColor = vec4(0., 0., 0., uShadow * (1. - smoothstep(-.02 * uSize.y, .18 * uSize.y, sd)) * uO); return;
  }
  float d = length(max(abs(q) - hs + rr, 0.)) - rr, aa = max(fwidth(d), 1e-4);
  float mask = 1. - smoothstep(-aa, aa, d);
  float x = vUv.x;
  if (uEdge < .999) { float de = (x - uEdge) * uSize.x, ae = max(fwidth(de), 1e-4); mask *= 1. - smoothstep(-ae, ae, de); }
  if (uFrom > .001) { float df = (uFrom - x) * uSize.x, af = max(fwidth(df), 1e-4); mask *= 1. - smoothstep(-af, af, df); } // a card covered from the left shows only its uncovered part, so two antialiased edges never stack
  x = mix(x, uEdge - (uEdge - x) * .45, g); // the flare's stretch, on the moving and the landed card alike (no jump at the hand-off)
  if (mask < .002) discard;
  vec2 uv = uCrop.xy + vec2(x, vUv.y) * uCrop.zw;
  float bias = uBlur * 5. + uPre * 4.5 * (1. - smoothstep(0., .45, vUv.x)) + uFlare * g * 2.5;
  vec3 c;
  if (uMb > .0005) {                 // motion blur along the row
    c = vec3(0.); for (int k = -3; k <= 3; k++) c += texture2D(uTex, uv + vec2(float(k) * uMb, 0.), bias).rgb; c /= 7.;
  } else c = texture2D(uTex, uv, bias).rgb;
  if (uFlare > .001) { c *= 1. - .5 * pow(g, 2.5) * uFlare; c += vec3(.9, .95, 1.) * smoothstep(.985, 1., vUv.x / max(uEdge, .001)) * .25 * uFlare; }
  c *= uB;
  if (!gl_FrontFacing) c *= uBack;
  gl_FragColor = vec4(c, mask * uO);
}`;

const POST_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const POST_F = `
uniform sampler2D uTex; uniform vec4 uEdges; uniform float uW, uRefr, uBulge, uDisp, uSoft, uHaze, uHl, uAsp; uniform vec3 uHazeC;
varying vec2 vUv;
float prof(float t){ return mix(t * t * (3. - 2. * t), 1. - (1. - t) * (1. - t), .45); }
// where the glass makes this pixel look: lam = wavelength from -1 (violet) to 1 (red)
vec2 warp(vec2 uv, float lam, out float tt){
  vec2 s = uv; float wx = uW, wy = uW * min(1., uAsp);
  float tl = clamp(1. - uv.x / wx, 0., 1.) * uEdges.x, tr = clamp(1. - (1. - uv.x) / wx, 0., 1.) * uEdges.y;
  float tb = clamp(1. - uv.y / wy, 0., 1.) * uEdges.w, tu = clamp(1. - (1. - uv.y) / wy, 0., 1.) * uEdges.z;
  float th = max(tl, tr), tv = max(tb, tu), disp = 1. + uDisp * .3 * lam, dispN = 1. + uDisp * .13 * lam;
  if (th > 0.) {
    float xi = tl > tr ? wx : 1. - wx, f = prof(th);
    s.x = xi + (uv.x - xi) * (1. - clamp(uRefr * dispN * f, 0., .985));
    s.y = .5 + (uv.y - .5) / (1. + uBulge * 2.1 * pow(th, 1.7) * disp);
  }
  if (tv > 0.) {
    float yi = tb > tu ? wy : 1. - wy, f = prof(tv);
    s.y = yi + (s.y - yi) * (1. - clamp(uRefr * dispN * f, 0., .985));
    s.x = .5 + (s.x - .5) / (1. + uBulge * 2.1 * pow(tv, 1.7) * disp);
  }
  tt = max(th, tv); return clamp(s, vec2(.001), vec2(.999));
}
vec3 spec(float l){ return max(vec3(0.), vec3(1. - abs(l - .85) * 1.05, 1. - abs(l) * 1.15, 1. - abs(l + .85) * 1.05)) + .04; }
void main(){
  float t; vec2 s0 = warp(vUv, 0., t);
  if (t <= 0.) { gl_FragColor = vec4(textureLod(uTex, vUv, 0.).rgb, 1.); return; }
  float lod = uSoft * 9. * pow(t, 1.5);
  vec3 acc = vec3(0.), ws = vec3(0.);
  for (int k = 0; k < 7; k++) { float l = float(k) / 3. - 1., tq; vec2 s = warp(vUv, l, tq); vec3 w = spec(l); acc += textureLod(uTex, s, lod).rgb * w; ws += w; }
  vec3 c = acc / ws;
  c = mix(c, uHazeC, uHaze * pow(t, 2.4));
  c += uHl * (pow(t, 7.) * .35 + .12 * exp(-pow((t - .9) / .05, 2.)));
  gl_FragColor = vec4(c, 1.);
}`;

// meta: { id, name, feel, kind, tech, source, licence, preset }
export function alignTile(meta) {
  return { tier: "A", gl: true, libs: ["three"], licence: "original code; three.js MIT", ...meta, mount: (host, api) => mountAlign(host, api, meta.preset) };
}

async function mountAlign(host, api, P) {
  host.classList.add("align"); if (P.axis === "y") host.classList.add("ay");
  await Promise.all([document.fonts.load('600 40px "Geist"'), document.fonts.load('500 12px "Geist Mono"')]).catch(() => {});
  const bg = P.bg || "#f4f4f4"; host.style.background = bg;
  const { THREE, renderer, scene, camera } = api.three({ dpr: 2, fov: P.fov || 32 });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders write sRGB values as they are, like CSS
  const raw = (css) => new THREE.Color().setStyle(css, THREE.LinearSRGBColorSpace); // keep the hex numbers unconverted
  renderer.setClearColor(raw(bg), 1);
  camera.near = 0.05; camera.far = 100;
  const world = new THREE.Group(); scene.add(world);
  if (P.pose) world.rotation.set((P.pose.rx || 0) * D2R, (P.pose.ry || 0) * D2R, (P.pose.rz || 0) * D2R);

  // ---- pictures: one texture per picture kind, painted at the card shape ----
  const asp = P.aspect || 0.8, TW = asp >= 1 ? 768 : Math.round(640 * asp), TH = asp >= 1 ? Math.round(768 / asp) : 640;
  const texs = new Map();
  const tex = (k) => { if (!texs.has(k)) { const t = new THREE.CanvasTexture(api.pictures ? api.picture(k, TW, TH) : picture(k, TW, TH)); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; texs.set(k, t); } return texs.get(k); };
  api.onDispose(() => texs.forEach((t) => t.dispose()));
  const picOrder = api.pictures?.map((_, i) => i) || P.pics || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  // ---- the card pool ----
  const geo = new THREE.PlaneGeometry(1, 1, P.segs || 40, 1);
  const pool = [], shadows = [];
  const mkMat = (shadow) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTex: { value: null }, uSize: { value: new THREE.Vector2(1, 1) }, uCrop: { value: new THREE.Vector4(0, 0, 1, 1) }, uRad: { value: P.radius ?? 0.05 },
      uO: { value: 1 }, uB: { value: 1 }, uBlur: { value: 0 }, uMb: { value: 0 }, uBend: { value: 0 }, uEdge: { value: 1 }, uFrom: { value: 0 }, uFlare: { value: 0 }, uFw: { value: 0.3 }, uPre: { value: 0 },
      uBack: { value: P.back ?? 0.92 }, uShadow: { value: shadow ? P.shadow : 0 } } });
  const ensure = (n) => {
    while (pool.length < n) {
      const fade = mkMat(false), m = new THREE.Mesh(geo, fade); m.frustumCulled = false; world.add(m); pool.push(m);
      // depth mode: a fully opaque card is drawn in the opaque pass, writing depth, its rounded edge antialiased by
      // alpha-to-coverage on the 4x MSAA target, so overlapping or crossing cards are hidden per pixel and never
      // flip with the centre-depth sort. Only fading cards (o < 1) go through the sorted, blended pass.
      m.userData.fade = fade;
      api.onDispose(() => { m.userData.fade.dispose(); m.userData.solid.dispose(); });
      m.userData.solid = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: fade.uniforms, side: THREE.DoubleSide, transparent: false, depthWrite: true, alphaToCoverage: true });
      if (P.shadow) { const s = new THREE.Mesh(geo, mkMat(true)); s.frustumCulled = false; world.add(s); shadows.push(s); }
    }
  };

  // ---- render target + edge glass pass ----
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  api.onDispose(() => rt.dispose());
  const G = P.glass || {};
  const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: POST_V, fragmentShader: POST_F, depthTest: false, depthWrite: false,
    uniforms: { uTex: { value: rt.texture }, uEdges: { value: new THREE.Vector4(G.l || 0, G.r || 0, G.t || 0, G.b || 0) }, uW: { value: G.w ?? 0.25 }, uRefr: { value: G.refr ?? 0.7 },
      uBulge: { value: G.bulge ?? 0.4 }, uDisp: { value: G.disp ?? 0.7 }, uSoft: { value: G.soft ?? 0.4 }, uHaze: { value: G.haze ?? 0.55 }, uHl: { value: G.hl ?? 0.3 },
      uAsp: { value: 1 }, uHazeC: { value: raw(G.hazeC || "#ffffff") } } }));
  const postScene = new THREE.Scene(); postScene.add(post); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  api.onDispose(() => { post.geometry.dispose(); post.material.dispose(); });

  // ---- environment: visible extents of the z = 0 plane ----
  const E = { u: 0, t: 0, v: 0, n: picOrder.length, cardH: P.cardH, w: P.cardH * asp, h: P.cardH, asp: 1, vx: 1, vy: 1, D: 3, m: 0, ppu: 100 };
  let lastW = 0, lastH = 0;
  const fit = () => {
    const W = host.clientWidth, H = Math.max(1, host.clientHeight);
    if (W === lastW && H === lastH) return; lastW = W; lastH = H;
    const a = W / H, visH = 2 * Math.max(1, (P.minAsp || 1.1) / a);
    E.asp = a; E.vy = visH / 2; E.vx = (visH * a) / 2; E.D = E.vy / Math.tan((camera.fov * D2R) / 2); E.ppu = H / visH;
    const s = renderer.getDrawingBufferSize(new THREE.Vector2()); rt.setSize(s.x, s.y); post.material.uniforms.uAsp.value = a;
    Object.assign(E, P.fill ? P.fill(E) : {});
    E.m = P.count(E); ensure(E.m);
  };

  // ---- motion: one u (cards scrolled) for every input ----
  const M = P.motion || { kind: "flow", speed: 0.5 };
  const reduced = api.reduced, axis = P.axis || "x";
  const speed = reduced ? 0 : M.speed || 0;
  let u = P.u0 || 0, vel = M.kind === "flow" ? speed : 0, drag = null, mode = "idle", holdT = (M.hold ?? 1.2) * 0.5, tw = null, spring = 0, wheelAcc = 0, lastIn = -1e9;
  const pitchPx = () => (P.pitch ? P.pitch(E) : E.w * 1.1) * E.ppu * (M.dragScale || 1);
  const now = () => performance.now();
  api.on(host, "pointerdown", (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, t: now(), id: e.pointerId, v: 0 }; mode = "drag"; tw = null; host.classList.add("grab"); try { host.setPointerCapture(e.pointerId); } catch (_) {} });
  api.on(host, "pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = axis === "y" ? e.clientY - drag.y : e.clientX - drag.x, t = now(), dt = Math.max(1, t - drag.t) / 1000, du = (-d / pitchPx()) * (P.dragSign || 1) * (axis === "y" ? -1 : 1);
    u += du; drag.v = damp(drag.v, du / dt, 14, dt); drag.x = e.clientX; drag.y = e.clientY; drag.t = t; lastIn = t;
  });
  const end = () => { if (!drag) return; vel = clamp(drag.v, -12, 12); drag = null; host.classList.remove("grab"); lastIn = now();
    if (M.kind === "step") { spring = Math.round(u + vel * 0.22); mode = "spring"; } else mode = "coast"; };
  api.on(host, "pointerup", end); api.on(host, "pointercancel", end); api.on(host, "lostpointercapture", end);
  api.on(host, "wheel", (e) => { e.preventDefault(); const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 30 : 1); lastIn = now(); tw = null;
    if (M.kind === "step") { wheelAcc += d; if (Math.abs(wheelAcc) > 40) { spring = (mode === "spring" ? spring : Math.round(u)) + Math.sign(wheelAcc); wheelAcc = 0; mode = "spring"; } }
    else { vel += (d / pitchPx()) * 2.2; mode = "coast"; } }, { passive: false });
  host.tabIndex = 0; host.setAttribute("role", "region"); host.setAttribute("aria-label", `${P.label || "Gallery"}. Drag, scroll or use the arrow keys.`);
  api.on(host, "keydown", (e) => { const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!s) return; e.preventDefault(); lastIn = now(); tw = null;
    spring = (mode === "spring" ? spring : Math.round(u)) + s; mode = "spring"; });

  const stepMotion = (t, dt) => {
    const prev = u;
    if (mode === "drag") { /* u set by the pointer */ }
    else if (mode === "spring") { const w = 8.5, acc = (spring - u) * w * w - 2 * w * vel; vel += acc * dt; u += vel * dt; if (Math.abs(spring - u) < 2e-4 && Math.abs(vel) < 2e-3) { u = spring; vel = 0; mode = "idle"; holdT = -1.2; } }
    else if (mode === "tween") { const k = clamp((t - tw.t0) / tw.dur); u = tw.from + (tw.to - tw.from) * (M.ease || easeIO)(k); if (k >= 1) { mode = "idle"; holdT = 0; tw = null; } }
    else if (!reduced) { holdT += dt; if (holdT > (M.hold ?? 1.2)) { tw = { from: u, to: Math.round(u) + 1, t0: t, dur: M.move ?? 0.9 }; mode = "tween"; } }
    if (mode !== "drag" && mode !== "spring") vel = dt > 0 ? (u - prev) / dt : 0;
    if (mode === "drag") vel = drag.v;
  };
  const flowMotion = (t, dt) => {
    if (mode !== "drag") { vel = damp(vel, speed, mode === "coast" ? 1.1 : 3, dt); u += vel * dt; } else vel = drag.v;
  };

  const tmp = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, b: 1, blur: 0, bend: 0, w: 0, h: 0, img: 0, mb: 0, order: 0 };
  P.setup?.(host, api, E);
  api.loop((t, dt) => {
    fit();
    (M.kind === "step" ? stepMotion : flowMotion)(t, dt);
    E.u = u; E.t = t; E.v = vel; E.dt = dt;
    const cam = P.camera ? P.camera(E) : null;
    if (cam) { camera.position.set(...cam.eye); camera.lookAt(...cam.target); } else { camera.position.set(0, 0, E.D); camera.lookAt(0, 0, 0); }
    P.frame?.(E);
    for (let i = 0; i < pool.length; i++) {
      const mesh = pool[i], U = mesh.material.uniforms;
      if (i >= E.m) { mesh.visible = false; if (shadows[i]) shadows[i].visible = false; continue; }
      Object.assign(tmp, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, b: 1, blur: 0, bend: 0, w: E.w, h: E.h, img: i, mb: 0, order: 0, eu: 1, from: 0, flare: 0, pre: 0, rot: null, shadow: 1 });
      const L = P.layout(i, E, tmp) || tmp;
      mesh.visible = L.o > 0.002;
      const solid = P.depth !== false && L.o > 0.995;
      mesh.material = solid ? mesh.userData.solid : mesh.userData.fade;
      if (!mesh.visible) { if (shadows[i]) shadows[i].visible = false; continue; }
      mesh.position.set(L.x, L.y, L.z); mesh.rotation.set(L.rx, L.ry, L.rz, L.rot || "YXZ"); mesh.scale.set(L.s, L.s, L.s); mesh.renderOrder = L.order;
      const k = picOrder[((L.img % picOrder.length) + picOrder.length) % picOrder.length];
      U.uTex.value = tex(k); U.uSize.value.set(L.w, L.h); U.uO.value = L.o; U.uB.value = L.b; U.uBlur.value = L.blur; U.uBend.value = L.bend; U.uMb.value = L.mb;
      U.uEdge.value = L.eu; U.uFrom.value = L.from; U.uFlare.value = L.flare; U.uPre.value = L.pre;
      const ca = L.w / L.h; if (Math.abs(ca - asp) < 1e-3) U.uCrop.value.set(0, 0, 1, 1); else if (ca > asp) { const sy = asp / ca; U.uCrop.value.set(0, (1 - sy) / 2, 1, sy); } else { const sx = ca / asp; U.uCrop.value.set((1 - sx) / 2, 0, sx, 1); }
      const sh = shadows[i];
      if (sh) { sh.visible = true; sh.position.set(L.x, L.y - L.h * 0.06, L.z - 0.02); sh.rotation.copy(mesh.rotation); sh.scale.set(L.s * 1.25, L.s * 1.35, 1); sh.renderOrder = L.order - 1;
        const S = sh.material.uniforms; S.uSize.value.set(L.w, L.h); S.uO.value = L.o * L.shadow; S.uBend.value = 0; sh.visible = S.uO.value > 0.002; }
    }
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  });
}
