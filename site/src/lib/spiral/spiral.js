// Spiral gallery: photo discs lying flat on a tilted plane, on two counter-rotating rings, with the page edge
// stretching whatever reaches it into long spectral smears. A 1:1 rebuild of a reference hero (white page, two-tone
// headline, small black button), with every number below measured off the reference video, not eyeballed:
//
//   camera      vertical field of view 39.45 deg (focal 1506.5 px at a 1080 px tall view); the headline is the page
//               centre and the camera axis sits 24 px left of it and 7 px below (at 1080 tall)
//   plane       normal (0.4445, 0.4635, 0.7665): tilted 40 deg, the lower left nearest, so lower-left discs are bigger
//   rings       both centred at (0.1825, 0.0723, -6.3107); inner radius 1.118 with 11 discs, outer 2.235 with 22,
//               so both rings space their discs the same arc apart; the disc radius is 0.14 and discs lie in the plane
//   motion      constant: the inner ring turns -13.04 deg/s, the outer +13.86 deg/s (opposite on screen)
//   smear       screen-space only, and mostly vertical: measured as length(uv offset * (0.4, 1)) from the centre (fitted to
//               which discs smear in the video), nothing inside 0.375, then the band just inside the edge is pulled
//               outward to fill the rest, harder for shorter wavelengths, so a disc that reaches the edge stretches into
//               a streak: crisp at its head, red then yellow towards the tip, cyan ghosts of the discs beyond
//   intro       the discs fade in one by one, 0.06 s apart, in ring order from the right of the inner ring, then the
//               outer ring from the same angle; each fade takes about 0.45 s and eases out
//
// mountSpiral(el, { headline: [black, grey], sub, button, images, reduced, onFrame, onButton })
//   -> { setProgress(p 0..1), setActive(bool), destroy(), root, button }
// No copy: pass headline: null and button: null (and no sub) and only the spiral is drawn, with no words left in its
// centre (no copy block is made at all; button is then null).
// It owns one small WebGL2 canvas inside el, created while el is on screen and released when it leaves.

const kitGlob = import.meta.glob("../../assets/kit/*.webp", { import: "default", eager: true });
const KIT = Object.keys(kitGlob).sort().map((k) => kitGlob[k]);

const DEG = Math.PI / 180;
const REF = {
  f: 1506.5, refH: 1080, pp: [-24, 7],
  n: [0.44451915, 0.46353214, 0.76651202],
  c: [0.1825, 0.0723, -6.3107],
  r1: 1.1179, r2: 2.2354, rd: 0.14,
  w1: -13.0408, p1: 35.834, w2: 13.8578, p2: -51.6046,
  n1: 11, n2: 22,
};
// Reference timeline (video seconds): the rotation clock starts here, the first disc reaches 10 % at 2.77 s.
const T_MOUNT = 2.62, T_FIRST = 2.74, STEP = 0.06, FADE = 0.46, START_ANG = 160;

const css = `
.sp{position:relative;width:100%;height:100%;min-height:100%;overflow:hidden;background:#fcfcfc;isolation:isolate;contain:layout paint;container-type:size;
  font-family:-apple-system,"SF Pro Display","Inter","Helvetica Neue",Helvetica,Arial,system-ui,sans-serif;color:#000}
.sp-gl{position:absolute;inset:0;width:100%;height:100%;display:block}
.sp-copy{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(20.5em,calc(100% - 48px));text-align:center;z-index:1;
  font-size:clamp(17px,1.2vw,26px)}
.sp-h{margin:0;font-weight:600;font-size:1em;line-height:1.19;letter-spacing:-.012em;text-wrap:balance}
.sp-h .sp-a{color:#000}.sp-h .sp-b{color:#999}
.sp-sub{margin:.7em auto 0;max-width:22em;font-size:.62em;line-height:1.45;color:#8a8a8a;font-weight:450}
.sp-btn{margin-top:2.2em;display:inline-flex;align-items:center;justify-content:center;height:2.4em;padding:0 1.1em;border:0;border-radius:.45em;
  background:#000;color:#fff;font-family:inherit;font-size:.62em;font-weight:500;line-height:1;letter-spacing:-.005em;cursor:pointer;
  transition:transform .2s cubic-bezier(.2,.8,.2,1),opacity .2s}
.sp-btn:active{transform:scale(.95);opacity:.85}
.sp-btn:focus-visible{outline:2px solid #000;outline-offset:3px}
.sp-in .sp-h,.sp-in .sp-sub,.sp-in .sp-btn{opacity:0}
.sp-run .sp-h,.sp-run .sp-sub{animation:sp-up .8s cubic-bezier(.2,.8,.2,1) both}
.sp-run .sp-h{animation-delay:.55s}.sp-run .sp-sub{animation-delay:.63s}
.sp-run .sp-btn{animation:sp-fade .5s ease-out .25s both}
@keyframes sp-up{from{opacity:0;transform:translateY(.45em)}to{opacity:1;transform:none}}
@keyframes sp-fade{from{opacity:0}to{opacity:1}}
@container (max-aspect-ratio:1/1){.sp-copy{font-size:16px;width:min(9.8em,calc(100% - 64px))}}
`;
let cssIn = false;

const VS_DISC = `#version 300 es
layout(location=0) in vec2 corner;
layout(location=1) in vec4 inst;   // centre xyz, alpha
layout(location=2) in float photo;
uniform vec3 uA, uB; uniform vec4 uP; uniform float uCols;
out vec2 l; out vec2 tuv; out float a;
void main(){
  l = corner * 1.08;
  vec3 P = inst.xyz + l.x * uA + l.y * uB;
  float w = -P.z;
  gl_Position = vec4(uP.x * P.x + uP.z * w, uP.y * P.y + uP.w * w, 0.0, w);
  float col = mod(photo, uCols), row = floor(photo / uCols);
  tuv = (vec2(col, row) + 0.5 + vec2(0.5, -0.5) * l * 0.94) / uCols;
  a = inst.w;
}`;
const FS_DISC = `#version 300 es
precision highp float;
in vec2 l; in vec2 tuv; in float a; uniform sampler2D uT; out vec4 O;
void main(){
  float r = length(l), aa = max(fwidth(r), 1e-4) * 0.75;
  float m = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
  vec3 c = texture(uT, tuv).rgb;
  O = vec4(c, m * a);
}`;
const VS_FULL = `#version 300 es
layout(location=0) in vec2 corner; void main(){ gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0); }`;
// The smear: every pixel past d0 (a mostly vertical distance, uM) shows the scene from a radius pulled in towards the
// centre; the pull saturates, so the thin band of scene just inside g(inf) is stretched across everything outside it.
// Each of the N wavelengths saturates differently (violet hardest, so a dark disc stays dark in blue the furthest out
// and its tail turns red, then yellow) and carries its own RGB weight, so white stays white. A mip lookup that grows
// with the pull softens the tails, and a small sideways spread (uFan) lets them widen towards the edge.
const FS_SMEAR = `#version 300 es
precision highp float;
uniform sampler2D uS; uniform vec2 uR; uniform vec4 uK; uniform vec2 uM; uniform float uDisp; uniform float uBlur;
out vec4 O;
uniform float uFan;
const int N = 20;
float g(float d, float d0, float k){ float e = d - d0; return e <= 0.0 ? d : d0 + e / (1.0 + k * e); }
void main(){
  vec2 uv = gl_FragCoord.xy / uR;
  vec2 q = (uv - 0.5) * uM;
  float d = length(q);
  float d0 = uK.x, k = uK.y;
  if (d <= d0 - uDisp) { O = vec4(textureLod(uS, uv, 0.0).rgb, 1.0); return; }
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 perp = normalize(vec2(-(uv.y - 0.5), uv.x - 0.5) + 1e-6);
  float fan = uFan * max(d - d0, 0.0);
  vec3 acc = vec3(0.0), ws = vec3(0.0);
  for (int i = 0; i < N; i++) {
    float t = (float(i) + jit) / float(N);              // 0 red .. 1 violet
    float dd0 = d0 - uDisp * t;                          // shorter wavelengths start pulling a little further in
    float kk = k * (1.0 + uK.z * t);                     // and saturate harder
    float s = g(d, dd0, kk) / d;
    vec2 p = 0.5 + (uv - 0.5) * s + perp * (fract(float(i) * 0.618034 + jit * 0.37) - 0.5) * fan;
    float lod = clamp((d - dd0) * uBlur, 0.0, 3.2);
    vec3 w = max(vec3(0.0), 1.0 - abs((vec3(t) - vec3(0.12, 0.48, 0.86)) / vec3(0.36, 0.34, 0.34)));
    w *= w;
    acc += textureLod(uS, p, lod).rgb * w; ws += w;
  }
  O = vec4(acc / ws, 1.0);
}`;

function compile(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("spiral shader: " + gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("spiral link: " + gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
  return { p, u };
}

const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The layout for a viewport: landscape is the reference; portrait (phones) stands the rings up and uses fewer discs. */
function layout(W, H) {
  layout.pp = layout.ppOverride;
  const portrait = W / H < 1;
  if (!portrait) {
    const s = H / REF.refH;
    const pp = layout.pp ?? REF.pp;
    return { s, f: REF.f * s, pp: [pp[0] * s, pp[1] * s], n: REF.n, c: REF.c, r1: REF.r1, r2: REF.r2, rd: REF.rd, n1: REF.n1, n2: REF.n2, d0: 0.375, k: 14, m: [0.4, 1], blur: 30, spread: 2.0, fan: 0.12 };
  }
  // Phone: the reference's own scene, seen through a narrow window: the vertical field of view stays (scaled a
  // touch so the inner ring clears both sides, then stretched 1.2x tall to fill the screen's height), the outer ring runs off both sides and still smears out top and bottom,
  // and fewer discs keep the same spacing feel. The smear ignores the sides (m.x small), so nothing smears sideways.
  const s = (H / REF.refH) * Math.min(1, (W * 0.8) / (H * 0.452));
  return { s, f: REF.f * s, pp: [-43 * s, -22 * s], n: REF.n, c: REF.c, r1: REF.r1, r2: REF.r1 * 1.62, rd: REF.rd * 1.08, sy: 1.2, n1: 9, n2: 14, d0: 0.355, k: 14, m: [0.25, 1], blur: 30, spread: 2.0, fan: 0.12 };
}

function loadImages(urls) {
  return Promise.all(urls.map((src) => new Promise((res) => {
    const im = new Image(); im.decoding = "async";
    im.onload = () => res(im); im.onerror = () => res(null); im.src = src;
  })));
}

/** Square cover crops of every photo in one atlas canvas (one texture, one draw call for all discs). */
function atlas(imgs, cell = 256) {
  const list = imgs.filter(Boolean);
  const cols = Math.max(1, Math.ceil(Math.sqrt(list.length)));
  const c = document.createElement("canvas"); c.width = c.height = cols * cell;
  const x = c.getContext("2d");
  x.fillStyle = "#d9d9d9"; x.fillRect(0, 0, c.width, c.height);
  list.forEach((im, i) => {
    const s = Math.min(im.naturalWidth, im.naturalHeight);
    const sx = (im.naturalWidth - s) / 2, sy = (im.naturalHeight - s) * 0.42;
    x.drawImage(im, sx, sy, s, s, (i % cols) * cell, Math.floor(i / cols) * cell, cell, cell);
  });
  // Mean luminance per photo: the reference's discs are mostly dark product shots, and dark discs are what split
  // into the vivid edge smears, so the outer ring (the one that reaches the edge) leans on the darker photos.
  const lum = list.map((_, i) => {
    const d = x.getImageData((i % cols) * cell + cell / 4, Math.floor(i / cols) * cell + cell / 4, cell / 2, cell / 2).data;
    let s = 0; for (let j = 0; j < d.length; j += 64) s += d[j] * 0.2126 + d[j + 1] * 0.7152 + d[j + 2] * 0.0722;
    return s / (d.length / 64);
  });
  const byDark = list.map((_, i) => i).sort((a, b) => lum[a] - lum[b]);
  return { canvas: c, cols, count: list.length, byDark };
}

export function mountSpiral(el, opts = {}) {
  const {
    headline = ["Every way to show work", ", spun around your words."],
    sub = "", button = "Look closer", images = KIT, onFrame = null, onButton = null,
  } = opts;
  const reduced = opts.reduced ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!cssIn) { const st = document.createElement("style"); st.textContent = css; document.head.append(st); cssIn = true; }

  const root = document.createElement("div");
  const [h1, h2] = Array.isArray(headline) ? headline : [headline || "", ""];
  const hasHead = !!(h1 || h2), hasCopy = hasHead || !!sub || !!button;
  root.className = "sp" + (reduced || !hasCopy ? "" : " sp-in");
  if (hasCopy) {
    root.innerHTML = `<div class="sp-copy">${hasHead ? '<h2 class="sp-h"><span class="sp-a"></span><span class="sp-b"></span></h2>' : ""}${sub ? '<p class="sp-sub"></p>' : ""}${button ? '<button class="sp-btn" type="button"></button>' : ""}</div>`;
    if (hasHead) { root.querySelector(".sp-a").textContent = h1 || ""; root.querySelector(".sp-b").textContent = h2 || ""; }
    if (sub) root.querySelector(".sp-sub").textContent = sub;
  }
  const btn = button ? root.querySelector(".sp-btn") : null;
  if (btn) { btn.textContent = button; if (onButton) btn.addEventListener("click", onButton); }
  el.append(root);

  let atlasData = null, dead = false;
  loadImages(images).then((imgs) => { if (dead) return; atlasData = atlas(imgs); if (gl) uploadAtlas(); wake(); });

  // ---- state
  let active = true, onScreen = false, driven = false, progress = 0, shownP = 0;
  let clock = reduced ? 5.6 : T_MOUNT;   // reference-video seconds; reduced motion holds one composed moment
  let introAt = reduced ? -1 : null;     // clock value when the intro began
  let lastNow = 0, raf = 0, unhook = null, copyTimer = 0;

  // ---- GL (created on screen, released off screen)
  let canvas = null, gl = null, P = null, tex = null, fbo = null, ftex = null, fw = 0, fh = 0, vao = null, fvao = null, ibuf = null;
  const inst = new Float32Array(64 * 4), photos = new Float32Array(64);

  function uploadAtlas() {
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasData.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  function createGL() {
    canvas = document.createElement("canvas");
    canvas.className = "sp-gl"; canvas.setAttribute("aria-hidden", "true");
    root.prepend(canvas);
    gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" });
    if (!gl) { canvas.remove(); canvas = null; return false; }
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); }, false);
    P = { disc: compile(gl, VS_DISC, FS_DISC), smear: compile(gl, VS_FULL, FS_SMEAR) };
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ibuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
    gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength + photos.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, inst.byteLength); gl.vertexAttribDivisor(2, 1);
    const tri = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tri);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
    fvao = gl.createVertexArray(); gl.bindVertexArray(fvao);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    fbo = gl.createFramebuffer(); ftex = gl.createTexture(); fw = fh = 0;
    if (atlasData) uploadAtlas();
    return true;
  }
  function releaseGL() {
    if (!gl) return;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
    canvas = gl = P = tex = fbo = ftex = vao = fvao = ibuf = null; fw = fh = 0;
  }

  // The box comes from a ResizeObserver, so a frame never reads layout.
  const box = { w: 0, h: 0 };
  function size() {
    if (!box.w) { const r = root.getBoundingClientRect(); box.w = r.width; box.h = r.height; }
    const W = Math.max(1, box.w), H = Math.max(1, box.h);
    const dpr = Math.max(1, Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (W * H))));
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    if (fw !== pw || fh !== ph) {
      gl.bindTexture(gl.TEXTURE_2D, ftex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, pw, ph, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      fw = pw; fh = ph;
    }
    return { W, H, pw, ph };
  }

  // Reveal order: from START_ANG on the inner ring, around it, then the outer ring from the same angle.
  let order = null, orderFor = "";
  function revealOrder(L) {
    const key = L.n1 + "/" + L.n2;
    if (order && orderFor === key) return order;
    order = []; orderFor = key;
    const rank = (w, p, n, i) => ((((p + w * T_FIRST + i * 360 / n) - START_ANG) % 360) + 360) % 360;
    const inner = [...Array(L.n1).keys()].sort((a, b) => rank(REF.w1, REF.p1, L.n1, a) - rank(REF.w1, REF.p1, L.n1, b));
    const outer = [...Array(L.n2).keys()].sort((a, b) => rank(REF.w2, REF.p2, L.n2, a) - rank(REF.w2, REF.p2, L.n2, b));
    inner.forEach((d, k) => (order[d] = k));
    outer.forEach((d, k) => (order[L.n1 + d] = L.n1 + k));
    return order;
  }

  // Inner ring: every photo, stepping through the dark-to-light order so neighbours differ. Outer ring: the darker
  // two thirds (all of them when there are few), two laps.
  function pick(ring, i, N) {
    const { byDark, count } = atlasData;
    if (!ring) return byDark[(i * 5) % count] ?? 0;
    const m = count > 6 ? Math.max(5, Math.round(count * 0.7)) : count;
    return byDark[(i * 3 + 1) % m] ?? 0;
  }

  function draw() {
    if (!gl || !atlasData || !tex) return;
    const { W, H, pw, ph } = size();
    const L = layout(W, H);
    const ord = revealOrder(L);
    // Scroll drive: both rings turn further (each its own way) and the plane comes towards the camera, so the inner
    // ring grows into the outer one's place and the outer ring flows out through the edge smear.
    const p = reduced ? 0 : shownP;
    const turn = p * 110, dolly = 1 - 0.42 * p * p;
    const n = L.n, cz = L.c[2] * dolly;
    const c = [L.c[0] * dolly, L.c[1] * dolly, cz];
    const a = norm(cross(n, [0, 1, 0])), b = cross(n, a);
    // Photo axes on the plane: right is world X laid onto the plane, up is the plane's normal crossed with it.
    let right = norm([1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]]);
    let up = cross(n, right);
    const rd = L.rd;
    let k = 0;
    const T = clock;
    const intro = introAt == null ? -1 : introAt;
    for (let ring = 0; ring < 2; ring++) {
      const N = ring ? L.n2 : L.n1, R = ring ? L.r2 : L.r1;
      const ang0 = (ring ? REF.p2 + REF.w2 * T + turn : REF.p1 + REF.w1 * T - turn);
      for (let i = 0; i < N; i++) {
        const th = (ang0 + i * 360 / N) * DEG, co = Math.cos(th), si = Math.sin(th);
        inst[k * 4] = c[0] + R * (co * a[0] + si * b[0]);
        inst[k * 4 + 1] = c[1] + R * (co * a[1] + si * b[1]);
        inst[k * 4 + 2] = c[2] + R * (co * a[2] + si * b[2]);
        let al = 1;
        if (introAt == null) al = 0;
        else if (intro >= 0) {
          const t0 = T_FIRST - 0.03 + ord[k] * STEP - T_MOUNT;   // seconds after the intro began
          const x = Math.min(1, Math.max(0, (T - intro - t0) / FADE));
          al = 1 - (1 - x) * (1 - x) * (1 - x);
        }
        inst[k * 4 + 3] = al;
        photos[k] = pick(ring, i, N);
        k++;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, k * 4);
    gl.bufferSubData(gl.ARRAY_BUFFER, inst.byteLength, photos, 0, k);

    // scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, pw, ph);
    gl.clearColor(252 / 255, 252 / 255, 252 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P.disc.p);
    const u = P.disc.u;
    gl.uniform3f(u.uA, right[0] * rd, right[1] * rd, right[2] * rd);
    gl.uniform3f(u.uB, up[0] * rd, up[1] * rd, up[2] * rd);
    // clip = (f X / (W/2) + ppx/(W/2) * w, f Y / (H/2) - ppy/(H/2) * w)
    gl.uniform4f(u.uP, L.f / (W / 2), L.f * (L.sy ?? 1) / (H / 2), L.pp[0] / (W / 2), -L.pp[1] / (H / 2));
    gl.uniform1f(u.uCols, atlasData.cols);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.uT, 0);
    gl.bindVertexArray(vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, k);
    gl.disable(gl.BLEND);

    // edge smear to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, pw, ph);
    gl.useProgram(P.smear.p);
    const v = P.smear.u;
    gl.uniform2f(v.uR, pw, ph);
    gl.uniform4f(v.uK, L.d0, L.k, L.spread ?? 1.0, 0);
    gl.uniform2f(v.uM, L.m[0], L.m[1]);
    gl.uniform1f(v.uDisp, 0.004);
    gl.bindTexture(gl.TEXTURE_2D, ftex); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1i(v.uS, 0);
    gl.uniform1f(v.uBlur, L.blur ?? 26); gl.uniform1f(v.uFan, L.fan ?? 0);
    gl.bindVertexArray(fvao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  function frame(now) {
    const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0;
    lastNow = now;
    if (!reduced) {
      if (introAt == null && atlasData) { introAt = clock; root.classList.add("sp-run"); }
      clock += dt;
      // A driven spiral eases towards the scroll position, so wheel notches never jolt it.
      shownP += (progress - shownP) * (1 - Math.exp(-dt * 10));
      if (!driven) shownP = 0;
    }
    draw();
  }

  // Own frame loop unless the host hands us its ticker (onFrame(fn) -> unsubscribe), e.g. the site's motion.onFrame.
  function loop(now) { raf = requestAnimationFrame(loop); frame(now); }
  function running() { return active && onScreen && !dead; }
  function wake() {
    if (running()) {
      if (!copyTimer && hasCopy) copyTimer = setTimeout(() => root.classList.add("sp-run"), 1400);  // the words never wait on photos
      if (!gl && !createGL()) { root.classList.remove("sp-in"); return; }
      if (reduced) { lastNow = 0; draw(); root.classList.remove("sp-in"); return; }
      if (onFrame) { if (!unhook) unhook = onFrame((now) => frame(now)); }
      else if (!raf) raf = requestAnimationFrame(loop);
    } else {
      if (raf) cancelAnimationFrame(raf); raf = 0;
      if (unhook) { unhook(); unhook = null; }
      lastNow = 0;
    }
  }
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      onScreen = e.isIntersecting;
      if (!onScreen) releaseGL();
      wake();
    }
  }, { rootMargin: "120px 0px" });
  io.observe(root);
  const ro = new ResizeObserver((es) => {
    const r = es[es.length - 1].contentRect; box.w = r.width; box.h = r.height;
    if (gl && reduced) draw();
  });
  ro.observe(root);

  const api = {
    /** p 0..1 from a scroll-driven host: turns both rings further and carries the spiral out towards the camera. */
    setProgress(p) { driven = true; progress = Math.min(1, Math.max(0, +p || 0)); if (reduced && gl) draw(); },
    /** Pause (false) or resume (true) the clock and drawing; the GL context is also released whenever el leaves the screen. */
    setActive(v) { active = !!v; wake(); },
    destroy() {
      dead = true; clearTimeout(copyTimer); wake(); io.disconnect(); ro.disconnect(); releaseGL(); root.remove();
    },
    /** Review aid: put the clock on a reference-video second (intro included when t < 5). */
    _seek(t, { intro = true } = {}) { clock = t; if (!reduced) { introAt = intro ? T_MOUNT : -1; root.classList.add("sp-run"); } draw(); },
    /** Review aid: camera-axis offset from the headline in px at 1080 tall ([0, 0] reproduces the reference frame). */
    _pp(v) { layout.ppOverride = v; },
    root, button: btn,
  };
  return api;
}
