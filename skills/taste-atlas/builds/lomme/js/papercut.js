// papercut.js: the one sheet of cut paper that stands in front of the light and becomes the landscape on the wall.
// Six things the lantern cannot do, side by side, 200 units each. A unit is a millimetre on the wall; y runs down, the ground is at 300.
// The sheet is a list of steps in cutting order: ink and pen leave paper standing, hole and slit let the light through again.
// `VEIL` is a second sheet of thin paper that only dims the light. The same strings paint the texture in the room (canvas)
// and the flat picture for a page without 3D (SVG).
export const W = 1200, H = 440, GROUND = 300;
export const STEPS = [], VEIL = [];
const f = (v) => Math.round(v * 10) / 10, P = (pts, close = true) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + (close ? "Z" : "");
const ink = (...ds) => ds.forEach((d) => STEPS.push({ d })), hole = (...ds) => ds.forEach((d) => STEPS.push({ d, hole: true })), pen = (d, w) => STEPS.push({ d, w }), slit = (d, w) => STEPS.push({ d, w, hole: true });
const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
const place = (pts, x, y, a = 0, k = 1) => pts.map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * k, y + (u * Math.sin(a) + v * Math.cos(a)) * k]);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** A spruce: tiers of drooping branches with toothed ends, and slits where light comes through. */
function spruce(x, h, w, base = GROUND + 6, veil = false) {
  const L = [], n = Math.max(4, Math.round(h / 12));
  for (let i = 0; i <= n; i++) { const t = i / n, y = base - 10 - h * (1 - t), r = (w / 2) * (0.1 + 0.9 * t ** 0.85) * (0.86 + rnd() * 0.24); L.push([r * 0.34, y - 4], [r * 0.74, y + 4], [r, y + 11], [r * 0.62, y + 8]); }
  const d = P([[x, base - h - 15], ...L.map(([r, y]) => [x + r, y]), [x + 3, base - 2], [x + 3, base + 2], [x - 3, base + 2], [x - 3, base - 2], ...L.reverse().map(([r, y]) => [x - r * (0.9 + rnd() * 0.18), y])]);
  if (veil) return void VEIL.push(d); ink(d);
  for (let i = 2; i < n; i++) { const t = i / n, y = base - 8 - h * (1 - t), r = (w / 2) * t * 0.62; for (const s of [-1, 1]) if (rnd() < 0.8) slit(`M${f(x + s * 2.6)} ${f(y - 3)}q${f(s * r * 0.5)} 1 ${f(s * r)} ${f(7)}`, 1.3); }
}
/** Grass along the edge of the ground: single bent blades, in tufts. */
function grass(a, b, tall = 15) { for (let x = a; x < b; x += 1.6 + rnd() * 5) { const h = tall * (0.35 + rnd() * 0.65) * (0.6 + 0.4 * Math.sin(x / 17)), lean = (rnd() - 0.42) * 11; ink(`M${f(x - 1.1)} 308Q${f(x + lean * 0.2)} ${f(304 - h * 0.6)} ${f(x + lean)} ${f(303 - h)}Q${f(x + lean * 0.3 + 1.4)} ${f(304 - h * 0.5)} ${f(x + 1.3)} 308Z`); } }
/** A six-armed snow crystal; every arm carries the same side branches. */
function crystal(x, y, r, a0 = 0, rich = true) {
  const arms = [], hex = (q) => P(Array.from({ length: 6 }, (_, k) => [x + Math.cos(a0 + 0.5236 + (k * Math.PI) / 3) * q, y + Math.sin(a0 + 0.5236 + (k * Math.PI) / 3) * q]));
  for (let k = 0; k < 6; k++) { const a = a0 + (k * Math.PI) / 3, go = (d, b, l) => { const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; return `M${f(px)} ${f(py)}L${f(px + Math.cos(a + b) * l)} ${f(py + Math.sin(a + b) * l)}`; };
    arms.push(`M${f(x)} ${f(y)}L${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)}`); for (const [d, l] of rich ? [[0.34, 0.16], [0.48, 0.28], [0.63, 0.34], [0.78, 0.2], [0.9, 0.1]] : [[0.5, 0.32], [0.76, 0.2]]) for (const s of [-1, 1]) arms.push(go(r * d, s * 1.047, r * l)); }
  pen(arms.join(""), Math.max(1.7, r * 0.045)); if (rich) { ink(hex(r * 0.27)); hole(hex(r * 0.2)); ink(hex(r * 0.13)); hole(hex(r * 0.06)); } else ink(hex(r * 0.2));
}
/** The lantern in miniature, cracked, so the story keeps its main person. Origin at the foot, k = units per millimetre. */
function brokenLantern(x, y, k, a) {
  const q = (pts) => P(place(pts, x, y, a, k)), side = (pts) => [...pts, ...pts.map(([u, v]) => [-u, v]).reverse()];
  ink(q(side([[0, 0], [37, 0], [38, -8], [38, -43], [36, -45], [38, -46], [38, -55], [30, -56], [0, -56]])), q(side([[0, -120], [14, -119], [30, -116.5], [38, -112], [38, -104.5], [0, -104.5]])), q(side([[0, -57], [6, -57], [6, -76], [3, -81], [0, -82]])));
  ink(q([[-30, -57], [-34.5, -70], [-35, -83], [-29, -72], [-26, -61], [-22, -57]]), q([[30, -57], [34, -68], [28, -63], [23, -57]]), q([[34, -88], [33.4, -97], [30, -104], [17, -104], [29, -97]]));
  pen(P(place([[-40, -30], [-43, -34], [-43, -104], [-40, -112], [-28, -121], [-25, -127], [-25, -136], [-21, -146], [-12, -151], [0, -152.5], [12, -151], [21, -146], [25, -136], [25, -127], [28, -121], [40, -112], [43, -104], [43, -34], [40, -30]], x, y, a, k), false), 4 * k); slit(P(place([[-38, -45], [38, -45]], x, y, a, k), false), 1.8 * k); slit(P(place([[-38, -9], [38, -9]], x, y, a, k), false), 1.8 * k);
}

// ---- the ground: one dark mass, wide enough for any screen; behind it thin paper with hills and a far forest ----
{
  const top = []; for (let x = -500; x <= W + 500; x += 10) top.push([x, GROUND + 5 + 2.4 * Math.sin(x / 71) + 1.8 * Math.sin(x / 29 + 1)]); ink(P([...top, [W + 500, 900], [-500, 900]]));
  const hill = (x) => 232 - 34 * Math.sin(x / 190 + 0.6) - 14 * Math.sin(x / 63), ridge = [[-500, 900]]; for (let x = -500; x <= W + 500; x += 20) ridge.push([x, hill(x)]); VEIL.push(P([...ridge, [W + 500, 900]]));
  for (let x = -480; x < W + 490; x += 9 + rnd() * 26) spruce(x, 20 + rnd() * 44, 15 + rnd() * 11, hill(x) + 6, true);
}
// ---- 1. light a campsite: a tent that stays dark between tall trees ----
spruce(14, 178, 66); spruce(-48, 118, 52); spruce(-126, 160, 62); spruce(-226, 122, 50); spruce(-330, 168, 64); grass(-420, 212, 14);
ink(P([[52, 306], [104, 212], [166, 226], [196, 306]])); hole(P([[104, 228], [123, 303], [87, 303]])); ink(P([[104, 226], [112, 304], [103, 304], [98, 262]]), P([[102, 203], [106, 203], [106, 216], [102, 216]])); // the door stands half open
slit("M104 212L139 306M166 226L139 306", 1.3); slit("M121 226L150 232.500M129 246L158 252M134 270L143 272", 0.9); pen("M104 206L30 305M166 226L214 304", 1.3); ink(P([[27, 298], [33, 298], [31, 308], [29, 308]]));
// ---- 2. go under water: a lake seen from the side ----
{
  const wave = []; for (let x = 222; x <= 388; x += 4) wave.push([x, 170 + 3 * Math.sin((x - 226) / 8.4) + 2 * Math.sin(x / 21)]);
  ink(P([[196, 308], [204, 270], [209, 232], [216, 204], ...wave, [396, 200], [402, 238], [409, 272], [420, 308]]));
  for (const [y, a, b] of [[186, 232, 292], [184, 316, 372], [198, 248, 276], [198, 302, 350], [210, 330, 358]]) { let d = `M${a} ${y}`; for (let x = a; x < b; x += 14) d += "q3.5 -4 7 0t7 0"; slit(d, 1.5); }
  const fish = (x, y, k, s = 1) => { const m = (u, v) => `${f(x + u * k * s)} ${f(y + v * k)}`; hole(`M${m(-44, 0)}C${m(-30, -18)} ${m(-2, -24)} ${m(22, -7)}L${m(42, -19)}C${m(37, -6)} ${m(37, 6)} ${m(43, 20)}L${m(22, 7)}C${m(0, 23)} ${m(-30, 17)} ${m(-44, 0)}Z`, `M${m(-8, -21)}C${m(0, -32)} ${m(12, -31)} ${m(18, -26)}L${m(13, -15)}Z`, `M${m(-4, 20)}L${m(6, 28)}L${m(10, 16)}Z`); ink(dot(x - 31 * k * s, y - 3 * k, 2.6 * k)); pen(`M${m(-22, -13)}Q${m(-15, 0)} ${m(-23, 12)}`, 1.8 * k); for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) pen(`M${m(-10 + r * 8 + (c ? 0 : 4), c * 7.5 - 3.4)}q${f(4.6 * k * s)} ${f(3.4 * k)} 0 ${f(6.8 * k)}`, 1.3 * k); pen(`M${m(26, -5)}L${m(38, -12)}M${m(27, 0)}L${m(37, 0)}M${m(26, 5)}L${m(38, 13)}`, 1.1 * k); };
  fish(306, 240, 1); fish(250, 276, 0.42, -1); fish(356, 281, 0.36); for (const [x, y, r] of [[250, 230, 3], [243, 219, 2], [254, 211, 2.4]]) hole(dot(x, y, r));
  for (const [x, h, b] of [[202, 104, -8], [211, 134, 5], [410, 120, 7], [418, 92, 10]]) { pen(`M${x} 306Q${x} ${f(306 - h * 0.6)} ${x + b} ${306 - h}`, 1.6); ink(P(place([[-2.6, 0], [-2.6, -17], [0, -20], [2.6, -17], [2.6, 0]], x + b, 306 - h, 0.06))); pen(`M${x + b} ${306 - h - 18}v-7`, 0.9); for (const s of [-1, 1]) ink(`M${x} 306Q${f(x + s * 4)} ${f(306 - h * 0.5)} ${f(x + s * 19)} ${f(306 - h * 0.66)}Q${f(x + s * 10)} ${f(306 - h * 0.4)} ${x + 2} 306Z`); }
}
// ---- 3. survive every fall: off a table, onto stone ----
ink(P([[436, 168], [522, 168], [522, 175], [436, 175]]), P([[444, 175], [451, 175], [446, 306], [441, 306]]), P([[507, 175], [514, 175], [517, 306], [512, 306]]), P([[446, 184], [512, 184], [512, 188], [446, 188]])); ink("M456 168v-15q0 -2 2 -2h15q2 0 2 2v15z"); pen("M475 155q7 0 7 5t-7 5", 2); // a mug left behind
pen("M530 164Q566 162 577 192", 1.2); pen("M534 174Q556 174 564 194", 1);
ink(P([[522, 308], [528, 297], [543, 291], [574, 292], [592, 299], [600, 308]])); brokenLantern(560, 283, 0.62, 0.6); for (const [x, y, a, k] of [[604, 262, 0.4, 1], [617, 238, 1.2, 0.8], [534, 266, 2, 0.8], [611, 286, 2.6, 0.9], [626, 268, 0.2, 0.6], [592, 228, 1.9, 0.55]]) ink(P(place([[-7, 4], [1, -8], [8, 1]], x, y, a, k)));
grass(424, 520, 9);
// ---- 4. charge below freezing ----
crystal(716, 148, 64, 0.13); crystal(646, 214, 20, 0.4, false); crystal(788, 220, 24, 0.1, false); crystal(656, 104, 12, 0.2, false); crystal(786, 92, 15, 0.5, false); crystal(690, 250, 10, 0, false); crystal(752, 262, 8, 0.3, false); crystal(622, 150, 7, 0.3, false);
ink("M628 308C648 294 670 298 692 291C718 281 744 287 762 295C778 300 792 300 812 308Z"); slit("M664 302q22 -7 42 -7M726 296q18 0 30 6", 1.3);
// ---- 5. light its own feet: two boots, seen from the ground ----
for (const x of [838, 926]) {
  ink(`M${x - 19} -200L${x + 25} -200L${x + 21} 205L${x - 16} 205Z`, `M${x - 20} 196L${x + 24} 196L${x + 25} 207L${x - 21} 207Z`, `M${x - 15} 208L${x + 19} 208L${x + 20} 234C${x + 25} 250 ${x + 52} 252 ${x + 56} 275L${x + 56} 284L${x - 19} 284L${x - 19} 262Z`, `M${x - 21} 287L${x + 58} 287L${x + 57} 298L${x + 48} 298L${x + 46} 305L${x + 35} 305L${x + 33} 298L${x + 22} 298L${x + 20} 305L${x + 9} 305L${x + 7} 298L${x} 298L${x - 1} 308L${x - 21} 308Z`);
  for (let i = 0; i < 5; i++) slit(`M${f(x + 4 + i * 3)} ${216 + i * 8}l${f(13 + i * 1.2)} ${4 - i}`, 1.9); slit(`M${x - 16} 243q15 7 21 -4M${x + 35} 260q-6 9 -4 23`, 1.3); slit(`M${x + 3} -200L${x + 2} 190`, 1.1); pen(`M${x + 23} 213q14 -10 14 2t-14 1q12 8 8 15`, 1.5);
}
grass(812, 1010, 7);
// ---- 6. charge your phone ----
ink("M1026 308V154q0 -12 12 -12h60q12 0 12 12V308Z"); hole("M1033 162q0 -5 5 -5h60q5 0 5 5v128h-70z"); ink("M1047 204h36q4 0 4 4v20q0 4 -4 4h-36q-4 0 -4 -4v-20q0 -4 4 -4z", "M1089 213h4v10h-4z", "M1058 148h20v3h-20z"); hole("M1047 208h36v20h-36z"); ink("M1049 210h5v16h-5z", "M1064 246h8v17h-8z", dot(1068, 271, 4.4));
pen("M1110 266C1140 266 1132 294 1152 290C1178 284 1144 252 1168 240C1190 230 1206 254 1190 264", 2.8); ink(P(place([[-7, -5], [7, -5], [7, 7], [-7, 7]], 1186, 269, 0.5)), P(place([[-4, 7], [4, 7], [4, 15], [-4, 15]], 1186, 269, 0.5)));
grass(1110, 1690, 14); spruce(1238, 150, 58); spruce(1296, 188, 68); spruce(1360, 128, 52); spruce(1440, 170, 62); spruce(1550, 140, 56);

/** Paint one sheet white on nothing, `span` units wide starting at x0. */
export function paintSheet(ctx, w, h, veil, { x0 = 0, span = W, y0 = 20 } = {}) {
  const k = w / span; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); ctx.fillStyle = ctx.strokeStyle = "#fff"; ctx.lineCap = ctx.lineJoin = "round";
  for (const s of veil ? VEIL.map((d) => ({ d })) : STEPS) { ctx.globalCompositeOperation = s.hole ? "destination-out" : "source-over"; const p = new Path2D(s.d); s.w ? ((ctx.lineWidth = s.w), ctx.stroke(p)) : ctx.fill(p); }
  ctx.globalCompositeOperation = "source-over";
}
/** The same sheets as two pictures, dark on nothing: { paper, far }. */
export function sheetSvg() {
  const runs = []; for (const q of STEPS) { const key = `${!!q.hole}|${q.w ?? 0}`, last = runs.at(-1); if (last?.key === key && !q.hole) last.d += q.d; else runs.push({ ...q, key }); }
  const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 40 1200 400" width="1200" height="400" preserveAspectRatio="xMidYMax slice">${inner}</svg>`;
  return { far: svg(`<path d="${VEIL.join("")}"/>`), paper: svg(`<mask id="p" maskUnits="userSpaceOnUse" x="-500" y="-200" width="2200" height="1100">${runs.map((q) => (q.w ? `<path d="${q.d}" fill="none" stroke="${q.hole ? "#000" : "#fff"}" stroke-width="${f(q.w)}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${q.d}" fill="${q.hole ? "#000" : "#fff"}"/>`)).join("")}</mask><rect x="-500" y="-200" width="2200" height="1100" mask="url(#p)"/>`) };
}
