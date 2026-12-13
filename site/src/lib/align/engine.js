// The gallery engine behind "Ways to show work": the atlas's r11-align-* card system (library/demos/showpieces/_align.js),
// rebuilt for the site. One three.js renderer and one canvas run every layout, so the card and glass programs compile
// once and a switch only builds meshes. Each layout renders its cards into its own multisampled target and then
// through the edge-glass pass onto the canvas; while two layouts are live (a switch) the incoming one is blended over
// the outgoing one. Original code (rebuilt from watching aligncanvas.com, look only); three.js MIT.
//
// What the reference turned out to be: ONE parametric card system. A layout is a function that places card i in 3D
// for the scroll position u (in cards) and time t: position, rotation, scale, opacity, brightness, depth blur and a
// cylinder bend. Cards are rounded rectangles (or circles) with a picture; a post pass turns the frame's rims into
// thick liquid glass; 'flow' layouts glide, 'step' layouts hold and then ease one card on.
//
// Site rules: the page owns the wheel (only a sideways trackpad swipe reaches a layout), touch keeps vertical page
// scroll (every layout is dragged sideways on touch), and nothing runs until the stage is on screen.
// drive(x) hands a layout the page scroll (in cards): a gliding layout adds it to its own glide (show({ idle }) sets how
// much of that glide it keeps), a stepping layout springs one card on each time x passes a whole card.
import {
  WebGLRenderer, Scene, Group, PerspectiveCamera, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, CanvasTexture,
  WebGLRenderTarget, Vector2, Vector4, Color, LinearSRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, DoubleSide,
} from "three";

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const TAU = Math.PI * 2, PI = Math.PI, D2R = PI / 180;
export const wrap = (v, m) => ((v % m) + m) % m;
export const rel = (i, u, m) => wrap(i - u + m / 2, m) - m / 2; // signed slot offset of card i, in [-m/2, m/2)
export const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sgn = (v) => (v < 0 ? -1 : 1);
// A card's picture follows the card, not the frame: round (never floor) the slot it shows.
export const slotId = (pos, u, offset = 0) => Math.round(pos - u - offset);
export const edgeFade = (r, m, k = 1.4) => clamp((m / 2 - Math.abs(r)) * k); // fade over the last slot before a wrap
const UP = [0, 1, 0];
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const VERT = `
uniform vec2 uSize; uniform float uBend, uEdge, uFlare, uFw;
varying vec2 vUv; varying float vG;
void main(){
  vUv = uv;
  vec3 p = vec3(position.x * uSize.x, position.y * uSize.y, 0.);
  vG = 0.;
  if (uFlare > 0.001) {
    float g = smoothstep(uEdge - uFw, uEdge, uv.x); g = g * g; vG = g;
    p.y *= 1. + uFlare * .16 * g; p.z += uFlare * .22 * g * uSize.y;
  }
  if (abs(uBend) > 1e-4) { float a = p.x * uBend; p.z += (cos(a) - 1.) / uBend; p.x = sin(a) / uBend; }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;
const FRAG = `
uniform sampler2D uTex; uniform vec2 uSize; uniform vec4 uCrop; uniform bool uReflection;
uniform float uRad, uO, uB, uBlur, uMb, uEdge, uFrom, uFlare, uPre, uBack, uShadow;
varying vec2 vUv; varying float vG;
void main(){
  float g = clamp(vG, 0., 1.);
  vec2 q = (vUv - .5) * uSize, hs = uSize * .5; float rr = uRad * min(uSize.x, uSize.y);
  if (uShadow > 0.) {
    float sd = length(max(abs(q) - hs * .8 + rr, 0.)) - rr;
    gl_FragColor = vec4(0., 0., 0., uShadow * (1. - smoothstep(-.02 * uSize.y, .095 * min(uSize.x, uSize.y), sd)) * uO); return; // fades out inside the (larger) quad: no box edge
  }
  float d = length(max(abs(q) - hs + rr, 0.)) - rr, aa = max(fwidth(d), 1e-4);
  float mask = 1. - smoothstep(-aa, aa, d);
  if (uReflection) mask *= 1. - smoothstep(0., .45, vUv.y);
  float x = vUv.x;
  if (uEdge < .999) { float de = (x - uEdge) * uSize.x, ae = max(fwidth(de), 1e-4); mask *= 1. - smoothstep(-ae, ae, de); }
  if (uFrom > .001) { float df = (uFrom - x) * uSize.x, af = max(fwidth(df), 1e-4); mask *= 1. - smoothstep(-af, af, df); }
  x = mix(x, uEdge - (uEdge - x) * .45, g);
  if (mask < .002) discard;
  vec2 uv = uCrop.xy + vec2(x, vUv.y) * uCrop.zw;
  float bias = uBlur * 5. + uPre * 4.5 * (1. - smoothstep(0., .45, vUv.x)) + uFlare * g * 2.5;
  vec3 c;
  if (uMb > .0005) {
    c = vec3(0.); for (int k = -3; k <= 3; k++) c += texture2D(uTex, uv + vec2(float(k) * uMb, 0.), bias).rgb; c /= 7.;
  } else c = texture2D(uTex, uv, bias).rgb;
  if (uFlare > .001) { c *= 1. - .5 * pow(g, 2.5) * uFlare; c += vec3(.9, .95, 1.) * smoothstep(.985, 1., vUv.x / max(uEdge, .001)) * .25 * uFlare; }
  c *= uB;
  if (!gl_FrontFacing) c *= uBack;
  gl_FragColor = vec4(c, mask * uO);
}`;
const POST_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const POST_F = `
uniform sampler2D uTex; uniform vec4 uEdges; uniform float uW, uRefr, uBulge, uDisp, uSoft, uHaze, uHl, uAsp, uAlpha; uniform vec3 uHazeC;
varying vec2 vUv;
float prof(float t){ return mix(t * t * (3. - 2. * t), 1. - (1. - t) * (1. - t), .45); }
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
  if (t <= 0.) { gl_FragColor = vec4(textureLod(uTex, vUv, 0.).rgb, uAlpha); return; }
  float lod = uSoft * 9. * pow(t, 1.5);
  vec3 acc = vec3(0.), ws = vec3(0.);
  for (int k = 0; k < 7; k++) { float l = float(k) / 3. - 1., tq; vec2 s = warp(vUv, l, tq); vec3 w = spec(l); acc += textureLod(uTex, s, lod).rgb * w; ws += w; }
  vec3 c = acc / ws;
  c = mix(c, uHazeC, uHaze * pow(t, 2.4));
  c += uHl * (pow(t, 7.) * .35 + .12 * exp(-pow((t - .9) / .05, 2.)));
  gl_FragColor = vec4(c, uAlpha);
}`;

const raw = (css) => new Color().setStyle(css, LinearSRGBColorSpace); // keep hex numbers as they are (shaders write sRGB)
// Canvas pixels: the glass pass is seven taps a pixel over a 4x multisampled target, so cap the canvas like the page
// stage (about 1.6 M pixels, never above 1.5x).
const BUDGET = 1.6e6;

/**
 * The stage: one renderer on `host` (it gets a canvas). picture(kind, w, h) paints a card picture (a canvas);
 * pics: how many kinds there are. Returns { show(preset, { instant }), ready, destroy(), frame(t, dt) }.
 */
export function createAlignStage(host, { picture, pics = 10, ground = "#f1eee6", haze = "#f8f6f1", reduced = false } = {}) {
  const canvas = document.createElement("canvas");
  canvas.className = "align-canvas";
  host.append(canvas);
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setClearColor(raw(ground), 1);
  let hazeC = haze; // the glass mist colour new layouts take (tone() changes both for the next show)
  let W = 0, H = 0, dpr = 1;
  const size = () => {
    const r = host.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.max(0.75, Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(BUDGET / (W * H))));
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    for (const L of live) L.resize();
  };
  const ro = new ResizeObserver(size);

  // Pictures: one texture per kind and card shape, shared by every layout while the stage lives.
  const texs = new Map();
  const texKey = (k, asp) => `${k}:${asp}`;
  const texSize = (asp) => (asp >= 1 ? [768, Math.round(768 / asp)] : [Math.round(640 * asp), 640]);
  function tex(k, asp) {
    const key = texKey(k, asp);
    let t = texs.get(key);
    if (!t) {
      const [tw, th] = texSize(asp);
      t = new CanvasTexture(picture(k, tw, th));
      t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter;
      texs.set(key, t);
    }
    return t;
  }
  /** Paint and upload every picture a layout needs, a few per frame, so a switch never stalls on a paint. */
  function prepare(P) {
    const asp = P.aspect || 0.8, todo = [];
    for (let k = 0; k < pics; k++) if (!texs.has(texKey(k, asp))) todo.push(k);
    if (!todo.length) return Promise.resolve();
    return new Promise((res) => {
      const step = () => {
        if (dead) return res();
        const t0 = performance.now();
        while (todo.length && performance.now() - t0 < 6) renderer.initTexture(tex(todo.shift(), asp));
        if (todo.length) requestAnimationFrame(step); else res();
      };
      step();
    });
  }

  const live = []; // layouts drawn this frame, oldest first; the last one takes input
  let dead = false, fadeTo = null;

  function layout(P) {
    const camera = new PerspectiveCamera(P.fov || 32, 1, 0.05, 100);
    const scene = new Scene(), world = new Group(); scene.add(world);
    if (P.pose) world.rotation.set((P.pose.rx || 0) * D2R, (P.pose.ry || 0) * D2R, (P.pose.rz || 0) * D2R);
    const asp = P.aspect || 0.8;
    // a preset's own picture order was written for the twelve posters; any other deck runs in its own order
    const picOrder = P.pics && P.pics.length === pics ? P.pics : Array.from({ length: pics }, (_, i) => i);
    const geo = new PlaneGeometry(1, 1, P.segs || 40, 1);
    const pool = [], shadows = [], mats = [];
    const mkMat = (shadow) => {
      const m = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide,
        uniforms: { uTex: { value: null }, uSize: { value: new Vector2(1, 1) }, uCrop: { value: new Vector4(0, 0, 1, 1) }, uRad: { value: P.radius ?? 0.05 },
          uO: { value: 1 }, uB: { value: 1 }, uBlur: { value: 0 }, uMb: { value: 0 }, uBend: { value: 0 }, uEdge: { value: 1 }, uFrom: { value: 0 }, uFlare: { value: 0 }, uFw: { value: 0.3 }, uPre: { value: 0 },
          uReflection: { value: false }, uBack: { value: P.back ?? 0.92 }, uShadow: { value: shadow ? P.shadow : 0 } } });
      mats.push(m); return m;
    };
    const ensure = (n) => {
      while (pool.length < n) {
        const fade = mkMat(false), m = new Mesh(geo, fade); m.frustumCulled = false; world.add(m); pool.push(m);
        // fully opaque cards write depth (alpha-to-coverage on the 4x target), so crossing cards hide per pixel
        m.userData.fade = fade;
        m.userData.solid = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: fade.uniforms, side: DoubleSide, transparent: false, depthWrite: true, alphaToCoverage: true });
        mats.push(m.userData.solid);
        if (P.shadow) { const s = new Mesh(geo, mkMat(true)); s.frustumCulled = false; world.add(s); shadows.push(s); }
      }
    };
    const rt = new WebGLRenderTarget(4, 4, { samples: 4, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, depthBuffer: true });
    const G = P.glass || {};
    const postGeo = new PlaneGeometry(2, 2);
    const postMat = new ShaderMaterial({ vertexShader: POST_V, fragmentShader: POST_F, depthTest: false, depthWrite: false, transparent: true,
      uniforms: { uTex: { value: rt.texture }, uEdges: { value: new Vector4(G.l || 0, G.r || 0, G.t || 0, G.b || 0) }, uW: { value: G.w ?? 0.25 }, uRefr: { value: G.refr ?? 0.7 },
        uBulge: { value: G.bulge ?? 0.4 }, uDisp: { value: G.disp ?? 0.7 }, uSoft: { value: G.soft ?? 0.4 }, uHaze: { value: G.haze ?? 0.55 }, uHl: { value: G.hl ?? 0.3 },
        uAsp: { value: 1 }, uAlpha: { value: 1 }, uHazeC: { value: raw(hazeC) } } });
    const postScene = new Scene(); postScene.add(new Mesh(postGeo, postMat));
    const postCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // the visible extents of the z = 0 plane
    const E = { u: 0, t: 0, v: 0, n: picOrder.length, cardH: P.cardH, w: P.cardH * asp, h: P.cardH, asp: 1, vx: 1, vy: 1, D: 3, m: 0, ppu: 100 };
    const resize = () => {
      const a = W / H, visH = 2 * Math.max(1, (P.minAsp || 1.1) / a);
      camera.aspect = a; if (P.fovAt) camera.fov = P.fovAt(a); camera.updateProjectionMatrix();
      E.asp = a; E.vy = visH / 2; E.vx = (visH * a) / 2; E.D = E.vy / Math.tan((camera.fov * D2R) / 2); E.ppu = H / visH;
      rt.setSize(Math.round(W * dpr), Math.round(H * dpr)); postMat.uniforms.uAsp.value = a;
      E.w = P.cardH * asp; E.h = P.cardH;
      Object.assign(E, P.fill ? P.fill(E) : {});
      E.m = P.count(E); ensure(E.m);
    };

    // ---- motion: one u (cards scrolled) for every input
    const M = P.motion || { kind: "flow", speed: 0.5 };
    const speed0 = reduced ? 0 : M.speed || 0;
    let speed = speed0;
    // the page scroll (cards): X as given, xs as followed, x0 where it stood when this layout arrived
    let X = null, x0 = 0, xs = 0, sBase = 0, xStep = 0;
    let u = P.u0 || 0, vel = M.kind === "flow" ? speed : 0, drag = null, mode = "idle", holdT = (M.hold ?? 1.2) * 0.5, tw = null, spring = 0, wheelAcc = 0;
    const pitchPx = () => (P.pitch ? P.pitch(E) : E.w * 1.1) * E.ppu * (M.dragScale || 1);
    const now = () => performance.now();
    const input = {
      down(e) { drag = { x: e.clientX, y: e.clientY, t: now(), id: e.pointerId, v: 0, touch: e.pointerType !== "mouse" }; mode = "drag"; tw = null; },
      move(e) {
        if (!drag || e.pointerId !== drag.id) return;
        // a mouse drags a vertical layout up and down; touch always drags sideways (the page keeps vertical swipes)
        const vertical = P.axis === "y" && !drag.touch;
        const d = vertical ? e.clientY - drag.y : e.clientX - drag.x, t = now(), dt = Math.max(1, t - drag.t) / 1000;
        const du = (-d / pitchPx()) * (P.dragSign || 1) * (vertical ? -1 : 1);
        u += du; drag.v = damp(drag.v, du / dt, 14, dt); drag.x = e.clientX; drag.y = e.clientY; drag.t = t;
      },
      up() {
        if (!drag) return false;
        vel = clamp(drag.v, -12, 12); drag = null;
        if (M.kind === "step") { spring = Math.round(u + vel * 0.22); mode = "spring"; } else mode = "coast";
        return true;
      },
      wheel(d) {
        tw = null;
        if (M.kind === "step") { wheelAcc += d; if (Math.abs(wheelAcc) > 40) { spring = (mode === "spring" ? spring : Math.round(u)) + Math.sign(wheelAcc); wheelAcc = 0; mode = "spring"; } }
        else { vel += (d / pitchPx()) * 2.2; mode = "coast"; }
      },
      step(s) { tw = null; spring = (mode === "spring" ? spring : Math.round(u)) + s; mode = "spring"; },
      /** Arrive: the cards re-flow into place as the layout fades in. */
      arrive() {
        if (reduced) return;
        if (M.kind === "step") { u = -0.6; spring = 0; vel = 0; mode = "spring"; }
        else { vel = speed + 2.4 * (M.dragScale || 1); mode = "coast"; }
      },
    };
    const stepMotion = (t, dt) => {
      const prev = u;
      if (mode === "drag") { /* u set by the pointer */ }
      else if (mode === "spring") { const w = 8.5, acc = (spring - u) * w * w - 2 * w * vel; vel += acc * dt; u += vel * dt; if (Math.abs(spring - u) < 2e-4 && Math.abs(vel) < 2e-3) { u = spring; vel = 0; mode = "idle"; holdT = -1.2; } }
      else if (mode === "tween") { const k = clamp((t - tw.t0) / tw.dur); u = tw.from + (tw.to - tw.from) * (M.ease || easeIO)(k); if (k >= 1) { mode = "idle"; holdT = 0; tw = null; } }
      else if (!reduced && X === null) { holdT += dt; if (holdT > (M.hold ?? 1.2)) { tw = { from: u, to: Math.round(u) + 1, t0: t, dur: M.move ?? 0.9 }; mode = "tween"; } }
      if (mode !== "drag" && mode !== "spring") vel = dt > 0 ? (u - prev) / dt : 0;
      if (mode === "drag") vel = drag.v;
    };
    const flowMotion = (t, dt) => {
      if (mode !== "drag") { vel = damp(vel, speed, mode === "coast" ? 1.1 : 3, dt); u += vel * dt; } else vel = drag.v;
    };

    const tmp = {};
    let overlay = null, capEl = null, capS = null;
    if (P.labels || P.caption) { overlay = document.createElement("div"); overlay.className = "align-labels"; overlay.innerHTML = P.labels || ""; host.append(overlay); }
    // a live caption (caption(E) -> text), set only when it changes: the Sphere index names the plate facing you
    if (P.caption) { capEl = document.createElement("span"); capEl.className = "lab cap"; overlay.append(capEl); }
    P.setup?.(E);
    let sized = false;

    function drive(x) {
      if (reduced) return;
      if (X === null) { x0 = xs = x; sBase = spring = mode === "spring" ? spring : Math.round(u); xStep = 0; }
      X = x;
      if (M.kind === "step") { const k = Math.round(X - x0); if (k !== xStep) { xStep = k; spring = sBase + k; mode = "spring"; tw = null; } }
    }
    function draw(t, dt, alpha) {
      if (!sized) { resize(); sized = true; }
      (M.kind === "step" ? stepMotion : flowMotion)(t, dt);
      let xv = 0;
      if (X !== null && M.kind !== "step") { const prev = xs; xs = damp(xs, X, 16, dt); xv = dt > 0 ? (xs - prev) / dt : 0; }
      E.u = u + (M.kind === "step" ? 0 : xs - x0); E.t = t; E.v = vel + xv; E.dt = dt;
      const cam = P.camera ? P.camera(E) : null;
      if (cam) { camera.position.set(...cam.eye); camera.up.set(...(cam.up || UP)); camera.lookAt(...cam.target); } else { camera.position.set(0, 0, E.D); camera.lookAt(0, 0, 0); }
      P.frame?.(E);
      if (capEl) { const s = P.caption(E); if (s !== capS) capEl.textContent = capS = s; }
      for (let i = 0; i < pool.length; i++) {
        const mesh = pool[i], U = mesh.material.uniforms;
        if (i >= E.m) { mesh.visible = false; if (shadows[i]) shadows[i].visible = false; continue; }
        Object.assign(tmp, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, b: 1, reflection: false, blur: 0, bend: 0, w: E.w, h: E.h, img: i, mb: 0, order: 0, eu: 1, from: 0, flare: 0, pre: 0, rot: null, shadow: 1 });
        const L = P.layout(i, E, tmp) || tmp;
        mesh.visible = L.o > 0.002;
        const solid = P.depth !== false && L.o > 0.995;
        mesh.material = solid ? mesh.userData.solid : mesh.userData.fade;
        if (!mesh.visible) { if (shadows[i]) shadows[i].visible = false; continue; }
        mesh.position.set(L.x, L.y, L.z); mesh.rotation.set(L.rx, L.ry, L.rz, L.rot || "YXZ"); mesh.scale.set(L.s, L.s, L.s); mesh.renderOrder = L.order;
        const k = picOrder[((L.img % picOrder.length) + picOrder.length) % picOrder.length] % pics;
        U.uTex.value = tex(k, asp); U.uSize.value.set(L.w, L.h); U.uO.value = L.o; U.uB.value = L.b; U.uBlur.value = L.blur; U.uBend.value = L.bend; U.uMb.value = L.mb;
        U.uEdge.value = L.eu; U.uFrom.value = L.from; U.uFlare.value = L.flare; U.uPre.value = L.pre; U.uReflection.value = L.reflection;
        const ca = L.w / L.h; if (Math.abs(ca - asp) < 1e-3) U.uCrop.value.set(0, 0, 1, 1); else if (ca > asp) { const sy = asp / ca; U.uCrop.value.set(0, (1 - sy) / 2, 1, sy); } else { const sx = ca / asp; U.uCrop.value.set((1 - sx) / 2, 0, sx, 1); }
        const sh = shadows[i];
        if (sh) { sh.visible = true; sh.position.set(L.x, L.y - L.h * 0.06, L.z - 0.02); sh.rotation.copy(mesh.rotation); sh.scale.set(L.s * 1.25, L.s * 1.35, 1); sh.renderOrder = L.order - 1;
          const S = sh.material.uniforms; S.uSize.value.set(L.w, L.h); S.uO.value = L.o * L.shadow; S.uBend.value = 0; sh.visible = S.uO.value > 0.002; }
      }
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      postMat.uniforms.uAlpha.value = alpha;
      renderer.render(postScene, postCam);
    }
    function dispose() {
      overlay?.remove();
      for (const m of mats) m.dispose();
      geo.dispose(); postGeo.dispose(); postMat.dispose(); rt.dispose();
    }
    return { P, input, draw, drive, idle: (k) => { speed = speed0 * k; }, dispose, resize: () => { sized = false; }, overlay, alpha: 1, vel: () => (mode === "drag" || mode === "coast" || mode === "spring" ? vel - (M.kind === "flow" ? speed : 0) : 0) };
  }

  // ---- input: the newest layout takes it
  const top = () => live[live.length - 1];
  let dragging = null;
  const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); offs.push(() => t.removeEventListener(type, fn, o)); };
  const offs = [];
  on(host, "pointerdown", (e) => { if (e.button || !top()) return; dragging = top(); dragging.input.down(e); host.classList.add("is-grab"); try { host.setPointerCapture(e.pointerId); } catch (_) {} });
  on(host, "pointermove", (e) => dragging?.input.move(e));
  const end = () => { if (dragging) { dragging.input.up(); dragging = null; host.classList.remove("is-grab"); } };
  on(host, "pointerup", end); on(host, "pointercancel", end); on(host, "lostpointercapture", end);
  // Only a sideways trackpad swipe reaches the layout; vertical wheel always scrolls the page.
  on(host, "wheel", (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2 || !top()) return;
    e.preventDefault(); top().input.wheel(e.deltaX * (e.deltaMode === 1 ? 30 : 1));
  }, { passive: false });

  // ---- frame
  let t0 = performance.now();
  function frame(now, dtMs) {
    if (dead || !live.length) return;
    const t = (now - t0) / 1000, dt = Math.min(0.05, dtMs / 1000);
    renderer.setRenderTarget(null); renderer.clear();
    for (const L of live) L.draw(t, dt, L.alpha);
  }

  let seq = 0;
  return {
    canvas,
    /** Show a preset; resolves when its pictures are ready and the cross-fade has started. onFade(a) drives a = 0..1. */
    async show(P, { fade = 0.5, gsap, idle = 1 } = {}) {
      const my = ++seq;
      if (!W) { size(); ro.observe(host); }
      await prepare(P);
      if (dead || my !== seq) return false;
      const L = layout(P);
      L.idle(idle);
      // A third layout never stacks. Mid-switch, keep whichever of the two shows more and make it the base.
      if (live.length > 1) {
        fadeTo?.kill();
        const [base, inc] = live;
        const keep = inc.alpha < 0.5 ? base : inc, drop = keep === base ? inc : base;
        live.length = 0; live.push(keep); drop.dispose();
        keep.alpha = 1; if (keep.overlay) keep.overlay.style.opacity = 1;
      }
      const instant = reduced || !live.length || !gsap;
      L.input.arrive();
      live.push(L);
      if (L.overlay) L.overlay.style.opacity = instant ? 1 : 0;
      if (instant) { while (live.length > 1) live.shift().dispose(); L.alpha = 1; return true; }
      L.alpha = 0;
      fadeTo?.kill();
      const prev = live[live.length - 2];
      fadeTo = gsap.to(L, { alpha: 1, duration: fade, ease: "power2.out",
        onUpdate: () => { if (L.overlay) L.overlay.style.opacity = L.alpha; if (prev?.overlay) prev.overlay.style.opacity = 1 - L.alpha; },
        onComplete: () => { const i = live.indexOf(prev); if (i >= 0) { live.splice(i, 1); prev.dispose(); } } });
      return true;
    },
    step(s) { top()?.input.step(s); },
    /** The page scroll for the newest layout, in cards (see drive() in layout). */
    drive(x) { top()?.drive(x); },
    /** The ground and glass-mist colours for the next layout shown (a dark or a light room). */
    tone(g, h) { renderer.setClearColor(raw(g), 1); hazeC = h; },
    /** How fast the cards are being pushed (cards a second, beyond their own glide); 0 at rest. */
    velocity() { return top()?.vel() ?? 0; },
    frame,
    destroy() {
      dead = true; fadeTo?.kill(); ro.disconnect(); offs.forEach((f) => f());
      for (const L of live) L.dispose(); live.length = 0;
      texs.forEach((t) => t.dispose()); texs.clear();
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}
