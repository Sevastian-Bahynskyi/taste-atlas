// lido · An open-air pool from above, scrolled from the shallow end to the deep end.
// Bright on purpose: noon sun, turquoise water, a red ring, striped parasols. The headline and the depth marks are painted on
// the floor of the pool, so they swim under real water: every point is refracted by the surface above it, and the bright net
// is a true caustic (how much the waves gather or spread the light on its way down), not a texture.
//
//   const l = mount(el, { by: "scroll", track: section, idle: true,
//     floor: [{ at: 0.16, text: "Swim", size: 0.3 }, { at: 0.42, text: "0.9 m", size: 0.12, side: "left" }, …] });
//   Moving or tapping makes rings. The marks are section headings: keep the same words as real text beside the canvas.
//
// p = distance down the pool. The deeper the water, the bigger the bend, the slower the net and the bluer the light.
// One draw call, 11 waves with exact slopes and curvatures, summed 7 times a pixel. No libraries, 17 KB.
import { shaderStage, rgb } from "./_shader.js";

const LEN = 4.4; // pool length in screen heights
const FLOOR = [
  { at: 0.13, text: "Swim", size: 0.36 }, { at: 0.3, text: "0.9 m", size: 0.1, side: "left" }, { at: 0.46, text: "till", size: 0.36 }, { at: 0.62, text: "1.8 m", size: 0.1, side: "left" }, { at: 0.79, text: "dusk", size: 0.36 }, { at: 0.93, text: "3.2 m", size: 0.1, side: "left" },
];
const FRAG = `uniform vec2 R; uniform sampler2D H; uniform float T, Y, PW, LEN; uniform vec4 D0, D1, D2, D3; uniform vec3 shallow, deep, deck, cope, red, paint; out vec4 o;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
const vec2 SUN = vec2(.52, .74); // where shadows fall, per unit of height
// slope and curvature of the surface, summed exactly: g = gradient, h = (xx, yy, xy)
void wave(vec2 p, out vec2 g, out vec3 h){ g = vec2(0.); h = vec3(0.); float k = 8., a = .0066;
  for (int i = 0; i < 11; i++) { float f = float(i), th = f * 2.399 + .7 * sin(f * 1.7), w = sqrt(k) * .62; vec2 d = vec2(cos(th), sin(th)); float ph = dot(p, d) * k + T * w + f * 1.9 + .8 * sin(dot(p, vec2(-d.y, d.x)) * k * .31 + f); g += d * a * k * cos(ph); h -= vec3(d.x*d.x, d.y*d.y, d.x*d.y) * a * k * k * sin(ph); k *= 1.27; a *= .725; }
  for (int i = 0; i < 4; i++) { vec4 q = i == 0 ? D0 : i == 1 ? D1 : i == 2 ? D2 : D3; float age = T - q.z; if (age < 0. || age > 3.5 || q.w <= 0.) continue; vec2 v = p - q.xy; float r = length(v) + 1e-4, front = age * .24, e = exp(-pow((r - front) * 13., 2.)) * exp(-age * 1.1) * q.w, ph = (r - front) * 68.; vec2 n = v / r; g += n * e * .13 * cos(ph); h -= vec3(n.x*n.x, n.y*n.y, n.x*n.y) * e * 8.8 * sin(ph); } }
float depthAt(float y){ return mix(.055, .30, smoothstep(.1, .95, y / LEN)); }
float gather(vec2 q, float d){ vec2 g; vec3 h; wave(q, g, h); wave(q - d * g, g, h); float j = (1. + d * h.x) * (1. + d * h.y) - d * d * h.z * h.z; return 1. / max(abs(j), .06); }
float box(vec2 p, vec2 b, float r){ p = abs(p) - b + r; return length(max(p, 0.)) + min(max(p.x, p.y), 0.) - r; }
vec2 ringAt(){ return vec2(PW * .42 + .03 * sin(T * .21), LEN * .37 + .05 * sin(T * .16 + 1.)); }
const float RR = .115, RT = .04;
float ringSd(vec2 p){ return abs(length(p - ringAt()) - RR) - RT; }
vec2 boardC(){ return vec2(PW * .42, LEN - .17); }
float boardSd(vec2 p){ return box(p - boardC(), vec2(.062, .3), .02); }
float poolSd(vec2 p){ return box(p - vec2(0., LEN * .5), vec2(PW, LEN * .5), .035); }
// parasols stand on the deck; seen from above they are wheels with eight gores
vec3 parasol(vec2 p, float n, out float sd){ float side = mod(n, 2.) * 2. - 1.; vec2 c = vec2(side * (PW + .235), .5 + n * .92), q = p - c; float a = atan(q.y, q.x) + n * .5, r = length(q), R0 = .165 * (1. - .055 * abs(sin(a * 4.))); sd = r - R0; float gore = step(0., sin(a * 4.)); vec3 k = mix(cope, red, gore); float slope = cos(a - n * .5 + 2.2); k *= .9 + .2 * slope * smoothstep(0., .1, r) - .12 * smoothstep(.02, 0., abs(sin(a * 4.)) * r); return mix(k, vec3(.9), smoothstep(.013, .011, r)); }
vec3 deckAt(vec2 p){ vec2 g = p / .118, f = abs(fract(g) - .5); vec3 c = deck * (.93 + .1 * hash(floor(g)) + .05 * noise(p * 60.)); c *= 1. - .16 * smoothstep(.478, .492, max(f.x, f.y));
  float e = poolSd(p); if (e < .058) { float a = abs(fract((abs(p.x) > PW - .02 ? p.y : p.x) / .17) - .5); c = cope * (.95 + .04 * noise(p * 40.)); c *= 1. - .2 * smoothstep(.488, .497, a); c *= mix(.84, 1., smoothstep(.0, .012, e)); }
  float sh = 1.; for (int i = 0; i < 5; i++) { float s; parasol(p - SUN * .13, float(i), s); sh = min(sh, smoothstep(-.012, .012, s)); } c *= mix(vec3(.42, .46, .62), vec3(1.), sh);
  for (int i = 0; i < 5; i++) { float n = float(i), side = mod(n, 2.) * 2. - 1.; vec2 q = p - vec2(side * (PW + .20), .5 + n * .92 + .32); float t = box(q, vec2(.062, .125), .006); float ts = box(q - SUN * .012, vec2(.062, .125), .006); c *= mix(.72, 1., smoothstep(-.004, .008, ts)); vec3 k = mix(cope, mod(n, 3.) < 1. ? shallow * .8 : mix(red, vec3(1., .72, .1), step(1.5, mod(n, 3.))), step(.5, fract(q.y * 18.))); c = mix(c, k * (.95 + .08 * noise(q * vec2(300., 90.))), smoothstep(.002, -.002, t)); }
  for (int i = 0; i < 5; i++) { float s; vec3 k = parasol(p, float(i), s); c = mix(c, k, smoothstep(.0015, -.0015, s)); } return c; }
vec3 floorAt(vec2 q, float d){ vec2 g = q / .0585, f = abs(fract(g) - .5); vec3 c = mix(vec3(.80, .93, .94), vec3(.72, .89, .92), hash(floor(g))); c *= 1. - .2 * smoothstep(.462, .485, max(f.x, f.y));
  vec2 uv = vec2(q.x / (2. * PW) + .5, 1. - q.y / LEN); c = mix(c, paint, texture(H, uv).r); return c; }
void main(){
  vec2 p = vec2((gl_FragCoord.x - .5 * R.x) / R.y, (R.y - gl_FragCoord.y) / R.y + Y); float e = poolSd(p); vec3 c;
  if (e > 0.) c = deckAt(p);
  else {
    float d = depthAt(p.y); vec2 g; vec3 h; wave(p, g, h); vec2 q = p + g * d * .75; // look down through the surface
    float w = poolSd(q); vec3 base = w > -.004 ? cope * .8 : floorAt(q, d);
    float dc = .075 + d * .68; vec3 net = vec3(gather(q, dc * .97), gather(q, dc), gather(q, dc * 1.03)); // the net is focused a little early in the shallows, or it would not show there net = mix(vec3(.55), net, .8); net = net / (1. + net * .1);
    float dusk = smoothstep(-.02, .03, -poolSd(q - SUN * d * .55) ); // the rim's shadow on the floor
    float sh = mix(.34, 1., dusk) * mix(.36, 1., smoothstep(-.02, .025, ringSd(q - SUN * d * .8))) * mix(.36, 1., smoothstep(-.02, .025, boardSd(q - SUN * (d + .07))));
    vec3 light = mix(vec3(.36, .5, .6), vec3(1.05, 1.02, .94) * net, sh);
    float k = d * 3.6; vec3 through = exp(-k * vec3(2.3, .42, .2)); c = base * light * through + mix(shallow, deep, smoothstep(.05, .3, d)) * (1. - through) * (.55 + .28 * sh);
    vec3 n = normalize(vec3(-g * 1.6, 1.)); float sky = pow(1. - n.z, 1.) * 1.6 + .035; c += vec3(.75, .9, 1.) * sky * .5; float glint = pow(max(0., dot(n, normalize(vec3(-SUN * .46, 1.)))), 900.); c += glint * 1.5;
    c *= mix(.78, 1., smoothstep(0., -.03, e));
  }
  float rs = ringSd(p); vec2 v = p - ringAt(); float a = atan(v.y, v.x) + .12 * sin(T * .2), u = clamp((length(v) - RR) / RT, -1., 1.); if (e < 0. && rs < .003) { vec3 n = vec3(normalize(v) * u, sqrt(max(0., 1. - u * u))); vec3 k = mix(cope, red, step(0., sin(a * 4.))); float L = max(0., dot(n, normalize(vec3(-SUN, 1.1)))); k *= .42 + .75 * L; k += pow(max(0., dot(n, normalize(vec3(-SUN * .5, 1.)))), 60.) * .7 + shallow * .16 * (1. - n.z); c = mix(c, k, smoothstep(.0015, -.0015, rs)); }
  float bs = boardSd(p); if (bs < .003) { vec2 q = p - boardC(); vec3 k = cope * (.97 - .05 * step(.5, fract(q.y * 70.)) * step(abs(q.x), .045)); k = mix(k, red, step(abs(q.y + .262), .012)); c = mix(c, k, smoothstep(.0015, -.0015, bs)); }
  c *= 1.0; c = c * (1. + c * .16) / (1. + c * .36) * 1.12; c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .22); c += (hash(gl_FragCoord.xy) - .5) * .018; o = vec4(c, 1.);
}`;

export function mount(el, opts = {}) {
  const c = { shallow: "#3fd3d6", deep: "#0b6fc4", deck: "#f3b79c", cope: "#fdf8ee", red: "#ee3b24", paint: "#0c2f6e", ...opts }, marks = opts.floor ?? FLOOR, font = opts.font ?? 'Archivo, "Helvetica Neue", Arial, sans-serif', weight = opts.weight ?? 800; el.style.background = c.shallow;
  let half = 0.6, drops = [0, 0, 0, 0].map(() => [0, 0, -99, 0]), next = 0, now = 0, top = 0, last = null;
  const s = shaderStage(el, { idle: true, still: 0.12, stillTime: 6, duration: 16, ...opts }, {
    frag: FRAG, label: "A pool seen from above: " + marks.map((m) => m.text).join(", "), font: `${weight} 60px Archivo`,
    picture(w, h) { // what is painted on the pool floor
      const asp = w / h; half = asp > 0.9 ? Math.min(0.98, asp / 2 - 0.26) : asp / 2 - 0.028; const m = document.createElement("canvas"); m.width = 1024; m.height = Math.min(4096, Math.round((1024 * LEN) / (2 * half))); const x = m.getContext("2d"), k = m.width / (2 * half); x.fillStyle = "#000"; x.fillRect(0, 0, m.width, m.height); x.fillStyle = "#fff"; x.textBaseline = "middle"; for (const m_ of [0.25, 0.75]) x.fillRect((m_ - 0.017) * m.width, 0.16 * k, 0.034 * m.width, (LEN - 0.32) * k); // lane lines if ("letterSpacing" in x) x.letterSpacing = "-0.045em";
      for (const q of marks) { let px = q.size * k * 1.36; x.font = `${weight} ${px}px ${font}`; const room = m.width * (q.side ? 0.3 : 0.86), need = x.measureText(q.text).width; px *= Math.min(q.side ? 1 : 9, room / need); px = Math.min(px, 0.62 * k); x.font = `${weight} ${px}px ${font}`; x.textAlign = q.side === "left" ? "left" : "center"; const wide = x.measureText(q.text).width, y = (0.1 + (LEN - 0.2) * q.at) * (m.height / LEN), x0 = q.side ? m.width * 0.06 : (m.width - wide) / 2; x.fillStyle = "#000"; x.fillRect(x0 - px * 0.3, y - px * 0.62, wide + px * 0.6, px * 1.2); x.fillStyle = "#fff"; x.fillText(q.text, q.side === "left" ? m.width * 0.06 : m.width / 2, y); } return m;
    },
    set(u) { u("PW", half); u("LEN", LEN); for (const k of ["shallow", "deep", "deck", "cope", "red", "paint"]) u(k, rgb(c[k])); },
    render(u, p, t) { now = t; top = -0.16 + p * (LEN - 0.68); u("Y", top); u("T", t + 20); drops.forEach((d, i) => u("D" + i, d)); },
  });
  const drop = (e, force) => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / b.height, y = (e.clientY - b.top) / b.height + top; if (last && Math.hypot(x - last[0], y - last[1]) < 0.09 && force < 1) return; last = [x, y]; drops[next++ % 4] = [x, y, now + 20, force]; }, move = (e) => drop(e, 0.45), down = (e) => drop(e, 1);
  if (s.ok && !s.reduced && opts.interactive !== false) { el.addEventListener("pointermove", move); el.addEventListener("pointerdown", down); }
  return { ...s, get progress() { return s.progress; }, destroy() { el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", down); s.destroy(); } };
}
