/* glass: "Material that behaves like glass."
   Reference: Apple Liquid Glass (iOS 26 newsroom) and visionOS.
   What makes the reference feel crafted:
   1. Glass lives only on the controls layer, over rich content. It lenses what is under it: the content is pulled
      and magnified toward the rim, with a thin specular edge that answers to light and motion. It is not a blur.
   2. Controls morph instead of switching: the tab selection stretches between tabs and lifts into a clear drop
      while it travels; a tab bar shrinks into a pill as you scroll and the mini player slides in beside it.
   3. Nearby glass shapes behave as one material (they merge as they meet), and labels stay legible because the
      glass adapts its tint to the content (light glass on a map, dark lift on artwork).
   Built as two WebGL passes in one renderer: content to a mipmapped target, then a composite that evaluates
   rounded-rect SDFs for every glass piece, refracts the content through them and draws the glyphs from an atlas. */
(() => {
  const ID = "glass";
  class Spr {
    constructor(x, response = 0.42, damping = 0.86) { this.x = this.t = x; this.v = 0; this.cfg(response, damping); this.eps = 0.01; }
    cfg(r, d) { this.k = (2 * Math.PI / r) ** 2; this.c = 4 * Math.PI * d / r; return this; }
    to(t, v) { this.t = t; if (v !== undefined) this.v = v; return this; }
    snap(t) { this.x = this.t = t; this.v = 0; return this; }
    step(dt, reduced) {
      if (reduced) { this.x = this.t; this.v = 0; return; }
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.t) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
      if (Math.abs(this.x - this.t) < this.eps && Math.abs(this.v) < this.eps * 4) { this.x = this.t; this.v = 0; }
    }
  }
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ======================= shaders =======================
  const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
  const NOISE = `
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
    float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
    float ridged(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { float n = 1. - abs(noise(p) * 2. - 1.); s += a * n * n; p = p * 2.1 + vec2(3.1, 1.3); a *= .5; } return s; }`;

  // A dusk fjord, painted procedurally: sky, lit cloud deck, three ridges with aerial perspective, a lake that mirrors it.
  const FS_PHOTO = `
    precision highp float; varying vec2 vUv;
    uniform vec2 uRes; uniform float uT, uExp, uWarm, uGrain;
    ${NOISE}
    vec2 S;
    float A;
    vec3 sky(vec2 q){
      float y = q.y;
      vec3 zen = vec3(.07, .11, .24), mid = vec3(.33, .34, .52), hor = vec3(.98, .63, .40);
      float t = clamp((y - .37) / .63, 0., 1.);
      vec3 c = mix(hor, mid, smoothstep(0., .38, t)); c = mix(c, zen, smoothstep(.28, 1., t));
      float d = length((q - S) * vec2(1., 1.35));
      c += vec3(1., .72, .42) * (exp(-d * 16.) * .55 + exp(-d * 3.5) * .16);
      c = mix(c, vec3(1., .94, .82), smoothstep(.019, .014, length(q - S)));
      float n = fbm(vec2(q.x * 1.25 + uT * .006, q.y * 7.));
      float n2 = fbm(vec2(q.x * 3.1 - uT * .004, q.y * 14. + 4.));
      float band = smoothstep(.5, .62, y) * (1. - smoothstep(.86, 1.02, y));
      float cl = smoothstep(.46, .74, n * .75 + n2 * .35) * band;
      float lit = exp(-length((q - S) * vec2(.8, 2.)) * 1.9);
      vec3 base = mix(vec3(.23, .21, .33), vec3(.45, .36, .48), smoothstep(.55, .9, y));
      vec3 cc = mix(base, vec3(1., .6, .44), lit);
      cc += vec3(1., .8, .6) * smoothstep(.6, .75, n2) * lit * .5;
      return mix(c, cc, cl * .9);
    }
    vec3 above(vec2 q){
      vec3 c = sky(q);
      float hz = .37;
      float h1 = hz + .012 + .3 * pow(ridged(vec2(q.x * 1.35 + 3.2, 1.7)), 1.6);
      vec3 far = mix(vec3(.36, .37, .56), sky(vec2(q.x, hz + .02)) * .95, .42);
      float snow = smoothstep(h1 - .06, h1 - .01, q.y) * smoothstep(.45, .7, fbm(q * vec2(28., 60.)));
      far = mix(far, vec3(.98, .7, .66), snow * .55 * (1. - smoothstep(.2, 1., abs(q.x - S.x))));
      c = mix(c, far, smoothstep(h1 + .0015, h1 - .0015, q.y));
      float h2 = hz + .004 + .11 * pow(fbm(vec2(q.x * 2.2 + 11., 3.)), 1.5);
      vec3 mid = vec3(.17, .17, .29) + vec3(.25, .12, .06) * exp(-abs(q.x - S.x) * 3.) * smoothstep(h2 - .06, h2, q.y) * .5;
      c = mix(c, mid, smoothstep(h2 + .0015, h2 - .0015, q.y));
      float cell = q.x * 150., id = floor(cell), f = fract(cell);
      float dens = smoothstep(.35, .65, noise(vec2(q.x * 5., 9.)));
      float tree = (.006 + .02 * hash(vec2(id, 3.))) * step(.2, hash(vec2(id, 7.))) * (1. - abs(f - .5) * 2.) * dens;
      float h3 = hz + .003 + .01 * fbm(vec2(q.x * 7. + 5., 7.)) * dens + tree;
      c = mix(c, vec3(.05, .06, .1), smoothstep(h3 + .0012, h3 - .0012, q.y));
      return c;
    }
    void main(){
      vec2 p = vUv * uRes; A = uRes.x / uRes.y; vec2 q = vec2(vUv.x * A, vUv.y);
      S = vec2(.64 * A, .445);
      float hz = .37; vec3 c;
      if (q.y >= hz) c = above(q);
      else {
        float depth = hz - q.y;
        float w = (noise(vec2(q.x * 9., q.y * 120. - uT * .9)) - .5) * .018 * (depth * 3. + .1);
        w += (noise(vec2(q.x * 30., q.y * 400. - uT * 1.6)) - .5) * .004;
        vec2 m = vec2(q.x + w, 2. * hz - q.y + w * .3);
        c = above(m) * vec3(.6, .66, .78) * (.82 + .18 * smoothstep(0., .25, depth));
        float glit = exp(-abs(q.x - S.x + w * 2.) * 10. / (1. + depth * 3.)) * smoothstep(.5, .9, noise(vec2(q.x * 60., q.y * 340. - uT * 1.8)) * noise(vec2(q.x * 21., q.y * 120. + uT * .7)) * 1.7);
        c += vec3(1., .78, .52) * glit * (1. - smoothstep(0., .35, depth)) * 1.2;
        c = mix(c, vec3(.03, .04, .07), smoothstep(.0025, .0, abs(q.y - hz + .0012)) * .8);
      }
      float shore = .065 + .07 * fbm(vec2(q.x * 2.6, 5.)) - .1 * smoothstep(.0, .55 * A, q.x);
      c = mix(c, vec3(.035, .035, .05) + vec3(.05, .03, .02) * fbm(q * 30.), smoothstep(shore + .002, shore - .002, q.y));
      c *= exp2(uExp);
      c *= vec3(1. + .09 * uWarm, 1. + .01 * uWarm, 1. - .12 * uWarm);
      vec2 v = vUv - .5; c *= 1. - dot(v, v) * .55;
      c += (hash(p + fract(uT) * 91.) - .5) * (.025 + uGrain * .12);
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
    }`;

  // Scrolling feed or panning map: a big canvas texture sampled with an offset (no per-frame uploads).
  const FS_TEX = `
    precision highp float; varying vec2 vUv;
    uniform vec2 uRes; uniform sampler2D tA, tB, tO1, tO2; uniform vec2 uOff, uSize; uniform float uFade, uO1, uO2, uT, uMap;
    uniform vec2 uDot; uniform float uHead;
    float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h); }
    void main(){
      vec2 p = vec2(vUv.x, 1. - vUv.y) * uRes;
      vec2 t = (p + uOff) / uSize; t.y = 1. - t.y;
      vec3 c = mix(texture2D(tA, t).rgb, texture2D(tB, t).rgb, uFade);
      if (uMap > .5) {
        float l = dot(c, vec3(.299, .587, .114));
        c = mix(c, mix(vec3(l), c, .45) * 1.02, uO2 * .7);
        vec4 o1 = texture2D(tO1, t), o2 = texture2D(tO2, t);
        c = mix(c, o1.rgb, o1.a * uO1); c = mix(c, o2.rgb, o2.a * uO2);
        vec2 d = p - uDot; float r = length(d);
        float ang = atan(d.x, -d.y) - uHead; ang = mod(ang + 3.14159, 6.28318) - 3.14159;
        float cone = smoothstep(.55, .2, abs(ang)) * smoothstep(58., 14., r) * smoothstep(8., 16., r);
        c = mix(c, vec3(.16, .5, .98), cone * .28);
        float pulse = fract(uT * .5);
        c = mix(c, vec3(.16, .5, .98), smoothstep(1., -1., r - 12. - pulse * 26.) * (1. - pulse) * .18);
        c = mix(c, vec3(1.), smoothstep(1., -1., r - 11.));
        c = mix(c, vec3(.1, .47, 1.), smoothstep(1., -1., r - 8.));
      }
      gl_FragColor = vec4(c, 1.);
    }`;

  // The glass composite.
  const FS_GLASS = `
    precision highp float; varying vec2 vUv;
    uniform sampler2D tC, tAt; uniform vec2 uRes; uniform float uPR; uniform vec2 uLight;
    uniform vec3 uLabel, uLabel2, uAccent; uniform vec4 uTint; uniform float uFrost, uLightC, uAdapt;
    uniform vec4 uG[8]; uniform float uGR[8]; uniform int uNG;
    uniform vec4 uF[12]; uniform vec4 uFC[12]; uniform float uFR[12]; uniform int uNF; uniform int uAcc;
    uniform vec4 uL[2]; uniform vec2 uLP[2]; uniform int uNL;
    uniform vec4 uS[24]; uniform vec4 uSUV[24]; uniform vec4 uSF[24]; uniform int uNS;
    float sdRB(vec2 p, vec4 r, float rad){ rad = min(rad, min(r.z, r.w)); vec2 q = abs(p - r.xy) - r.zw + rad; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - rad; }
    float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
    float field(vec2 p){ float d = 1e5; for (int i = 0; i < 8; i++) { if (i >= uNG) break; d = smin(d, sdRB(p, uG[i], uGR[i]), 14.); } return d; }
    vec3 C(vec2 p, float lod){ vec2 uv = vec2(p.x / uRes.x, 1. - p.y / uRes.y); return textureLod(tC, clamp(uv, vec2(.0005), vec2(.9995)), lod).rgb; }
    float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
    float rimLight(vec2 p, vec2 n, float d, float k){
      vec2 L = normalize(uLight - p + 1e-4);
      float f = dot(n, L);
      float rim = smoothstep(1.7, .1, -d);
      float rim2 = smoothstep(7., .5, -d);
      return rim * (.16 + .84 * pow(max(f, 0.), 1.6)) * k + rim * .32 * pow(max(-f, 0.), 2.) * k + rim2 * .12 * pow(max(f, 0.), 3.) * k;
    }
    vec3 scene(vec2 p, bool deep){
      vec3 col = C(p, 0.);
      float d = field(p);
      if (d < 40.) {
        float ds = field(p - vec2(0., 7.));
        col *= 1. - .26 * exp(-max(ds, 0.) / 11.) * smoothstep(-.5, 1.5, d);
      }
      float acc = 0.;
      if (d < 1.) {
        float e = .8;
        vec2 n = normalize(vec2(field(p + vec2(e, 0.)) - field(p - vec2(e, 0.)), field(p + vec2(0., e)) - field(p - vec2(0., e))) + 1e-6);
        float x = clamp(-d / 16., 0., 1.);
        float edge = pow(1. - x, 2.4);
        vec2 off = n * edge * 20.;
        float lod = uFrost * (1. - edge * .6);
        vec3 g;
        g.r = C(p + off * 1.08, lod).r; g.g = C(p + off, lod).g; g.b = C(p + off * .92, lod).b;
        float l = lum(g); g = mix(vec3(l), g, 1.25);
        g = mix(g, uTint.rgb, uTint.a);
        g += rimLight(p, n, d, uLightC);
        g += (1. - x) * edge * .05 * uLightC;
        col = mix(col, g, smoothstep(.8, -.8, d));
      }
      for (int i = 0; i < 12; i++) {
        if (i >= uNF) break;
        float fd = sdRB(p, uF[i], uFR[i]);
        float cv = smoothstep(.8, -.8, fd);
        col = mix(col, uFC[i].rgb, cv * uFC[i].a);
        if (i == uAcc) acc = cv;
      }
      for (int i = 0; i < 24; i++) {
        if (i >= uNS) break;
        vec4 s = uS[i]; vec2 lo = (p - (s.xy - s.zw * .5)) / s.zw;
        if (lo.x < 0. || lo.y < 0. || lo.x > 1. || lo.y > 1.) continue;
        vec4 tx = texture2D(tAt, mix(uSUV[i].xy, uSUV[i].zw, lo));
        vec4 f = uSF[i];
        float a = tx.a * f.x;
        if (f.z > 2.5) { col = mix(col, tx.rgb, a); continue; }
        vec3 gc = f.z > .5 ? uLabel2 : uLabel;
        float bl = lum(C(p, 5.)); float lightBg = smoothstep(.5, .72, bl) * uAdapt;
        gc = mix(gc, f.z > .5 ? vec3(.3) : vec3(.07), lightBg);
        if (f.z > 1.5) gc = vec3(1.);
        gc = mix(gc, uAccent, f.y * acc);
        col = mix(col, gc, a);
      }
      return col;
    }
    void main(){
      vec2 p = vec2(gl_FragCoord.x, uRes.y * uPR - gl_FragCoord.y) / uPR;
      float best = 1e5; vec4 r = vec4(0.); vec2 lp = vec2(0.);
      for (int i = 0; i < 2; i++) { if (i >= uNL) break; float d = sdRB(p, uL[i], uLP[i].x); if (d < best) { best = d; r = uL[i]; lp = uLP[i]; } }
      vec3 col;
      if (best < 18.) {
        vec3 outside = scene(p, false);
        float ds = sdRB(p - vec2(0., 8.), r, lp.x);
        outside *= 1. - .3 * lp.y * exp(-max(ds, 0.) / 12.) * smoothstep(-.5, 1.5, best);
        col = outside;
        if (best < 1.) {
          float e = .8;
          vec2 n = normalize(vec2(sdRB(p + vec2(e, 0.), r, lp.x) - sdRB(p - vec2(e, 0.), r, lp.x), sdRB(p + vec2(0., e), r, lp.x) - sdRB(p - vec2(0., e), r, lp.x)) + 1e-6);
          float x = clamp(-best / min(min(r.z, r.w), 22.), 0., 1.);
          float edge = pow(1. - x, 2.);
          vec2 q = r.xy + (p - r.xy) * (1. - .3 * lp.y) + n * edge * 16. * lp.y;
          vec3 g = scene(q, true);
          g = mix(g, vec3(1.), .05 * lp.y) * (1. + .04 * lp.y);
          g += rimLight(p, n, best, 1.25) * lp.y;
          col = mix(outside, g, smoothstep(.8, -.8, best));
        }
      } else col = scene(p, false);
      col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
      gl_FragColor = vec4(col, 1.);
    }`;

  // ======================= 2D drawing: icons, covers, feed, map =======================
  const ICONS = {
    home(c) { c.beginPath(); c.moveTo(4, 11.5); c.lineTo(12, 4.5); c.lineTo(20, 11.5); c.moveTo(6, 10); c.lineTo(6, 19.5); c.lineTo(18, 19.5); c.lineTo(18, 10); c.moveTo(10, 19.5); c.lineTo(10, 14.5); c.lineTo(14, 14.5); c.lineTo(14, 19.5); c.stroke(); },
    grid(c) { for (const [x, y] of [[4, 4], [13, 4], [4, 13], [13, 13]]) { c.beginPath(); c.roundRect(x, y, 7, 7, 2); c.stroke(); } },
    radio(c) { c.beginPath(); c.arc(12, 12, 2, 0, 7); c.fill(); for (const r of [6, 10]) { c.beginPath(); c.arc(12, 12, r, -0.75, 0.75); c.stroke(); c.beginPath(); c.arc(12, 12, r, Math.PI - 0.75, Math.PI + 0.75); c.stroke(); } },
    library(c) { c.beginPath(); c.moveTo(5, 4); c.lineTo(5, 20); c.moveTo(10, 4); c.lineTo(10, 20); c.moveTo(14.5, 5); c.lineTo(19.5, 19.5); c.stroke(); },
    search(c) { c.beginPath(); c.arc(10.5, 10.5, 6, 0, 7); c.stroke(); c.beginPath(); c.moveTo(15, 15); c.lineTo(20, 20); c.stroke(); },
    play(c) { c.beginPath(); c.moveTo(7, 4.5); c.lineTo(19, 12); c.lineTo(7, 19.5); c.closePath(); c.fill(); },
    fwd(c) { c.beginPath(); c.moveTo(3, 6); c.lineTo(12, 12); c.lineTo(3, 18); c.closePath(); c.fill(); c.beginPath(); c.moveTo(12, 6); c.lineTo(21, 12); c.lineTo(12, 18); c.closePath(); c.fill(); },
    back(c) { c.beginPath(); c.moveTo(14.5, 4.5); c.lineTo(7, 12); c.lineTo(14.5, 19.5); c.stroke(); },
    heart(c) { c.beginPath(); c.moveTo(12, 19.5); c.bezierCurveTo(4, 14, 3, 10.5, 4.2, 7.8); c.bezierCurveTo(5.6, 4.8, 9.8, 4.4, 12, 7.6); c.bezierCurveTo(14.2, 4.4, 18.4, 4.8, 19.8, 7.8); c.bezierCurveTo(21, 10.5, 20, 14, 12, 19.5); c.stroke(); },
    info(c) { c.beginPath(); c.arc(12, 12, 8.5, 0, 7); c.stroke(); c.beginPath(); c.moveTo(12, 11); c.lineTo(12, 16.5); c.stroke(); c.beginPath(); c.arc(12, 7.8, 1.1, 0, 7); c.fill(); },
    share(c) { c.beginPath(); c.moveTo(8.5, 9); c.lineTo(6, 9); c.lineTo(6, 20); c.lineTo(18, 20); c.lineTo(18, 9); c.lineTo(15.5, 9); c.moveTo(12, 14); c.lineTo(12, 3.5); c.moveTo(8.5, 7); c.lineTo(12, 3.5); c.lineTo(15.5, 7); c.stroke(); },
    map(c) { c.beginPath(); c.moveTo(3.5, 6.5); c.lineTo(9, 4.5); c.lineTo(15, 6.5); c.lineTo(20.5, 4.5); c.lineTo(20.5, 17.5); c.lineTo(15, 19.5); c.lineTo(9, 17.5); c.lineTo(3.5, 19.5); c.closePath(); c.moveTo(9, 4.5); c.lineTo(9, 17.5); c.moveTo(15, 6.5); c.lineTo(15, 19.5); c.stroke(); },
    locate(c) { c.beginPath(); c.moveTo(19.5, 4.5); c.lineTo(4.5, 11); c.lineTo(11.5, 12.5); c.lineTo(13, 19.5); c.closePath(); c.fill(); },
    mic(c) { c.beginPath(); c.roundRect(9, 3.5, 6, 11, 3); c.stroke(); c.beginPath(); c.moveTo(6, 11); c.bezierCurveTo(6, 18, 18, 18, 18, 11); c.moveTo(12, 17); c.lineTo(12, 20.5); c.stroke(); },
  };

  function drawCover(c, x, y, s, R, title, pal) {
    c.save(); c.beginPath(); c.roundRect(x, y, s, s, Math.max(3, s * 0.035)); c.clip();
    const [a, b, d] = pal, st = Math.floor(R() * 6);
    c.fillStyle = a; c.fillRect(x, y, s, s);
    if (st === 0) { // sun over hills
      c.fillStyle = b; c.beginPath(); c.arc(x + s * (0.35 + R() * 0.3), y + s * 0.52, s * 0.22, 0, 7); c.fill();
      for (let k = 0; k < 3; k++) { c.fillStyle = k === 2 ? d : k ? mixHex(a, d, 0.65) : mixHex(a, d, 0.35); c.beginPath(); c.moveTo(x, y + s);
        const base = 0.62 + k * 0.1; c.lineTo(x, y + s * (base + R() * 0.06)); for (let i = 1; i <= 4; i++) c.quadraticCurveTo(x + s * (i - 0.5) / 4, y + s * (base - 0.08 + R() * 0.1), x + s * i / 4, y + s * (base + R() * 0.05)); c.lineTo(x + s, y + s); c.fill(); }
    } else if (st === 1) { // oversized type
      c.fillStyle = b; c.font = `700 ${s * 0.5}px "Inter Tight"`; c.textBaseline = "alphabetic"; c.fillText(title.split(" ")[0], x - s * 0.06, y + s * 0.98);
      c.fillStyle = d; c.font = `600 ${s * 0.075}px "Inter Tight"`; c.fillText(title, x + s * 0.07, y + s * 0.14);
    } else if (st === 2) { // diagonal bands with a cut-out disc
      c.fillStyle = d; c.fillRect(x, y, s, s); c.save(); c.translate(x + s / 2, y + s / 2); c.rotate(-0.5);
      for (let i = -6; i < 6; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(-s, i * s * 0.12, s * 2, s * 0.06); }
      c.restore(); c.fillStyle = d; c.beginPath(); c.arc(x + s * 0.5, y + s * 0.5, s * 0.2, 0, 7); c.fill();
    } else if (st === 3) { // bauhaus tiles
      const n = 3, t = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const cx = x + i * t, cy = y + j * t, k = Math.floor(R() * 4), col = [a, b, d][Math.floor(R() * 3)];
        c.fillStyle = col === a ? d : col; c.beginPath();
        if (k === 0) { c.moveTo(cx, cy); c.arc(cx, cy, t, 0, Math.PI / 2); } else if (k === 1) c.arc(cx + t / 2, cy + t / 2, t * 0.42, 0, 7); else if (k === 2) { c.moveTo(cx, cy + t); c.arc(cx + t / 2, cy + t, t / 2, Math.PI, 0); } else c.rect(cx + t * 0.15, cy + t * 0.15, t * 0.7, t * 0.7);
        c.fill(); }
    } else if (st === 4) { // two-tone field with a small title
      const g = c.createLinearGradient(x, y, x, y + s); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, s, s);
      c.fillStyle = d; c.font = `600 ${s * 0.07}px "Inter Tight"`; c.fillText(title.toLowerCase(), x + s * 0.07, y + s * 0.92);
    } else { // rings
      c.fillStyle = d; c.fillRect(x, y, s, s); const cx = x + s * (0.3 + R() * 0.4), cy = y + s * (0.3 + R() * 0.4);
      for (let r = s * 0.9; r > 4; r -= s * 0.09) { c.strokeStyle = r % 2 > 1 ? b : a; c.lineWidth = s * 0.035; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); }
    }
    c.restore();
  }
  function mixHex(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; }
  const PALS = [["#e8563f", "#f4c95d", "#1d3b53"], ["#2b59c3", "#f2efe4", "#11172b"], ["#b8d8ba", "#3e5641", "#f1efe0"], ["#f2a7b8", "#6c2a4b", "#fbe3e8"], ["#ff7a1a", "#1b1b1b", "#f5f5f0"], ["#7fb7be", "#0f2d36", "#d3f3ee"], ["#e9c46a", "#264653", "#2a9d8f"], ["#d8e2dc", "#ff6b4a", "#1e1e24"], ["#1b4332", "#d8f3dc", "#95d5b2"], ["#f7ede2", "#e07a5f", "#3d405b"], ["#0b132b", "#5bc0be", "#e0fbfc"], ["#c1121f", "#fdf0d5", "#003049"]];
  const ALBUMS = [["Low Tide Hours", "Maren Holt"], ["Slow Signal", "The Ferrymen"], ["Kitchen Radio", "Ada Wren"], ["North Window", "Lisbet Aune"], ["Paper Boats", "Coastline"], ["Glasshouse", "Oskar Vale"], ["Second Summer", "Tove Brann"], ["Night Ferry", "Hollow Pines"], ["Field Notes", "Ines Mora"], ["Long Weekend", "The Linden Set"], ["Copper Light", "Saga Lind"], ["Afterglow FM", "Nils & Ruth"], ["Small Hours", "Fenna"], ["Quiet Engines", "Halden Quartet"], ["Blue Hour", "Mira Solberg"], ["Harbour Songs", "Kasper Dahl"], ["Weathervane", "June Atlas"], ["Open Water", "Sølvi"], ["Lantern", "The Arbours"], ["Midsommar", "Elin Norrby"], ["Static Bloom", "Pale Coast"], ["Late Trains", "Ola Berge"], ["Saltwater", "Wren & Fox"], ["Tall Grass", "Nora Lysne"]];

  DEMOS.push({
    id: ID, group: "Product UI", title: "Material that behaves like glass",
    idea: "Glass only on the controls, over living content: it bends and magnifies what's beneath at the rim, catches the light where your pointer is, and changes shape instead of switching state.",
    contexts: ["media player", "photo editor", "map toolbar", "camera controls", "video call controls"],
    refs: [{ name: "Apple Liquid Glass", url: "https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/" }, { name: "Apple Vision Pro (visionOS)", url: "https://www.apple.com/apple-vision-pro/" }],
    tech: "three.js, two passes: content into a mipmapped target, then an SDF glass composite (refraction, dispersion, rim light, smooth-union morphing, lens drops) with a glyph atlas",
    libs: ["three"],
    async mount(stage, api) {
      const THREE = await api.three();
      await Promise.race([Promise.all(["400", "450", "500", "550", "600", "650", "700"].map((w) => document.fonts.load(`${w} 16px "Inter Tight"`))), new Promise((r) => setTimeout(r, 2000))]).catch(() => {});
      const R = api.reduced;
      stage.innerHTML = `<div class="g-room"><div class="g-dev"><div class="g-scr"><canvas class="g-cv"></canvas><div class="g-hit"></div></div></div></div>
        <div class="g-seg" role="tablist" aria-label="Context"><i class="thumb"></i></div>`;
      const dev = stage.querySelector(".g-dev"), scr = stage.querySelector(".g-scr"), canvas = stage.querySelector(".g-cv"), hit = stage.querySelector(".g-hit");
      const sc = api.scroller("g-scroller"); scr.insertBefore(sc.el, hit); sc.el.style.cssText += ";z-index:1";
      const renderer = api.gl(new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" }));
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      const PR = Math.min(2, window.devicePixelRatio || 1);
      renderer.setPixelRatio(PR);
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.PlaneGeometry(2, 2);
      const disposables = [quad];
      const mkTex = (cv, filter = THREE.LinearFilter) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.minFilter = filter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = filter !== THREE.LinearFilter; t.anisotropy = 4; disposables.push(t); return t; };
      const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return mkTex(c); })();

      // ---------- materials ----------
      const uPhoto = { uRes: { value: new THREE.Vector2() }, uT: { value: 0 }, uExp: { value: 0 }, uWarm: { value: 0 }, uGrain: { value: 0 } };
      const mPhoto = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS_PHOTO, uniforms: uPhoto, depthTest: false });
      const uTex = { uRes: { value: new THREE.Vector2() }, tA: { value: blank }, tB: { value: blank }, tO1: { value: blank }, tO2: { value: blank }, uOff: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2(1, 1) }, uFade: { value: 0 }, uO1: { value: 0 }, uO2: { value: 0 }, uT: { value: 0 }, uMap: { value: 0 }, uDot: { value: new THREE.Vector2(-99, -99) }, uHead: { value: 0 } };
      const mTex = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS_TEX, uniforms: uTex, depthTest: false });
      const V4 = (n) => Array.from({ length: n }, () => new THREE.Vector4());
      const uG = {
        tC: { value: null }, tAt: { value: blank }, uRes: { value: new THREE.Vector2() }, uPR: { value: PR }, uLight: { value: new THREE.Vector2() },
        uLabel: { value: new THREE.Vector3(1, 1, 1) }, uLabel2: { value: new THREE.Vector3(.7, .7, .7) }, uAccent: { value: new THREE.Vector3(1, .2, .3) }, uTint: { value: new THREE.Vector4(1, 1, 1, .1) }, uFrost: { value: 1.6 }, uLightC: { value: 1 }, uAdapt: { value: 1 },
        uG: { value: V4(8) }, uGR: { value: new Array(8).fill(0) }, uNG: { value: 0 },
        uF: { value: V4(12) }, uFC: { value: V4(12) }, uFR: { value: new Array(12).fill(0) }, uNF: { value: 0 }, uAcc: { value: -1 },
        uL: { value: V4(2) }, uLP: { value: Array.from({ length: 2 }, () => new THREE.Vector2()) }, uNL: { value: 0 },
        uS: { value: V4(24) }, uSUV: { value: V4(24) }, uSF: { value: V4(24) }, uNS: { value: 0 },
      };
      const mGlass = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS_GLASS, uniforms: uG, depthTest: false });
      disposables.push(mPhoto, mTex, mGlass);
      const sceneC = new THREE.Scene(), meshC = new THREE.Mesh(quad, mPhoto); sceneC.add(meshC);
      const sceneG = new THREE.Scene(); sceneG.add(new THREE.Mesh(quad, mGlass));
      let rt = null, W = 0, H = 0;

      // ---------- glyph atlas ----------
      const AW = 1024, AH = 512, atlasCv = document.createElement("canvas"); atlasCv.width = AW * PR; atlasCv.height = AH * PR;
      const at = atlasCv.getContext("2d"); at.scale(PR, PR);
      const atlasMap = {}; let ax = 2, ay = 2, rowH = 0;
      const addSprite = (key, w, hh, draw) => {
        if (ax + w + 2 > AW) { ax = 2; ay += rowH + 2; rowH = 0; }
        at.save(); at.translate(ax, ay); draw(at, w, hh); at.restore();
        atlasMap[key] = { u0: ax / AW, v0: 1 - ay / AH, u1: (ax + w) / AW, v1: 1 - (ay + hh) / AH, w, h: hh };
        ax += w + 2; rowH = Math.max(rowH, hh);
      };
      const icon = (key, size = 24, lw = 1.9) => addSprite("i-" + key, size + 4, size + 4, (c) => { c.translate(2, 2); c.scale(size / 24, size / 24); c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; ICONS[key](c); });
      const label = (key, text, font, pad = 2) => { at.font = font; const w = Math.ceil(at.measureText(text).width) + pad * 2, fs = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]), hh = Math.ceil(fs * 1.4); addSprite("t-" + key, w, hh, (c) => { c.font = font; c.fillStyle = "#fff"; c.textBaseline = "middle"; c.fillText(text, pad, hh / 2 + 0.5); }); };
      for (const k of Object.keys(ICONS)) icon(k);
      icon("play", 20);
      [["Home", "Home"], ["New", "New"], ["Radio", "Radio"], ["Library", "Library"]].forEach(([k, t]) => label(k, t, "600 12px 'Inter Tight'"));
      label("song", "Low Tide Hours", "600 15px 'Inter Tight'"); label("artist", "Maren Holt", "500 13px 'Inter Tight'");
      ["Light", "Color", "Detail", "Explore", "Driving", "Transit"].forEach((t) => label(t, t, "600 14px 'Inter Tight'"));
      ["Exposure", "Warmth", "Grain"].forEach((t) => label(t, t, "600 14px 'Inter Tight'"));
      label("Live", "Live", "600 14px 'Inter Tight'"); label("searchmaps", "Search Maps", "500 16px 'Inter Tight'");
      addSprite("cover", 40, 40, (c) => drawCover(c, 0, 0, 40, rng(7), "Low Tide Hours", PALS[0]));
      const atlasTex = mkTex(atlasCv); uG.tAt.value = atlasTex;

      // ---------- frame state shared by contexts ----------
      const F = { glass: [], fills: [], lenses: [], sprites: [], acc: -1 };
      const pushG = (x, y, w, hh, r) => F.glass.push([x, y, w, hh, r]);
      const pushF = (x, y, w, hh, r, rgba) => F.fills.push([x, y, w, hh, r, rgba]);
      const pushL = (x, y, w, hh, r, k) => { if (k > 0.01) F.lenses.push([x, y, w, hh, r, k]); };
      const pushS = (key, x, y, a = 1, accent = 0, mode = 0, s = 1) => { if (a > 0.01 && atlasMap[key]) F.sprites.push([key, x, y, a, accent, mode, s]); };
      const light = { x: new Spr(0, 0.5, 1), y: new Spr(0, 0.5, 1), on: false, px: 0, py: 0 };
      light.x.eps = light.y.eps = 0.5;
      api.on(scr, "pointermove", (e) => { const b = scr.getBoundingClientRect(), s = b.width / W; light.on = true; light.px = (e.clientX - b.left) / s; light.py = (e.clientY - b.top) / s; lastInput = performance.now(); });
      api.on(scr, "pointerleave", () => { light.on = false; });
      let lastInput = -1e9;
      const idle = () => performance.now() - lastInput > 5000;

      // hit layer: real buttons laid over the glass
      const hitEls = new Map();
      const hitBtn = (key, labelText, onDown) => { let b = hitEls.get(key); if (!b) { b = document.createElement("button"); b.className = "g-h"; b.setAttribute("aria-label", labelText); hit.append(b); hitEls.set(key, b); b.addEventListener("pointerdown", (e) => { lastInput = performance.now(); onDown(e, b); }); b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onDown(e, b, true); } }); } return b; };
      const place = (b, x, y, w, hh) => { b.style.transform = `translate(${x - w / 2}px,${y - hh / 2}px)`; b.style.width = w + "px"; b.style.height = hh + "px"; };
      const drag = (b, move, up) => {
        const s = () => scr.getBoundingClientRect().width / W, o = (e) => { const r = scr.getBoundingClientRect(); return [(e.clientX - r.left) / s(), (e.clientY - r.top) / s()]; };
        const mv = (e) => { lastInput = performance.now(); move(...o(e)); }, u = (e) => { removeEventListener("pointermove", mv); removeEventListener("pointerup", u); up?.(...o(e)); };
        addEventListener("pointermove", mv, { signal: api.signal }); addEventListener("pointerup", u, { signal: api.signal });
      };

      // ======================= contexts =======================
      let ctx = null;
      const contexts = {};

      // ---------- media player: scrolling feed, tab bar that collapses, stretching selection ----------
      contexts.music = () => {
        const TABS = ["Home", "New", "Radio", "Library"], ICO = ["home", "grid", "radio", "library"];
        let tab = 0, collapsed = false, feedH = 0;
        const fA = document.createElement("canvas"), fB = document.createElement("canvas");
        let tA = null, tB = null, fade = new Spr(0, 0.32, 1); fade.eps = 0.002;
        const drawFeed = (cv, k) => {
          const pr = Math.min(PR, 8000 / (H * 2.6)); feedH = Math.round(H * 2.6);
          cv.width = Math.round(W * pr); cv.height = Math.round(feedH * pr);
          const c = cv.getContext("2d"); c.scale(pr, pr); c.fillStyle = "#0b0b0c"; c.fillRect(0, 0, W, feedH);
          const R2 = rng(31 + k * 101); let y = 34; const pad = 44;
          c.fillStyle = "#fff"; c.font = "700 34px 'Inter Tight'"; c.textBaseline = "alphabetic"; c.fillText(TABS[k], pad, y + 34); y += 70;
          const sections = [["Top picks for you", 4, "big"], ["Recently played", 5], ["Made for you", 4], ["New this week", 6], ["Because you liked Slow Signal", 5], ["Late night", 5], ["Pop shelf", 6]];
          let ai = k * 7;
          for (let si = 0; si < sections.length && y < feedH - 120; si++) {
            const [name, n] = sections[(si + k) % sections.length];
            c.fillStyle = "#fff"; c.font = "650 21px 'Inter Tight'"; c.fillText(name, pad, y + 22);
            c.fillStyle = "#8d8d93"; c.font = "500 15px 'Inter Tight'"; c.fillText("See all", W - pad - c.measureText("See all").width, y + 22); y += 38;
            const gap = 18, s = (W - pad * 2 - gap * (n - 1)) / n;
            for (let i = 0; i < n; i++) {
              const [t, a] = ALBUMS[ai++ % ALBUMS.length], x = pad + i * (s + gap);
              drawCover(c, x, y, s, R2, t, PALS[Math.floor(R2() * PALS.length)]);
              c.fillStyle = "#f2f2f4"; c.font = "550 14px 'Inter Tight'"; c.fillText(t, x, y + s + 20);
              c.fillStyle = "#8d8d93"; c.font = "450 13px 'Inter Tight'"; c.fillText(a, x, y + s + 38);
            }
            y += s + 66;
          }
        };
        const rebuild = () => {
          drawFeed(fA, tab); tA?.dispose(); tA = mkTex(fA, THREE.LinearMipmapLinearFilter); tB?.dispose(); tB = null;
          uTex.tA.value = tA; uTex.tB.value = tA; uTex.uFade.value = 0; fade.snap(0);
          uTex.uSize.value.set(W, feedH); sc.content.style.height = feedH + "px";
        };
        rebuild();
        sc.el.style.display = ""; sc.el.scrollTop = 0;
        meshC.material = mTex; uTex.uMap.value = 0;
        uG.uLabel.value.set(1, 1, 1); uG.uLabel2.value.set(.66, .66, .7); uG.uAccent.value.set(1, .2, .32); uG.uTint.value.set(.34, .34, .37, .16); uG.uFrost.value = 2.2; uG.uLightC.value = 1; uG.uAdapt.value = 1;

        // springs
        const barR = new Spr(0, 0.42, 0.82), miniY = new Spr(0, 0.5, 0.78), miniL = new Spr(0, 0.46, 0.84), miniR = new Spr(0, 0.42, 0.86), labA = new Spr(1, 0.25, 1);
        const eL = new Spr(0, 0.4, 0.8), eR = new Spr(0, 0.4, 0.8), lift = new Spr(0, 0.3, 0.75), dragX = new Spr(0, 0.18, 0.9);
        [barR, miniY, miniL, miniR, eL, eR, dragX].forEach((s) => (s.eps = 0.05)); labA.eps = lift.eps = 0.002;
        let dragging = false, first = true;
        const geo = () => {
          const groupW = Math.min(520, W - 80), barH = 62, gx = (W - groupW) / 2, by = H - 28 - barH / 2, barW = groupW - 72, tw = (barW - 12) / 4;
          return { groupW, barH, gx, by, barW, tw, tabX: (i) => gx + 6 + tw * (i + 0.5) };
        };
        const targets = (instant) => {
          const g = geo(), c = collapsed;
          barR.to(c ? g.gx + g.barH : g.gx + g.barW);
          miniY.to(c ? g.by : g.by - g.barH / 2 - 12 - 27);
          miniL.to(c ? g.gx + g.barH + 12 : g.gx); miniR.to(c ? g.gx + g.groupW - g.barH - 12 : g.gx + g.groupW);
          labA.to(c ? 0 : 1);
          if (instant) [barR, miniY, miniL, miniR, labA].forEach((s) => s.snap(s.t));
        };
        const select = (i, viaDrag) => {
          const g = geo(), x0 = g.gx + 6 + g.tw * i + 2, x1 = x0 + g.tw - 4;
          if (i > tab) { eR.cfg(0.26, 0.82); eL.cfg(0.44, 0.86); } else { eL.cfg(0.26, 0.82); eR.cfg(0.44, 0.86); }
          eL.to(x0); eR.to(x1);
          if (i !== tab) {
            if (!viaDrag) { lift.to(1); setTimeout(() => lift.to(0), R ? 0 : 280); }
            tab = i; drawFeed(fB, i); tB?.dispose(); tB = mkTex(fB, THREE.LinearMipmapLinearFilter); uTex.tB.value = tB; fade.snap(0).to(1);
            sc.el.scrollTop = 0; collapsed = false; targets();
          }
        };
        targets(true); { const g = geo(); eL.snap(g.gx + 8); eR.snap(g.gx + 6 + g.tw - 2); }
        let lastTop = 0;
        const onScroll = () => {
          const top = sc.el.scrollTop, d = top - lastTop; lastTop = top;
          if (d > 2 && top > 40 && !collapsed) { collapsed = true; targets(); } else if ((d < -6 || top < 10) && collapsed) { collapsed = false; targets(); }
        };
        sc.el.addEventListener("scroll", onScroll);
        // hit targets
        const tabHit = TABS.map((t, i) => hitBtn("tab" + i, t, (e, b, key) => {
          if (collapsed) { collapsed = false; targets(); return; }
          if (key) { select(i); return; }
          dragging = true; const g = geo(); dragX.snap(g.tabX(i)); lift.to(1);
          drag(b, (x) => { dragX.to(clamp(x, g.gx + 6 + g.tw / 2, g.gx + 6 + g.tw * 3.5)); const j = clamp(Math.floor((x - g.gx - 6) / g.tw), 0, 3); if (j !== tab) select(j, true); },
            () => { dragging = false; lift.to(0); const g2 = geo(); select(clamp(Math.floor((dragX.t - g2.gx - 6) / g2.tw), 0, 3), true); eL.to(g2.gx + 6 + g2.tw * tab + 2); eR.to(g2.gx + 6 + g2.tw * (tab + 1) - 2); });
        }));
        const searchHit = hitBtn("search", "Search", () => {});
        const miniHit = hitBtn("mini", "Now playing: Low Tide Hours", () => { collapsed = !collapsed; targets(); });
        let auto = 0, autoAt = performance.now() + 900, scrollS = new Spr(0, 0.9, 1); scrollS.eps = 0.5; let autoScroll = false;
        const script = [
          () => { select(1); return 2600; },
          () => { autoScroll = true; scrollS.snap(sc.el.scrollTop).to(Math.min(560, feedH - H)); return 2800; },
          () => { autoScroll = true; scrollS.snap(sc.el.scrollTop).to(0); return 2400; },
          () => { select(3); return 2200; },
          () => { select(2); return 2400; },
          () => { select(0); return 2600; },
        ];
        return {
          resize() { rebuild(); targets(true); const g = geo(); eL.snap(g.gx + 6 + g.tw * tab + 2); eR.snap(eL.x + g.tw - 4); },
          frame(dt, t) {
            if (idle() && performance.now() > autoAt) { autoAt = performance.now() + script[auto++ % script.length](); }
            if (autoScroll) { scrollS.step(dt, R); sc.el.scrollTop = scrollS.x; if (scrollS.x === scrollS.t) autoScroll = false; }
            if (!idle()) autoScroll = false;
            for (const s of [barR, miniY, miniL, miniR, labA, eL, eR, lift, dragX, fade]) s.step(dt, R);
            uTex.uFade.value = fade.x; if (fade.x === 1 && tB) { uTex.tA.value = tB; uTex.tB.value = tB; const o = tA; tA = tB; tB = null; fade.snap(0); uTex.uFade.value = 0; o?.dispose(); }
            uTex.uOff.value.set(0, sc.el.scrollTop); uTex.uRes.value.set(W, H);
            const g = geo(), r = g.barH / 2;
            // tab bar (left edge fixed, right edge springs toward a pill), search circle, mini player
            const bw = barR.x - g.gx; pushG(g.gx + bw / 2, g.by, bw / 2, r, r);
            pushG(g.gx + g.groupW - r, g.by, r, r, r);
            const mh = mix(27, 27, 0), mw = (miniR.x - miniL.x) / 2; pushG((miniL.x + miniR.x) / 2, miniY.x, mw, mh, mh);
            // selection: a tinted capsule at rest, a magnifying drop while it travels or is dragged
            const k = lift.x, selA = 1 - k, ix = dragging ? dragX.x : (eL.x + eR.x) / 2, iw = dragging ? g.tw / 2 - 2 : (eR.x - eL.x) / 2;
            const vis = 1 - clamp((1 - labA.x) * 2, 0, 1);
            F.acc = F.fills.length; pushF(ix, g.by, iw, r - 4, r - 4, [1, 1, 1, 0.13 * selA * vis]);
            pushL(ix, g.by, iw + 14 * k, (r - 4) + 9 * k, r - 4 + 9 * k, k * vis);
            // glyphs
            TABS.forEach((tn, i) => {
              const active = i === tab, cx = active ? mix(g.gx + r, g.tabX(i), labA.x) : g.tabX(i), a = active ? 1 : labA.x;
              pushS("i-" + ICO[i], cx, mix(g.by, g.by - 8, labA.x), a, 1);
              pushS("t-" + tn, cx, g.by + 15, labA.x, 1);
              place(tabHit[i], g.tabX(i), g.by, g.tw, g.barH); tabHit[i].style.display = collapsed && !active ? "none" : "";
              if (collapsed && active) place(tabHit[i], g.gx + r, g.by, g.barH, g.barH);
            });
            pushS("i-search", g.gx + g.groupW - r, g.by); place(searchHit, g.gx + g.groupW - r, g.by, g.barH, g.barH);
            const ml = miniL.x, mr = miniR.x, my = miniY.x;
            pushS("cover", ml + 10 + 20, my, 1, 0, 3);
            pushS("t-song", ml + 62 + atlasMap["t-song"].w / 2, my - 9 * labA.x, 1);
            pushS("t-artist", ml + 62 + atlasMap["t-artist"].w / 2, my + 10, labA.x, 0, 1);
            pushS("i-play", mr - 64, my); pushS("i-fwd", mr - 28, my);
            place(miniHit, (ml + mr) / 2, my, mr - ml, 54);
          },
          dispose() { sc.el.removeEventListener("scroll", onScroll); tA?.dispose(); tB?.dispose(); sc.el.style.display = "none"; },
        };
      };

      // ---------- photo editor: slider, toggle and segmented control over a living photo ----------
      contexts.photo = () => {
        sc.el.style.display = "none"; meshC.material = mPhoto;
        uG.uLabel.value.set(1, 1, 1); uG.uLabel2.value.set(.8, .8, .82); uG.uAccent.value.set(1, .84, .04); uG.uTint.value.set(.1, .1, .14, .16); uG.uFrost.value = 2.4; uG.uLightC.value = 1.05; uG.uAdapt.value = 1;
        const SEG = ["Light", "Color", "Detail"], SL = ["Exposure", "Warmth", "Grain"], vals = [0.25, 0.3, 0.15], ranges = [[-1, 1], [-1, 1], [0, 1]];
        let seg = 0, live = true, liveT = 0, frozen = 0;
        const eL = new Spr(0, 0.4, 0.8), eR = new Spr(0, 0.4, 0.8), lift = new Spr(0, 0.3, 0.75);
        const val = new Spr(vals[0], 0.35, 0.86), thumbLift = new Spr(0, 0.22, 0.78), knob = new Spr(1, 0.34, 0.8), knobLift = new Spr(0, 0.2, 0.8), slA = [new Spr(1, .25, 1), new Spr(0, .25, 1), new Spr(0, .25, 1)];
        [eL, eR].forEach((s) => (s.eps = 0.05)); [val, thumbLift, knob, knobLift, lift, ...slA].forEach((s) => (s.eps = 0.0015));
        const valueEl = document.createElement("div"); valueEl.className = "g-val"; hit.append(valueEl);
        const geo = () => {
          const segW = 330, segH = 50, by = H - 28 - segH / 2, togW = 150, gap = 12, rowW = segW + gap + togW, rx = (W - rowW) / 2;
          const sw = 452, sh = 58, sy = by - segH / 2 - 14 - sh / 2;
          return { segW, segH, by, sx: rx + segW / 2, togX: rx + segW + gap + togW / 2, togW, segL: rx, tw: (segW - 8) / 3, sw, sh, sy, slX: W / 2, trackL: W / 2 - sw / 2 + 116, trackR: W / 2 + sw / 2 - 74 };
        };
        const segSel = (i) => {
          const g = geo(), x0 = g.segL + 4 + g.tw * i, x1 = x0 + g.tw;
          if (i > seg) { eR.cfg(0.26, 0.82); eL.cfg(0.44, 0.86); } else { eL.cfg(0.26, 0.82); eR.cfg(0.44, 0.86); }
          eL.to(x0); eR.to(x1); if (i !== seg) { lift.to(1); setTimeout(() => lift.to(0), R ? 0 : 300); }
          slA.forEach((s, j) => s.to(j === i ? 1 : 0)); seg = i; val.to(vals[i]);
        };
        { const g = geo(); eL.snap(g.segL + 4); eR.snap(g.segL + 4 + g.tw); }
        const segHit = SEG.map((s, i) => hitBtn("seg" + i, s, () => segSel(i)));
        const norm = (v) => { const [a, b] = ranges[seg]; return (v - a) / (b - a); };
        const setFromX = (x) => { const g = geo(), [a, b] = ranges[seg]; const v = mix(a, b, clamp((x - g.trackL) / (g.trackR - g.trackL), 0, 1)); vals[seg] = Math.round(v * 100) / 100; val.to(vals[seg]); };
        const slHit = hitBtn("slider", "Adjust value", (e, b, key) => { if (key) return; thumbLift.to(1); const g = geo(); const r = scr.getBoundingClientRect(); setFromX((e.clientX - r.left) / (r.width / W)); drag(b, (x) => setFromX(x), () => thumbLift.to(0)); });
        slHit.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 0.05 : e.key === "ArrowLeft" ? -0.05 : 0; if (d) { const [a, b2] = ranges[seg]; vals[seg] = clamp(vals[seg] + d, a, b2); val.to(vals[seg]); } });
        slHit.setAttribute("role", "slider");
        const toggle = () => { live = !live; knob.to(live ? 1 : 0); knobLift.to(1); setTimeout(() => knobLift.to(0), R ? 0 : 320); togHit.setAttribute("aria-checked", String(live)); };
        const togHit = hitBtn("toggle", "Live photo", toggle);
        togHit.setAttribute("role", "switch"); togHit.setAttribute("aria-checked", "true");
        const backHit = hitBtn("back", "Back", () => {}), actHit = hitBtn("acts", "Favourite, info, share", () => {});
        let auto = 0, autoAt = performance.now() + 700;
        const glide = (to, ms) => { thumbLift.to(1); vals[seg] = to; val.to(to); setTimeout(() => thumbLift.to(0), R ? 0 : ms); };
        const script = [() => { glide(0.85, 900); return 2000; }, () => { glide(-0.35, 900); return 2000; }, () => { segSel(1); return 1500; }, () => { glide(-0.6, 900); return 2000; }, () => { toggle(); return 2200; }, () => { toggle(); return 1500; }, () => { segSel(2); return 1500; }, () => { glide(0.7, 800); return 2000; }, () => { segSel(0); return 1400; }, () => { glide(0.25, 800); return 2000; }];
        return {
          resize() { const g = geo(); eL.snap(g.segL + 4 + g.tw * seg); eR.snap(eL.x + g.tw); },
          frame(dt, t) {
            if (idle() && performance.now() > autoAt) autoAt = performance.now() + script[auto++ % script.length]();
            for (const s of [eL, eR, lift, val, thumbLift, knob, knobLift, ...slA]) s.step(dt, R);
            if (live && !R) liveT += dt; uPhoto.uT.value = liveT; uPhoto.uRes.value.set(W, H);
            uPhoto.uExp.value = vals[0] * 0.9 * (seg === 0 ? 1 : 1); uPhoto.uWarm.value = vals[1]; uPhoto.uGrain.value = vals[2];
            if (seg === 0) uPhoto.uExp.value = val.x * 0.9; else if (seg === 1) uPhoto.uWarm.value = val.x; else uPhoto.uGrain.value = val.x;
            const g = geo(), r = g.segH / 2;
            // segmented control
            pushG(g.sx, g.by, g.segW / 2, r, r);
            const k = lift.x; F.acc = F.fills.length;
            pushF((eL.x + eR.x) / 2, g.by, (eR.x - eL.x) / 2, r - 4, r - 4, [1, 1, 1, 0.16 * (1 - k)]);
            pushL((eL.x + eR.x) / 2, g.by, (eR.x - eL.x) / 2 + 10 * k, r - 4 + 7 * k, r - 4 + 7 * k, k);
            SEG.forEach((s, i) => { const cx = g.segL + 4 + g.tw * (i + 0.5); pushS("t-" + s, cx, g.by, 1, 1); place(segHit[i], cx, g.by, g.tw, g.segH); segHit[i].setAttribute("aria-selected", String(i === seg)); });
            // toggle on its own glass
            pushG(g.togX, g.by, g.togW / 2, r, r);
            pushS("t-Live", g.togX - g.togW / 2 + 22 + atlasMap["t-Live"].w / 2, g.by, 1);
            const tx = g.togX + g.togW / 2 - 14 - 32, kx = tx - 13 + 26 * knob.x, kl = knobLift.x;
            pushF(tx, g.by, 32, 14, 14, live ? [0.2, 0.78, 0.35, 1] : [1, 1, 1, 0.2]);
            pushF(kx, g.by, 19 * (1 - kl) + 0.01, 12, 12, [1, 1, 1, 1 - kl]);
            pushL(kx, g.by, 19 + 8 * kl, 12 + 7 * kl, 12 + 7 * kl, kl);
            place(togHit, g.togX, g.by, g.togW, g.segH);
            // slider panel
            pushG(g.slX, g.sy, g.sw / 2, g.sh / 2, g.sh / 2);
            SL.forEach((s, i) => pushS("t-" + s, g.slX - g.sw / 2 + 24 + atlasMap["t-" + s].w / 2, g.sy, slA[i].x));
            const [a0, b0] = ranges[seg], zero = (0 - a0) / (b0 - a0), nv = clamp((val.x - a0) / (b0 - a0), 0, 1), x0 = mix(g.trackL, g.trackR, zero), xv = mix(g.trackL, g.trackR, nv);
            pushF((g.trackL + g.trackR) / 2, g.sy, (g.trackR - g.trackL) / 2, 2.5, 2.5, [1, 1, 1, 0.22]);
            pushF((x0 + xv) / 2, g.sy, Math.abs(xv - x0) / 2 + 0.01, 2.5, 2.5, [1, 1, 1, 0.95]);
            for (let i = 0; i <= 8; i++) { const x = mix(g.trackL, g.trackR, i / 8); if (Math.abs(i / 8 - zero) < 0.01) pushF(x, g.sy + 11, 0.75, 3, 0.75, [1, 1, 1, 0.6]); }
            const tl = thumbLift.x;
            pushF(xv, g.sy, 19 * (1 - tl) + 0.01, 12 * (1 - tl) + 0.01, 12, [1, 1, 1, 1 - tl]);
            pushL(xv, g.sy, 19 + 13 * tl, 12 + 10 * tl, 12 + 10 * tl, tl);
            place(slHit, (g.trackL + g.trackR) / 2, g.sy, g.trackR - g.trackL + 40, g.sh);
            const shown = seg === 2 ? Math.round(val.x * 100) : (val.x >= 0 ? "+" : "−") + Math.abs(val.x).toFixed(2);
            valueEl.textContent = shown; valueEl.style.transform = `translate(${g.slX + g.sw / 2 - 26}px,${g.sy}px) translate(-100%,-50%)`;
            slHit.setAttribute("aria-valuenow", String(vals[seg])); slHit.setAttribute("aria-label", SL[seg]);
            // top bar: back circle and an action capsule
            pushG(48, 50, 22, 22, 22); pushS("i-back", 47, 50); place(backHit, 48, 50, 44, 44);
            pushG(W - 26 - 66, 50, 66, 22, 22); ["heart", "info", "share"].forEach((ic, i) => pushS("i-" + ic, W - 26 - 132 + 24 + i * 42, 50));
            place(actHit, W - 26 - 66, 50, 132, 44);
          },
          dispose() { valueEl.remove(); },
        };
      };

      // ---------- map: light glass, segmented modes, vertical toolbar, search ----------
      contexts.map = () => {
        sc.el.style.display = "none"; meshC.material = mTex; uTex.uMap.value = 1;
        uG.uLabel.value.set(.11, .11, .13); uG.uLabel2.value.set(.42, .42, .46); uG.uAccent.value.set(.04, .45, 1); uG.uTint.value.set(.97, .97, .97, .3); uG.uFrost.value = 2.6; uG.uLightC.value = .85; uG.uAdapt.value = 0;
        const MW = Math.round(W * 1.6), MH = Math.round(H * 1.6);
        const mapCv = document.createElement("canvas"), o1 = document.createElement("canvas"), o2 = document.createElement("canvas");
        const pr = Math.min(PR, 4096 / MW);
        const routes = drawMap(mapCv, o1, o2, MW, MH, pr);
        const tMap = mkTex(mapCv, THREE.LinearMipmapLinearFilter), tO1 = mkTex(o1), tO2 = mkTex(o2);
        Object.assign(uTex.tA, { value: tMap }); uTex.tB.value = tMap; uTex.tO1.value = tO1; uTex.tO2.value = tO2; uTex.uSize.value.set(MW, MH); uTex.uFade.value = 0;
        const pan = { x: new Spr((MW - W) * 0.45, 1.2, 1), y: new Spr((MH - H) * 0.4, 1.2, 1) }; pan.x.eps = pan.y.eps = 0.3;
        const SEG = ["Explore", "Driving", "Transit"]; let seg = 0;
        const eL = new Spr(0, 0.4, 0.8), eR = new Spr(0, 0.4, 0.8), lift = new Spr(0, 0.3, 0.75), o1A = new Spr(0, .4, 1), o2A = new Spr(0, .4, 1);
        [eL, eR].forEach((s) => (s.eps = 0.05)); [lift, o1A, o2A].forEach((s) => (s.eps = 0.002));
        const geo = () => { const segW = 330, segH = 46; return { segW, segH, sx: W / 2, sy: 30 + segH / 2, segL: W / 2 - segW / 2, tw: (segW - 8) / 3 }; };
        const segSel = (i) => {
          const g = geo(), x0 = g.segL + 4 + g.tw * i;
          if (i > seg) { eR.cfg(0.26, 0.82); eL.cfg(0.44, 0.86); } else { eL.cfg(0.26, 0.82); eR.cfg(0.44, 0.86); }
          eL.to(x0); eR.to(x0 + g.tw); if (i !== seg) { lift.to(1); setTimeout(() => lift.to(0), R ? 0 : 300); }
          seg = i; o1A.to(i === 1 ? 1 : 0); o2A.to(i === 2 ? 1 : 0);
        };
        { const g = geo(); eL.snap(g.segL + 4); eR.snap(g.segL + 4 + g.tw); }
        const segHit = SEG.map((s, i) => hitBtn("mseg" + i, s, () => segSel(i)));
        const modeHit = hitBtn("mode", "Map style", () => segSel((seg + 1) % 3)), locHit = hitBtn("loc", "Show my location", () => { follow = true; }), searchHit = hitBtn("msearch", "Search Maps", () => {});
        let follow = true, dragging = false;
        const panHit = hitBtn("pan", "Map", (e, b, key) => {
          if (key) return; follow = false; dragging = true; const sx = e.clientX, sy = e.clientY, px = pan.x.t, py = pan.y.t, s = () => scr.getBoundingClientRect().width / W;
          const mv = (ev) => { lastInput = performance.now(); pan.x.to(clamp(px - (ev.clientX - sx) / s(), 0, MW - W)); pan.y.to(clamp(py - (ev.clientY - sy) / s(), 0, MH - H)); pan.x.snap(pan.x.t); pan.y.snap(pan.y.t); };
          const up = () => { dragging = false; removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
          addEventListener("pointermove", mv, { signal: api.signal }); addEventListener("pointerup", up, { signal: api.signal });
        });
        panHit.classList.add("pan"); panHit.style.cursor = "grab";
        let auto = 0, autoAt = performance.now() + 900, s = 0.12;
        const script = [() => { segSel(1); return 2600; }, () => { segSel(2); return 2600; }, () => { segSel(0); return 3000; }];
        return {
          resize() {},
          frame(dt, t) {
            if (idle() && performance.now() > autoAt) autoAt = performance.now() + script[auto++ % script.length]();
            for (const q of [eL, eR, lift, o1A, o2A]) q.step(dt, R);
            s = (s + dt * 0.018) % 1;
            const dp = routes.at(s), dp2 = routes.at((s + 0.002) % 1);
            if (follow && !dragging) { pan.x.to(clamp(dp.x - W * 0.42, 0, MW - W)); pan.y.to(clamp(dp.y - H * 0.55, 0, MH - H)); }
            pan.x.step(dt, R); pan.y.step(dt, R);
            uTex.uOff.value.set(pan.x.x, pan.y.x); uTex.uRes.value.set(W, H); uTex.uT.value = t; uTex.uO1.value = o1A.x; uTex.uO2.value = o2A.x;
            uTex.uDot.value.set(dp.x - pan.x.x, dp.y - pan.y.x); uTex.uHead.value = Math.atan2(dp2.x - dp.x, -(dp2.y - dp.y));
            const g = geo(), r = g.segH / 2, k = lift.x;
            pushG(g.sx, g.sy, g.segW / 2, r, r); F.acc = F.fills.length;
            pushF((eL.x + eR.x) / 2, g.sy, (eR.x - eL.x) / 2, r - 4, r - 4, [1, 1, 1, 0.92 * (1 - k)]);
            pushL((eL.x + eR.x) / 2, g.sy, (eR.x - eL.x) / 2 + 10 * k, r - 4 + 7 * k, r - 4 + 7 * k, k);
            SEG.forEach((sn, i) => { const cx = g.segL + 4 + g.tw * (i + 0.5); pushS("t-" + sn, cx, g.sy, 1, 1); place(segHit[i], cx, g.sy, g.tw, g.segH); });
            // vertical toolbar
            const tx = W - 28 - 25; pushG(tx, 30 + 50, 25, 50, 25); pushS("i-map", tx, 30 + 25); pushF(tx, 30 + 50, 14, .5, 0, [0, 0, 0, .12]); pushS("i-locate", tx, 30 + 75, 1, 0, 0); place(modeHit, tx, 55, 50, 50); place(locHit, tx, 105, 50, 50);
            // search capsule
            const sw = Math.min(380, W * 0.4), sy = H - 28 - 27, sxx = 28 + sw / 2;
            pushG(sxx, sy, sw / 2, 27, 27); pushS("i-search", 28 + 30, sy, 1, 0, 1); pushS("t-searchmaps", 28 + 50 + atlasMap["t-searchmaps"].w / 2, sy, 1, 0, 1); pushS("i-mic", 28 + sw - 30, sy, 1, 0, 1);
            place(searchHit, sxx, sy, sw, 54);
            place(panHit, W / 2, H / 2, W, H);
          },
          dispose() { tMap.dispose(); tO1.dispose(); tO2.dispose(); uTex.uMap.value = 0; uTex.uO1.value = uTex.uO2.value = 0; uTex.uDot.value.set(-99, -99); },
        };
      };

      // ---------- map drawing (procedural city on a harbour) ----------
      function drawMap(cv, o1, o2, w, hh, pr) {
        cv.width = Math.round(w * pr); cv.height = Math.round(hh * pr); o1.width = o2.width = Math.round(w * pr * 0.5); o1.height = o2.height = Math.round(hh * pr * 0.5);
        const c = cv.getContext("2d"); c.scale(pr, pr); const R2 = rng(4242);
        c.fillStyle = "#f4f2ed"; c.fillRect(0, 0, w, hh);
        const water = new Path2D(); water.moveTo(0, hh * 0.62); water.bezierCurveTo(w * 0.18, hh * 0.58, w * 0.3, hh * 0.72, w * 0.42, hh * 0.78); water.bezierCurveTo(w * 0.55, hh * 0.84, w * 0.7, hh * 0.8, w * 0.84, hh * 0.92); water.lineTo(w, hh); water.lineTo(0, hh); water.closePath();
        const river = (ctx2, width) => { ctx2.beginPath(); ctx2.moveTo(w * 0.47, hh * 0.79); ctx2.bezierCurveTo(w * 0.5, hh * 0.6, w * 0.66, hh * 0.45, w * 0.72, hh * 0.28); ctx2.bezierCurveTo(w * 0.76, hh * 0.16, w * 0.86, hh * 0.08, w * 1.02, hh * 0.04); ctx2.lineWidth = width; ctx2.stroke(); };
        // parks
        c.fillStyle = "#cfe8c2";
        for (const [px, py, pw, ph] of [[0.16, 0.18, 0.14, 0.11], [0.56, 0.12, 0.09, 0.16], [0.82, 0.5, 0.12, 0.1], [0.3, 0.44, 0.07, 0.06]]) { c.beginPath(); c.roundRect(w * px, hh * py, w * pw, hh * ph, 28); c.fill(); }
        // two street grids at different angles
        const grid = (ang, sp, clip, majorEvery) => {
          c.save(); c.clip(clip); c.translate(w / 2, hh / 2); c.rotate(ang);
          const ext = Math.hypot(w, hh);
          for (let x = -ext; x < ext; x += sp) for (let y = -ext; y < ext; y += sp) {
            if (R2() < 0.1) continue; c.fillStyle = R2() < 0.5 ? "#e8e3da" : "#e4dfd5";
            const n = 1 + Math.floor(R2() * 3), bw = (sp - 12) / n; for (let i = 0; i < n; i++) c.fillRect(x + 6 + i * bw + 1, y + 6 + R2() * 3, bw - 2.5, sp - 13 - R2() * 6);
          }
          let i = 0; for (let x = -ext; x < ext; x += sp, i++) { const maj = i % majorEvery === 0; c.strokeStyle = "#e0d9cc"; c.lineWidth = maj ? 9 : 6; c.beginPath(); c.moveTo(x, -ext); c.lineTo(x, ext); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = maj ? 7 : 4; c.stroke(); }
          i = 0; for (let y = -ext; y < ext; y += sp, i++) { const maj = i % majorEvery === 0; c.strokeStyle = "#e0d9cc"; c.lineWidth = maj ? 9 : 6; c.beginPath(); c.moveTo(-ext, y); c.lineTo(ext, y); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = maj ? 7 : 4; c.stroke(); }
          c.restore();
        };
        const west = new Path2D(); west.moveTo(0, 0); west.lineTo(w * 0.55, 0); west.lineTo(w * 0.4, hh); west.lineTo(0, hh); west.closePath();
        const east = new Path2D(); east.moveTo(w * 0.55, 0); east.lineTo(w, 0); east.lineTo(w, hh); east.lineTo(w * 0.4, hh); east.closePath();
        grid(0.21, 54, west, 4); grid(-0.42, 48, east, 3);
        // parks again on top of the grid (they interrupt streets), with paths
        c.fillStyle = "#cbe6bd";
        for (const [px, py, pw, ph] of [[0.16, 0.18, 0.14, 0.11], [0.56, 0.12, 0.09, 0.16], [0.82, 0.5, 0.12, 0.1], [0.3, 0.44, 0.07, 0.06]]) { c.beginPath(); c.roundRect(w * px, hh * py, w * pw, hh * ph, 28); c.fill(); }
        // arterials and a ring road
        const art = [
          [[0, 0.3], [0.3, 0.26], [0.6, 0.38], [1, 0.33]],
          [[0.22, 0], [0.26, 0.3], [0.2, 0.55], [0.3, 0.7]],
          [[0.62, 0], [0.6, 0.3], [0.78, 0.6], [0.9, 1]],
          [[0, 0.5], [0.35, 0.52], [0.62, 0.62], [1, 0.7]],
        ];
        const bez = (p, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
        const strokeBez = (ctx2, p, sx, sy) => { ctx2.beginPath(); ctx2.moveTo(p[0][0] * sx, p[0][1] * sy); ctx2.bezierCurveTo(p[1][0] * sx, p[1][1] * sy, p[2][0] * sx, p[2][1] * sy, p[3][0] * sx, p[3][1] * sy); ctx2.stroke(); };
        art.forEach((p, i) => { const hw = i === 3; c.strokeStyle = hw ? "#e6b85c" : "#ddd2bf"; c.lineWidth = hw ? 17 : 14; strokeBez(c, p, w, hh); c.strokeStyle = hw ? "#f9d985" : "#fff"; c.lineWidth = hw ? 13 : 10; strokeBez(c, p, w, hh); });
        // water over everything, then bridges
        c.fillStyle = "#a9d2f3"; c.fill(water); c.strokeStyle = "#a9d2f3"; c.lineCap = "round"; river(c, 46);
        c.lineCap = "butt";
        for (const [i, t0, t1] of [[0, 0.6, 0.78], [3, 0.42, 0.62], [2, 0.38, 0.6]]) { const p = art[i]; c.save(); c.beginPath(); for (let k = 0; k <= 30; k++) { const [x, y] = bez(p, t0 + (t1 - t0) * k / 30); k ? c.lineTo(x * w, y * hh) : c.moveTo(x * w, y * hh); } c.strokeStyle = i === 3 ? "#e6b85c" : "#cfc4b1"; c.lineWidth = i === 3 ? 18 : 15; c.stroke(); c.strokeStyle = i === 3 ? "#f9d985" : "#fff"; c.lineWidth = i === 3 ? 13 : 10; c.stroke(); c.restore(); }
        // labels
        const halo = (t, x, y, font, col, ang = 0, track = 0) => { c.save(); c.translate(x, y); c.rotate(ang); c.font = font; c.letterSpacing = track + "px"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 3.5; c.strokeStyle = "rgba(255,255,255,.9)"; c.strokeText(t, 0, 0); c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };
        halo("OLD TOWN", w * 0.2, hh * 0.38, "600 13px 'Inter Tight'", "#8a8377", 0, 2.4);
        halo("NORTHSIDE", w * 0.42, hh * 0.1, "600 13px 'Inter Tight'", "#8a8377", 0, 2.4);
        halo("DOCKLANDS", w * 0.74, hh * 0.72, "600 13px 'Inter Tight'", "#8a8377", 0, 2.4);
        halo("Inner Harbour", w * 0.24, hh * 0.78, "500 15px 'Inter Tight'", "#4a83b8", 0, 0.5);
        halo("Linden Park", w * 0.23, hh * 0.235, "600 13px 'Inter Tight'", "#4f8a45");
        halo("Kalk River", w * 0.64, hh * 0.47, "500 13px 'Inter Tight'", "#4a83b8", -0.95);
        art.forEach((p, i) => { const name = ["Strand Road", "Mill Street", "Quay Avenue", "E20"][i], [x, y] = bez(p, 0.3), [x2, y2] = bez(p, 0.31); let a = Math.atan2((y2 - y) * hh, (x2 - x) * w); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; if (i === 3) { c.save(); c.fillStyle = "#e6b85c"; c.beginPath(); c.roundRect(x * w - 18, y * hh - 10, 36, 20, 5); c.fill(); c.fillStyle = "#fff"; c.font = "700 12px 'Inter Tight'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, x * w, y * hh + 0.5); c.restore(); } else halo(name, x * w, y * hh, "500 12px 'Inter Tight'", "#5d574d", a); });
        const pois = [[0.34, 0.31, "#f39a3d", "Tide & Co. coffee"], [0.47, 0.22, "#e2577a", "Halle market"], [0.66, 0.36, "#3c8be0", "Central station"], [0.13, 0.48, "#9b6ad6", "City museum"], [0.82, 0.42, "#3fa66b", "Docks gardens"], [0.4, 0.56, "#f39a3d", "Bakery Nord"]];
        for (const [px, py, col, name] of pois) { const x = px * w, y = py * hh; c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.arc(x, y + 1.5, 12, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); c.save(); c.textAlign = "left"; c.font = "600 13px 'Inter Tight'"; c.lineWidth = 3.5; c.strokeStyle = "#fff"; c.textBaseline = "middle"; c.strokeText(name, x + 17, y); c.fillStyle = col === "#3fa66b" ? "#3b7f4e" : "#3a3833"; c.fillText(name, x + 17, y); c.restore(); }
        // overlays: traffic (Driving) and transit lines (Transit), half resolution
        const c1 = o1.getContext("2d"); c1.scale(pr * 0.5, pr * 0.5); c1.lineCap = "round";
        art.forEach((p, i) => { for (let k = 0; k < 12; k++) { const t0 = k / 12, t1 = (k + 1) / 12, v = R2(); c1.strokeStyle = v < 0.55 ? "#3cb95a" : v < 0.85 ? "#f2a33a" : "#e0473c"; c1.lineWidth = i === 3 ? 8 : 6; c1.beginPath(); for (let j = 0; j <= 8; j++) { const [x, y] = bez(p, t0 + (t1 - t0) * j / 8); j ? c1.lineTo(x * w, y * hh) : c1.moveTo(x * w, y * hh); } c1.stroke(); } });
        const c2 = o2.getContext("2d"); c2.scale(pr * 0.5, pr * 0.5); c2.lineCap = c2.lineJoin = "round";
        const lines = [["#e5433d", [[0.02, 0.2], [0.3, 0.32], [0.66, 0.36], [0.98, 0.58]]], ["#2f7fe0", [[0.12, 0.95], [0.4, 0.5], [0.66, 0.36], [0.7, 0.02]]], ["#16a085", [[0.05, 0.6], [0.34, 0.31], [0.47, 0.22], [0.9, 0.12]]]];
        for (const [col, pts] of lines) { c2.strokeStyle = "#fff"; c2.lineWidth = 11; c2.beginPath(); pts.forEach(([x, y], i) => (i ? c2.lineTo(x * w, y * hh) : c2.moveTo(x * w, y * hh))); c2.stroke(); c2.strokeStyle = col; c2.lineWidth = 7; c2.stroke(); for (const [x, y] of pts) { c2.fillStyle = "#fff"; c2.strokeStyle = "#333"; c2.lineWidth = 2.5; c2.beginPath(); c2.arc(x * w, y * hh, 6, 0, 7); c2.fill(); c2.stroke(); } }
        // the route the blue dot drives along: arterial 0 then 2
        const route = (s) => { const p = s < 0.5 ? art[0] : art[2], t = s < 0.5 ? 0.15 + s * 1.3 : 0.05 + (s - 0.5) * 1.1; const [x, y] = bez(p, clamp(t, 0, 1)); return { x: x * w, y: y * hh }; };
        return { at: route };
      }

      // ======================= frame + resize =======================
      const size = () => {
        const { w, h: hh } = api.size(), aw = w - 96, ah = hh - 120;
        let sw = Math.min(aw, ah * 1.43), sh = sw / 1.43; if (sh > ah) { sh = ah; sw = sh * 1.43; }
        W = Math.round(sw); H = Math.round(sh);
        scr.style.width = W + "px"; scr.style.height = H + "px";
        renderer.setSize(W, H, false); canvas.style.width = W + "px"; canvas.style.height = H + "px";
        rt?.dispose(); rt = new THREE.WebGLRenderTarget(W * PR, H * PR, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false });
        rt.texture.colorSpace = THREE.NoColorSpace; uG.tC.value = rt.texture;
        uG.uRes.value.set(W, H); uPhoto.uRes.value.set(W, H); uTex.uRes.value.set(W, H);
        sc.el.style.width = W + "px"; sc.el.style.height = H + "px";
      };
      size();
      let rz = 0; api.onResize(() => { clearTimeout(rz); rz = setTimeout(() => { const ow = W, oh = H; size(); if (ow !== W || oh !== H) { const k = cur; cur = null; go(k, true); } }, 120); });
      api.onDispose(() => { clearTimeout(rz); ctx?.dispose?.(); rt?.dispose(); disposables.forEach((d) => d.dispose?.()); atlasTex.dispose(); });

      let last = 0;
      api.loop((t) => {
        const dt = Math.min(1 / 30, last ? t - last : 1 / 60); last = t;
        F.glass.length = F.fills.length = F.lenses.length = F.sprites.length = 0; F.acc = -1;
        if (!ctx) return;
        // light: follows the pointer; when idle it drifts slowly around the controls
        const lx = light.on ? light.px : W * (0.5 + 0.38 * Math.cos(t * 0.35)), ly = light.on ? light.py : H * (0.62 + 0.32 * Math.sin(t * 0.35));
        light.x.to(lx); light.y.to(ly); light.x.step(dt, R); light.y.step(dt, R);
        ctx.frame(dt, t);
        uG.uLight.value.set(light.x.x, light.y.x);
        F.glass.slice(0, 8).forEach((g, i) => { uG.uG.value[i].set(g[0], g[1], g[2], g[3]); uG.uGR.value[i] = g[4]; }); uG.uNG.value = Math.min(8, F.glass.length);
        F.fills.slice(0, 12).forEach((f, i) => { uG.uF.value[i].set(f[0], f[1], f[2], f[3]); uG.uFR.value[i] = f[4]; uG.uFC.value[i].set(...f[5]); }); uG.uNF.value = Math.min(12, F.fills.length); uG.uAcc.value = F.acc;
        F.lenses.slice(0, 2).forEach((l, i) => { uG.uL.value[i].set(l[0], l[1], l[2], l[3]); uG.uLP.value[i].set(l[4], l[5]); }); uG.uNL.value = Math.min(2, F.lenses.length);
        F.sprites.slice(0, 24).forEach((s, i) => { const m = atlasMap[s[0]], k = s[6]; uG.uS.value[i].set(s[1], s[2], m.w * k, m.h * k); uG.uSUV.value[i].set(m.u0, m.v0, m.u1, m.v1); uG.uSF.value[i].set(s[3], s[4], s[5], 0); }); uG.uNS.value = Math.min(24, F.sprites.length);
        renderer.setRenderTarget(rt); renderer.render(sceneC, cam); renderer.setRenderTarget(null); renderer.render(sceneG, cam);
      });

      // ---------- context switcher ----------
      const segEl = stage.querySelector(".g-seg"), thumb = segEl.querySelector(".thumb");
      const names = [["music", "Media player"], ["photo", "Photo editor"], ["map", "Map"]];
      segEl.insertAdjacentHTML("beforeend", names.map(([k, l]) => `<button role="tab" data-k="${k}">${l}</button>`).join(""));
      const tx = new Spr(0, 0.36, 0.86), tw = new Spr(0, 0.36, 0.86); tx.eps = tw.eps = 0.1;
      api.loop((t) => { tx.step(1 / 60, R); tw.step(1 / 60, R); thumb.style.transform = `translateX(${tx.x}px)`; thumb.style.width = tw.x + "px"; });
      let cur = null;
      function go(k, first) {
        if (k === cur) return; cur = k;
        ctx?.dispose?.(); hitEls.forEach((b) => b.remove()); hitEls.clear(); ctx = null; lastInput = -1e9;
        segEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
        const b = segEl.querySelector(`[data-k="${k}"]`); tx.to(b.offsetLeft); tw.to(b.offsetWidth); if (first) { tx.snap(b.offsetLeft); tw.snap(b.offsetWidth); }
        ctx = contexts[k]();
      }
      segEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.k); });
      go("music", true);
    },
  });
})();
