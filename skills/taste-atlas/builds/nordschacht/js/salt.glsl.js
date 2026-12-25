// The rock. Shared by every surface of the hall. Units are metres, light is linear.
export const NOISE = `
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
// Salt breaks into cubes. A cell is split four times at random places, which gives square panes of every size, as in a real cleavage face.
// x = distance to the nearest edge (cells), y = one random number per pane, zw = -1…1 inside the pane
vec4 cubes(vec2 p){ vec2 n = floor(p), lo = vec2(0.), hi = vec2(1.), f = fract(p); float id = hash(n + .5);
  for (int i = 0; i < 4; i++) { vec2 s = hi - lo; bool wide = s.x * (.8 + .4 * hash(vec2(id, 1.))) > s.y; float c = .3 + .4 * hash(vec2(id * 57., float(i))); if (i > 1 && hash(vec2(id * 91., float(i))) < .3) break;
    if (wide) { float m = lo.x + s.x * c; if (f.x < m) { hi.x = m; id = hash(vec2(id * 71., 3.)); } else { lo.x = m; id = hash(vec2(id * 71., 5.)); } } else { float m = lo.y + s.y * c; if (f.y < m) { hi.y = m; id = hash(vec2(id * 71., 7.)); } else { lo.y = m; id = hash(vec2(id * 71., 9.)); } } }
  vec2 e = min(f - lo, hi - f); return vec4(min(e.x, e.y), id, (f - lo) / (hi - lo) * 2. - 1.); }`;

/** Baked once at mount, one texel = 8 mm. r: how much the beds grey the light, g: iron (white, honey, coral), b: brightness of the crystals, a: relief.
 *  World metres in, so the beds of the old sea run straight across the saw cuts. */
export const ROCK = `varying vec2 v; uniform vec2 size, at; ${NOISE}
void main(){ vec2 p = at + v * size;
  // beds lie parallel and nearly level, with one long slow swell: sediment, not veins
  float f = p.y + .42 * sin(p.x * .21 + .6) + .045 * p.x + .10 * (noise(vec2(p.x * .5, p.y * .3)) - .5) + .018 * (noise(p * vec2(2.2, 1.)) - .5);
  float stop = 0.; // the summers: one thin grey line each, in families, some of them bad
  for (int i = 0; i < 3; i++) { float k = i == 0 ? 1.1 : i == 1 ? 3.7 : 9.5, id = floor(f * k), u = fract(f * k), w = hash(vec2(id, float(i) * 7. + 2.)), thin = (i == 0 ? .10 : i == 1 ? .16 : .22) * (.35 + .65 * w); stop += smoothstep(thin, thin * .3, abs(u - .5 + .2 * (w - .5))) * w * w * (i == 0 ? 1.25 : i == 1 ? .85 : .4) * (.7 + .3 * noise(vec2(p.x * 1.3, id))); }
  float bed = f * .62, i0 = floor(bed), t = smoothstep(.3, .7, fract(bed)), iron = mix(hash(vec2(i0, 33.)), hash(vec2(i0 + 1., 33.)), t); iron = smoothstep(.25, .95, iron) * (.8 + .5 * noise(vec2(p.x * .16, f * .4) + 5.)); // colour changes bed by bed
  vec4 c = cubes(p * 3.1 + .3), c2 = cubes(p * 8.3 + 7.); float cloud = noise(p * vec2(.7, 1.1) + 11.);
  float bright = .56 + (c.y - .5) * .5 + (c2.y - .5) * .42 + .12 * c.z * (c.y - .5) + .3 * (cloud - .5); bright += .32 * smoothstep(.035, .0, c.x) * step(.45, c.y) + .22 * smoothstep(.06, 0., c2.x) * step(.6, c2.y);
  float relief = c.y * .5 + c2.y * .22 + .22 * c.z * (c.y - .5) + .06 * noise(p * 30.);
  gl_FragColor = vec4(clamp(stop * 1.05, 0., 1.), clamp(iron, 0., 1.), clamp(bright, 0., 1.), clamp(relief, 0., 1.)); }`;

/** Grey layers (anhydrite and clay) only take light away, a little more red than blue, so they stay cool. */
export const GREY = `vec3 grey(float k){ return exp(-k * vec3(1.72, 1.66, 1.42)); }`;

/** Lamp light after r metres of salt. Thin salt stays near white, thicker salt turns honey; where there is iron it goes on to a soft coral. */
export const THROUGH = `vec3 through(float r, float iron){ return vec3(1., .955, .89) * exp(-r * mix(vec3(.56, .80, 1.02), vec3(.60, 1.50, 1.98), iron)); }`;
