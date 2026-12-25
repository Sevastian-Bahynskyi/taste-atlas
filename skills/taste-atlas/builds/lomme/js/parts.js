// parts.js: the lantern, once. Everything that shows a part reads this file: the 3D model turns these outlines on a lathe,
// the drawings section them, the shadows are cast by the result, and the shop takes name, price and stock from the same row.
// All lengths are millimetres. y runs up from the table with the lantern closed. An outline is a closed list of
// [radius, y, corner radius?] going round the material; corner radius -1 marks a point on a smooth curve.

export const PRICE = 129;
export const UNTIL = "31 December 2036";

// The globe is blown in a mould: 60 mm at both ends, 70 in the middle, 3 mm thick all the way.
const bulge = (y) => 5 * Math.sin((Math.PI * (y - 58)) / 46) ** 0.8;
const wall = (r0, from, to, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const y = from + ((to - from) * i) / n; return [r0 + bulge(Math.min(103.99, Math.max(58.01, y))), y, i % n ? -1 : 0.9]; });
const GLOBE = [...wall(30, 58, 104), ...wall(27, 104, 58)];

// The handle is one bent wire: in through the body, up past the globe, in over the cap (this is the clamp), then a loop for two fingers.
export const WIRE = { d: 4, points: [[34, 30], [40, 30], [43, 33], [43, 70], [43, 104], [41.4, 112], [35, 118.4], [28, 121.4], [25, 126], [25, 136], [22, 145], [13, 151], [0, 152.5]] };

export const LED_Y = 78.5;      // the light itself: a 3 mm point under a clear bead

export const PARTS = [
  {
    id: "handle", name: "Handle", price: 9, grams: 31, stock: 214, made: "Stainless spring wire, 4 mm", centre: 91, view: "front",
    does: "Carries the lantern and clamps it shut: upright, its shoulders press on the cap.",
    broken: ["It no longer clicks shut", "The wire is bent"],
    job: { minutes: 1, tool: "No tools", steps: ["Swing the old handle down until it clicks free.", "Squeeze both ends inwards and pull them out of the body.", "Press the new ends in, swing it up over the cap."] },
    dims: [["w", 90, "90"], ["h", 126.5, "126.5"], ["d", 4, "Ø 4"]],
  },
  {
    id: "cap", name: "Cap", price: 16, grams: 77, stock: 96, made: "Aluminium, turned and powder coated", centre: 111.6, view: "side", coloured: "a",
    outline: [[0, 119.6, 0], [12, 119.3, -1], [22, 118.2, -1], [30, 116.4, -1], [38, 112.6, 2.2], [38, 104.4, 0.8], [35.8, 104.4, 0.6], [35.8, 109, 1.4], [31.6, 109, 0.3], [31.6, 107, 0.3], [25.4, 107, 0.3], [25.4, 113.6, 1.6], [0, 116.4, 0]],
    does: "Keeps rain off the light and holds the globe down.",
    broken: ["The cap is dented", "I lost the cap"],
    job: { minutes: 1, tool: "No tools", steps: ["Swing the handle down.", "Lift the cap off.", "Set the new one on the upper seal, swing the handle up."] },
    dims: [["w", 76, "Ø 76"], ["h", 15.2, "15.2"]],
  },
  {
    id: "globe", name: "Globe", price: 18, grams: 62, stock: 131, made: "Opal borosilicate glass, 3 mm", centre: 81, view: "side",
    outline: GLOBE,
    does: "Turns one hard point of light into a soft one you can look at.",
    broken: ["The glass is cracked", "The glass is gone"],
    job: { minutes: 1, tool: "No tools", steps: ["Swing the handle down and take off the cap.", "Lift the globe straight up. If it broke, wear gloves and tip the pieces out.", "Set the new globe on the lower seal. Both ends are the same.", "Cap on, handle up."] },
    dims: [["w", 70, "Ø 70"], ["h", 46, "46"], ["e", 60, "Ø 60"]],
  },
  {
    id: "seals", name: "Seals", price: 4, grams: 3, stock: 610, made: "Silicone, 3 mm, a pair", centre: 56.5, view: "face", pair: 105.5, ring: { r: 28.5, d: 3 },
    does: "One under the globe, one over it. They keep rain out and stop the glass from rattling.",
    broken: ["There is water inside", "The globe rattles"],
    job: { minutes: 2, tool: "No tools", steps: ["Take off the cap and the globe.", "Peel out both old rings with a fingernail.", "Wipe the two grooves dry. Press the new rings in dry, without grease.", "Globe, cap, handle."] },
    dims: [["w", 60, "Ø 60"], ["i", 54, "Ø 54"], ["d", 3, "Ø 3"]],
  },
  {
    id: "light", name: "Light", price: 29, grams: 41, stock: 58, made: "One warm LED on an aluminium post, with its driver", centre: 60, view: "side",
    outline: [[0, 76, 0], [9, 76, 0.4], [9, 73.6, 0.4], [6, 73.6, 0.4], [6, 67.6, 0.4], [14, 67.6, 0.5], [14, 65.6, 0.5], [6, 65.6, 0.4], [6, 61.6, 0.4], [16, 61.6, 0.5], [16, 59.6, 0.5], [6, 59.6, 0.4], [6, 55.6, 0.4], [18, 55.6, 0.5], [18, 53.6, 0.5], [6, 53.6, 0.4], [6, 46, 0.6], [26, 46, 0.6], [26, 43, 0.6], [8, 43, 0.4], [8, 39, 0.8], [0, 39, 0]],
    does: "Makes the light. 2700 K, colour rendering 95, up to 240 lumens through the globe.",
    broken: ["It flickers", "It charges but stays dark"],
    job: { minutes: 3, tool: "No tools", steps: ["Take the battery out first (coin, bottom).", "Take off the cap and the globe.", "Turn the post a quarter to the left and lift it out.", "Drop the new one in, turn right until it stops. Battery back in."] },
    dims: [["w", 52, "Ø 52"], ["h", 42, "42"], ["e", 18, "Ø 18"]],
  },
  {
    id: "dial", name: "Dial", price: 12, grams: 24, stock: 87, made: "Glass-filled nylon, two magnets inside", centre: 50, view: "face", coloured: "b", ring: { r: 34.2, inner: 30.4, outer: 38, h: 9.4, teeth: 84 },
    does: "Turn it for off, on and brighter. Nothing passes through the wall: magnets do the switching.",
    broken: ["The dial slips", "It turns but nothing happens"],
    job: { minutes: 2, tool: "No tools", steps: ["Take off the handle, the cap and the globe.", "Lift the dial off the neck.", "Put the new one on with its notch facing the charging socket."] },
    dims: [["w", 76, "Ø 76"], ["i", 60.8, "Ø 60.8"]],
  },
  {
    id: "body", name: "Body", price: 26, grams: 94, stock: 73, made: "Aluminium, turned and powder coated", centre: 32, view: "side", coloured: "a",
    outline: [[30, 55, 0.6], [30, 44.8, 0.4], [36.6, 44.8, 0.3], [38, 43.4, 0.8], [38, 9.4, 0.6], [35.5, 9.4, 0.4], [35.5, 41, 1], [23, 41, 0.4], [23, 43, 0.4], [26.3, 43, 0.4], [26.3, 55, 0.5]],
    does: "Holds everything else. The serial number is engraved inside the neck.",
    broken: ["The body is dented", "I want another colour"],
    job: { minutes: 6, tool: "A coin", steps: ["Open the base with a coin and take the battery out.", "Take off handle, cap, globe, dial and light, in that order.", "Move all of them to the new body. Nothing is glued."] },
    dims: [["w", 76, "Ø 76"], ["h", 45.6, "45.6"], ["e", 60, "Ø 60"]],
  },
  {
    id: "battery", name: "Battery", price: 14, grams: 48, stock: 340, made: "18650 cell, 3.6 V, 3500 mAh, 12.6 Wh", centre: 28.4, view: "side", cell: { d: 18.4, l: 65.2 },
    does: "A standard size with a standard name, so you can also buy it from somebody else.",
    broken: ["It runs for only an hour", "It will not hold a charge"],
    job: { minutes: 1, tool: "A coin", steps: ["Turn the lantern over. Turn the slot in the base a quarter with a coin.", "Tip the cell into your hand.", "New cell in, plus towards the mark. Base on, quarter turn back."] },
    dims: [["w", 65.2, "65.2"], ["h", 18.4, "Ø 18.4"]],
  },
  {
    id: "base", name: "Base", price: 17, grams: 49, stock: 122, made: "Glass-filled nylon, USB-C socket and charger", centre: 7.6, view: "side", coloured: "b",
    outline: [[0, 6.6, 0], [31.6, 6.6, 1], [31.6, 15, 0.4], [35, 15, 0.7], [35, 9.2, 0.3], [38, 9.2, 0.6], [38, 1.4, 1.2], [36.4, 0, 0.8], [30, 0, 0.6], [30, 2, 0.4], [0, 2, 0]],
    does: "The foot, the lock and the charging socket. The socket wears out first on most lamps, so we put it in a part you can change with a coin.",
    broken: ["It will not charge", "The plug sits loose"],
    job: { minutes: 1, tool: "A coin", steps: ["Turn the slot a quarter to the left with a coin.", "Lift the base off. The battery comes with it.", "New base on, quarter turn right."] },
    dims: [["w", 76, "Ø 76"], ["h", 15, "15"], ["e", 70, "Ø 70"]],
  },
];

export const byId = (id) => PARTS.find((p) => p.id === id);

// a = body and cap, b = dial and base. wall and table are the room it is photographed in, and the page's own colours.
// warm = the lantern's light as the eye sees it in that room: we adapt to a blue room more than to a pink one.
export const COLOURS = {
  tomato: { name: "Tomato", a: "#e23d1f", b: "#f7b3c2", wall: "#f5a9b8", table: "#2a49b0", word: "#e23d1f", ink: "#2b0d12", warm: "#ffc58c", onTable: "#fff1ea" },
  yolk: { name: "Yolk", a: "#f6b10c", b: "#e8502a", wall: "#8cc6ea", table: "#e8502a", word: "#fbe9a8", ink: "#0c2433", warm: "#ffe0bd", onTable: "#0c2433" },
  kelp: { name: "Kelp", a: "#1d6a4c", b: "#f4c23b", wall: "#f4c23b", table: "#e8643c", word: "#1d6a4c", ink: "#12281d", warm: "#ffcf95", onTable: "#12281d" },
  harbour: { name: "Harbour", a: "#234fb8", b: "#ff8a5c", wall: "#f79a72", table: "#1f6a5c", word: "#234fb8", ink: "#1c1233", warm: "#ffc894", onTable: "#fff1e6" },
  chalk: { name: "Chalk", a: "#f2efe6", b: "#33363b", wall: "#6fbfa3", table: "#f0b429", word: "#f2efe6", ink: "#0d2a21", warm: "#ffdcae", onTable: "#0d2a21" },
};

// ---- light and hours -------------------------------------------------------------------------------------------------
// 12.6 Wh in the cell, 90 % of it reaches the driver. Light out of the globe costs 1 W per 95 lm, plus 0.03 W for the electronics.
export const LUMENS = { min: 5, max: 240 };
export const watts = (lm) => 0.03 + lm / 95;
export const hours = (lm) => (12.6 * 0.9) / watts(lm);
// Cap and body shade the top and the bottom, so the light goes out in a belt: about 1 candela per 10 lumens towards you.
export const lux = (lm, metres) => lm / 10 / metres ** 2;
export const reach = (lm, need) => Math.sqrt(lm / 10 / need);

export const GRAMS = PARTS.reduce((sum, p) => sum + p.grams, 0);

export const euro = (n) => `€${n}`;

// ---- outline → points with rounded corners. Shared by the lathe and the drawings, so they cannot disagree. ------------
/** Returns [{ r, y, nr, ny }] round the outline; corners are arcs with exact normals, flats keep flat normals. */
export function soften(outline, closed = true, steps = 4) {
  if (closed && outline.reduce((a, p, i) => { const q = outline[(i + 1) % outline.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) > 0) outline = [...outline].reverse(); // material always on the right, so normals point out
  const n = outline.length, out = [];
  const unit = (a, b) => { const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dr / l, dy / l, l]; };
  for (let i = 0; i < n; i++) {
    const p = outline[i], a = outline[(i - 1 + n) % n], b = outline[(i + 1) % n], u = unit(a, p), v = unit(p, b);
    if (!closed && i === 0) { out.push({ r: p[0], y: p[1], nr: -v[1], ny: v[0] }); continue; }
    if (!closed && i === n - 1) { out.push({ r: p[0], y: p[1], nr: -u[1], ny: u[0] }); continue; }
    if (p[2] === -1) { const t = [u[0] + v[0], u[1] + v[1]], l = Math.hypot(...t); out.push({ r: p[0], y: p[1], nr: -t[1] / l, ny: t[0] / l }); continue; }
    const cut = Math.min(p[2] ?? 0.5, u[2] * 0.49, v[2] * 0.49);
    if (cut <= 0) { out.push({ r: p[0], y: p[1], nr: -u[1], ny: u[0] }, { r: p[0], y: p[1], nr: -v[1], ny: v[0] }); continue; }
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, q = 1 - t, A = [p[0] - u[0] * cut, p[1] - u[1] * cut], B = [p[0] + v[0] * cut, p[1] + v[1] * cut];
      const nr = -(u[1] * q + v[1] * t), ny = u[0] * q + v[0] * t, l = Math.hypot(nr, ny) || 1;
      out.push({ r: q * q * A[0] + 2 * q * t * p[0] + t * t * B[0], y: q * q * A[1] + 2 * q * t * p[1] + t * t * B[1], nr: nr / l, ny: ny / l });
    }
  }
  return out;
}
/** Volume of a turned part in cm³ (Pappus), to keep the weights honest. */
export const volume = (outline) => { let v = 0; for (let i = 0; i < outline.length; i++) { const [r0, y0] = outline[i], [r1, y1] = outline[(i + 1) % outline.length]; v += ((y1 - y0) * (r0 * r0 + r0 * r1 + r1 * r1)) / 3; } return Math.abs(v * Math.PI) / 1000; };
