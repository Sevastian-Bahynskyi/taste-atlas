// plaster-relief · Type and leaves carved in one slab of plaster, read by the light that crosses it.
// The page's headline is geometry: a height map drawn on a 2D canvas (your words, your ornament), lit in a single full-screen
// shader that marches toward the sun for real cast shadows. p moves the sun from low left to low right; at noon the
// carving almost vanishes, at the ends every letter throws a shadow. White on white, so all the drama is light.
//
//   const r = mount(el, { lines: ["Slow", "light"], by: "scroll", track: section });
//   mount(el, { relief: (ctx, w, h) => { … }, tint: "#e6e5e1", sun: "#ffe6c9", sky: "#aebfde" })   // draw brighter = higher
//
// Keep the real <h1> in the DOM (visually hidden): this canvas is a picture of it. The pointer leans the light by up to 8 degrees.
// Raw WebGL2, no three.js: 12 KB with its runner. 64 shadow steps + 5 for occlusion: the cost is pixels, so lower maxDpr first on weak phones.
import { shaderStage, rgb } from "./_shader.js";

const FRAG = `uniform vec2 R; uniform sampler2D H; uniform vec3 L; uniform vec3 plaster, sun, sky; uniform float K, T; out vec4 o;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float hand(vec2 p){ return noise(p*3.1)*.5 + noise(p*7.3+4.)*.24 + noise(p*vec2(23., 15.)+9.)*.1; } // the trowel: broad, uneven, never flat
float ht(vec2 u){ return texture(H, u).r * K + hand(u * vec2(R.x / R.y, 1.) * 2.2) * .010; }
void main(){
  vec2 px = 1. / R, u = gl_FragCoord.xy * px, asp = vec2(R.y / R.x, 1.); float h = ht(u), e = 1.4 * px.y;
  vec2 ex = vec2(e * asp.x, 0.), ey = vec2(0., e); float grain = (hash(gl_FragCoord.xy) - .5) * .0007;
  vec3 n = normalize(vec3(ht(u - ex) - ht(u + ex), ht(u - ey) - ht(u + ey), 2. * e));
  n = normalize(n + vec3(noise(gl_FragCoord.xy * .35) - .5, noise(gl_FragCoord.yx * .35 + 7.) - .5, 0.) * .05);
  // shadow: walk toward the sun; how far the ray clears the slab sets how soft the edge is
  float lit = 1., jit = hash(gl_FragCoord.xy + 3.); vec2 dir = L.xy / max(.001, length(L.xy)) * asp; float slope = L.z / max(.001, length(L.xy)), t = .0012;
  for (int i = 0; i < 64; i++) { t += .0009 + t * (.045 + .02 * jit); float gap = h + .0006 + t * slope - ht(u + dir * t); lit = min(lit, .5 + gap / (t * .17 + .0008)); if (lit < 0.) break; }
  lit = smoothstep(0., 1., clamp(lit, 0., 1.));
  float ao = 0.; for (int i = 1; i < 6; i++) { float r = float(i) * .0055; vec4 q = vec4(ht(u + vec2(r, 0.) * asp), ht(u - vec2(r, 0.) * asp), ht(u + vec2(0., r)), ht(u - vec2(0., r))); ao += max(0., (dot(q, vec4(.25)) - h) / r); } ao = 1. / (1. + ao * .55);
  float dif = max(0., dot(n, L)), wrap = max(0., dot(n, normalize(vec3(-L.x * .6, .5, .9))));
  // a window's falloff: the light pools, it does not flood
  float fall = mix(.62, 1.08, smoothstep(1.25, .1, length((u - vec2(.5 + L.x * .34, .56)) * vec2(.85, 1.))));
  vec3 c = plaster * (sun * dif * lit * 1.18 * fall + sky * (.26 + .20 * wrap) * ao + sun * plaster * (1. - lit) * dif * .10);
  c = c / (1. + .22 * c) * 1.12; c = pow(c, vec3(1. / 2.2)); float l = dot(c, vec3(.33)); c += (hash(gl_FragCoord.xy + floor(T * 12.)) + hash(gl_FragCoord.yx + 9.) - 1.) * .016; o = vec4(c, 1.);
}`;

/** Blur in steps so an edge gets a rounded shoulder, not a ramp: that is what reads as carved. */
function soften(x, w, h, radii) { const c = document.createElement("canvas"); c.width = w; c.height = h; const y = c.getContext("2d"); radii.forEach((r, i) => { y.filter = `blur(${r}px)`; y.globalAlpha = 1 / (i + 1); y.drawImage(x.canvas, 0, 0); }); x.save(); x.globalCompositeOperation = "copy"; x.drawImage(c, 0, 0); x.restore(); }

/** A spray of leaves, raised, with the midrib pressed back in. */
function branch(x, X, Y, len, turn, bend, leaves, size) {
  let a = turn, px = X, py = Y; const step = len / leaves;
  for (let i = 0; i < leaves; i++) {
    const u = i / leaves; x.lineWidth = size * 0.07 * (1.3 - u); x.lineCap = "round"; x.strokeStyle = "rgb(150,150,150)"; const nx = px + Math.cos(a) * step, ny = py + Math.sin(a) * step; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
    for (const m of i % 2 ? [1, -1] : [-1, 1]) { const l = size * (0.62 + 0.6 * Math.sin(Math.PI * (0.18 + 0.75 * u))), b = a + m * (0.95 - 0.35 * u), w = l * 0.25, g = x.createLinearGradient(0, -w, 0, w); g.addColorStop(0, "rgb(70,70,70)"); g.addColorStop(0.42, "rgb(205,205,205)"); g.addColorStop(0.5, "rgb(120,120,120)"); g.addColorStop(0.58, "rgb(225,225,225)"); g.addColorStop(1, "rgb(90,90,90)"); x.save(); x.translate(nx, ny); x.rotate(b); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * 0.22, -w * 1.25, l * 0.68, -w * 1.05, l, 0); x.bezierCurveTo(l * 0.68, w * 1.05, l * 0.22, w * 1.25, 0, 0); x.fill(); x.restore(); }
    px = nx; py = ny; a += bend / leaves;
  }
}
function carve(x, w, h, { lines, font, weight, wide }) {
  const tall = h > w; x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
  const s = Math.min(w, h); branch(x, w * -0.02, h * 1.0, w * (tall ? 0.95 : 0.46), -1.0, 0.75, 9, s * (tall ? 0.24 : 0.27)); branch(x, w * 1.03, h * 0.02, w * (tall ? 0.9 : 0.44), 2.2, 0.7, 8, s * (tall ? 0.23 : 0.26)); branch(x, w * 1.02, h * 0.98, w * (tall ? 0.6 : 0.3), -2.35, -0.6, 6, s * 0.2);
  soften(x, w, h, [w / 900]);
  let size = h * (tall ? 0.2 : 0.4); const face = () => (x.font = `${weight} ${size}px ${font}`); face(); if ("letterSpacing" in x) x.letterSpacing = "-0.03em"; const need = Math.max(...lines.map((q) => x.measureText(q).width)); size *= Math.min(1.35, (w * (wide ?? (tall ? 0.84 : 0.7))) / need); size = Math.min(size, (h * 0.8) / (lines.length * 0.86)); face();
  x.textAlign = "center"; x.textBaseline = "alphabetic"; const lead = size * 0.86, y0 = h / 2 - ((lines.length - 1) * lead) / 2 + size * 0.34;
  // a shallow bed round the words first, so the leaves stop short of them
  x.save(); x.filter = `blur(${size * 0.035}px)`; x.strokeStyle = "#000"; x.lineJoin = "round"; x.lineWidth = size * 0.17; lines.forEach((q, i) => x.strokeText(q, w / 2, y0 + i * lead)); x.restore();
  const c = document.createElement("canvas"); c.width = w; c.height = h; const t = c.getContext("2d"); t.font = x.font; if ("letterSpacing" in t) t.letterSpacing = x.letterSpacing; t.textAlign = "center"; t.fillStyle = "#fff"; lines.forEach((q, i) => t.fillText(q, w / 2, y0 + i * lead)); const b = size / 300; soften(t, w, h, [b * 0.8, b * 2.2, b * 4.5]); x.drawImage(c, 0, 0);
}

export function mount(el, opts = {}) {
  const c = { tint: "#e6e5e1", sun: "#ffe6c9", sky: "#aebfde", ...opts }, words = { lines: opts.lines ?? ["Slow", "light"], font: opts.font ?? 'Newsreader, Georgia, "Times New Roman", serif', weight: opts.weight ?? 500, wide: opts.wide };
  let lean = 0, aim = 0, raf = 0; el.style.background = c.tint;
  const s = shaderStage(el, { start: 0.1, still: 0.12, duration: 9, ...opts }, {
    frag: FRAG, label: words.lines.join(" "), font: `${words.weight} 60px ${words.font}`,
    picture(w, h) { const m = document.createElement("canvas"); m.width = Math.min(2048, w); m.height = Math.round((m.width * h) / w); const x = m.getContext("2d"); if (opts.relief) { x.fillStyle = "#000"; x.fillRect(0, 0, m.width, m.height); opts.relief(x, m.width, m.height); } else carve(x, m.width, m.height, words); return m; },
    set(u) { u("K", opts.depth ?? 0.026); u("plaster", rgb(c.tint)); u("sun", rgb(c.sun)); u("sky", rgb(c.sky)); },
    render(u, p, t, dt) { lean += (aim - lean) * (1 - Math.exp(-5 * (dt || 1))); const a = (p * 2 - 1) * 1.12 + lean * 0.14, v = [Math.sin(a), 0.34, 0.2 + 0.72 * Math.cos(a * 1.12)], l = Math.hypot(...v); u("L", v.map((q) => q / l)); u("T", t); },
  });
  // the pointer leans the sun a little; frames are only drawn until it has settled
  const settle = () => { raf = 0; s.redraw(); if (Math.abs(aim - lean) > 0.004) raf = requestAnimationFrame(settle); }, to = (v) => { aim = v; raf ||= requestAnimationFrame(settle); }, move = (e) => { const b = el.getBoundingClientRect(); to(((e.clientX - b.left) / b.width) * 2 - 1); }, off = () => to(0);
  if (s.ok && !s.reduced && opts.interactive !== false) { el.addEventListener("pointermove", move); el.addEventListener("pointerleave", off); }
  return { ...s, get progress() { return s.progress; }, destroy() { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", off); s.destroy(); } };
}
