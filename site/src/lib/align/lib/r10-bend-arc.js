// Hand-written (handmade.json), not generated. Original code; three.js MIT.
// r10-bend-arc · Projects on a bent arc: wide project frames wrap a drum that curves away on both sides; drag or scroll
// throws it with inertia, the pictures slide inside their frames, colour splits with speed and it settles on the centre one.
// Rebuilds: mathias-adolfsson and idea-bent-strip (ideas only: no art, names or assets taken). Seen as: not judged yet.
// How: each frame is a 64-segment plane; the vertex shader maps its strip position s to an angle s / R on a cylinder
// (x = R sin, z = R cos − R), so the strip genuinely bends and the far ends turn edge-on (a 180° arc). The fragment shader
// samples a wider painted picture shifted by the angle (parallax), splits R/B by velocity and dims and softens with angle.
// Use: const demo = await mount(el); … demo.destroy();  el needs a size (fills it; fine from 440 × 320 up).
import { run } from "./runtime.js";
import "./r10-bend-arc.css";
import { rng, noise3, fbm, canvas, texture, clamp, smooth, damp } from "./kit-show.js";

const PROJECTS = [
  { t: "Northbound Rail", c: "Wayfinding · 2026", h: "Night trains,\nredrawn for the north.", kind: "lake" },
  { t: "Saltworks", c: "Identity · 2025", h: "A harbour brand\nthat smells of the sea.", kind: "cliff" },
  { t: "Halcyon Audio", c: "Product site · 2025", h: "Quiet speakers\nfor loud rooms.", kind: "studio" },
  { t: "Dune Hotel", c: "Booking flow · 2024", h: "Stay where\nthe sand stops.", kind: "dunes" },
  { t: "Mira Optics", c: "E-commerce · 2024", h: "Glasses, measured\nin one photo.", kind: "city" },
  { t: "Fjell Supply", c: "Campaign · 2023", h: "Gear for the\nlast kilometre.", kind: "alpine" },
  { t: "Lowlight", c: "Film festival · 2023", h: "Ten nights of\nfilms after dark.", kind: "aurora" },
  { t: "Lido Club", c: "Membership app · 2022", h: "Lane bookings\nbefore the coffee.", kind: "pool" },
];
const TW = 1560, TH = 820; // painted wider than shown (the frame is 16:10, 1312 × 820 of it), for the parallax

function paint(p, seed) {
  const c = document.createElement("canvas"); c.width = TW; c.height = TH; const x = c.getContext("2d", { willReadFrequently: true }), r = rng(seed * 13 + 1), n3 = noise3(seed + 3);
  const lin = (y0, y1, stops) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const glow = (cx, cy, rad, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, "0)")); x.fillStyle = g; x.fillRect(0, 0, TW, TH); }; // fades to the same colour, not to grey
  const ridge = (base, amp, f, col, oct = 4) => { x.beginPath(); x.moveTo(0, TH); for (let i = 0; i <= TW; i += 6) x.lineTo(i, base - amp * fbm(n3, (i / TW) * f, base * 0.01, seed, oct)); x.lineTo(TW, TH); x.closePath(); x.fillStyle = col; x.fill(); };
  const k = p.kind;
  if (k === "lake") {
    x.fillStyle = lin(0, TH * 0.58, [[0, "#1b2a55"], [0.55, "#7b6fa6"], [0.85, "#e7a98c"], [1, "#f7d2a4"]]); x.fillRect(0, 0, TW, TH * 0.58);
    glow(TW * 0.62, TH * 0.55, 260, "rgba(255,214,170,.75)");
    ridge(TH * 0.56, 90, 2.2, "#3a3a62"); ridge(TH * 0.585, 50, 4, "#262a48");
    x.fillStyle = lin(TH * 0.58, TH, [[0, "#c99a93"], [0.3, "#5a5a86"], [1, "#141a33"]]); x.fillRect(0, TH * 0.58, TW, TH * 0.42);
    for (let i = 0; i < 90; i++) { const yy = TH * 0.6 + r() * TH * 0.4; x.fillStyle = `rgba(255,220,190,${0.05 + r() * 0.12})`; x.fillRect(TW * 0.62 - 180 + r() * 360 - (yy - TH * 0.6) * 0.3, yy, 40 + r() * 160, 1.5); }
    x.fillStyle = "#0d0f1e"; x.fillRect(0, TH * 0.66, TW * 0.48, 16); for (let i = 0; i < 9; i++) x.fillRect(30 + i * 70, TH * 0.66, 9, 90 + i * 6);
  } else if (k === "cliff") {
    x.fillStyle = lin(0, TH * 0.46, [[0, "#8fb6c6"], [1, "#e4ecee"]]); x.fillRect(0, 0, TW, TH);
    glow(TW * 0.3, TH * 0.18, 380, "rgba(255,255,255,.55)");
    x.fillStyle = lin(TH * 0.44, TH, [[0, "#3d8a97"], [0.5, "#1f6370"], [1, "#0c343d"]]); x.fillRect(0, TH * 0.44, TW, TH);
    for (let i = 0; i < 70; i++) { const yy = TH * 0.46 + Math.pow(r(), 1.6) * TH * 0.54, w = 60 + r() * 260 * (0.4 + (yy / TH)); x.strokeStyle = `rgba(235,250,250,${0.08 + r() * 0.22})`; x.lineWidth = 1 + (yy / TH) * 3 * r(); const x0 = r() * TW * 0.75; x.beginPath(); x.moveTo(x0, yy); x.bezierCurveTo(x0 + w * 0.3, yy - 4, x0 + w * 0.6, yy + 5, x0 + w, yy); x.stroke(); }
    // a headland: layered rock, lit on its seaward face, foam at its foot
    x.beginPath(); x.moveTo(TW, TH * 0.2); for (let i = 0; i <= 40; i++) { const t = i / 40; x.lineTo(TW * (0.66 - 0.1 * t * t) + 40 * fbm(n3, t * 5, 2, 1, 4), TH * (0.2 + 0.8 * t)); } x.lineTo(TW, TH); x.closePath();
    x.fillStyle = lin(0, TH, [[0, "#6e6658"], [0.5, "#4a4438"], [1, "#24211b"]]); x.fill();
    x.save(); x.clip(); glow(TW * 0.62, TH * 0.4, 260, "rgba(255,236,200,.22)");
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${r() > 0.5 ? "255,240,220" : "15,12,8"},${0.04 + r() * 0.08})`; const px = TW * (0.55 + r() * 0.45), py = TH * (0.2 + r() * 0.8); x.beginPath(); x.ellipse(px, py, 6 + r() * 40, 3 + r() * 12, -0.3 + r() * 0.6, 0, 7); x.fill(); } x.restore();
    x.filter = "blur(10px)"; x.fillStyle = "rgba(240,250,250,.28)"; for (let i = 0; i < 7; i++) { x.beginPath(); x.ellipse(TW * (0.5 + i * 0.022), TH * (0.95 - i * 0.1), 70, 16, -0.9, 0, 7); x.fill(); } x.filter = "none";
  } else if (k === "studio") {
    x.fillStyle = lin(0, TH, [[0, "#d9cbb8"], [0.62, "#cdbba4"], [0.63, "#bba78e"], [1, "#a8937a"]]); x.fillRect(0, 0, TW, TH);
    glow(TW * 0.3, TH * 0.2, 700, "rgba(255,250,240,.55)");
    x.fillStyle = "rgba(60,40,25,.25)"; x.beginPath(); x.ellipse(TW * 0.62, TH * 0.66, 220, 34, 0, 0, 7); x.fill();
    const g = x.createLinearGradient(TW * 0.52, 0, TW * 0.72, 0); [[0, "#2a2623"], [0.35, "#5b524b"], [0.55, "#8a7f75"], [1, "#1d1a18"]].forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g; x.beginPath(); x.roundRect(TW * 0.53, TH * 0.24, TW * 0.18, TH * 0.42, 40); x.fill();
    x.fillStyle = "#151311"; for (const yy of [0.34, 0.52]) { x.beginPath(); x.arc(TW * 0.62, TH * yy, 52, 0, 7); x.fill(); x.fillStyle = "#2b2724"; x.beginPath(); x.arc(TW * 0.62, TH * yy, 20, 0, 7); x.fill(); x.fillStyle = "#151311"; }
  } else if (k === "dunes") {
    x.fillStyle = lin(0, TH * 0.5, [[0, "#f2c9a0"], [1, "#fbe7cf"]]); x.fillRect(0, 0, TW, TH);
    glow(TW * 0.25, TH * 0.32, 200, "rgba(255,255,240,.9)");
    const cols = ["#e3a06b", "#c97c4a", "#b06336", "#8d4b28", "#6b3519"];
    cols.forEach((col, i) => { const base = TH * (0.45 + i * 0.12); x.beginPath(); x.moveTo(0, TH); for (let j = 0; j <= TW; j += 6) { const t = j / TW; x.lineTo(j, base - 70 * Math.sin(t * (2 + i) + i * 1.3) - 25 * fbm(n3, t * 3, i, 1)); } x.lineTo(TW, TH); x.closePath(); x.fillStyle = col; x.fill();
      x.strokeStyle = "rgba(255,230,200,.35)"; x.lineWidth = 2; x.stroke(); });
  } else if (k === "city") {
    x.fillStyle = lin(0, TH, [[0, "#070912"], [1, "#1a1426"]]); x.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 26; i++) { const bw = 40 + r() * 120, bx = r() * TW, bh = TH * (0.25 + r() * 0.55); x.fillStyle = "#0d0d16"; x.fillRect(bx, TH - bh, bw, bh); x.fillStyle = "rgba(255,200,120,.5)"; for (let wy = TH - bh + 12; wy < TH; wy += 18) for (let wx = bx + 6; wx < bx + bw - 6; wx += 12) if (r() > 0.72) x.fillRect(wx, wy, 5, 8); }
    for (let i = 0; i < 46; i++) { const hue = [28, 340, 200, 45][i % 4], rr = 18 + r() * 60; const bx = r() * TW, by = TH * (0.3 + r() * 0.65); const g = x.createRadialGradient(bx, by, rr * 0.6, bx, by, rr); g.addColorStop(0, `hsla(${hue},90%,65%,.42)`); g.addColorStop(0.85, `hsla(${hue},90%,70%,.5)`); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.beginPath(); x.arc(bx, by, rr, 0, 7); x.fill(); }
  } else if (k === "alpine") {
    x.fillStyle = lin(0, TH, [[0, "#c8d6e4"], [1, "#eef2f5"]]); x.fillRect(0, 0, TW, TH);
    ["#94a9c0", "#7389a3", "#56698a", "#3c4c69", "#26324a"].forEach((col, i) => { ridge(TH * (0.42 + i * 0.12), 160 - i * 22, 2 + i, col, 5);
      const fy = TH * (0.44 + i * 0.12); x.fillStyle = lin(fy - 50, fy + 70, [[0, "rgba(236,241,246,0)"], [0.55, "rgba(236,241,246,.42)"], [1, "rgba(236,241,246,0)"]]); x.fillRect(0, fy - 50, TW, 120); });
  } else if (k === "aurora") {
    x.fillStyle = lin(0, TH, [[0, "#04060f"], [0.7, "#0b1830"], [1, "#16243a"]]); x.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.7})`; x.fillRect(r() * TW, r() * TH * 0.7, 1.6, 1.6); }
    x.globalCompositeOperation = "lighter";
    for (let b = 0; b < 3; b++) for (let i = 0; i < TW; i += 3) { const t = i / TW, y0 = TH * (0.18 + 0.12 * b) + 90 * Math.sin(t * 4 + b * 2) + 40 * fbm(n3, t * 4, b, 3), hgt = 160 + 120 * fbm(n3, t * 9, b + 4, 3);
      const g = x.createLinearGradient(0, y0, 0, y0 + hgt); g.addColorStop(0, "rgba(120,60,200,0)"); g.addColorStop(0.5, b === 1 ? "rgba(170,90,255,.16)" : "rgba(80,255,170,.16)"); g.addColorStop(1, "rgba(80,255,170,0)"); x.fillStyle = g; x.fillRect(i, y0, 3, hgt); }
    x.globalCompositeOperation = "source-over"; ridge(TH * 0.86, 70, 3, "#d8e2ee"); ridge(TH * 0.93, 30, 6, "#b8c6d8");
  } else { // pool, from above: lanes, ropes and the light on the water
    x.fillStyle = lin(0, TH, [[0, "#3fc1cf"], [1, "#1696b0"]]); x.fillRect(0, 0, TW, TH);
    const pim = x.getImageData(0, 0, TW, TH), pd = pim.data;
    for (let yy = 0; yy < TH; yy += 1) for (let xx = 0; xx < TW; xx += 1) { const v = Math.abs(fbm(n3, xx / 170, yy / 120, 0.4, 3)), c = Math.pow(1 - Math.min(1, v * 6), 6) * 70, o = (yy * TW + xx) * 4; pd[o] += c; pd[o + 1] += c; pd[o + 2] += c * 0.9; }
    x.putImageData(pim, 0, 0);
    for (let i = 1; i < 6; i++) { const yy = (i / 6) * TH; x.fillStyle = "rgba(10,60,90,.45)"; x.fillRect(0, yy - 6, TW, 12); for (let j = 0; j < TW; j += 26) { x.fillStyle = j % 52 ? "#f3f1ea" : "#e2462f"; x.beginPath(); x.arc(j, yy - 22, 6, 0, 7); x.fill(); } }
    x.fillStyle = "#efe9dc"; x.fillRect(TW * 0.86, 0, TW * 0.14, TH); x.fillStyle = "rgba(0,0,0,.12)"; x.fillRect(TW * 0.86, 0, 10, TH);
  }
  // the project's own headline, as on its site, and a small button
  x.fillStyle = "#fff"; x.font = '600 66px "Geist", sans-serif'; x.letterSpacing = "-2px"; x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 24;
  p.h.split("\n").forEach((ln, i) => x.fillText(ln, 220, 230 + i * 74));
  x.shadowBlur = 0; x.letterSpacing = "0px"; x.fillStyle = "#fff"; x.beginPath(); x.roundRect(220, 230 + 74 + 46, 172, 50, 25); x.fill();
  x.fillStyle = "#111"; x.font = '500 21px "Geist", sans-serif'; x.fillText("View the work", 240, 230 + 74 + 79);
  // grain
  const img = x.getImageData(0, 0, TW, TH), d = img.data; for (let i = 0; i < d.length; i += 4) { const g = (r() - 0.5) * 10; d[i] += g; d[i + 1] += g; d[i + 2] += g; } x.putImageData(img, 0, 0);
  return c;
}

const VERT = `
uniform float uR, uX, uStretch; varying vec2 vUv; varying float vAng;
void main(){
  vec3 p = position;
  float s = uX + p.x * uStretch, th = s / uR;
  vAng = th; vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(uR * sin(th), p.y, uR * cos(th) - uR, 1.);
}`;
const FRAG = `
uniform sampler2D uTex; uniform float uSplit, uPar, uFit; uniform vec2 uSize; varying vec2 vUv; varying float vAng;
void main(){
  vec2 q = (vUv - .5) * uSize, hs = uSize * .5; float rad = .055 * uSize.y;
  float d = length(max(abs(q) - hs + rad, 0.)) - rad, aa = fwidth(d);
  float mask = 1. - smoothstep(-aa, aa, d);
  float f = cos(vAng);
  vec2 uv = vec2(.5 + (vUv.x - .5) * uFit - vAng * uPar, vUv.y);
  float lod = (1. - f) * 4.;
  vec3 col = vec3(texture2D(uTex, uv + vec2(uSplit, 0.), lod).r, texture2D(uTex, uv, lod).g, texture2D(uTex, uv - vec2(uSplit, 0.), lod).b);
  col *= mix(.18, 1., smoothstep(-.05, .95, f));
  gl_FragColor = vec4(col, mask * smoothstep(-.02, .2, f));
  #include <colorspace_fragment>
}`;

export const tile = {
  id: "r10-bend-arc", name: "Projects on a bent arc", feel: "Wide project frames wrap a drum that curves away on both sides; drag or scroll throws it with inertia, the pictures slide inside their frames, colour splits with speed and it settles on the centre frame.",
  tier: "A", kind: "drag", gl: true, libs: ["three"], tech: "three.js · planes bent onto a cylinder in the vertex shader · texture parallax, RGB split and stretch from velocity",
  source: { label: "Mathias Adolfsson portfolio and React Bits Circular Gallery (ideas only)", url: "https://mathiasadolfsson.dev/" },
  licence: "original code; three.js MIT",
  async mount(host, api) {
    const reduced = api.reduced;
    await Promise.all([document.fonts.load('600 66px "Geist"'), document.fonts.load('500 21px "Geist"')]).catch(() => {});
    const { THREE, renderer, scene, camera } = api.three({ dpr: 2, fov: 30 });
    renderer.setClearColor(0x0b0b0c, 1);
    const W = 3.2, H = 2.0, GAP = 0.3, STEP = W + GAP, NP = PROJECTS.length, L = NP * STEP, R = 3.3;
    const geo = new THREE.PlaneGeometry(W, H, 64, 1);
    const cards = PROJECTS.map((p, i) => {
      const tex = texture(THREE, paint(p, i + 1), { aniso: 8 });
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
        uniforms: { uTex: { value: tex }, uR: { value: R }, uX: { value: 0 }, uStretch: { value: 1 }, uSplit: { value: 0 }, uPar: { value: 0.048 }, uFit: { value: (TH * 1.6) / TW }, uSize: { value: new THREE.Vector2(W, H) } } }));
      m.frustumCulled = false; scene.add(m); api.onDispose(() => tex.dispose()); return m;
    });

    host.insertAdjacentHTML("beforeend", `
      <div class="top"><span><b>Arc Index</b><br>Selected work, 2022–2026</span><span>About</span></div>
      <div class="cap"><div class="ttl"><span></span></div><div class="meta"><em></em><i></i></div></div>
      <svg class="ruler" viewBox="-100 -12 200 24" aria-hidden="true"></svg>`);
    host.tabIndex = 0; host.setAttribute("role", "region"); host.setAttribute("aria-label", "Selected projects on a curved strip. Drag, scroll or use the arrow keys.");
    const ttl = host.querySelector(".ttl"), meta = host.querySelector(".meta"), ruler = host.querySelector(".ruler");
    ruler.innerHTML = Array.from({ length: 41 }, (_, i) => { const a = (i / 40 - 0.5) * Math.PI * 0.9; return `<line x1="${Math.sin(a) * 90}" y1="${10 - Math.cos(a) * 8}" x2="${Math.sin(a) * 90}" y2="${10 - Math.cos(a) * 8 - (i % 5 ? 3 : 6)}"/>`; }).join("") + `<circle class="dot" r="2.2" cy="-2"/>`;
    const dot = ruler.querySelector(".dot");

    // --- motion: drag/wheel give velocity; when let go it coasts, then a critically damped spring settles on a frame ---
    let pos = 0, vel = 0, drag = null, lastInput = -1e9, cur = -1;
    const now = () => performance.now();
    const unitsPerPx = () => (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) / host.clientHeight;
    api.on(host, "pointerdown", (e) => { if (e.button) return; drag = { x: e.clientX, t: now(), id: e.pointerId }; vel = 0; host.classList.add("grab"); try { host.setPointerCapture(e.pointerId); } catch (_) {} });
    api.on(host, "pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, t = now(), dt = Math.max(1, t - drag.t) / 1000, d = -dx * unitsPerPx() * 1.15;
      pos += d; vel = damp(vel, d / dt, 12, dt); drag.x = e.clientX; drag.t = t; lastInput = t;
    });
    const end = () => { if (!drag) return; drag = null; host.classList.remove("grab"); lastInput = now(); };
    api.on(host, "pointerup", end); api.on(host, "pointercancel", end);
    api.on(host, "wheel", (e) => { e.preventDefault(); const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 30 : 1);
      if (reduced) pos += Math.sign(d) * STEP * (Math.abs(d) > 4 ? 1 : 0) * 0.5; else vel += d * 0.022; lastInput = now(); }, { passive: false });
    api.on(host, "keydown", (e) => { const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!s) return; e.preventDefault(); target = (Math.round(pos / STEP) + s) * STEP; keyed = true; lastInput = now(); });
    let target = 0, keyed = false;

    const fitCam = () => { const a = host.clientWidth / Math.max(1, host.clientHeight); camera.position.z = Math.max(6.4, (W * 1.08) / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.min(a, 1.75) * 0.6)); };
    api.loop((t, dt) => {
      fitCam();
      if (api.drive.dp && !reduced) { vel += api.drive.dp * 38; lastInput = now(); } // SITE: the page scroll throws it
      const idle = now() - lastInput;
      if (!drag) {
        if (keyed) { /* arrow keys: spring straight to the chosen frame */ }
        else if (idle > 90 || reduced) target = Math.round((pos + vel / 3.4) / STEP) * STEP; // where the coast would end, snapped
        if (reduced) { pos = target; vel = 0; }
        else if (idle < 90 && !keyed) { pos += vel * dt; vel *= Math.exp(-dt * 3.4); }   // wheel: coast
        else { const w = 7.5, acc = (target - pos) * w * w - 2 * w * vel; vel += acc * dt; pos += vel * dt; if (Math.abs(target - pos) < 1e-4 && Math.abs(vel) < 1e-3) keyed = false; }
      }
      const sp = reduced ? 0 : clamp(vel / 14, -1, 1);
      const io = reduced ? 1 : 1 - Math.pow(1 - clamp((t - 0.15) / 1.5), 3), Rk = R / (0.12 + 0.88 * io); // opens flat, then bends
      for (let i = 0; i < NP; i++) {
        let x = i * STEP - pos; x = ((x % L) + L * 1.5) % L - L / 2;
        const u = cards[i].material.uniforms;
        u.uX.value = x; u.uStretch.value = 1 + Math.abs(sp) * 0.06; u.uSplit.value = sp * 0.012; u.uR.value = Rk * (1 - Math.abs(sp) * 0.12);
        cards[i].renderOrder = -Math.abs(x);
      }
      const idx = ((Math.round(pos / STEP) % NP) + NP) % NP;
      if (idx !== cur) {
        const dir = cur < 0 ? 0 : Math.sign(((idx - cur + NP + NP / 2) % NP) - NP / 2) || 1; cur = idx; const p = PROJECTS[idx];
        for (const old of ttl.querySelectorAll("span:not(.out)")) { old.style.setProperty("--to", `${-dir * 100}%`); old.classList.add("out"); old.addEventListener("animationend", () => old.remove(), { once: true }); setTimeout(() => old.remove(), 600); }
        const nw = document.createElement("span"); nw.textContent = p.t; nw.style.setProperty("--from", `${dir * 100}%`); ttl.append(nw);
        meta.querySelector("em").textContent = p.c; meta.querySelector("i").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(NP).padStart(2, "0")}`;
      }
      const frac = (((pos / L) % 1) + 1) % 1, a = (frac - 0.5) * Math.PI * 0.9;
      dot.setAttribute("cx", (Math.sin(a) * 90).toFixed(2)); dot.setAttribute("cy", (10 - Math.cos(a) * 8 - 9).toFixed(2));
      renderer.render(scene, camera);
    });
  },
};

export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [] });
