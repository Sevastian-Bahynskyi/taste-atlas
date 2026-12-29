import * as T from 'three';
import { buildBike } from './bike.js';

const softbox = (w, h, i, pos, look = [4, 2, 0], col = 0xffffff) => {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(i), side: T.DoubleSide }));
  m.position.set(...pos); m.lookAt(...look); return m;
};

export class Stage {
  constructor(canvas, { paint = '#8fd3c4', hot = '#ff3417' } = {}) {
    const r = (this.r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }));
    r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0;
    const s = (this.scene = new T.Scene());
    const env = new T.Scene(); env.background = new T.Color('#9fd2c6').multiplyScalar(0.55);
    env.add(softbox(30, 14, 5.5, [-10, 30, 16]), softbox(10, 30, 2.6, [36, 8, 18]), softbox(60, 10, 0.5, [0, -20, 20]), softbox(16, 16, 1.4, [-30, 4, 20]));
    const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(env, 0.02, 0.1, 200).texture; s.environmentIntensity = 0.62;
    this.cam = new T.PerspectiveCamera(20, 1, 1, 400);
    const sun = (this.sun = new T.DirectionalLight('#fff6e6', 2.1));
    sun.position.set(-13, 25, 30); sun.target.position.set(4.5, 1, 0); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 5, far: 90 }); sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    s.add(sun, sun.target);
    const wall = new T.Mesh(new T.PlaneGeometry(220, 120), new T.ShadowMaterial({ color: '#0a4238', opacity: 0.34 }));
    wall.position.z = -5; wall.receiveShadow = true; s.add(wall);
    this.bike = buildBike(paint, hot); s.add(this.bike.root, this.bike.stand);
    this.view = { x: 5, y: 1.5, z: 0, w: 27, yaw: 0, pitch: 0, ox: 0, oy: 0 };
    this.goal = { ...this.view };
    this.heat = {}; this.hotName = null;
  }
  resize(w, h, dpr = Math.min(devicePixelRatio || 1, 2)) { this.w = w; this.h = h; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; }
  applyView() {
    const v = this.view, c = this.cam, hw = v.w / 2, d = hw / (Math.tan(T.MathUtils.degToRad(c.fov / 2)) * c.aspect);
    const cy = Math.cos(v.pitch), p = new T.Vector3(Math.sin(v.yaw) * cy, Math.sin(v.pitch), Math.cos(v.yaw) * cy).multiplyScalar(d);
    c.position.set(v.x, v.y, v.z).add(p); c.lookAt(v.x, v.y, v.z);
    c.setViewOffset(this.w, this.h, -v.ox * this.w, v.oy * this.h, this.w, this.h); c.near = Math.max(0.5, d - 40); c.far = d + 60; c.updateProjectionMatrix();
  }
  frame(dt) {
    const k = 1 - Math.exp(-dt * 4.2);
    for (const n in this.goal) this.view[n] += (this.goal[n] - this.view[n]) * k;
    const names = Object.keys(this.bike.parts);
    for (const n of names) { const t = this.hotName && this.hotName.includes(n) ? 1 : 0, o = this.heat[n] || 0; if (o !== t) { let v = o + (t - o) * (1 - Math.exp(-dt * 7)); if (Math.abs(v - t) < 0.004) v = t; this.heat[n] = v; this.bike.heat(n, v); } }
    this.applyView(); this.r.render(this.scene, this.cam);
  }
  project(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
}
