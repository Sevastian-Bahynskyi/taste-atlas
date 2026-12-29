import * as T from 'three';

// Units are decimetres. The bike faces right, so we look at its drive side.
const V = (x, y, z = 0) => new T.Vector3(x, y, z);
export const P = {
  rear: V(0, 0), front: V(10.4, 0), bb: V(4.3, -0.7),
  seatTop: V(2.54, 4.88), headLow: V(8.69, 3.65), headTop: V(8.2, 5.17), crown: V(8.735, 3.5),
  saddle: V(2.05, 6.55), clamp: V(2.22, 5.9)
};

export function buildBike(paintHex, hotHex) {
  const base = new T.Color(paintHex), hot = new T.Color(hotHex);
  const parts = {};
  const deep = base.clone().multiplyScalar(0.8);
  const mk = (kind) => {
    const o = {
      paint: { color: base, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18 },
      metal: { color: base, roughness: 0.28, metalness: 0.15, clearcoat: 0.3 },
      rubber: { color: deep, roughness: 0.82 },
      matte: { color: base, roughness: 0.6 }
    }[kind];
    const m = new T.MeshPhysicalMaterial(o);
    m.userData.rest = o.color.clone();
    return m;
  };
  const shared = { paint: mk('paint'), metal: mk('metal'), rubber: mk('rubber'), matte: mk('matte') };
  // Every part that can be at fault owns its material, so it alone can turn red.
  const matFor = (part, kind) => {
    if (!part) return shared[kind];
    parts[part] ??= {};
    return (parts[part][kind] ??= mk(kind));
  };

  const mesh = (geo, kind, part) => {
    const m = new T.Mesh(geo, matFor(part, kind));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const Y = V(0, 1, 0);
  const tube = (a, b, r1, r2 = r1, kind = 'paint', part, seg = 24) => {
    const d = b.clone().sub(a), g = new T.CylinderGeometry(r2, r1, d.length(), seg, 1);
    const m = mesh(g, kind, part);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.clone().normalize());
    return m;
  };
  const curve = (pts, r, kind = 'paint', part, n = 60, seg = 14, tension = 0.5) => {
    const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', tension);
    return mesh(new T.TubeGeometry(c, n, r, seg, false), kind, part);
  };
  const ball = (p, r, kind, part) => { const m = mesh(new T.SphereGeometry(r, 20, 14), kind, part); m.position.copy(p); return m; };
  const lathe = (prof, kind, part, seg = 96) => {
    const g = new T.LatheGeometry(prof.map(([r, z]) => new T.Vector2(r, z)), seg);
    g.rotateX(Math.PI / 2);
    return mesh(g, kind, part);
  };
  const disc = (r, h, kind, part, seg = 40) => { const g = new T.CylinderGeometry(r, r, h, seg); g.rotateX(Math.PI / 2); return mesh(g, kind, part); };

  const gear = (teeth, r, depth, holes, kind, part, inner = 0.2) => {
    const s = new T.Shape(), n = teeth * 8;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, k = Math.cos(a * teeth);
      const rr = r + 0.045 * Math.sign(k) * Math.pow(Math.abs(k), 0.6);
      i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(rr, 0);
    }
    if (holes) for (let h = 0; h < holes; h++) {
      const a0 = (h / holes) * 6.2832 + 0.16, a1 = ((h + 1) / holes) * 6.2832 - 0.16, p = new T.Path();
      p.absarc(0, 0, r * 0.8, a0, a1, false); p.absarc(0, 0, r * 0.42, a1 - 0.1, a0 + 0.1, true); p.closePath();
      s.holes.push(p);
    } else { const p = new T.Path(); p.absarc(0, 0, inner, 0, 6.2832, true); s.holes.push(p); }
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 20 });
    g.translate(0, 0, -depth / 2);
    return mesh(g, kind, part);
  };

  const root = new T.Group();
  const frontEnd = new T.Group();       // fork, bars, front wheel: knocks when the headset is loose
  const saddleGroup = new T.Group();
  root.add(frontEnd, saddleGroup);

  // ---------- frame
  const seatDir = P.seatTop.clone().sub(P.bb).normalize();
  root.add(tube(P.bb, P.seatTop, 0.15, 0.15));
  root.add(tube(V(2.6, 4.68), V(8.32, 4.84), 0.135));
  root.add(tube(P.bb, V(8.62, 3.9), 0.165));
  root.add(tube(P.headLow.clone().add(V(0.02, -0.06)), P.headTop.clone().add(V(-0.02, 0.06)), 0.2));
  for (const s of [1, -1]) {
    root.add(curve([V(4.1, -0.68, s * 0.22), V(3.0, -0.52, s * 0.42), V(1.2, -0.2, s * 0.62), V(0.12, 0, s * 0.66)], 0.082));
    root.add(curve([V(2.58, 4.62, s * 0.13), V(2.2, 3.7, s * 0.32), V(1.0, 1.7, s * 0.55), V(0.06, 0.1, s * 0.66)], 0.068));
    const drop = tube(V(0, 0, s * 0.62), V(0, 0, s * 0.7), 0.24); root.add(drop);
  }
  root.add(tube(V(2.12, 3.62, -0.3), V(2.12, 3.62, 0.3), 0.05));
  root.add(tube(V(2.98, -0.52, -0.42), V(2.98, -0.52, 0.42), 0.06));
  // lugs
  for (const [a, b, r] of [[P.seatTop.clone().addScaledVector(seatDir, -0.5), P.seatTop.clone().addScaledVector(seatDir, 0.05), 0.185], [P.bb, P.bb.clone().addScaledVector(seatDir, 0.5), 0.185]]) root.add(tube(a, b, r));
  root.add(tube(V(8.32, 4.84), V(7.8, 4.825), 0.17), tube(V(8.6, 3.88), V(8.2, 3.45), 0.2), tube(P.bb, V(4.72, -0.26), 0.2));

  // ---------- bottom bracket (own part)
  root.add(disc(0.27, 0.74, 'metal', 'bb'), disc(0.2, 1.0, 'metal', 'bb'));
  root.children.slice(-2).forEach((m) => m.position.copy(P.bb));
  for (const s of [1, -1]) { const g = gear(12, 0.29, 0.07, 0, 'metal', 'bb', 0.12); g.position.set(P.bb.x, P.bb.y, s * 0.4); root.add(g); }

  // ---------- headset (own part)
  const hd = P.headTop.clone().sub(P.headLow).normalize();
  for (const [p, d] of [[P.headTop, 1], [P.headLow, -1]]) {
    root.add(tube(p.clone().addScaledVector(hd, d * 0.03), p.clone().addScaledVector(hd, d * 0.14), 0.27, 0.27, 'metal', 'headset', 36));
    root.add(tube(p.clone().addScaledVector(hd, d * 0.15), p.clone().addScaledVector(hd, d * 0.24), 0.23, 0.2, 'metal', 'headset', 36));
  }

  // ---------- seatpost and saddle
  saddleGroup.add(tube(P.seatTop.clone().addScaledVector(seatDir, -0.2), V(2.06, 6.36), 0.125, 0.125, 'metal'));
  root.add(tube(P.seatTop.clone().addScaledVector(seatDir, 0.0), P.seatTop.clone().addScaledVector(seatDir, 0.2), 0.2, 0.2, 'metal', 'saddle'));
  root.add(tube(V(2.36, 5.0, -0.24), V(2.36, 5.0, 0.24), 0.07, 0.07, 'metal', 'saddle'));
  saddleGroup.add(tube(V(2.05, 6.3, -0.28), V(2.05, 6.3, 0.28), 0.14, 0.14, 'metal', 'saddle'));
  for (const s of [1, -1]) {
    saddleGroup.add(curve([V(3.38, 6.7, s * 0.06), V(3.0, 6.48, s * 0.16), V(2.3, 6.38, s * 0.22), V(1.6, 6.42, s * 0.22), V(1.05, 6.72, s * 0.4)], 0.04, 'metal', 'saddle'));
    for (const x of [0.92, 1.12]) { }
  }
  {
    const U = 48, W = 28, pos = [], idx = [];
    const width = (u) => 0.17 + 0.62 * Math.pow(T.MathUtils.smoothstep(u, 0.28, 0.86), 1.15) * (1 - 0.35 * Math.pow(T.MathUtils.smoothstep(u, 0.9, 1), 2)) + 0.02 * u;
    const top = (u) => 6.86 + 0.16 * Math.pow(u, 2.2) - 0.05 * Math.sin(u * 3.14) - 0.14 * Math.pow(T.MathUtils.smoothstep(1 - u, 0.9, 1), 2);
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) {
      const u = i / U, v = (j / W) * 2 - 1, w = width(u), a = Math.abs(v);
      const drop = (0.05 + 0.26 * (0.45 + 0.55 * u)) * Math.pow(a, 3.2);
      const endRound = Math.sqrt(Math.max(0, 1 - Math.pow(T.MathUtils.clamp((u - 0.9) / 0.1, 0, 1), 2) * 0.55)) * Math.sqrt(Math.max(0.05, 1 - Math.pow(T.MathUtils.clamp((0.06 - u) / 0.06, 0, 1), 2)));
      pos.push(3.5 - u * 2.75, top(u) - drop - (layer ? 0.05 : 0), Math.sin(v * 1.45) * w * endRound);
    }
    const n = (U + 1) * (W + 1), at = (l, i, j) => l * n + i * (W + 1) + j;
    for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) {
      idx.push(at(0, i, j), at(0, i, j + 1), at(0, i + 1, j), at(0, i, j + 1), at(0, i + 1, j + 1), at(0, i + 1, j));
      idx.push(at(1, i, j), at(1, i + 1, j), at(1, i, j + 1), at(1, i, j + 1), at(1, i + 1, j), at(1, i + 1, j + 1));
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = mesh(g, 'matte', 'saddle'); m.material.side = T.DoubleSide; saddleGroup.add(m);
  }

  // ---------- fork
  const fk = (s) => curve([P.crown.clone().add(V(0.02, 0, s * 0.3)), V(9.02, 2.6, s * 0.44), V(9.55, 1.15, s * 0.5), V(9.95, 0.42, s * 0.52), V(10.38, 0.02, s * 0.54)], 0.088);
  frontEnd.add(fk(1), fk(-1), tube(P.crown.clone().add(V(0.01, 0, -0.36)), P.crown.clone().add(V(0.01, 0, 0.36)), 0.15));
  frontEnd.add(tube(P.crown, P.headLow, 0.15));
  for (const s of [1, -1]) frontEnd.add(tube(V(10.4, 0, s * 0.5), V(10.4, 0, s * 0.58), 0.2));

  // ---------- stem, bars, grips, levers
  const st = P.headTop.clone().addScaledVector(hd, 0.95);
  frontEnd.add(tube(P.headTop, st, 0.13, 0.13, 'metal'), ball(st, 0.165, 'metal'));
  const bc = st.clone().add(V(0.95, 0.1));
  frontEnd.add(tube(st, bc, 0.125, 0.115, 'metal'), tube(bc.clone().add(V(0, 0, -0.24)), bc.clone().add(V(0, 0, 0.24)), 0.19, 0.19, 'metal'));
  for (const s of [1, -1]) {
    const pts = [[0, 0, 0], [0.02, 0, 0.7], [0.12, 0.14, 1.4], [0, 0.3, 2.1], [-0.6, 0.32, 2.55], [-1.5, 0.2, 2.75], [-2.35, 0.05, 2.85]].map(([x, y, z]) => bc.clone().add(V(x, y, s * z)));
    frontEnd.add(curve(pts, 0.105, 'metal', null, 90));
    frontEnd.add(tube(bc.clone().add(V(-1.25, 0.235, s * 2.72)), bc.clone().add(V(-2.5, 0.02, s * 2.86)), 0.165, 0.175, 'matte'));
    frontEnd.add(curve([[-0.75, 0.2, 2.6], [-0.75, 0.02, 2.66], [-1.2, -0.14, 2.74], [-2.0, -0.3, 2.84], [-2.3, -0.28, 2.86]].map(([x, y, z]) => bc.clone().add(V(x, y, s * z))), 0.055, 'metal', 'lever', 40));
    frontEnd.add(tube(bc.clone().add(V(-0.7, 0.3, s * 2.5)), bc.clone().add(V(-0.85, 0.26, s * 2.62)), 0.17, 0.17, 'metal'));
  }
  // cables
  frontEnd.add(curve([bc.clone().add(V(-0.66, 0.16, 2.55)), bc.clone().add(V(0.75, 0.2, 1.9)), bc.clone().add(V(1.15, -0.8, 0.8)), V(9.72, 4.1, 0.1), V(9.2, 3.56, 0)], 0.034, 'rubber', 'cable'));
  root.add(curve([bc.clone().add(V(-0.66, 0.16, -2.55)), bc.clone().add(V(0.6, 0.1, -1.8)), bc.clone().add(V(0.7, -1.1, -0.5)), V(8.5, 4.55, 0.24), V(7.9, 4.55, 0.16), V(5.2, 4.49, 0.1), V(3.1, 4.42, 0.1), V(2.45, 4.1, 0), V(2.3, 3.62, 0)], 0.034, 'rubber', null, 120));
  root.add(curve([bc.clone().add(V(-0.7, 0.1, 2.5)), bc.clone().add(V(0.4, -0.4, 1.4)), V(8.9, 4.4, 0.35), V(8.3, 3.4, 0.2), V(6.4, 1.3, 0.2), V(4.7, -0.55, 0.2), V(3.6, -0.72, 0.42), V(1.4, -0.34, 0.72), V(0.1, -0.75, 0.9)], 0.034, 'rubber', 'gearcable', 160));

  // ---------- wheels
  const wheel = (which) => {
    const g = new T.Group(), R = 3.32, N = 32;
    const tyre = mesh(new T.TorusGeometry(R, 0.2, 22, 160), 'rubber', which + 'Tyre'); g.add(tyre);
    // rim with a proper box section
    g.add(lathe([[3.02, -0.12], [3.2, -0.14], [3.24, -0.1], [3.1, 0], [3.24, 0.1], [3.2, 0.14], [3.02, 0.12], [2.94, 0.05], [2.94, -0.05], [3.02, -0.12]], 'metal', which + 'Rim', 160));
    g.add(lathe([[0.001, -0.6], [0.07, -0.6], [0.07, -0.42], [0.3, -0.4], [0.3, -0.34], [0.15, -0.28], [0.13, 0], [0.15, 0.28], [0.3, 0.34], [0.3, 0.4], [0.07, 0.42], [0.07, 0.6], [0.001, 0.6]], 'metal', which + 'Hub', 40));
    const sp = new T.CylinderGeometry(0.0165, 0.0165, 1, 6), inst = new T.InstancedMesh(sp, shared.metal, N - 1), m4 = new T.Matrix4(), q = new T.Quaternion();
    inst.castShadow = true;
    let k = 0;
    for (let i = 0; i < N; i++) {
      const side = i % 2 ? 1 : -1, dir = (i >> 1) % 2 ? 1 : -1;
      const aRim = (i / N) * Math.PI * 2, aHub = aRim + dir * 1.18;
      const a = V(Math.cos(aHub) * 0.26, Math.sin(aHub) * 0.26, side * 0.37), b = V(Math.cos(aRim) * 2.98, Math.sin(aRim) * 2.98, side * 0.03);
      if (i === 6) { // the one spoke that can come loose
        const s = tube(a, b, 0.017, 0.017, 'metal', which + 'Spoke', 8); g.add(s);
        const nip = tube(a.clone().lerp(b, 0.94), b, 0.03, 0.03, 'metal', which + 'Spoke', 10); g.add(nip);
        g.userData.loose = s; continue;
      }
      const d = b.clone().sub(a); q.setFromUnitVectors(Y, d.clone().normalize());
      m4.compose(a.clone().addScaledVector(d, 0.5), q, V(1, d.length(), 1)); inst.setMatrixAt(k++, m4);
    }
    g.add(inst);
    const val = tube(V(Math.cos(2) * 2.95, Math.sin(2) * 2.95), V(Math.cos(2) * 2.6, Math.sin(2) * 2.6), 0.04, 0.028, 'metal', which + 'Tyre', 10); g.add(val);
    return g;
  };
  const rearW = wheel('rear'), frontW = wheel('front');
  rearW.position.copy(P.rear); frontW.position.copy(P.front);
  root.add(rearW); frontEnd.add(frontW);
  for (const [w, o] of [[P.rear, root], [P.front, frontEnd]]) { const n = disc(0.13, 1.56, 'metal', null, 6); n.position.copy(w); o.add(n); }

  // ---------- mudguards
  const guard = (c, a0, a1, parent, part) => {
    const s = new T.Shape(); s.absarc(0, 0, 0.33, 0.35, Math.PI - 0.35, false); s.absarc(0, 0, 0.3, Math.PI - 0.35, 0.35, true);
    const pts = []; for (let i = 0; i <= 60; i++) { const a = a0 + ((a1 - a0) * i) / 60; pts.push(V(Math.cos(a) * 3.45, Math.sin(a) * 3.45)); }
    // sweep by hand: cross-section across z, bulging outwards
    const pos = [], idx = [], M = 14;
    pts.forEach((p) => { const n = p.clone().normalize(); for (let j = 0; j <= M; j++) { const t = (j / M) * 2 - 1; const q = p.clone().addScaledVector(n, 0.17 * (1 - t * t)); pos.push(q.x, q.y, t * 0.32); } });
    for (let i = 0; i < 60; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = mesh(g, 'paint', part); m.material.side = T.DoubleSide; m.position.copy(c); parent.add(m);
    return m;
  };
  guard(P.rear, 0.32, 3.32, root, 'guard');
  guard(P.front, 0.62, 3.35, frontEnd, null);
  const stay = (c, a, parent, part, z = 0.34) => { for (const s of [1, -1]) parent.add(tube(c.clone().add(V(0, 0, s * 0.7)), c.clone().add(V(Math.cos(a) * 3.5, Math.sin(a) * 3.5, s * z)), 0.032, 0.032, 'metal', part, 8)); };
  stay(P.rear, 2.62, root, 'guard'); stay(P.rear, 3.22, root, 'guard'); stay(P.front, 3.05, frontEnd, null);
  for (const s of [1, -1]) { const b = disc(0.09, 0.1, 'metal', 'guard', 6); b.position.set(Math.cos(2.62) * 3.5, Math.sin(2.62) * 3.5, s * 0.36); root.add(b); }

  // ---------- rim brakes
  const arms = { front: [], rear: [] };
  const brake = (parent, piv, rimPt, up, key) => {
    for (const s of [1, -1]) {
      const g = new T.Group(); g.position.copy(piv).setZ(s * 0.5); 
      const L = up.clone().multiplyScalar(1.12);
      g.add(tube(V(0, 0, s * 0.06), L.clone().setZ(s * 0.02), 0.1, 0.07, 'metal', key + 'Brake', 14), disc(0.13, 0.22, 'metal', key + 'Brake', 20));
      const pad = mesh(new T.CapsuleGeometry(0.105, 0.62, 6, 14), 'rubber', key + 'Brake');
      const rel = rimPt.clone().sub(piv); pad.position.set(rel.x, rel.y, -s * 0.24);
      pad.rotation.z = Math.atan2(rimPt.y - (key === 'front' ? 0 : 0), rimPt.x - (key === 'front' ? P.front.x : 0)); pad.scale.z = 0.8;
      g.add(pad, tube(V(rel.x, rel.y, -s * 0.18), V(rel.x, rel.y, s * 0.1), 0.045, 0.045, 'metal', key + 'Brake', 10));
      g.userData.s = s; parent.add(g); arms[key].push(g);
    }
  };
  {
    const a = 2.68, rp = P.front.clone().add(V(Math.cos(a) * 3.1, Math.sin(a) * 3.1));
    // on the fork blades
    const u = V(-0.4, 1).normalize(), t = 2.63;
    brake(frontEnd, V(9.02, 2.52), P.front.clone().add(V(Math.cos(2.03) * 3.1, Math.sin(2.03) * 3.1)), V(-0.33, 0.95).normalize(), 'front');
    const ra = 1.0;
    brake(root, V(1.52, 2.55), V(Math.cos(1.05) * 3.1, Math.sin(1.05) * 3.1), V(0.45, 0.9).normalize(), 'rear');
  }

  // ---------- drivetrain
  const crank = new T.Group(); crank.position.copy(P.bb); root.add(crank);
  const cz = 0.62;
  const ring = gear(46, 0.95, 0.06, 5, 'metal', 'ring'); ring.position.z = cz; crank.add(ring);
  const pedals = [];
  for (const s of [1, -1]) {
    const ang = s === 1 ? 0 : Math.PI, L = 1.72, dir = V(Math.cos(ang), Math.sin(ang));
    const arm = new T.Shape(); arm.absarc(0, 0, 0.2, Math.PI / 2, -Math.PI / 2, false); arm.absarc(L, 0, 0.145, -Math.PI / 2, Math.PI / 2, false); arm.closePath();
    const g = new T.ExtrudeGeometry(arm, { depth: 0.11, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 3 });
    const m = mesh(g, 'metal', s === 1 ? 'crank' : null); m.rotation.z = ang; m.position.z = s === 1 ? cz + 0.12 : -cz - 0.25; crank.add(m);
    const bolt = disc(0.1, 0.1, 'metal', s === 1 ? 'crank' : null, 8); bolt.position.z = s === 1 ? cz + 0.3 : -cz - 0.3; crank.add(bolt);
    const ped = new T.Group(); ped.position.set(dir.x * L, dir.y * L, s * (cz + 0.75));
    const pk = s === 1 ? 'crank' : null;
    ped.add(disc(0.075, 0.95, 'metal', pk, 16));
    for (const x of [-0.34, 0.34]) { const b = mesh(new T.BoxGeometry(0.07, 0.2, 0.86), 'metal', pk); b.position.x = x; ped.add(b); }
    for (const z of [-0.4, 0.4]) { const b = mesh(new T.BoxGeometry(0.72, 0.18, 0.06), 'metal', pk); b.position.z = z; ped.add(b); }
    crank.add(ped); pedals.push(ped);
  }
  const cassette = new T.Group(); cassette.position.copy(P.rear); root.add(cassette);
  [[30, 0.62], [26, 0.55], [22, 0.47], [19, 0.41], [16, 0.35], [13, 0.29]].forEach(([n, r], i) => { const c = gear(n, r, 0.028, 0, 'metal', 'cassette', 0.16); c.position.z = 0.42 + i * 0.048; cassette.add(c); });

  // derailleur
  const chZ1 = cz, chZ0 = 0.515, J1 = V(0.2, -1.02, chZ0), J2 = V(0.02, -1.78, chZ0), jr = 0.2;
  const jock = [J1, J2].map((p) => { const j = gear(11, jr, 0.05, 0, 'metal', 'mech', 0.06); j.position.copy(p); root.add(j); return j; });
  for (const z of [-0.075, 0.075]) root.add(tube(J1.clone().add(V(0.01, 0.05, z)), J2.clone().add(V(0, -0.05, z)), 0.075, 0.07, 'metal', 'mech', 10));
  root.add(tube(V(0.02, -0.1, 0.74), V(0.12, -0.5, 0.8), 0.11, 0.1, 'metal', 'mech'), tube(V(0.12, -0.5, 0.86), V(0.24, -0.98, 0.66), 0.13, 0.12, 'metal', 'mech'), ball(V(0.12, -0.5, 0.82), 0.14, 'metal', 'mech'));

  // chain: tangents between oriented circles, sampled at half-inch pitch
  const C = [[P.bb.x, P.bb.y, 0.95, 1, chZ1], [J2.x, J2.y, jr, 1, chZ0], [J1.x, J1.y, jr, -1, chZ0], [0, 0, 0.47, 1, chZ0]];
  const tan = C.map((a, i) => {
    const b = C[(i + 1) % C.length], dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy);
    const phi = Math.atan2(dy, dx) - Math.asin((a[3] * a[2] - b[3] * b[2]) / D), mx = -Math.sin(phi), my = Math.cos(phi);
    return { p: [a[0] + a[3] * a[2] * mx, a[1] + a[3] * a[2] * my], q: [b[0] + b[3] * b[2] * mx, b[1] + b[3] * b[2] * my], z0: a[4], z1: b[4] };
  });
  const path = [];
  tan.forEach((t, i) => {
    const n = 40; for (let k = 0; k < n; k++) { const f = k / n; path.push(V(t.p[0] + (t.q[0] - t.p[0]) * f, t.p[1] + (t.q[1] - t.p[1]) * f, t.z0 + (t.z1 - t.z0) * f)); }
    const c = C[(i + 1) % C.length], nx = tan[(i + 1) % C.length];
    let a0 = Math.atan2(t.q[1] - c[1], t.q[0] - c[0]), a1 = Math.atan2(nx.p[1] - c[1], nx.p[0] - c[0]);
    if (c[3] === 1) while (a1 > a0) a1 -= Math.PI * 2; else while (a1 < a0) a1 += Math.PI * 2;
    for (let k = 0; k < 30; k++) { const a = a0 + ((a1 - a0) * k) / 30; path.push(V(c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2], c[4])); }
  });
  const cum = [0]; for (let i = 1; i <= path.length; i++) cum.push(cum[i - 1] + path[i - 1].distanceTo(path[i % path.length]));
  const total = cum.at(-1), LN = Math.round(total / 0.127 / 2) * 2, pitch = total / LN;
  const at = (s, out) => { s = ((s % total) + total) % total; let lo = 0, hi = path.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; cum[m] <= s ? (lo = m) : (hi = m); } return out.lerpVectors(path[lo], path[(lo + 1) % path.length], (s - cum[lo]) / (cum[lo + 1] - cum[lo])); };
  const plate = () => { const s = new T.Shape(), r = 0.05, h = pitch / 2; s.absarc(-h, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false); s.quadraticCurveTo(0, -0.022, h, -r); s.absarc(h, 0, r, -Math.PI / 2, Math.PI / 2, false); s.quadraticCurveTo(0, 0.022, -h, r); return s; };
  const plateGeo = (z) => { const a = new T.ExtrudeGeometry(plate(), { depth: 0.014, bevelEnabled: false, curveSegments: 5 }), b = a.clone(); a.translate(0, 0, z); b.translate(0, 0, -z - 0.014); return [a, b]; };
  const chainMeshes = [];
  for (const [par, z] of [[0, 0.036], [1, 0.052]]) for (const g of plateGeo(z)) { const im = new T.InstancedMesh(g, matFor('chain', 'metal'), LN / 2); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.par = par; root.add(im); chainMeshes.push(im); }
  const pinG = new T.CylinderGeometry(0.032, 0.032, 0.13, 8); pinG.rotateX(Math.PI / 2);
  const pins = new T.InstancedMesh(pinG, matFor('chain', 'metal'), LN); pins.frustumCulled = false; pins.castShadow = true; root.add(pins);
  const a = V(0, 0), b = V(0, 0), m4 = new T.Matrix4(), q = new T.Quaternion(), one = V(1, 1, 1), mid = V(0, 0), ax = V(0, 0, 1);
  const setChain = (off) => {
    for (let i = 0; i < LN; i++) {
      at(off + i * pitch, a); at(off + (i + 1) * pitch, b);
      q.setFromAxisAngle(ax, Math.atan2(b.y - a.y, b.x - a.x)); mid.addVectors(a, b).multiplyScalar(0.5); m4.compose(mid, q, one);
      for (const cm of chainMeshes) if (cm.userData.par === i % 2) cm.setMatrixAt(i >> 1, m4);
      m4.makeTranslation(a.x, a.y, a.z); pins.setMatrixAt(i, m4);
    }
    chainMeshes.forEach((c) => (c.instanceMatrix.needsUpdate = true)); pins.instanceMatrix.needsUpdate = true;
  };

  // bottle cage bosses, lamp, bell
  { const l = P.headTop.clone().add(V(0.62, 0.0)); frontEnd.add(tube(l.clone().add(V(-0.02, 0, 0)), l.clone().add(V(0.42, -0.02, 0)), 0.2, 0.3, 'paint', null, 32), tube(st.clone().add(V(0.1, -0.1)), l.clone().add(V(0.1, 0.1)), 0.05, 0.05, 'metal')); const lens = ball(l.clone().add(V(0.4, -0.02, 0)), 0.29, 'metal'); lens.scale.x = 0.4; frontEnd.add(lens); }

  // ---------- workstand
  const stand = new T.Group();
  stand.add(tube(V(-5.1, -22), V(-5.1, 7.0), 0.3, 0.3, 'paint', null, 32), ball(V(-5.1, 7.0), 0.3, 'paint'));
  stand.add(tube(V(-5.55, 5.9), V(-4.65, 5.9), 0.42, 0.42, 'paint', null, 32), tube(V(-5.1, 5.9), V(1.35, 5.9), 0.19, 0.19, 'metal', null, 28));
  stand.add(tube(V(-4.65, 5.9), V(-4.3, 5.9), 0.34, 0.26, 'paint', null, 32));
  stand.add(tube(V(1.2, 5.9), V(1.75, 5.9), 0.3, 0.3, 'paint', null, 28));
  for (const s of [1, -1]) { const j = mesh(new T.BoxGeometry(1.0, 0.72, 0.16), 'paint'); j.position.set(2.08, 5.9, s * 0.24); stand.add(j); }
  stand.add(tube(V(1.5, 5.9, 0.2), V(1.5, 5.9, 0.95), 0.07, 0.07, 'metal'), tube(V(1.2, 5.65, 0.95), V(1.8, 6.15, 0.95), 0.09, 0.09, 'paint'));

  // ---------- behaviour
  const state = { wheel: 0, crank: 0 };
  const api = {
    root, stand, frontEnd, saddleGroup, parts, rearW, frontW,
    pose(wheelA, crankA) {
      state.wheel = wheelA; state.crank = crankA;
      rearW.rotation.z = -wheelA; frontW.rotation.z = -wheelA * 0.92 - 0.4;
      crank.rotation.z = -crankA; pedals.forEach((p) => (p.rotation.z = crankA));
      cassette.rotation.z = -crankA * (0.95 / 0.47);
      jock[1].rotation.z = -crankA * (0.95 / jr); jock[0].rotation.z = crankA * (0.95 / jr);
      setChain(crankA * 0.95);
    },
    squeeze(k) { for (const key of ['front']) arms[key].forEach((g) => { g.position.z = g.userData.s * (0.5 - 0.09 * k); }); },
    hot: {},
    heat(name, k) { // 0 rest, 1 red
      const p = parts[name]; if (!p) return;
      for (const m of Object.values(p)) { m.color.copy(m.userData.rest).lerp(hot, k); m.emissive.copy(hot); m.emissiveIntensity = 0.22 * k; }
    }
  };
  api.pose(0.3, 0.55);
  return api;
}
