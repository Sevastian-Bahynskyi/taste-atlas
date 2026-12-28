// things.js: what else is in the room. Everyday objects at their real size, so the lantern has a scale: a coin, a mug, a folded map,
// a matchbox, and the box it is sent in. All made here, no pictures.
import { THREE, paint, lathe, rng } from "../../../techniques/recipes/scenes/_stage.js";
import { U } from "./lantern.js";

const mm = (pts) => pts.map(([r, y, k]) => [r * U, y * U, k === undefined ? undefined : k * U]);
const std = (o) => new THREE.MeshPhysicalMaterial(o);
const mesh = (geo, mat, name = "") => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.name = name; return m; };

/** A hiking map: contour lines from one height field, a lake, a path and a grid. 210 × 148 mm, folded in eight. */
function mapSheet() {
  const r = rng(4), hills = Array.from({ length: 9 }, () => [r() * 1.5, r(), 0.05 + r() * 0.12, 0.5 + r()]), z = (u, v) => hills.reduce((s, [a, b, w, h]) => s + h * Math.exp(-((u - a) ** 2 + (v - b) ** 2) / w), 0);
  return paint(1500, 1057, (x, w, h) => {
    x.fillStyle = "#f3ecd8"; x.fillRect(0, 0, w, h); const S = 5, nx = w / S, ny = Math.floor(h / S), g = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => z(i / ny, j / ny)));
    const band = (lo, hi, c) => { x.fillStyle = c; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (g[j][i] >= lo && g[j][i] < hi) x.fillRect(i * S, j * S, S + 1, S + 1); }; band(-1, 0.5, "#a9cfd6"); band(0.5, 0.95, "#dbe3bd"); band(1.75, 9, "#ead2a8");
    x.strokeStyle = "#a9713f"; for (let L = 0.5, n = 0; L < 3.4; L += 0.11, n++) { x.lineWidth = n % 5 ? 1.6 : 3.4; x.beginPath(); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], d = g[j + 1][i], p = []; if (a < L !== b < L) p.push([i + (L - a) / (b - a), j]); if (b < L !== c < L) p.push([i + 1, j + (L - b) / (c - b)]); if (c < L !== d < L) p.push([i + (L - d) / (c - d), j + 1]); if (d < L !== a < L) p.push([i, j + (L - a) / (d - a)]); if (p.length > 1) { x.moveTo(p[0][0] * S, p[0][1] * S); x.lineTo(p[1][0] * S, p[1][1] * S); } } x.stroke(); }
    x.strokeStyle = "rgba(40,80,120,.35)"; x.lineWidth = 1.5; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * 150, 0); x.lineTo(i * 150, h); x.moveTo(0, i * 150); x.lineTo(w, i * 150); x.stroke(); }
    x.strokeStyle = "#c22f1d"; x.lineWidth = 7; x.setLineDash([22, 14]); x.beginPath(); x.moveTo(80, 930); x.bezierCurveTo(420, 760, 360, 420, 720, 520); x.bezierCurveTo(1010, 600, 960, 220, 1420, 130); x.stroke(); x.setLineDash([]); x.fillStyle = "#c22f1d"; x.beginPath(); x.arc(720, 520, 17, 0, 7); x.fill();
    x.fillStyle = "#2b2a26"; x.font = "700 44px Gabarito, Arial"; x.fillText("Hut", 748, 505); x.fillText("Long Lake", 150, 180);
    for (let i = 0; i < 4; i++) { const q = x.createLinearGradient(i * 375, 0, (i + 1) * 375, 0); q.addColorStop(0, i % 2 ? "rgba(60,40,10,.17)" : "rgba(255,255,255,.2)"); q.addColorStop(0.5, "rgba(120,90,50,0)"); q.addColorStop(1, i % 2 ? "rgba(255,255,255,.18)" : "rgba(60,40,10,.17)"); x.fillStyle = q; x.fillRect(i * 375, 0, 375, h); } x.fillStyle = "rgba(60,40,10,.16)"; x.fillRect(0, h / 2, w, 5);
  }, { srgb: true });
}

export function things() {
  const M = { enamel: std({ color: "#f6f3ea", roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 }), rim: std({ roughness: 0.3, clearcoat: 1 }), tea: std({ color: "#3a1a0c", roughness: 0.08 }), coin: std({ color: "#ffd88a", metalness: 0.75, roughness: 0.38 }), nickel: std({ color: "#dcd9d2", metalness: 1, roughness: 0.28 }), kraft: std({ color: "#c39a68", roughness: 0.86 }), tape: std({ roughness: 0.4 }) };
  const out = { M };
  // mug: 80 mm wide and high, dark rim, one chip in the rim's paint is left to the imagination
  const mug = new THREE.Group(); mug.add(mesh(lathe(mm([[0, 1.5, 0], [34, 1.5, 1], [38, 5, 3], [40, 78, 0], [38.6, 78, 0], [36.8, 7, 3], [0, 5, 0]]), 72), M.enamel)); const lip = mesh(new THREE.TorusGeometry(39.4 * U, 1.3 * U, 10, 72).rotateX(Math.PI / 2), M.rim); lip.position.y = 78 * U; mug.add(lip);
  const ear = new THREE.CatmullRomCurve3([[39, 66], [52, 66], [61, 58], [62, 42], [54, 28], [39, 24]].map(([x, y]) => new THREE.Vector3(x * U, y * U, 0))); mug.add(mesh(new THREE.TubeGeometry(ear, 40, 3.6 * U, 12), M.enamel)); const tea = mesh(new THREE.CircleGeometry(38 * U, 48).rotateX(-Math.PI / 2), M.tea); tea.position.y = 62 * U; mug.add(tea); out.mug = mug;
  // a coin of 25 mm with a milled edge: the one tool the lantern asks for
  const coin = new THREE.Group(), face = paint(512, 512, (x) => { x.fillStyle = "#808080"; x.fillRect(0, 0, 512, 512); x.strokeStyle = "#e8e8e8"; x.lineWidth = 22; x.beginPath(); x.arc(256, 256, 238, 0, 7); x.stroke(); x.fillStyle = "#e0e0e0"; x.textAlign = "center"; x.font = "900 300px Gabarito, Arial"; x.fillText("9", 256, 362); x.lineWidth = 7; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; x.beginPath(); x.moveTo(256 + Math.cos(a) * 196, 256 + Math.sin(a) * 196); x.lineTo(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212); x.stroke(); } });
  M.coin.bumpMap = face; M.coin.bumpScale = 6; const edge = mesh(new THREE.CylinderGeometry(12.6 * U, 12.6 * U, 2.1 * U, 90), M.coin); coin.add(edge); out.coin = coin;
  // map, lying half open so its folds catch the light
  const map = new THREE.Group(), geo = new THREE.PlaneGeometry(210 * U, 148 * U, 32, 2).rotateX(-Math.PI / 2), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const t = (q.getX(i) / (210 * U) + 0.5) * 4, k = t % 1, up = Math.floor(t) % 2 ? 1 - k : k; q.setY(i, (0.8 + up * 6) * U); } geo.computeVertexNormals(); M.map = std({ map: mapSheet(), roughness: 0.8, side: THREE.DoubleSide }); map.add(mesh(geo, M.map)); out.map = map;
  // matchbox 53 × 36 × 15 with two matches beside it
  const label = paint(512, 348, (x, w, h) => { x.fillStyle = "#f3e3c0"; x.fillRect(0, 0, w, h); x.fillStyle = "#c22f1d"; x.fillRect(18, 18, w - 36, h - 36); x.fillStyle = "#f3e3c0"; x.textAlign = "center"; x.font = "850 92px Gabarito, Arial"; x.fillText("Spare", w / 2, 160); x.fillText("matches", w / 2, 256); }, { srgb: true });
  M.match = std({ map: label, roughness: 0.75 }); M.wood = std({ color: "#e3c08c", roughness: 0.8 }); M.strike = std({ color: "#5b2f22", roughness: 0.9 }); M.tip = std({ color: "#a32a1a", roughness: 0.7 }); const matches = new THREE.Group(), mb = mesh(new THREE.BoxGeometry(53 * U, 15 * U, 36 * U), [M.wood, M.wood, M.match, M.wood, M.strike, M.strike]); mb.position.y = 7.5 * U; matches.add(mb); for (const [x, z, a] of [[44, 10, 0.5], [50, -2, 0.9]]) { const s = new THREE.Group(); s.add(mesh(new THREE.BoxGeometry(43 * U, 2 * U, 2 * U), M.wood)); const t = mesh(new THREE.SphereGeometry(1.9 * U, 12, 8), M.tip); t.position.x = 22 * U; s.add(t); s.position.set(x * U, 1.1 * U, z * U); s.rotation.y = a; matches.add(s); } out.matches = matches;
  // the box: 112 × 100 × 176 mm of plain card, coloured tape, the name printed large
  const side = (name) => paint(704, 1106, (x, w, h) => { x.fillStyle = "#c39a68"; x.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? "rgba(90,58,24,.10)" : "rgba(255,236,200,.12)"; x.fillRect(r() * w, r() * h, 1 + r() * 14, 1 + r() * 2); } x.fillStyle = "#3a2312"; if (name) { x.textAlign = "center"; x.font = "900 214px Gabarito, Arial"; x.save(); x.translate(w / 2, h * 0.5); x.fillText("Lomme", 0, 60); x.restore(); x.font = "600 46px Gabarito, Arial"; x.fillText("one lantern, nine parts", w / 2, h * 0.5 + 142); x.lineWidth = 7; x.strokeStyle = "#3a2312"; for (const a of [250, 454]) { x.beginPath(); x.moveTo(a, 1010); x.lineTo(a, 900); x.moveTo(a - 30, 934); x.lineTo(a, 896); x.lineTo(a + 30, 934); x.moveTo(a - 40, 1024); x.lineTo(a + 40, 1024); x.stroke(); } } }, { srgb: true });
  M.card = std({ map: side(true), roughness: 0.86 }); M.plain = std({ map: side(false), roughness: 0.86 }); const box = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(112 * U, 176 * U, 100 * U), [M.plain, M.plain, M.plain, M.plain, M.card, M.plain]); body.castShadow = body.receiveShadow = true; body.position.y = 88 * U; box.add(body); for (const [w, h, d, y, z] of [[26, 0.4, 100.6, 176.2, 0], [26, 34, 0.5, 159.4, 50.2]]) { const t = mesh(new THREE.BoxGeometry(w * U, h * U, d * U), M.tape); t.position.set(0, y * U, z * U); box.add(t); } out.box = box;
  out.paint = (c) => { M.rim.color.set(c.word === c.b ? c.a : c.b); M.tape.color.set(c.a); };
  out.env = (tex, k) => Object.values(M).forEach((m) => { m.envMap = tex; m.envMapIntensity = k; });
  return out;
}
