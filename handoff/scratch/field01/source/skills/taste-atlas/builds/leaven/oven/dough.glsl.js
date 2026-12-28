// Dough and crust, computed. Nothing here runs on the site: bake.mjs draws the pictures in img/ with it, once.
// Every shape is a distance field and every state a number between 0 and 1, so a loaf can be baked, proofed or fallen by any amount.
export const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

export const FRAG = `#version 300 es
precision highp float; precision highp int;
out vec4 o;
uniform vec2 uSize, uTile;      // the whole picture, and where this tile starts in it
uniform int uShape;             // 0 numeral, 1 loaf, 2 baguette, 3 croissant, 4 bun, 5 rye tin, 6 leaven in its bowl
uniform vec4 uCam;              // look from: angle above the table, turn, distance, width of view
uniform vec3 uAim;
uniform float uCrust, uCut, uOpen, uRings, uShaggy, uAir, uWet, uSlack, uDust, uSeed;   // how baked, cut, sprung, floured by the basket, freshly mixed, gassy, wet, fallen
uniform vec3 uBody;             // half length, height, half width
uniform sampler2D uStrand;      // numerals: how far the nearest strand is, for the lines below and the lines on top
uniform vec2 uBox; uniform float uT; uniform vec4 uCuts[16]; uniform int uCutN;   // cuts: where, which way, how long

float h1(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return noise(p) * .5 + noise(p * 2.03 + 7.) * .25 + noise(p * 4.1 + 3.) * .125 + noise(p * 8.2) * .0625 + .03; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 cell(vec3 x){ vec3 i = floor(x), f = fract(x); vec2 r = vec2(9.); for(int c = -1; c <= 1; c++) for(int b = -1; b <= 1; b++) for(int a = -1; a <= 1; a++){ vec3 g = vec3(a, b, c), q = g + vec3(h1(i + g), h1(i + g + 31.), h1(i + g + 57.)) - f; float d = dot(q, q); if(d < r.x) r = vec2(d, h1(i + g + 11.)); } return vec2(sqrt(r.x), r.y); }

// One slash of the blade. q: across and along the cut in its own frame; returns how deep inside the opening we are (0..1) and the side.
vec2 slash(vec2 q, float len, float wide){ float t = clamp(abs(q.y) / len, 0., 1.3), w = wide * (1. - t * t); return vec2((w - abs(q.x)) / (wide + .012), q.x / (wide + .012)); }

// What the baker did to the surface: x how far it is pushed out, y inside a cut (0..1), z near its edge
vec3 gCut;
void cutBy(vec2 q, float len, float wide){ vec2 s = slash(q, len, wide); if(s.x > gCut.x) gCut = vec3(s, 1.); }

vec2 gS;                                                   // along, across: for cuts and rings
float map(vec3 p){
  gCut = vec3(-1., 0., 0.); gS = vec2(0.);
  float d;
  if(uShape == 0){
    vec2 uv = (p.xz + uBox * .5) / uBox; vec4 t = texture(uStrand, clamp(uv, 0., 1.));
    float r = uT, wob = (fbm(vec3(p.xz * 3.2, uSeed)) - .5) * r * mix(.34, .26, uCrust);
    float ra = r + wob, rb = r * .98 + wob, a = length(vec2(t.x, (p.y - ra * .74) * 1.04)) - ra, b = length(vec2(t.y, (p.y - rb * 1.06) * 1.04)) - rb;
    d = smin(a, b, r * .16);
    for(int i = 0; i < uCutN; i++){ vec4 c = uCuts[i]; vec2 q = rot(c.z) * (p.xz - c.xy); q.x += q.y * q.y * 1.1; float was = gCut.x; cutBy(q, c.w, r * .3 * uCut); if(gCut.x > was) gS = q.yx; }
  } else if(uShape == 1){
    vec3 q = p; float slack = uSlack; q.xz *= rot(.25);
    float lump = fbm(vec3(q.x * 1.3 + uSeed, q.y * 1.3, q.z * 1.3)) - .5, h = uBody.y;
    q.y -= h * .42; vec3 b = vec3(uBody.x, h * (q.y > 0. ? .6 : .46), uBody.z);
    float e = mix(2.12, 2.9, slack); vec3 n = abs(q / b); float k = pow(pow(n.x, 2.) + pow(n.z, 2.), .5); k = pow(pow(k, e) + pow(n.y, e), 1. / e);
    d = (k - 1.) * min(h * .6, min(b.x, b.z)); d -= lump * mix(.1, .12, slack) ;
    gS = q.xz;
    if(uCut > 0.){ vec2 c = rot(-.2) * vec2(q.z + .1 + q.x * q.x * .16, q.x); cutBy(vec2(c.x, c.y + .02), .92 * uBody.x, mix(.018, .235, uOpen) * uCut); }
    if(uShaggy > 0.){ float s = fbm(q * 3.4 + 4.), s2 = abs(noise(q * 7. + s * 3.) - .5) * 2.; d -= uShaggy * ((s - .5) * .36 + (s2 - .5) * .09); }
  } else if(uShape == 2){
    vec3 q = p; q.z += .02 * sin(q.x * 2.1); float L = uBody.x, u = clamp(q.x / L, -1., 1.), r = uBody.z * pow(max(0., 1. - pow(abs(u), 2.6)), .5) + .012;
    vec2 s = vec2(q.z, (q.y - r * .78) * (uBody.z / uBody.y)); d = max(length(s) - r, 0.) ; d = length(vec2(max(0., abs(q.x) - L), length(s))) - r; d *= .72; d -= (fbm(q * 4. + uSeed) - .5) * .05; gS = vec2(q.x, q.z);
    for(int i = 0; i < 5; i++){ vec2 c = rot(1.22) * vec2(q.x - (float(i) - 2.) * .47, q.z); cutBy(c, .4, mix(.01, .1, uOpen) * uCut); }
  } else if(uShape == 3){
    // a croissant: a crescent rolled from a triangle, so it is a row of collars, each lying half over the next, thickest in the middle
    vec3 q = p; float R = .8, a = atan(q.x, q.z + .5), u = clamp(a / 1.32, -1., 1.), r0 = length(vec2(q.x, q.z + .5)), squat = uBody.y / uBody.z;
    float swell = pow(max(0., 1. - pow(abs(u), 1.55)), .7), lift = q.y - uBody.z * swell * .78 * squat; vec2 s2 = vec2(r0 - R, lift / squat); float turn = atan(s2.y, s2.x);
    float s = u * 3.5 + .14 * sin(turn), f = abs(s) + .5; float k = floor(f); f = fract(f);                      // collars count outwards from the middle one
    float collar = mix(1. - .2 * f, 1. - .26 * pow(f, 2.2), .6) + .05 * (1. - smoothstep(0., .1, f));
    float r = uBody.z * swell * mix(.93, collar * 1.06, clamp(squat, 0., 1.)) + .03; float over = r0 * max(abs(a) - 1.32, 0.);
    d = (length(vec2(length(s2), over)) - r) * .55; float leaf = abs(fract(f * 5. + fbm(q * 3.) * 1.6 + turn * .25) - .5) * 2.;       // and the leaves of butter show on every collar
    d += smoothstep(.35, 0., leaf) * .006 * squat - (fbm(q * 5. + uSeed) - .5) * .028; gS = vec2(f, leaf);
  } else if(uShape == 4){
    vec3 q = p; q.y = q.y * (.62 / uBody.y) ; float r = .2 * uBody.x; d = 9.;
    float a = atan(q.z, q.x), l = length(q.xz); // a knot: three turns of one twisted strand
    for(int i = 0; i < 3; i++){ float fi = float(i), ph = a * 1.5 + fi * 2.0944; vec2 c = vec2(l - (.52 + .2 * cos(ph)) * uBody.x, q.y - (.3 + .17 * sin(ph))); float tw = atan(c.y, c.x) * 2. + a * 7.; float t = length(c) - r * (1. + .05 * sin(tw)); if(t < d) gS = vec2(a + fi, tw); d = smin(d, t, .05); }
    float cap = length(vec3(q.x, (q.y - .42) * 1.5, q.z)) - .27 * uBody.x; if(cap < d) gS = vec2(q.x * 3., q.z * 9.); d = smin(d, cap, .06); d = d * .62 - (fbm(p * 4. + uSeed) - .5) * .04;
  } else if(uShape == 6){
    vec3 q = p - vec3(0., 1.17, 0.); float R = 1.17, l = length(q), shell = abs(l - R) - .032; shell = -smin(-shell, -(p.y - .86), .05); float foot = max(abs(length(p.xz) - .5) - .03, abs(p.y - .02) - .05) - .012; shell = min(shell, foot);
    float rr = dot(p.xz, p.xz), top = uBody.y + (.09 * uAir) * (1. - rr * .9) + (fbm(vec3(p.xz * 2.2, uSeed)) - .5) * .07;
    vec2 b1 = cell(vec3(p.xz * 3.4, uSeed * .5)), b2 = cell(vec3(p.xz * 8., 4. + uSeed * .4));   // big bubbles stand up or have burst, small ones are everywhere
    float dome = sqrt(max(0., .2 - b1.x * b1.x)) * .3 * step(.4, b1.y), burst = smoothstep(.34, .26, b1.x) * .07 * step(b1.y, .22) - smoothstep(.1, 0., abs(b1.x - .34)) * .02 * step(b1.y, .22);
    top += uAir * (dome - burst + sqrt(max(0., .12 - b2.x * b2.x)) * .1 * step(.35, b2.y)); float fill = max((p.y - top) * .55, l - R + .02);
    d = min(shell, fill); gS = vec2(fill < shell ? 1. : 0., p.y);
  } else {
    vec3 q = p; q.y -= .5 * uBody.y; float taper = 1. + (q.y) * .12; q.x /= taper; q.z /= taper; vec3 b = vec3(uBody.x, .5 * uBody.y, uBody.z) - .1; vec3 e = abs(q) - b; d = length(max(e, 0.)) + min(max(e.x, max(e.y, e.z)), 0.) - .1;
    float top = q.y - .5 * uBody.y; float dome = length(vec3(q.x / 1.45, (top + .1 + uSlack * .1) * 1.5, q.z / .82)) - .62 * mix(1., .74, uSlack); d = smin(d, dome * .62, .1);
    float cr = abs(noise(vec3(q.xz * 3.4, 2.) + fbm(q * 3.) * 1.4) - .5); d += smoothstep(.07, 0., cr) * .035 * smoothstep(.0, .12, top + .12) * uCrust; d -= (fbm(q * 7. + uSeed) - .5) * .045; gS = q.xz; gCut.z = smoothstep(.09, 0., cr) * smoothstep(.0, .12, top + .12);
  }
  // an opened cut: the crust lets go, the crumb swells up inside it, and one lip lifts into an ear
  if(gCut.x > -.8 && uShape < 3){ float size = uShape == 0 ? uT : uShape == 1 ? .5 : .16; float in_ = smoothstep(-.05, .3, gCut.x), lip = exp(-pow((gCut.x + .1) * 4., 2.)) * smoothstep(-.2, .9, gCut.y) * smoothstep(-.9, -.3, gCut.x);
    d += size * (.17 * in_ - .12 * smoothstep(.2, 1., gCut.x) - .1 * lip) * mix(.3, 1., uOpen); }
  // gas under the skin
  if(uAir > 0. && uShape != 6){ float near = smoothstep(.09, .01, d); vec2 c = cell(p * (uShape == 0 ? 5. : 3.1) + uSeed), c2 = cell(p * 7.3 + 9.); d -= near * uAir * (smoothstep(.42, .0, c.x) * .055 * step(.45, c.y) + smoothstep(.45, .0, c2.x) * .018); }
  return d;
}
vec3 normal(vec3 p, float e){ vec2 k = vec2(1., -1.); return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e)); }
float shade(vec3 p, vec3 l, float k){ float r = 1., t = .02; for(int i = 0; i < 26; i++){ float d = map(p + l * t); r = min(r, .5 + .5 * d * k / t); if(r < 0. || t > 3.) break; t += clamp(abs(d), .02, .2); } r = max(r, 0.); return r * r * (3. - 2. * r); }
float hollow(vec3 p, vec3 n){ float s = 0., w = 1.; for(int i = 1; i < 6; i++){ float h = .045 * float(i); s += (h - map(p + n * h)) * w; w *= .72; } return clamp(1. - s * 2.1, 0., 1.); }

const vec3 KEY = normalize(vec3(-.62, .82, -.42));
vec3 light(vec3 p, vec3 n, vec3 v, vec3 alb, float gloss, float soft, vec3 inner){
  float wrap = soft * .55, dif = max(0., (dot(n, KEY) + wrap) / (1. + wrap)), sh = shade(p + n * .015, KEY, 5.), ao = hollow(p, n);
  float shs = mix(sh, 1., soft * .3 * smoothstep(-.4, .5, dot(n, KEY)));
  vec3 sky = mix(vec3(.42, .36, .32), vec3(.86, .93, 1.05), n.y * .5 + .5);
  vec3 c = alb * (dif * shs * vec3(1.34, 1.24, 1.08) + sky * .5 * mix(ao, 1., soft * .25));
  c += inner * soft * pow(1. - max(0., dot(n, v)), 2.) * .22 * ao;                    // light that went in and came out again
  c *= mix(vec3(.72, .56, .42), vec3(1.), mix(ao, 1., .25));
  vec3 h = normalize(KEY + v); float f = pow(max(dot(n, h), 0.), mix(9., 60., gloss)) * gloss; c += f * sh * .42 * vec3(1., .95, .86);
  float rim = pow(1. - max(dot(n, v), 0.), 4.) * max(0., n.y); c += rim * .1 * gloss * vec3(.8, .9, 1.) * ao;
  return c;
}
void main(){
  vec2 px = gl_FragCoord.xy + uTile, q = (px - .5 * uSize) / uSize.x * uCam.w;
  float el = uCam.x, tu = uCam.y; vec3 f = -vec3(sin(tu) * cos(el), sin(el), cos(tu) * cos(el)) * vec3(1., 1., -1.); f = normalize(f); vec3 rt = normalize(cross(vec3(0., 1., 0.), f)), up = cross(f, rt);
  if(uShape == 0){ rt = vec3(1., 0., 0.); up = normalize(cross(f, rt)); if(up.z > 0.) up = -up; }
  vec3 ro = uAim - f * uCam.z + rt * q.x + up * q.y, rd = uCam.z > 20. ? f : normalize(uAim - f * uCam.z + rt * q.x + up * q.y - (uAim - f * uCam.z * 2.2)); // a long lens
  float t = uCam.z - 2.4, d = 1.; bool hit = false;
  for(int i = 0; i < 190; i++){ vec3 p = ro + rd * t; d = map(p); if(d < .0012){ hit = true; break; } if(p.y < 0. || t > uCam.z + 4.) break; t += d * .5; }
  vec3 p = ro + rd * t; float tg = -ro.y / rd.y; vec3 g = ro + rd * tg;
  if(!hit || p.y < 0.){                                    // the table is not drawn, only the shadow on it
    float s = 1. - shade(g + vec3(0., .012, 0.), KEY, 3.2), a = 0.; for(int i = 1; i < 6; i++){ float h = .06 * float(i); a += max(0., h - map(g + vec3(0., h, 0.))) * .62; }
    float k = clamp(max(s * .4, 0.) + clamp(a, 0., 1.) * .5, 0., .8); vec2 e = smoothstep(vec2(0.), vec2(.09), min(px / uSize, 1. - px / uSize)); o = vec4(vec3(.09, .05, .05) * k, k) * e.x * e.y; o.rgb = o.a > 0. ? o.rgb / o.a : vec3(0.); return;
  }
  vec3 n = normal(p, .0025), v = -rd; map(p); vec3 cut = gCut; vec2 S = gS;
  float up_ = clamp(n.y, 0., 1.), big = fbm(p * 2.2 + uSeed), fine = fbm(p * 13. + 2.), grit = noise(p * 60.), speck = noise(p * 130.);
  float hgt = uShape == 0 ? p.y / (uT * 1.75) : p.y / (uBody.y);
  // raw
  vec3 raw = mix(vec3(.87, .77, .58), vec3(.955, .89, .74), big * 1.1); raw *= .96 + .07 * fine; raw = mix(raw, vec3(.8, .68, .48), smoothstep(.62, .75, noise(p * 34.)) * .18);
  if(uShape == 5) raw *= vec3(.66, .55, .47);
  // crust: palest where it sat and where it was torn, darkest on top and on every edge
  vec3 pale = vec3(.88, .64, .33), gold = vec3(.72, .4, .15), dark = vec3(.42, .185, .065), burnt = vec3(.2, .08, .035);
  float heat = clamp(hgt * .7 + (big - .5) * 1.5 + (fine - .5) * .7 + up_ * .12 - .06, 0., 1.); vec3 crust = mix(pale, gold, smoothstep(.08, .42, heat)); crust = mix(crust, dark, smoothstep(.42, .92, heat)); 
  if(uShape == 3 || uShape == 4){ vec3 g1 = vec3(.94, .7, .32), g2 = vec3(.78, .43, .13), g3 = vec3(.48, .2, .06); float k = heat * .82 + (uShape == 3 ? .1 - smoothstep(.3, .95, S.x) * .3 - smoothstep(.4, 0., S.y) * .16 : (.5 - .5 * sin(S.y)) * .26); crust = mix(g1, g2, smoothstep(.12, .5, k)); crust = mix(crust, g3, smoothstep(.55, 1., k)); }
  if(uShape == 5){ crust = mix(vec3(.38, .2, .1), vec3(.17, .08, .045), smoothstep(.2, .8, heat + (fine - .5) * .5)); crust = mix(crust, vec3(.62, .42, .27), cut.z * .7); float seed = smoothstep(.3, .22, cell(p * 9.).x) * step(.55, cell(p * 9.).y); crust = mix(crust, vec3(.7, .53, .32), seed * .75); }
  crust *= .9 + .2 * grit; crust = mix(crust, burnt, smoothstep(.72, .86, noise(p * 26. + 5.)) * .35 * smoothstep(.4, .9, heat));
  float b = uCrust; vec3 half_ = mix(raw, vec3(.93, .74, .44), smoothstep(0., .45, b)); vec3 alb = mix(half_, crust, smoothstep(.3, 1., b)); float gloss = mix(uWet * .85 + .05, uShape == 3 || uShape == 4 ? .8 : .34, smoothstep(.2, .8, b)), soft = mix(1., .15, smoothstep(.15, .8, b));
  // the opened crumb
  if(uShape < 3 && uCut > 0.){ float in_ = smoothstep(.02, .22, cut.x), edge = smoothstep(-.35, -.02, cut.x) * (1. - in_); float str = noise(vec3(S.x * (uShape == 0 ? 26. : 16.), S.y * (uShape == 0 ? 26. : 16.), p.y * 9.)); vec3 crumb = mix(vec3(.94, .78, .5), vec3(1., .93, .74), str); crumb = mix(crumb, vec3(.76, .43, .16), smoothstep(.55, 1., heat + .2 * (str - .5)) * .55 * b); crumb = mix(raw * .97, crumb, b);
    alb = mix(alb, crumb, in_ * smoothstep(0., .02, uCut)); alb = mix(alb, burnt * 1.5, edge * .7 * b * uOpen); gloss *= 1. - in_ * .7; soft = mix(soft, .7, in_ * b); }
  // flour: the rings of the proofing basket, or dust from the bench
  float fl = 0.; float cover = smoothstep(.25, .8, up_ * 1.1 + (fine - .5) * .6); if(uShape == 1 && uRings > 0.){ vec2 rq = S; float R = length(rq / vec2(uBody.x, uBody.z)) , w = R * 9.5 + (big - .5) * .8; float ring = smoothstep(.12, .5, abs(fract(w) - .5) * 2. - .12 + (fine - .5) * .6); fl = ring * uRings * smoothstep(1.25, .95, R) * smoothstep(-.1, .4, n.y); }
  fl = max(fl, uDust * smoothstep(.44, .72, big * .55 + fine * .6 + up_ * .12) * cover); fl *= 1. - smoothstep(-.05, .1, cut.x) * float(uShape < 3 ? 1 : 0) * step(.02, uCut); fl *= .72 + .5 * speck;
  alb = mix(alb, vec3(.97, .94, .88), clamp(fl, 0., 1.) * mix(.9, .82, b)); gloss *= 1. - clamp(fl, 0., 1.) * .9;
  if(uShape == 4){ vec2 c = cell(p * 11.); float sug = smoothstep(.34, .26, c.x) * step(.5, c.y) * smoothstep(.35, .7, n.y) * uDust; alb = mix(alb, vec3(1.02, 1., .96), sug); n = normalize(n + sug * .5 * (vec3(h1(floor(p * 40.)), h1(floor(p * 40.) + 5.), h1(floor(p * 40.) + 9.)) - .5)); }
  if(uShape == 6 && S.x < .5){ alb = mix(vec3(.96, .95, .92), vec3(.13, .24, .46), smoothstep(.775, .785, p.y)); alb *= .97 + .03 * grit; gloss = .95; soft = .1; }   // white enamel, blue rim
  // skin: fine bumps that the distance field is too coarse for
  float e = .004; vec3 gr = vec3(fbm((p + vec3(e, 0, 0)) * 16.), fbm((p + vec3(0, e, 0)) * 16.), fbm((p + vec3(0, 0, e)) * 16.)) - fbm(p * 16.); n = normalize(n - gr / e * mix(.012, .035, b) * (1. - uWet * .7) * (uShape == 6 && S.x < .5 ? 0. : 1.));
  vec3 c = light(p, n, v, alb, gloss, soft, vec3(1., .72, .42));
  c = c / (1. + max(0., max(c.r, max(c.g, c.b)) - .82) * .55); o = vec4(pow(clamp(c, 0., 1.), vec3(.92)), 1.);
}`;
