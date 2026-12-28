// Hand-written (handmade.json), not generated. Original code; three.js MIT.
// r10-spiral-gallery · Spiral gallery around a headline: small round pictures ride a spiral out from the headline and
// toward you; the outer ones smear into coloured light trails. Scroll or drag turns it, hover lifts one.
// Rebuilds: idea-spiral-gallery (from a reel; idea only). Seen as: not judged yet (library/INDEX.md).
// How: 60 discs in one InstancedMesh sample a painted atlas; each rides u ∈ [0,1) along a three-turn spiral; past the
// last turn they come toward the camera, blur and leave. Their light trails are a second InstancedMesh of radial quads
// with a fire or ice colour ramp (a gaussian across, fading along), long only on the outer ring and longer with speed.
// Use: const demo = await mount(el); … demo.destroy();  el needs a size (fills it; fine from 440 × 320 up).
import { run } from "../../runtime.js";
import { rng, noise3, fbm, canvas, texture, clamp, smooth, damp } from "./_kit.js";

const COLS = 8, ROWS = 4, TS = 256, N = 46;
const KINDS = [
  ["bean", "Roast study"], ["glass", "Cobalt glass"], ["leaf", "Fern, close"], ["stone", "Spotted jasper"], ["chrome", "Chrome cast"],
  ["pebble", "Basalt"], ["seed", "Red seed"], ["marble", "Marble offcut"], ["citrus", "Blood orange"], ["bean", "Dark roast"],
  ["glass", "Night glass"], ["chrome", "Spoon, nickel"], ["leaf", "Moss"], ["pebble", "Obsidian"], ["seed", "Cherry pit"], ["stone", "Quail egg"],
];

// One picture per atlas cell: an object photographed close, filling a circle.
function paintAtlas() {
  const c = document.createElement("canvas"); c.width = COLS * TS; c.height = ROWS * TS; const x = c.getContext("2d", { willReadFrequently: true }), n3 = noise3(4);
  for (let k = 0; k < COLS * ROWS; k++) {
    const [kind] = KINDS[k % KINDS.length], r = rng(k * 31 + 7), ox = (k % COLS) * TS, oy = Math.floor(k / COLS) * TS, m = TS / 2;
    x.save(); x.translate(ox + m, oy + m); x.beginPath(); x.rect(-m, -m, TS, TS); x.clip();
    const rad = (x0, y0, r0, r1, stops) => { const g = x.createRadialGradient(x0, y0, r0, x0, y0, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
    const fill = (g) => { x.fillStyle = g; x.fillRect(-m, -m, TS, TS); };
    const spec = (sx, sy, sr, a = 0.8) => { x.fillStyle = rad(sx, sy, 0, sr, [[0, `rgba(255,255,255,${a})`], [1, "rgba(255,255,255,0)"]]); x.fillRect(-m, -m, TS, TS); };
    const rot = r() * Math.PI * 2;
    if (kind === "bean") {
      fill(rad(-20, -30, 10, 180, [[0, "#4a2716"], [1, "#0f0604"]]));
      x.rotate(rot); x.fillStyle = rad(-25, -30, 5, 110, [[0, "#8a4a2a"], [0.55, "#4b2313"], [1, "#1c0b05"]]);
      x.beginPath(); x.ellipse(0, 0, 92, 70, 0, 0, 7); x.fill();
      x.strokeStyle = "#170803"; x.lineWidth = 9; x.beginPath(); x.moveTo(-80, 6); x.bezierCurveTo(-30, -18, 30, 22, 80, -4); x.stroke();
      spec(-35, -38, 50, 0.45);
    } else if (kind === "glass") {
      const deep = k % 2 ? ["#0a1650", "#1e3fd8", "#6f9bff"] : ["#050b2e", "#1534c9", "#4f86ff"];
      fill(rad(-30, -40, 0, 190, [[0, deep[2]], [0.35, deep[1]], [1, deep[0]]]));
      x.strokeStyle = "rgba(160,220,255,.55)"; x.lineWidth = 10; x.beginPath(); x.arc(8, 10, 98, 0.2, 2.2); x.stroke();
      spec(-38, -46, 46, 0.95); spec(52, 58, 22, 0.4);
    } else if (kind === "leaf") {
      fill(rad(0, 0, 10, 180, [[0, k % 3 ? "#5a7a2a" : "#3e6b35"], [1, "#132310"]]));
      x.rotate(rot); x.strokeStyle = "rgba(220,240,150,.6)"; x.lineWidth = 4; x.beginPath(); x.moveTo(-140, 10); x.quadraticCurveTo(0, -12, 140, 6); x.stroke();
      x.lineWidth = 2;
      for (let i = -6; i <= 6; i++) { const bx = i * 20; x.beginPath(); x.moveTo(bx, 0); x.quadraticCurveTo(bx + 18, -40, bx + 34, -96); x.moveTo(bx, 2); x.quadraticCurveTo(bx + 16, 44, bx + 30, 98); x.stroke(); }
      x.setTransform(1, 0, 0, 1, ox + m, oy + m); spec(-30, -40, 80, 0.12);
    } else if (kind === "stone" || kind === "marble") {
      const img = x.getImageData(ox, oy, TS, TS), d = img.data;
      for (let yy = 0; yy < TS; yy++) for (let xx = 0; xx < TS; xx++) {
        const u = xx / TS, v = yy / TS, o = (yy * TS + xx) * 4;
        let col;
        if (kind === "stone") {
          const s = fbm(n3, u * 7 + k, v * 7, 0.3, 3), ring = Math.abs(s);
          const base = [222, 212, 196], dark = [58, 44, 34], mid = [150, 118, 88];
          col = s > 0.17 ? dark : s > 0.1 ? mid : ring < 0.02 ? mid : base;
          const sh = 1 - 0.35 * Math.hypot(u - 0.42, v - 0.38); col = col.map((cc) => cc * sh);
        } else {
          const w = fbm(n3, u * 3 + k, v * 3, 1.7, 4), vein = Math.pow(1 - Math.abs(Math.sin((u * 2 + v + w * 2.4) * 6)), 18);
          const sh = 1 - 0.25 * Math.hypot(u - 0.4, v - 0.35); col = [240, 238, 234].map((cc, ci) => (cc - vein * [120, 118, 112][ci]) * sh);
        }
        d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
      }
      x.putImageData(img, ox, oy);
    } else if (kind === "chrome") {
      x.rotate(rot * 0.3); const g = x.createLinearGradient(-m, 0, m, 0);
      [[0, "#1a1a1c"], [0.18, "#c9c9cc"], [0.32, "#f6f6f6"], [0.45, "#5f5f63"], [0.62, "#e7e7ea"], [0.78, "#2a2a2d"], [1, "#9a9aa0"]].forEach(([o, cc]) => g.addColorStop(o, cc));
      x.fillStyle = g; x.fillRect(-m * 1.5, -m * 1.5, TS * 1.5, TS * 1.5);
      if (k % 2) { x.fillStyle = "#121214"; x.beginPath(); x.ellipse(0, 10, 46, 70, 0.2, 0, 7); x.fill(); spec(-14, -20, 30, 0.7); }
    } else if (kind === "pebble") {
      fill(rad(-34, -40, 4, 180, [[0, "#4a4a4c"], [0.4, "#1b1b1d"], [1, "#050505"]])); spec(-40, -50, 36, 0.35);
    } else if (kind === "seed") {
      fill(rad(-30, -36, 4, 180, [[0, "#c2412a"], [0.45, "#6e140c"], [1, "#1d0403"]])); spec(-42, -50, 34, 0.85); spec(40, 46, 60, 0.08);
    } else if (kind === "citrus") {
      fill(rad(0, 0, 0, 140, [[0, "#ffe2a0"], [0.8, "#f08a24"], [0.86, "#fff4dc"], [1, "#c55a12"]]));
      x.rotate(rot); x.strokeStyle = "#fff2d6"; x.lineWidth = 3.5;
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 106, Math.sin(a) * 106); x.stroke(); }
      x.fillStyle = "rgba(200,40,40,.35)"; x.beginPath(); x.arc(14, 10, 70, 0, 7); x.fill();
    }
    // grain
    x.setTransform(1, 0, 0, 1, 0, 0);
    const img = x.getImageData(ox, oy, TS, TS), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const g = (r() - 0.5) * 16; d[i] += g; d[i + 1] += g; d[i + 2] += g; }
    x.putImageData(img, ox, oy); x.restore();
  }
  return c;
}

const DISC_VERT = `
attribute float aTile; attribute vec2 aLook;
varying vec2 vUv; varying float vTile; varying vec2 vLook;
void main(){ vUv = uv; vTile = aTile; vLook = aLook;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
const DISC_FRAG = `
uniform sampler2D uAtlas; varying vec2 vUv; varying float vTile; varying vec2 vLook; // vLook: x = alpha, y = blur 0..1
void main(){
  vec2 cell = vec2(mod(vTile, ${COLS}.), floor(vTile / ${COLS}.)), lu = vUv * .9 + .05;
  vec2 uv = vec2((cell.x + lu.x) / ${COLS}., 1. - (cell.y + 1. - lu.y) / ${ROWS}.);
  vec3 col = texture2D(uAtlas, uv, vLook.y * 3.5).rgb;
  float r = length(vUv * 2. - 1.);
  col *= 1. - .2 * smoothstep(.7, 1., r);
  float a = vLook.x * smoothstep(1., .985 - vLook.y * .35, r);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;
const TRAIL_VERT = `
attribute vec2 aTrail; varying vec2 vUv; varying vec2 vTrail;
void main(){ vUv = uv; vTrail = aTrail; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
// fire: near-black -> oxblood -> orange -> yellow; ice: ink -> cobalt -> cyan -> orchid. Written in sRGB (no conversion).
const TRAIL_FRAG = `
varying vec2 vUv; varying vec2 vTrail; // x = ramp (0 fire, 1 ice), y = strength
vec3 ramp(float x, float k){
  vec3 a = mix(vec3(.12, .03, .02), vec3(.03, .04, .22), k), b = mix(vec3(.72, .1, .04), vec3(.08, .2, .95), k),
       c = mix(vec3(1., .42, .04), vec3(.1, .75, 1.), k), d = mix(vec3(1., .85, .2), vec3(.95, .35, .9), k);
  return x < .22 ? mix(a, b, x / .22) : x < .55 ? mix(b, c, (x - .22) / .33) : mix(c, d, (x - .55) / .45);
}
void main(){
  float x = vUv.x, y = vUv.y * 2. - 1., w = mix(.62, .95, x);
  float a = exp(-pow(y / w, 2.) * 4.5) * (1. - smoothstep(.4, 1., x)) * smoothstep(0., .03, x) * vTrail.y;
  gl_FragColor = vec4(ramp(x, vTrail.x), a);
}`;

export const tile = {
  id: "r10-spiral-gallery", name: "Spiral gallery around a headline", feel: "Small round pictures ride a spiral out from the headline; the outer ones come toward you and leave coloured light trails. Scroll or drag turns it, hover lifts one.",
  tier: "A", kind: "scroll", gl: true, libs: ["three"], tech: "three.js · instanced discs on a three-turn spiral that exits toward the camera · instanced fire/ice light-trail quads",
  source: { label: "Spiral gallery in Charles Liu's reel (idea only)", url: "https://www.instagram.com/p/DgnST0zRoB8/" },
  licence: "original code; three.js MIT",
  async mount(host, api) {
    const reduced = api.reduced;
    const { THREE, renderer, scene, camera } = api.three({ dpr: 2, fov: 35 });
    renderer.setClearColor(0xfbfbfa, 1);
    camera.position.set(0, 0, 10);

    const atlas = texture(THREE, paintAtlas(), { aniso: 8 });
    const geo = new THREE.CircleGeometry(1, 72);
    const discs = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ uniforms: { uAtlas: { value: atlas } }, vertexShader: DISC_VERT, fragmentShader: DISC_FRAG, transparent: true }), N);
    const aTile = new Float32Array(N), aLook = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) aTile[i] = (i * 11) % (COLS * ROWS);
    geo.setAttribute("aTile", new THREE.InstancedBufferAttribute(aTile, 1));
    const lookAttr = new THREE.InstancedBufferAttribute(aLook, 2); lookAttr.setUsage(THREE.DynamicDrawUsage); geo.setAttribute("aLook", lookAttr);
    discs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); discs.frustumCulled = false; discs.renderOrder = 2; scene.add(discs);

    const tgeo = new THREE.PlaneGeometry(1, 1, 1, 1); tgeo.translate(0.5, 0, 0);
    const trails = new THREE.InstancedMesh(tgeo, new THREE.ShaderMaterial({ vertexShader: TRAIL_VERT, fragmentShader: TRAIL_FRAG, transparent: true, depthWrite: false }), N);
    const aTrail = new Float32Array(N * 2); const WARM = new Set(["bean", "seed", "citrus", "stone", "marble", "leaf"]);
    for (let i = 0; i < N; i++) aTrail[i * 2] = WARM.has(KINDS[aTile[i] % KINDS.length][0]) ? 0 : 1;
    const trailAttr = new THREE.InstancedBufferAttribute(aTrail, 2); trailAttr.setUsage(THREE.DynamicDrawUsage); tgeo.setAttribute("aTrail", trailAttr);
    trails.instanceMatrix.setUsage(THREE.DynamicDrawUsage); trails.frustumCulled = false; trails.renderOrder = 1; scene.add(trails);
    api.onDispose(() => atlas.dispose());

    host.insertAdjacentHTML("beforeend", `
      <div class="mark">Field<br>Hours.</div><button class="menu" type="button">Menu <i></i></button>
      <div class="head"><h2>We make objects, rooms and brands <span>slowly enough to be looked at twice.</span></h2><a class="cta" href="#" tabindex="-1">Start a project</a></div>
      <div class="tag" aria-hidden="true"><b></b><span></span></div>
      <div class="hint">Scroll or drag</div>`);
    host.tabIndex = 0; host.setAttribute("aria-label", "A spiral of small round pictures turning around a headline. Scroll or drag to turn it.");
    const tag = host.querySelector(".tag"), tagB = tag.querySelector("b"), tagS = tag.querySelector("span");
    host.querySelector(".cta").addEventListener("click", (e) => e.preventDefault(), { signal: api.signal });

    // --- input: wheel and drag push a velocity that decays (inertia) ---
    let vel = reduced ? 0 : 0.32, phase = 0.37, drag = null, lastUse = -1e9; // it opens with a sweep inward that slows to the idle drift
    const used = () => { lastUse = performance.now(); host.classList.add("used"); };
    api.on(host, "wheel", (e) => { e.preventDefault(); const dy = (e.deltaMode === 1 ? 32 : 1) * (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX);
      if (reduced) phase += dy * 0.00008; else vel = clamp(vel + dy * 0.00012, -0.6, 0.6); used(); }, { passive: false });
    api.on(host, "pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; used(); });
    api.on(window, "pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(), dt = Math.max(8, now - drag.t);
      const amt = (dy - dx * 0.6) * 0.00035; phase += amt; if (!reduced) vel = damp(vel, (amt / dt) * 1000 * 0.5, 16, dt / 1000);
      drag.x = e.clientX; drag.y = e.clientY; drag.t = now; used();
    });
    const end = () => { drag = null; };
    api.on(window, "pointerup", end); api.on(window, "pointercancel", end);
    api.on(host, "keydown", (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); if (reduced) phase += d * 0.02; else vel += d * 0.08; used(); } });

    // --- the spiral: u in [0,1) from the headline out; a log spiral of ~2.3 turns on a plane turned away from you, so one
    // side runs near and big and the other far and small. Pictures flow inward; past u = 0.82 they arrive from behind you.
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), QZ = new THREE.Quaternion(), G = new THREE.Quaternion(), P = new THREE.Vector3(), P2 = new THREE.Vector3(),
      S = new THREE.Vector3(), AX = new THREE.Vector3(), ZA = new THREE.Vector3(0, 0, 1), wp = new THREE.Vector3(), E = new THREE.Euler();
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const hov = new Float32Array(N); let hovered = -1, aspect = 1, spin = 0, flowDir = 1, lastHw = 0;
    const TURNS = 2.05, R0 = 1.02, R1 = 3.35, KS = Math.log(R1 / R0), GH = new THREE.Quaternion();
    const at = (u, out, breath, wind) => { // spiral point for u (plane coords, then turned by G)
      const arrive = smooth(clamp((u - 0.8) / 0.2));
      const th = 1.9 - u * TURNS * Math.PI * 2 * wind - spin;
      const rr = R0 * Math.exp(KS * Math.min(u, 0.86) / 0.86) * (1 + arrive * 0.45) * breath;
      out.set(Math.cos(th) * rr, Math.sin(th) * rr, arrive * arrive * 2.6).applyQuaternion(G);
      return th;
    };
    const place = (i, t, breath, wind, speed) => {
      let u = (i / N + phase) % 1; if (u < 0) u += 1;
      const fit = Math.min(1, aspect * 0.6 + 0.16), arrive = smooth(clamp((u - 0.8) / 0.2)), h = hov[i];
      const th = at(u, P, breath, wind); P.multiplyScalar(fit); P.z += h * 0.6;
      const grow = smooth(clamp(u / 0.1)), sc = (0.06 + 0.14 * Math.min(u, 0.86) / 0.86) * fit * grow * (1 + 0.75 * h) * (1 + arrive * 0.35);
      AX.set(-Math.sin(th), Math.cos(th), 0).applyQuaternion(G);    // coins tilt about the spiral's tangent and rock slowly
      Q.setFromAxisAngle(AX, (0.5 + 0.28 * Math.sin(i * 1.7 + t * 0.4)) * (1 - h)).multiply(GH);
      if (h > 0.001) Q.slerp(QZ.identity(), h);
      S.setScalar(sc); M.compose(P, Q, S); discs.setMatrixAt(i, M);
      aLook[i * 2] = smooth(clamp(u / 0.12)) * (0.7 + 0.3 * smooth(clamp(u / 0.3))); // the innermost fade in behind the headline
      aLook[i * 2 + 1] = clamp(arrive * 1.2 + (1 - smooth(clamp(u / 0.18))) * 0.3);
      // light trail: behind the motion (outward along the curve while it flows in), long on the outer ring, longer with speed
      at(clamp(u + 0.035 * flowDir, 0, 1), P2, breath, wind); P2.multiplyScalar(fit);
      const outer = smooth(clamp((u - 0.6) / 0.26));
      const len = Math.min(sc * (0.7 + 2.8 * outer * outer + 8 * speed * outer) * (1 + arrive * 1.2), P.length() * 0.26 + arrive * 0.8); // never longer than the gap to the next one
      QZ.setFromAxisAngle(ZA, Math.atan2(P2.y - P.y, P2.x - P.x));
      S.set(len, sc * 1.95, 1); P.z -= 0.01; M.compose(P, QZ, S); trails.setMatrixAt(i, M);
      aTrail[i * 2 + 1] = outer * (0.6 + 0.4 * clamp(speed * 3)) * (1 - h);
    };
    api.loop((t, dt) => {
      aspect = host.clientWidth / Math.max(1, host.clientHeight);
      // the headline is sized to the spiral's inner turn, so the pictures always pass around it, never over it
      const unitPx = host.clientHeight / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z), hw = Math.round(2.15 * R0 * Math.min(1, aspect * 0.6 + 0.16) * unitPx);
      if (hw !== lastHw) { lastHw = hw; host.style.setProperty("--hw", hw + "px"); host.classList.toggle("tight", hw < 200); }
      G.setFromEuler(E.set(0.12, -0.32, 0.04)); GH.identity().slerp(G, 0.5);
      const slow = hovered >= 0 ? 0.2 : 1;
      vel *= Math.exp(-dt * (drag ? 6 : 1.6));
      const flow = (reduced ? 0 : 0.0085) + vel;                     // > 0: pictures flow in toward the headline
      if (Math.abs(flow) > 0.002) flowDir = Math.sign(flow);
      if (!drag) phase -= flow * dt * slow;
      spin += reduced ? 0 : dt * 0.012 * slow;
      const speed = Math.min(1, Math.abs(vel) * 4), sv = Math.tanh(vel * 6);
      const breath = 1 + (reduced ? 0 : 0.02 * Math.sin(t * 0.5)) + 0.05 * speed;
      const wind = 1 + 0.06 * sv;
      for (let i = 0; i < N; i++) hov[i] = damp(hov[i], i === hovered ? 1 : 0, reduced ? 40 : 8, dt);
      for (let i = 0; i < N; i++) place(i, t, breath, wind, speed);
      discs.instanceMatrix.needsUpdate = true; trails.instanceMatrix.needsUpdate = true; lookAttr.needsUpdate = true; trailAttr.needsUpdate = true;
      // hover: pick the disc under the pointer
      const pt = api.pointer; let pick = -1;
      if (pt.active && !drag) {
        ndc.set(pt.nx * 2 - 1, -(pt.ny * 2 - 1)); ray.setFromCamera(ndc, camera); discs.computeBoundingSphere();
        const hit = ray.intersectObject(discs, false).find((x) => aLook[x.instanceId * 2 + 1] < 0.5); if (hit) pick = hit.instanceId;
      }
      if (pick !== hovered) {
        hovered = pick; host.classList.toggle("lift", pick >= 0); host.style.cursor = pick >= 0 ? "pointer" : "";
        if (pick >= 0) { tagB.textContent = "Nº " + String(aTile[pick] + 1).padStart(2, "0"); tagS.textContent = KINDS[aTile[pick] % KINDS.length][1]; }
      }
      if (hovered >= 0) {
        discs.getMatrixAt(hovered, M); wp.setFromMatrixPosition(M).project(camera);
        tag.style.transform = `translate3d(${(wp.x * 0.5 + 0.5) * host.clientWidth}px, ${(-wp.y * 0.5 + 0.5) * host.clientHeight}px, 0)`;
      }
      renderer.render(scene, camera);
      if (performance.now() - lastUse > 2500) host.classList.remove("used");
    });
  },
};

export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./r10-spiral-gallery.css", import.meta.url).href] });
