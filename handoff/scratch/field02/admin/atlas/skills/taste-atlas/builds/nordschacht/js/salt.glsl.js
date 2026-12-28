// The rock. Shared by every surface of the hall. Units are metres, light is linear.
export const NOISE = `
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
// Rock salt is a mosaic of crystals grown into each other, each a little blocky and each turned its own way.
// x = distance to the seam with the next crystal, y = one random number per crystal, zw = where we are inside it, along its own axes
vec4 grains(vec2 p){ vec2 n = floor(p), f = fract(p), at = vec2(0.); float a = 9., b = 9., id = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), h = hash2(n + g), r = g + .5 + (h - .5) * .86 - f; float k = h.x * 6.283; r = mat2(cos(k), -sin(k), sin(k), cos(k)) * r; vec2 q = abs(r); float d = mix(length(r), max(q.x, q.y) * 1.25, .55) * (.82 + .36 * h.y); if (d < a) { b = a; a = d; id = fract(h.x * 7.31 + h.y * 3.17); at = r; } else if (d < b) b = d; }
  return vec4(b - a, id, at); }`;

/** Baked once at mount, one texel = 8 mm. r: how much the beds grey the light, g: iron (white, honey, coral), b: brightness of the crystals, a: relief.
 *  World metres in, so the beds of the old sea run straight across the saw cuts. */
export const ROCK = `varying vec2 v; uniform vec2 size, at; ${NOISE}
void main(){ vec2 p = at + v * size;
  // beds lie parallel and nearly level, with one long slow swell: sediment, not veins
  float f = p.y + .42 * sin(p.x * .21 + .6) + .045 * p.x + .10 * (noise(vec2(p.x * .5, p.y * .3)) - .5) + .018 * (noise(p * vec2(2.2, 1.)) - .5);
  float stop = 0.; // the summers: one thin grey line each, in families, some of them bad
  for (int i = 0; i < 3; i++) { float k = i == 0 ? 1.1 : i == 1 ? 3.7 : 9.5, id = floor(f * k), u = fract(f * k), w = hash(vec2(id, float(i) * 7. + 2.)), thin = (i == 0 ? .10 : i == 1 ? .16 : .22) * (.35 + .65 * w); stop += smoothstep(thin, thin * .3, abs(u - .5 + .2 * (w - .5))) * w * w * (i == 0 ? 1.25 : i == 1 ? .85 : .4) * (.7 + .3 * noise(vec2(p.x * 1.3, id))); }
  float bed = f * .62, i0 = floor(bed), t = smoothstep(.3, .7, fract(bed)), iron = mix(hash(vec2(i0, 33.)), hash(vec2(i0 + 1., 33.)), t); iron = smoothstep(.25, .95, iron) * (.8 + .5 * noise(vec2(p.x * .16, f * .4) + 5.)); // colour changes bed by bed
  vec4 c = grains(p * 9. + .3), c2 = grains(p * 21. + 7.); float cloud = noise(p * vec2(.7, 1.1) + 11.), veil = fbm(p * vec2(1.6, 2.3) + 31.);
  float bright = .50 + (c.y - .5) * .42 + (c2.y - .5) * .34 + .55 * (cloud - .5) + .5 * (veil - .5); bright -= .16 * smoothstep(.05, 0., c.x) + .08 * smoothstep(.07, 0., c2.x);
  float relief = c.y * .35 + c2.y * .2 + .3 * dot(c.zw, vec2(c.y - .5, .5 - fract(c.y * 9.))) + .10 * noise(p * 30.) + .5 * veil;
  gl_FragColor = vec4(clamp(stop * 1.05, 0., 1.), clamp(iron, 0., 1.), clamp(bright, 0., 1.), clamp(relief, 0., 1.)); }`;

/** Grey layers (anhydrite and clay) only take light away, a little more red than blue, so they stay cool. */
export const GREY = `vec3 grey(float k){ return exp(-k * vec3(1.72, 1.66, 1.42)); }`;

/** Lamp light after r metres of salt. Thin salt stays near white, thicker salt turns honey; where there is iron it goes on to a soft coral. */
export const THROUGH = `vec3 through(float r, float iron){ return vec3(1., .955, .89) * exp(-r * mix(vec3(.56, .80, 1.02), vec3(.60, 1.50, 1.98), iron)); }`;
