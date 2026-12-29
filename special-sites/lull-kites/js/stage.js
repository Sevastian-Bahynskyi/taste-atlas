// Everything that flies: cloth, sticks, lines and tails, drawn on a clear canvas over the sky picture.
import * as T from "./three.js";
import { KITES, letter, Grid, at, clamp, mix, smooth } from "./kites.js";
const { sin, cos, abs, PI, tan, log, exp, sqrt } = Math;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D2R = PI / 180, FOV = 30, UNIT = 2 * tan(FOV / 2 * D2R);

/* ---------- materials ---------- */
const light = {
  sun: { value: V(.3, .6, -.7).normalize() }, sunC: { value: new T.Color(1, 1, 1) }, sky: { value: new T.Color(.5, .6, .8) }, low: { value: new T.Color(.6, .55, .5) },
  expo: { value: 1 }, weave: { value: null }, px: { value: new T.Vector2(1, 1) },
};
const blend = { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, premultipliedAlpha: true, side: T.DoubleSide };
const film = `vec3 film(vec3 c){c*=expo;c=c*(1.+c*.10)/(1.+c*.52)*1.18;return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
function cloth(map, real, plain) {
  return new T.ShaderMaterial({ ...blend, uniforms: { ...light, map: { value: map }, real: { value: new T.Vector2(...real) }, fade: { value: 1 } },
    vertexShader: `attribute vec3 tint;varying vec2 vUv;varying vec3 vN,vP,vC;void main(){vUv=uv;vC=${plain ? "tint" : "vec3(1.)"};vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D map,weave;uniform vec2 real;uniform vec3 sun,sunC,sky,low;uniform float expo,fade;varying vec2 vUv;varying vec3 vN,vP,vC;${film}
    void main(){
      vec4 t=${plain ? "vec4(vC,1.)" : "texture2D(map,vUv,-.6)"};if(t.a<.02)discard;
      vec3 dye=${plain ? "vC" : "t.rgb"};vec2 m=vUv*real;
      vec3 N=normalize(vN),E=normalize(cameraPosition-vP);if(dot(N,E)<0.)N=-N;
      vec3 a=texture2D(weave,m*1.35).rgb,b=texture2D(weave,m*3.9+.37).rgb;vec2 q=(a.rg-.5)*.62+(b.rg-.5)*.34;
      vec3 X=normalize(cross(vec3(0.,1.,.02),N)),Y=cross(N,X);vec3 n=normalize(N+X*q.x+Y*q.y);
      float l=dot(n,sun),g0=dot(N,sun);
      float grid=texture2D(weave,m*2.6).b*(1.-smoothstep(.0022,.0075,fwidth(m.x)+fwidth(m.y)));
      float front=max(l,0.)*smoothstep(-.12,.12,g0),back=max(-l,0.)*smoothstep(.12,-.12,g0);
      float toSun=max(dot(-E,sun),0.);
      vec3 deep=pow(dye,vec3(1.28));                       // light that went through the cloth takes more of the dye with it
      vec3 up=mix(low,sky,n.y*.5+.5),through=mix(low,sky,.72);
      vec3 c=dye*up*.50+deep*through*.34+dye*sunC*front*.95+deep*sunC*back*(.92+.75*pow(toSun,5.));
      c*=1.-grid*.13;
      vec3 H=normalize(E+sun);float s=pow(max(dot(n,H),0.),38.)*step(0.,g0);
      c+=sunC*s*.20+up*pow(1.-max(dot(n,E),0.),4.)*.10;
      gl_FragColor=vec4(film(c)*t.a,t.a)*fade;}` });
}
const stick = new T.ShaderMaterial({ ...blend, uniforms: { ...light, tint: { value: new T.Color() } },
  vertexShader: `varying vec3 vN,vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 tint,sun,sunC,sky,low;uniform float expo;varying vec3 vN,vP;${film}void main(){vec3 n=normalize(vN);float d=max(dot(n,sun),0.);vec3 E=normalize(cameraPosition-vP);gl_FragColor=vec4(film(tint*(mix(low,sky,n.y*.5+.5)*.8+sunC*d)+sunC*pow(max(dot(n,normalize(E+sun)),0.),30.)*.25),1.);}` });
const thread = new T.ShaderMaterial({ ...blend, depthWrite: false, uniforms: { ...light, tint: { value: new T.Color(1, 1, 1) }, w: { value: 1.3 }, alpha: { value: .9 } },
  vertexShader: `attribute vec3 prev,next;attribute vec2 side;uniform vec2 px;uniform float w;varying float s;varying float far;void main(){mat4 m=projectionMatrix*viewMatrix;vec4 a=m*vec4(prev,1.),b=m*vec4(next,1.),c=m*vec4(position,1.);vec2 d=normalize((b.xy/max(b.w,.01)-a.xy/max(a.w,.01))*px+1e-6);s=side.x;far=side.y;c.xy+=vec2(-d.y,d.x)*side.x*(w+1.)/px*c.w;gl_Position=c;}`,
  fragmentShader: `uniform vec3 tint;uniform float alpha,w;varying float s,far;void main(){float a=clamp((1.-abs(s))*(w+1.)*.5+.0,0.,1.)*alpha;a*=smoothstep(0.,.06,far);gl_FragColor=vec4(tint*a,a);}` });

/* ---------- pieces ---------- */
function gridMesh(grid, mat, tint) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(grid.pos, 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute("normal", new T.BufferAttribute(grid.nrm, 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute("uv", new T.BufferAttribute(grid.uv, 2));
  if (tint) g.setAttribute("tint", new T.BufferAttribute(tint, 3));
  g.setIndex(grid.idx); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.grid = grid; return m;
}
const dirty = m => { m.geometry.attributes.position.needsUpdate = m.geometry.attributes.normal.needsUpdate = true; };
class Tube {
  constructor(n, r, color, sides = 6) {
    this.n = n; this.r = r; this.s = sides; const k = n * (sides + 1); this.p = new Float32Array(k * 3); this.m = new Float32Array(k * 3); const idx = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.BufferAttribute(this.m, 3)); g.setIndex(idx);
    const mat = stick.clone(); mat.uniforms = { ...light, tint: { value: new T.Color(color) } }; this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false;
  }
  set(q) {
    const { p, m, s, r, n } = this; let k = 0;
    for (let i = 0; i < n; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      const u = V(abs(t.y) > .8 ? 1 : 0, abs(t.y) > .8 ? 0 : 1, 0).cross(t).normalize(), v = t.clone().cross(u);
      for (let j = 0; j <= s; j++, k += 3) { const c = cos(j / s * 2 * PI), d = sin(j / s * 2 * PI); for (let e = 0; e < 3; e++) { const w = u.getComponent(e) * c + v.getComponent(e) * d; m[k + e] = w; p[k + e] = q[i][e] + w * r; } }
    }
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
}
class Thread { // a line at least a pixel wide, in world space
  constructor(n, w = 1.3, alpha = .9, fadeEnd = false) {
    this.n = n; const mk = () => new Float32Array(n * 6); this.a = mk(); this.b = mk(); this.c = mk(); const side = new Float32Array(n * 4), idx = [];
    for (let i = 0; i < n; i++) { side.set([-1, fadeEnd ? 1 - i / (n - 1) : 1, 1, fadeEnd ? 1 - i / (n - 1) : 1], i * 4); if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new T.BufferGeometry(); for (const [k, v] of [["position", this.b], ["prev", this.a], ["next", this.c]]) g.setAttribute(k, new T.BufferAttribute(v, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute("side", new T.BufferAttribute(side, 2)); g.setIndex(idx);
    const mat = thread.clone(); mat.uniforms = { ...light, tint: Thread.tint, w: { value: w }, alpha: { value: alpha } }; this.alpha = alpha; this.a_ = mat.uniforms.alpha; this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false;
  }
  set(q) {
    const n = this.n; for (let i = 0; i < n; i++) for (const [arr, j] of [[this.a, Math.max(0, i - 1)], [this.b, i], [this.c, Math.min(n - 1, i + 1)]]) { const v = q[j]; arr[i * 6] = arr[i * 6 + 3] = v.x; arr[i * 6 + 1] = arr[i * 6 + 4] = v.y; arr[i * 6 + 2] = arr[i * 6 + 5] = v.z; }
    const g = this.mesh.geometry.attributes; g.position.needsUpdate = g.prev.needsUpdate = g.next.needsUpdate = true;
  }
}
Thread.tint = { value: new T.Color("#fff") };
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };

class Tail { // a chain that has weight and catches wind
  constructor(d, mat) {
    Object.assign(this, d); const n = this.n; this.p = Array.from({ length: n + 1 }, () => V()); this.o = this.p.map(() => V()); this.seg = this.len / n; this.ready = false; this.root = V();
    const cols = this.colors.map(lin); this.group = [];
    if (this.kind === "bows") {
      this.line = new Thread(n + 1, 1.5, .95); this.group.push(this.line.mesh);
      this.count = Math.floor(n / 3); const grid = this.grid = { nu: 0, nv: 0 }, k = this.count * 10; const tint = new Float32Array(k * 3), idx = []; grid.pos = new Float32Array(k * 3); grid.nrm = new Float32Array(k * 3); grid.uv = new Float32Array(k * 2);
      for (let i = 0; i < this.count; i++) { for (let j = 0; j < 10; j++) { tint.set(cols[i % cols.length].map(v => j % 5 === 2 ? v * .55 : v), (i * 10 + j) * 3); grid.uv.set([j * .02, i * .1], (i * 10 + j) * 2); } const b = i * 10; for (const s of [0, 5]) idx.push(b + s + 2, b + s, b + s + 1, b + s + 2, b + s + 1, b + s + 3, b + s + 2, b + s + 3, b + s + 4); }
      grid.idx = idx; this.mesh = gridMesh(grid, mat, tint); this.group.push(this.mesh);
    } else {
      const nu = 2, k = (n + 1) * 3, tint = new Float32Array(k * 3); const grid = this.grid = new Grid("", nu, n, (u, v) => [0, 0, u * this.w, v * this.len]);
      for (let j = 0; j <= n; j++) { const c = cols[(this.kind === "taper" ? Math.floor(j / 3) : Math.floor(j / 5)) % cols.length]; for (let i = 0; i < 3; i++) tint.set(c, (j * 3 + i) * 3); }
      this.mesh = gridMesh(grid, mat, tint); this.group.push(this.mesh);
    }
  }
  step(root, dir, wind, t, dt) {
    const { p, o, n, seg } = this, d = V().subVectors(root, this.root);
    if (!this.ready) { p.forEach((q, i) => { q.copy(root).addScaledVector(dir, i * seg); o[i].copy(q); }); this.ready = true; }
    else { const c = d.multiplyScalar(d.length() > 6 ? 1 : .8); for (let i = 1; i <= n; i++) { p[i].add(c); o[i].add(c); } }
    this.root.copy(root); p[0].copy(root); o[0].copy(root);
    const steps = 2, h = dt / steps;
    for (let s = 0; s < steps; s++) {
      for (let i = 1; i <= n; i++) {
        const q = p[i], x = q.x, y = q.y, z = q.z, k = i / n, ph = i * .42 - t * (3.2 + wind * 2.4);
        q.x += (x - o[i].x) * .965 + (dir.x * wind * 26 + sin(ph) * 9 * wind * (.4 + k)) * h * h;
        q.y += (y - o[i].y) * .965 + (dir.y * wind * 26 - 9 * (1.1 - wind * .55) + cos(ph * .83 + 1) * 8 * wind * k) * h * h;
        q.z += (z - o[i].z) * .965 + (dir.z * wind * 26 + cos(ph * .7) * 7 * wind * k) * h * h;
        o[i].set(x, y, z);
      }
      for (let r = 0; r < 7; r++) for (let i = 1; i <= n; i++) { const a = p[i - 1], b = p[i]; let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (l - seg) / l * (i === 1 ? 1 : .5); dx *= f; dy *= f; dz *= f; b.x -= dx; b.y -= dy; b.z -= dz; if (i > 1) { a.x += dx; a.y += dy; a.z += dz; } }
    }
  }
  draw(t) {
    const { p, n, grid } = this, tan_ = V(), side = V(), eye = V();
    if (this.kind === "bows") {
      this.line.set(p); const q = grid.pos, m = grid.nrm;
      for (let i = 0; i < this.count; i++) {
        const k = Math.min(n - 1, i * 3 + 2), c = p[k]; tan_.subVectors(p[k + 1], p[k - 1]).normalize(); eye.copy(c).negate().normalize(); side.crossVectors(tan_, eye).normalize();
        const tw = sin(t * 5 + i * 1.7) * .7; side.multiplyScalar(cos(tw)).addScaledVector(eye, sin(tw)); const nn = V().crossVectors(side, tan_).normalize();
        const w = .072, h = .03, b = i * 30;
        for (const s of [0, 1]) { const g = s ? -1 : 1, f = [[.35, 1.0], [1, .9], [0, 0], [1, -.9], [.35, -1.0]]; f.forEach(([a, u], j) => { const e = b + s * 15 + j * 3, z = j === 2 ? 0 : .012 * sin(t * 9 + i + j); for (let v = 0; v < 3; v++) { q[e + v] = c.getComponent(v) + side.getComponent(v) * g * a * w + tan_.getComponent(v) * u * h + nn.getComponent(v) * z; m[e + v] = nn.getComponent(v) + side.getComponent(v) * g * .3 * u; } }); }
      }
      dirty(this.mesh); return;
    }
    const q = grid.pos;
    for (let i = 0; i <= n; i++) {
      tan_.subVectors(p[Math.min(n, i + 1)], p[Math.max(0, i - 1)]).normalize(); eye.copy(p[i]).negate().normalize(); side.crossVectors(tan_, eye).normalize(); const tw = sin(i * .33 - t * 2.6) * 1.0 * clamp(i / 6);
      side.multiplyScalar(cos(tw)).addScaledVector(eye, sin(tw)); const w = this.kind === "taper" ? this.w * (.12 + .88 * (1 - i / n) ** 1.15) / 2 : this.w / 2 * 1.4;
      for (let j = 0; j < 3; j++) { const e = (i * 3 + j) * 3, s = (j - 1) * w; q[e] = p[i].x + side.x * s; q[e + 1] = p[i].y + side.y * s; q[e + 2] = p[i].z + side.z * s; }
    }
    grid.normals(); dirty(this.mesh);
  }
}

/* ---------- a kite in the scene ---------- */
class Kite {
  constructor(id, tex) {
    const plain = this.plain = cloth(null, [1, 1], true); this.fades = [plain.uniforms.fade];
    this.id = id; const d = this.d = KITES[id](); this.group = new T.Group(); this.world = new T.Group(); this.meshes = [];
    const g0 = d.sails[0].grid, real = id === "box" ? [1.68, .68] : id === "dragon" ? [2.2, 2.2] : null;
    const w = real || [Math.max(...g0.flat.filter((_, i) => !(i % 2))) * 2, Math.max(...g0.flat.filter((_, i) => i % 2)) - Math.min(...g0.flat.filter((_, i) => i % 2))];
    this.mat = cloth(tex, w);
    for (const s of d.sails) { const m = gridMesh(s.grid, this.mat); s.mesh = m; (id === "dragon" ? this.world : this.group).add(m); }
    this.rods = d.rods(null).map(r => { const n = 7, tb = new Tube(n, r.r, r.c); this.group.add(tb.mesh); return { r, tb, n }; });
    this.tails = d.tails.map(o => { const t = new Tail(o, plain); t.group.forEach(m => this.world.add(m)); return t; });
    this.line = new Thread(26, 1.35, .95, true); this.world.add(this.line.mesh);
    this.legs = (d.bridle.legs || d.bridle.legs3).map(() => { const l = new Thread(2, .9, .8); this.world.add(l.mesh); return l; });
    if (id === "dragon") { this.cords = [0, 1, 2].map(() => { const l = new Thread(24, 1, .85); this.world.add(l.mesh); return l; });
      const n = 24 * 6, tint = new Float32Array(n * 3), grid = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), uv: new Float32Array(n * 2), idx: [] }; const c = ["#ffd21c", "#f0321e", "#0fa968"].map(lin);
      for (let i = 0; i < 48; i++) { grid.idx.push(i * 3, i * 3 + 1, i * 3 + 2); for (let j = 0; j < 3; j++) tint.set(c[(i >> 1) % 3], (i * 3 + j) * 3); } this.tassel = gridMesh(grid, plain, tint); this.world.add(this.tassel); this.S = V(); }
    this.pull = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, held: false };
    this.wake = [];
    this.gust = 0; this.loop = 0; this.up = 1; this.vy = 0; this.vis = true; this.pos = V(); this.c = { x: 0, y: 0, r: 0 };
  }
  ghost(f) { // everything but the sails thins out as the kite leaves
    this.plain.uniforms.fade.value = f; for (const l of [this.line, ...this.legs, ...(this.cords || []), ...this.tails.map(t => t.line).filter(Boolean)]) l.a_.value = l.alpha * f;
  }
  show(v) { if (v !== this.vis) { this.vis = this.group.visible = this.world.visible = v; if (v) this.tails.forEach(t => t.ready = false); } }
  update(t, dt, w, g, anchor, tailDir) {
    const { d, group } = this; group.updateMatrixWorld(true);
    let f0 = null;
    for (const s of d.sails) { const f = s.f(t, w, g); f0 = f0 || f; s.grid.bend(f); dirty(s.mesh); if (s.own) { const p = s.grid.pos, k = (s.grid.n >> 1) * 3; s.mesh.renderOrder = V(p[k], p[k + 1], p[k + 2]).applyMatrix4(group.matrixWorld).z; } }
    for (const { r, tb, n } of this.rods) { const src = r.q || r.p; const q = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * (src.length - 1), a = Math.min(src.length - 2, u | 0), k = u - a, v = src[a].map((e, j) => mix(e, src[a + 1][j], k)); if (r.q) q.push(v); else { const o = at(f0, v[0], v[1]); o[2] += r.z; q.push(o); } } tb.set(q); }
    const M = group.matrixWorld, tow = V(...d.bridle.tow).applyMatrix4(M);
    (d.bridle.legs3 || d.bridle.legs).forEach((l, i) => { const a = d.bridle.legs3 ? V(...l) : V(...at(f0, l[0], l[1])); this.legs[i].set([a.applyMatrix4(M), tow]); });
    this.hang(tow, anchor, t, w);
    for (const q of this.tails) { const r = V(...at(f0, q.from[0], q.from[1])).applyMatrix4(M); if (!q.ready) { q.step(r, tailDir, .5 + .5 * w, t, dt); for (let i = 0; i < 60; i++) q.step(r, tailDir, .5 + .5 * w, t - (60 - i) / 60, 1 / 60); } q.step(r, tailDir, .35 + .65 * w, t, dt); q.draw(t); }
  }
  hang(tow, anchor, t, w) { const q = [], sag = tow.distanceTo(anchor) * mix(.10, .028, w); for (let i = 0; i < 26; i++) { const k = i / 25, p = V().lerpVectors(tow, anchor, k); p.y -= 4 * k * (1 - k) * sag; p.x += 4 * k * (1 - k) * sag * .35 + .004 * sin(k * 30 - t * 8) * w; q.push(p); } this.line.set(q); }
  // the dragon: 24 discs strung along a path of world points
  train(t, dt, w, path, anchor, still) {
    const N = 24, P = [], cum = [0], M = 90;
    const cr = (a, b, c, d, k) => .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
    const pt = u => { const n = path.length - 1, s = clamp(u) * n, i = Math.min(n - 1, s | 0), k = s - i, a = path[Math.max(0, i - 1)], b = path[i], c = path[i + 1], e = path[Math.min(n, i + 2)]; return V(cr(a.x, b.x, c.x, e.x, k), cr(a.y, b.y, c.y, e.y, k), cr(a.z, b.z, c.z, e.z, k)); };
    for (let i = 0; i <= M; i++) { P.push(pt(i / M)); if (i) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); }
    const L = cum[M], S = Math.min(L / 9.0, 3.2); this.S = S; let j = 0; const C = [], F = [];
    for (let k = 0; k < N; k++) { const s = k / (N - 1) * L; while (j < M - 1 && cum[j + 1] < s) j++; const u = (s - cum[j]) / (cum[j + 1] - cum[j]), p = V().lerpVectors(P[j], P[j + 1], u); const e = k / N; p.x += S * .16 * w * (.3 + e) * sin(k * .55 - t * 2.2); p.y += S * .20 * w * (.3 + e) * sin(k * .47 - t * 2.6 + 1.1); p.z += S * .16 * w * sin(k * .5 - t * 2.1); C.push(p); }
    const cords = [[], [], []], q = this.tassel.geometry.attributes, up = V(0, 1, 0);
    for (let k = 0; k < N; k++) {
      const s = this.d.sails[k], c = C[k], a = C[Math.max(0, k - 1)], b = C[Math.min(N - 1, k + 1)];
      const z = V().subVectors(a, b).normalize(), eye = c.clone().negate().normalize(); z.multiplyScalar(k ? .75 : .35).addScaledVector(eye, .8).normalize();
      const x = V().crossVectors(up, z).normalize(), y = V().crossVectors(z, x), R = S * (k ? .46 : .66), rl = .18 * sin(t * 1.9 - k * .35); const X = x.clone().multiplyScalar(cos(rl)).addScaledVector(y, sin(rl)), Y = y.clone().multiplyScalar(cos(rl)).addScaledVector(x, -sin(rl));
      s.grid.bend((u, v, o) => { const r2 = u * u + v * v, h = (-.42 * r2 + .05 * sin(u * 9 + t * 11 + k)) * R * w * .8; o[0] = c.x + X.x * u * R + Y.x * v * R + z.x * h; o[1] = c.y + X.y * u * R + Y.y * v * R + z.y * h; o[2] = c.z + X.z * u * R + Y.z * v * R + z.z * h; });
      dirty(s.mesh); s.mesh.renderOrder = -c.length();
      const e = R * .445; cords[0].push(c.clone().addScaledVector(Y, e)); cords[1].push(c.clone().addScaledVector(X, -e)); cords[2].push(c.clone().addScaledVector(X, e));
      for (const g of [0, 1]) { const sg = g ? -1 : 1, i = (k * 2 + g) * 9, root = c.clone().addScaledVector(X, sg * e), fl = S * .17; const d = V().copy(X).multiplyScalar(sg * .9).addScaledVector(Y, -.35 + .5 * sin(t * 6 - k * .6 + g)).normalize(); const n = V().crossVectors(d, z).normalize();
        const tri = [root, root.clone().addScaledVector(d, fl).addScaledVector(n, fl * .22), root.clone().addScaledVector(d, fl * .85).addScaledVector(n, -fl * .22)]; tri.forEach((v, m) => { q.position.array.set([v.x, v.y, v.z], i + m * 3); q.normal.array.set([z.x, z.y, z.z], i + m * 3); }); }
    }
    q.position.needsUpdate = q.normal.needsUpdate = true; cords.forEach((c, i) => this.cords[i].set(c));
    const tow = C[0].clone().multiplyScalar(.985).addScaledVector(up, -S * .3);
    this.hang(tow, anchor, t, w);
    this.discs = C;
  }
}

/* ---------- the stage ---------- */
export async function createStage(canvas, { order, scenes, phone, base = "img/" }) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0); const snap = () => { renderer.render(scene, camera); return canvas.toDataURL('image/png'); }; renderer.sortObjects = true;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 1, .3, 400), loader = new T.TextureLoader();
  const load = (n, color = true) => new Promise((ok, no) => loader.load(`${base}${n}`, t => { if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter; ok(t); }, undefined, no));
  const dir = phone ? "sail-s/" : "sail/";
  const names = [...order, "L1", "U", "L2", "L3"];
  const tex = Object.fromEntries(await Promise.all(names.map(async n => [n, await load(dir + n + ".webp")])));
  light.weave.value = await load("weave.png", false); light.weave.value.wrapS = light.weave.value.wrapT = T.RepeatWrapping;
  const kites = order.map(id => { const k = new Kite(id, tex[id]); scene.add(k.group, k.world); return k; });
  const letters = ["L1", "U", "L2", "L3"].map((id, i) => { const l = letter(id); l.mat = cloth(tex[id], [l.w + .06, 1.06]); l.mesh = gridMesh(l.grid, l.mat); l.group = new T.Group(); l.group.add(l.mesh); scene.add(l.group); l.lines = [0, 1].map(() => { const h = new Thread(14, 1.1, .75, true); scene.add(h.mesh); return h; }); l.up = 1; l.v = 0; return l; });

  let drawn = false, W = 1, H = 1, aspect = 1, dpr = 1, tall = false;
  function resize(w, h, ratio) { W = w; H = h; aspect = w / h; tall = aspect < .9; dpr = ratio; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = aspect; camera.updateProjectionMatrix(); light.px.value.set(w * ratio, h * ratio); if (drawn) renderer.render(scene, camera); }
  const place = (nx, ny, d, out = V()) => out.set(nx * d * UNIT * aspect / 2, ny * d * UNIT / 2, -d);
  const dist = (span, a) => span / (a * UNIT * (tall ? aspect : 1));
  const lerpPose = (a, b, k) => { const o = {}; for (const q of ["x", "y", "yaw", "pitch", "roll"]) o[q] = mix(a[q] || 0, b[q] || 0, k); o.a = exp(mix(log(a.a), log(b.a), k)); if (a.path && b.path) o.path = a.path.map((v, i) => v.map((e, j) => mix(e, b.path[i][j], k))); return o; };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, vx: 0 };
  const E = new T.Euler(), cA = new T.Color(), cB = new T.Color();

  function setLight(p) {
    const i = clamp(Math.floor(p), 0, scenes.length - 1), j = Math.min(scenes.length - 1, i + 1), k = smooth(.3, .75, p - i), a = scenes[i].light, b = scenes[j].light;
    const m = (u, x, y) => u.value.setRGB(...x.map((v, q) => mix(v, y[q], k)));
    light.sun.value.set(...a.sun).lerp(V(...b.sun), k).normalize(); m(light.sunC, a.sunC, b.sunC); m(light.sky, a.sky, b.sky); m(light.low, a.low, b.low); light.expo.value = mix(a.expo || 1, b.expo || 1, k); m(Thread.tint, a.line || [1, 1, 1], b.line || [1, 1, 1]);
  }
  let breeze = 0, strength = 0;
  const sweep = x => sin(breeze - x * .85) + .35 * sin(breeze * 1.7 - x);
  /* p: where the page is (0 hero, 1..n kites). wind: metres a second in the hero. */
  function frame(p, wind, t, dt, gust, still, intro) {
    strength += (wind - strength) * (1 - exp(-dt * 4));
    if (!still) breeze += dt * (.5 + strength * .07);
    ptr.x += (ptr.tx - ptr.x) * (1 - exp(-dt * 4)); ptr.y += (ptr.ty - ptr.y) * (1 - exp(-dt * 4));
    setLight(p); const key = tall ? "tall" : "wide", anchor = place(tall ? .1 : .04, -1.5, 3.2);
    const climb = smooth(0, .66, p) * 3, tk = clamp(p * 1.5), tail = V(.42, mix(.04, -.18, tk), mix(-.95, -.5, tk));
    const opening = 1 - smooth(0, .28, p);
    kites.forEach((k, i) => {
      const c = i + 1, q = p - c, S = scenes[c], need = S.wind, hero = S.hero[key], hold = S.hold[key];
      const inHero = p < .98, inOwn = q > -.98 && q < .86; k.show(i === 0 ? p < 1.86 : inHero && p < .8 || inOwn); if (!k.vis) return;
      // the hero: a spring lifts the kite when there is enough wind, and lets it down when there is not
      const want = wind >= need - .01 ? 1 : 0; if (dt) { k.vy += ((want - k.up) * (want ? 5 : 2.6) - k.vy * (want ? 2.6 : 2.5)) * dt; k.up = clamp(k.up + k.vy * dt, 0, 1.12); }
      const own = i === 0 ? smooth(.12, .88, p) : inOwn ? 1 : 0;
      let pose, w;
      const force = clamp((strength - need) / 3 + .55, .3, 1);
      const wob = breeze + i * 2.1, lift = sweep(hero.x || 0) * force;
      const pull = k.pull;
      const stiffness = pull.held ? 36 : 5;
      for (const axis of ["x", "y"]) {
        const v = "v" + axis;
        const goal = pull["t" + axis], gap = pull[axis] - goal, momentum = pull[v] + gap * stiffness;
        pull[axis] = goal + (gap + momentum * dt) * exp(-stiffness * dt);
        pull[v] = clamp((pull[v] - momentum * dt * stiffness) * exp(-stiffness * dt), -4, 4);
      }
      const high = { ...hero };
      if (hero.path) {
        let follow = pull;
        high.path = hero.path.map(([x, y, d], n) => {
          const trail = k.wake[n] ||= { x: 0, y: 0 };
          const delay = n ? 1 - exp(-dt * 11) : 1;
          trail.x += (follow.x - trail.x) * delay;
          trail.y += (follow.y - trail.y) * delay;
          follow = trail;
          const flyby = opening * (1 - smooth(.85, 2.65, intro - n * .075));
          return [
            x + 2.2 * flyby + .04 * sin(wob + n) + ptr.x * .04 + trail.x * opening,
            y - climb * 1.1 + .26 * sin(PI * flyby) + .04 * sin(wob * 1.4 + n * .8) + ptr.y * .035 + .04 * sweep(x) * force + trail.y * opening,
            d * (1 - .48 * sin(PI * flyby))
          ];
        });
      } else {
        const launch = i ? opening * (1 - smooth(.4 + .16 * i, 1.9 + .2 * i, intro)) : 0;
        high.x += .048 * sin(wob) + ptr.x * .045 + opening * pull.x + (i % 2 ? .72 : -.63) * launch;
        high.y += -climb * (1 + i * .07) + .036 * sin(wob * 1.63) + .038 * lift + ptr.y * .03 + opening * pull.y - launch * 1.65;
        high.roll += 7 * sin(wob + .6) - ptr.x * 10 - lift * 4 - clamp(pull.vx * 5, -24, 24) - launch * 20;
        high.pitch += 4 * sin(wob * 1.4) + lift * 3;
        high.a *= 1 + .055 * lift + .12 * clamp(Math.hypot(pull.x, pull.y));
      }
      const g = S.ground[key], down = { ...g, y: g.y - climb * 1.15 }; if (g.path) down.path = g.path.map(v => [v[0], v[1] - climb * 1.15, v[2]]);
      const heroPose = lerpPose(down, high, k.up);
      if (i === 0) heroPose.y += climb * .89;
      if (!hero.path) heroPose.y += .10 * sin(PI * clamp(k.up)) * (1 - k.up);
      if (i === 0 && !still && opening) {
        const dive = sin(PI * clamp((t % 23 - 13) / 4)) ** 2 * opening * smooth(.6, 1, k.up);
        heroPose.x -= .34 * dive; heroPose.y -= .43 * dive;
        heroPose.a *= 1 + dive * 2.6; heroPose.roll -= 29 * dive;
      }
      w = mix(.02, force, smooth(.05, .6, k.up));
      if (own > 0) {
        const out = S.out[key], from = i === 0 ? heroPose : S.from[key], wb = t * .55 + i;
        const h = { ...hold, x: hold.x + .02 * sin(wb) + ptr.x * .05 - q * .05, y: hold.y + .022 * sin(wb * 1.7) + ptr.y * .035, yaw: (hold.yaw || 0) + q * 26 + ptr.x * 14 + 3 * sin(wb * .9), pitch: (hold.pitch || 0) - ptr.y * 10 + 2.5 * sin(wb * 1.3), roll: (hold.roll || 0) - ptr.x * 8 + 3.5 * sin(wb * 1.1) - q * 6 };
        const breath = sin(t * .93 + i);
        if (k.id === "heron") h.roll += 6 * sin(t * .48);
        if (k.id === "mol") { h.y += .045 * breath; h.roll += 8 * sin(t * 1.8); }
        if (k.id === "skate") { h.x += .085 * breath; h.roll -= 9 * breath; }
        if (k.id === "box") h.yaw += 8 * sin(t * .48);
        if (hold.path) h.path = hold.path.map((v, n) => [v[0] + .025 * sin(wb + n * .9) + ptr.x * .06 * (1 - n * .12) - q * .1 * (n / 3 - 1), v[1] + .03 * sin(wb * 1.5 + n) + ptr.y * .05, v[2]]);
        const ik = i === 0 ? own : smooth(-.9, -.08, q); pose = q < 0 ? lerpPose(from, h, ik) : lerpPose(h, out, smooth(.2, .84, q));
        w = i === 0 ? mix(w, .85, own) : .85;
      } else pose = heroPose;
      k.line.mesh.visible = pose.path ? pose.path[0][1] < 1.35 : pose.y < 1.35; k.legs.forEach(l => l.mesh.visible = k.line.mesh.visible);
      k.ghost(inOwn && q > 0 ? 1 - smooth(.46, .72, q) : 1);
      k.gust += ((gust || 0) - k.gust) * (1 - exp(-dt * 6));
      if (k.loop > 0) k.loop = Math.max(0, k.loop - dt / 1.5); const lp = k.loop ? smooth(0, 1, 1 - k.loop) : 0, ang = lp * 2 * PI;
      if (k.d.count) {
        const flat = abs(1 - k.up) * (p < 1 ? 1 : 0);
        const pts = pose.path.map(([x, y, d], n) => {
          const arc = 2 * PI * smooth(0, .66, 1 - k.loop - n * .046);
          const radius = k.loop ? .26 - n * .025 : 0;
          return place(x + radius * sin(arc), y + radius * (1 - cos(arc)), d);
        });
        k.train(t, dt, w * (1 - .8 * clamp(flat)), pts, anchor);
      } else {
        const d = dist(k.d.span, pose.a); place(pose.x + (lp ? .16 * sin(ang) : 0), pose.y + (lp ? .16 * (1 - cos(ang)) : 0), d, k.group.position);
        E.set((pose.pitch - k.gust * 8) * D2R, pose.yaw * D2R, pose.roll * D2R - ang, "YXZ"); k.group.quaternion.setFromEuler(E);
        k.update(t, dt, clamp(w + k.gust * .2, 0, 1.2), clamp(k.gust, -1, 1), anchor, tail); const s = project(k.group.position); k.c = { x: s.x, y: s.y, r: k.d.span / d / UNIT * H * .42 };
      }
    });
    // the name, sewn from cloth
    const show = p < .7, SC = tall ? 3.2 : 2.45; const LT = scenes[0].letters[key](aspect);
    letters.forEach((l, i) => {
      l.group.visible = show; l.lines.forEach(x => x.mesh.visible = show); if (!show) return;
      const want = wind > .9 ? 1 : 0; if (dt) { l.v += ((want - l.up) * (4.5 - i * .5) - l.v * 2.6) * dt; l.up = clamp(l.up + l.v * dt, 0, 1.1); }
      const rise = smooth(.15 + i * .12, 1.4 + i * .12, intro);
      const ascent = l.up * rise;
      const s = LT[i], d = SC / (s.h * UNIT) * (1 + 1.1 * clamp(1 - ascent)), w = clamp(.35 + strength * .09, .3, 1) * l.up, wob = t * .8 + i * 1.3, y = mix(s.down, s.y, ascent) - climb * .8 + .036 * sweep(s.x) * w + .055 * sin(rise * PI);
      place(s.x + .004 * sin(wob), y + .012 * sin(wob * 1.3), d, l.group.position); E.set(mix(-72, s.pitch || 0, ascent) * D2R, (s.yaw || 0) * D2R + .05 * sin(wob), ((s.roll || 0) * ascent + 3 * sin(wob) * w + (1 - ascent) * (i * 9 - 14)) * D2R, "YXZ"); l.group.quaternion.setFromEuler(E); l.group.scale.setScalar(SC); l.group.updateMatrixWorld(true);
      const f = l.f(t, w + (gust || 0) * .2, 0, i); l.grid.bend(f); dirty(l.mesh);
      [[.02, .01], [l.w - .12, .01]].forEach(([x, y_], n) => { const a = V(...at(f, x, y_)).applyMatrix4(l.group.matrixWorld), b = place(s.x * .5 + (n ? .04 : 0), -1.3 - climb * .4, d * .5), pts = []; for (let e = 0; e < 14; e++) { const u = e / 13, v = V().lerpVectors(a, b, u); v.y -= u * (1 - u) * .25; pts.push(v); } l.lines[n].set(pts); });
    });
    renderer.render(scene, camera); drawn = true;
  }
  const project = v => { const q = v.clone().project(camera); return { x: (q.x * .5 + .5) * W, y: (-q.y * .5 + .5) * H }; };
  resize(canvas.clientWidth || 1, canvas.clientHeight || 1, 1);
  return { frame, resize, snap, ptr, kites, letters, renderer,
    get drift() { return breeze * .19; },
    settle(wind) { strength = wind; kites.forEach((k, i) => { k.up = wind >= scenes[i + 1].wind - .01 ? 1 : 0; k.vy = 0; }); letters.forEach(l => { l.up = wind > .9 ? 1 : 0; l.v = 0; }); },
    hit(x, y) {
      let nearest = null, distance = 1;
      function test(k, center, radius) {
        const d = Math.hypot(x - center.x, y - center.y) / Math.max(22, radius);
        if (d < distance) { distance = d; nearest = k; }
      }
      for (const k of kites) {
        if (!k.vis || (k.d.count && !k.discs)) continue;
        if (k.discs) k.discs.forEach((v, i) => test(k, project(v), (i ? .46 : .66) * k.S * H / (-v.z * UNIT)));
        else test(k, k.c, k.c.r);
      }
      return nearest;
    } };
}
