// What passes by behind a journey: one drawn world per flow, in layers that move slower the further away they are.
// Everything stays close to the flow's own ground colour, so the phones and the names stay in front.
const dice = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; // the same picture every time
const r = (n) => n.toFixed(1);
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
/** A closed shape from a row of heights down to the foot of the screen; `soft` rounds the tops into hills. */
function ridge(w, h, step, height, fill, soft) {
  let d = `M-10 ${h + 10}L-10 ${r(height(0))}`, px = -10, py = height(0);
  for (let x = step; x < w + step * 2; x += step) { const y = height(x); d += soft ? `C${r(px + step / 2)} ${r(py)} ${r(x - step / 2)} ${r(y)} ${x} ${r(y)}` : `L${x} ${r(y)}`; px = x; py = y; }
  return `<path d="${d}V${h + 10}Z" fill="${fill}"/>`;
}

/** Copenhagen at night on the left, the Alps in the morning on the right. */
function train(w, h) {
  const a = dice(7), b = dice(23), c = dice(5);
  const stars = many(150, () => `<circle cx="${r(a() * w)}" cy="${r(a() ** 1.6 * h * 0.6)}" r="${r(0.7 + a() * 1.3)}" opacity="${r(0.3 + a() * 0.7)}"/>`);
  // A mountain is two sides of one peak: the one the sun reaches, and the one it does not.
  const peaks = (w, seed, foot, tall, step, lit, dark) => { const q = dice(seed); return many(Math.ceil(w / step) + 1, (i) => {
    const near = Math.min(1, Math.max(0, ((i * step) / w - 0.4) / 0.35)); if (!near) return "";
    const x = i * step + (q() - 0.5) * step * 0.4, y = h * (foot - tall * near * (0.6 + q() * 0.4)), wide = (h - y) * (0.75 + q() * 0.2), side = (k, z) => `${r(x + wide * k)} ${r(y + (h - y) * z)}`;
    return `<path fill="${dark}" d="M${r(x)} ${r(y)}L${side(1, 1)}H${r(x - wide)}Z"/><path fill="${lit}" d="M${r(x)} ${r(y)}L${side(0.07, 0.16)} ${side(-0.02, 0.24)} ${side(0.1, 0.42)} ${side(-0.06, 0.6)} ${side(0.04, 1)}H${r(x - wide)}Z"/>`; }); };
  const town = many(26, (i) => {
    const x = i * 62 + b() * 14, tall = h * (0.09 + b() * 0.09), wide = 48 + b() * 22, y = h - h * 0.13 - tall, spire = i % 7 === 3;
    const lights = many(8, (k) => (b() > 0.45 ? `<rect x="${r(x + 9 + (k % 3) * 15)}" y="${r(y + 14 + Math.floor(k / 3) * 22)}" width="6" height="9" fill="#f4a93b" opacity=".75"/>` : ""));
    return `<path fill="#0c1230" d="M${r(x)} ${h}V${r(y)}${spire ? `h${r(wide / 2 - 7)}v-34l7-74 7 74v34h${r(wide / 2 - 7)}` : `l${r(wide / 2)} ${b() > 0.5 ? -20 : -8} ${r(wide / 2)} ${b() > 0.5 ? 20 : 8}`}V${h}Z"/>${lights}`;
  });
  const firs = (from) => many(90, () => { const x = from + c() * (w - from), s = 26 + c() * 46, y = h * (0.93 + c() * 0.05); return `<path fill="#0c1230" d="M${r(x)} ${r(y - s)}l${r(s * 0.24)} ${r(s)}h${r(-s * 0.48)}Z"/>`; });
  return [
    { speed: 0.04, svg: (w) => `<g fill="#f3e3c3">${stars}</g><path fill="#f3e3c3" transform="translate(${r(w * 0.3)} ${r(h * 0.13)}) scale(${r(h / 900)})" d="M0-36A36 36 0 1 1-34 18A30 30 0 0 0 0-36Z"/>` },
    { speed: 0.16, svg: (w2) => { w = w2; return `<g style="opacity: calc(var(--u, 0) * 2.4 - .5)">${peaks(w, 31, 0.92, 0.6, 250, "#f6bfa6", "#b0728f")}</g>${peaks(w, 11, 0.95, 0.42, 180, "#7d5688", "#54396c")}`; } },
    { speed: 0.34, svg: (w2) => { w = w2; const q = dice(3); return ridge(w, h, 210, () => h * (0.87 + q() * 0.05), "#101737", true) + town + firs(1700); } },
  ];
}

/** A two-ink print of the sea: the sun of the first postcard, and the box waiting on the far shore. */
function post(w, h) {
  const waves = (y, dash, o) => `<path fill="none" stroke="#fff3dc" stroke-width="3" stroke-linecap="round" stroke-dasharray="${dash}" opacity="${o}" d="M0 ${y}${many(Math.ceil(w / 80) + 1, () => "q20-13 40 0t40 0")}"/>`;
  const boat = (x, y, s) => `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><path d="M-6-92L-6-10L-58-10Z" fill="#fff3dc"/><path d="M2-110L2-10L46-10Z" fill="#ff5533"/><path d="M-62 0H54L36 22H-44Z" fill="#111a63"/></g>`;
  const gull = (x, y, s) => `<path transform="translate(${r(x)} ${r(y)}) scale(${s})" d="M-34 0Q-20-20 0 0Q20-20 34 0" fill="none" stroke="#fff3dc" stroke-width="5" stroke-linecap="round"/>`;
  return [
    { speed: 0.06, svg: (w) => `<pattern id="ink-dots" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="5.5" cy="5.5" r="3.6" fill="#ff5533"/></pattern><circle cx="${r(w * 0.62)}" cy="${r(h * 0.74)}" r="${r(h * 0.36)}" fill="url(#ink-dots)" opacity=".85"/>${gull(w * 0.36, h * 0.12, 1)}${gull(w * 0.41, h * 0.17, 0.6)}${gull(w * 0.85, h * 0.15, 0.8)}` },
    { speed: 0.2, svg: (v) => { w = v; return `<rect x="-5" y="${r(h * 0.76)}" width="${w + 10}" height="${h}" fill="#1c2bb0"/>${waves(h * 0.8, "60 44 120 70", 0.5)}${boat(w * 0.34, h * 0.785, 0.9)}${boat(w * 0.74, h * 0.78, 0.6)}`; } },
    { speed: 0.4, svg: (v) => { w = v; return `<rect x="-5" y="${r(h * 0.87)}" width="${w + 10}" height="${h}" fill="#16239a"/>${waves(h * 0.9, "150 60 40 90", 0.75)}${waves(h * 0.96, "90 130 200 60", 0.55)}`; } },
  ];
}

/** The sun comes up while you listen, over fields with somebody singing on every fence. */
function dawn(w, h) {
  const tree = (x, y, s, c) => `<g transform="translate(${r(x)} ${r(y)}) scale(${r(s)})"><path d="M-4 0V-60H4V0Z" fill="#10272b"/><ellipse cx="0" cy="-84" rx="38" ry="46" fill="${c}"/><ellipse cx="-22" cy="-62" rx="24" ry="24" fill="${c}"/></g>`;
  const bird = (x, y, s) => `<path transform="translate(${r(x)} ${r(y)}) scale(${s})" fill="#10272b" d="M-22 2c6-3 10-8 16-11 6-4 14-4 18 0l8 3-8 3c-3 7-10 10-18 9-5 0-10-2-16-4zM-2 5v9h2V5z"/>`;
  return [
    { speed: 0.02, rise: 0.34, svg: (w) => `<circle cx="${r(w * 0.7)}" cy="${r(h * 0.92)}" r="${r(h * 0.2)}" fill="#ffc93c"/><circle cx="${r(w * 0.7)}" cy="${r(h * 0.92)}" r="${r(h * 0.31)}" fill="#ffc93c" opacity=".3"/>` },
    { speed: 0.14, svg: (w) => { const q = dice(9); return ridge(w, h, 340, () => h * (0.7 + q() * 0.09), "#b9d3ab", true); } },
    { speed: 0.26, svg: (w) => { const q = dice(41), at = []; const hill = ridge(w, h, 300, (x) => { const y = h * (0.79 + q() * 0.07); at.push([x, y]); return y; }, "#86bd9f", true); return at.map(([x, y], i) => (i % 2 ? tree(x, y + 8, 0.7 + q() * 0.5, "#4fa38f") : "")).join("") + hill; } },
    { speed: 0.46, svg: (w) => { const q = dice(17), y = h * 0.92; return ridge(w, h, 380, () => h * (0.93 + q() * 0.03), "#4fa38f", true) + `<path stroke="#10272b" stroke-width="5" d="${many(Math.ceil(w / 150), (i) => `M${i * 150 + 40} ${h}V${r(y - 26)}`)}"/><path stroke="#10272b" stroke-width="3" d="M0 ${r(y - 12)}H${w}M0 ${r(y + 14)}H${w}"/>` + many(Math.ceil(w / 420), (i) => bird(i * 420 + 90 + q() * 160, y - 26, 1.3)); } },
  ];
}

/** The climbing wall: plywood panels, bolt holes, and holds from the size of a hand to the size of a car door. */
function wall(w, h) {
  const hold = (q, x, y, s, fill) => { const n = 7, pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, l = s * (0.7 + q() * 0.45); return [x + Math.cos(a) * l * 1.2, y + Math.sin(a) * l]; });
    let d = ""; pts.forEach((p, i) => { const e = pts[(i + 1) % n], mx = (p[0] + e[0]) / 2, my = (p[1] + e[1]) / 2; d += i ? `Q${r(p[0])} ${r(p[1])} ${r(mx)} ${r(my)}` : `M${r(mx)} ${r(my)}`; });
    const e = pts[1], p = pts[0]; d += `Q${r(p[0])} ${r(p[1])} ${r((p[0] + e[0]) / 2)} ${r((p[1] + e[1]) / 2)}`;
    return `<path d="${d}" fill="#054a31" transform="translate(${r(s * 0.1)} ${r(s * 0.16)})"/><path d="${d}" fill="${fill}"/><circle cx="${r(x)}" cy="${r(y)}" r="${r(Math.max(3, s * 0.13))}" fill="#054a31"/>`; };
  const edge = (q) => (q() > 0.5 ? h * (0.01 + q() * 0.05) : h * (0.93 + q() * 0.06)); // the bright ones keep to the edges, clear of the names
  return [
    { speed: 0.12, svg: (w) => { const q = dice(13); return `<pattern id="bolts" width="58" height="58" patternUnits="userSpaceOnUse"><circle cx="29" cy="29" r="2.4" fill="#054a31"/></pattern>` + many(Math.ceil(w / 420) + 1, (i) => `<path d="M${i * 420} -5h420L${i * 420 + 420 - (i % 3) * 60} ${h + 5}H${i * 420 - (i % 2) * 60}Z" fill="${["#0b7450", "#0a6b48", "#09613f"][i % 3]}"/>`) + `<rect width="${w}" height="${h}" fill="url(#bolts)"/>` + many(Math.ceil(w / 130), () => hold(q, q() * w, q() * h, 14 + q() * 22, q() > 0.5 ? "#12855d" : "#0c7a54")); } },
    { speed: 0.3, svg: (w) => { const q = dice(29); return many(Math.ceil(w / 170), (i) => hold(q, i * 170 + q() * 110, edge(q), 24 + q() * 40, ["#ff9fcb", "#ffd23e", "#f6f3df", "#ff9fcb"][Math.floor(q() * 4)])); } },
  ];
}

const LAND = { "f-night-berth": train, "f-post-a-card": post, "f-dawn-list": dawn, "f-off-the-wall": wall };
/** Draws the world into `el` for a journey of `travel` pixels, and returns how to move it: 0 is the start, 1 the last screen. */
export function land(el, id, vw, vh, travel) {
  const layers = LAND[id](vw, vh); // widths differ per layer: a slow one needs less picture
  el.innerHTML = layers.map((l) => { const w = Math.ceil(vw + travel * l.speed); return `<svg width="${w}" height="${vh}" viewBox="0 0 ${w} ${vh}">${l.svg(w)}</svg>`; }).join("");
  const all = [...el.children];
  return (u) => { el.style.setProperty("--u", u.toFixed(3)); layers.forEach((l, i) => { all[i].style.transform = `translate3d(${(-u * travel * l.speed).toFixed(1)}px, ${(-u * (l.rise ?? 0) * vh).toFixed(1)}px, 0)`; }); };
}
