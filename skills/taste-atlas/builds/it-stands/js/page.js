// Turns the document into a structure and draws what the structure does. The words, their order and the links are plain HTML;
// here every headline becomes a beam of loose letters and every paragraph a column of lines that fill its width.
import { N, page, under } from "./frame.js";
import { breakLines, measure, setLetters, wdthFor, widthAt } from "./type.js";

const GAP = 10;                                        // between two storeys
const still = matchMedia("(prefers-reduced-motion: reduce)");
export const el = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; parent?.append(e); return e; };
export const tonnes = (t) => (t < 9.95 ? t.toFixed(1) : Math.round(t)) + " t";
const weigh = (px, letters) => 0.01 * letters * (px / 20) ** 2;   // a letter of 20 px weighs ten kilos, one twice as tall four times that

export const world = { storeys: [], W: 0, left: 0, unit: 0.1, ground: null, alarm: false };

export function read(main) {
  world.storeys = [...main.querySelectorAll(".storey")].map((root, i) => {
    const h = root.querySelector("h2, h1"), beam = el("div", "beam", null), s = { i, root, h, beam, columns: [], lean: 0, leanTo: 0, leanAt: 0.5, depth: 0, seen: false };
    s.text = h.innerHTML.split(/<br[^>]*>/).map((t) => t.replace(/&nbsp;/g, " ").trim()); h.classList.add("spoken"); beam.setAttribute("aria-hidden", "true"); h.after(beam);
    s.canvas = el("canvas", "lines", null); s.canvas.setAttribute("aria-hidden", "true"); beam.after(s.canvas);
    s.all = [...root.querySelectorAll(".col")].map((node) => {
      const c = { node, s, p: node.querySelector("p"), after: node.querySelector(".after"), out: 0, name: node.dataset.name, px: 0 };
      c.full = c.p.innerHTML; c.head = el("button", "head", null); c.head.type = "button"; c.head.innerHTML = `<span class="t"></span><span class="do">Pull out</span><span class="spoken"> ${c.name}</span>`; node.prepend(c.head);
      return c;
    });
    return s;
  });
}

export function layout() {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), wide = document.documentElement.clientWidth, phone = wide < 700, tall = Math.min(1000, Math.max(560, innerHeight));
  const gutter = Math.max(18, Math.min(wide * 0.03, 56)), W = world.W = Math.min(wide - 2 * gutter, 1800); world.left = (wide - W) / 2; world.phone = phone;
  document.documentElement.style.setProperty("--gutter", world.left + "px");
  for (const s of world.storeys) {
    const d = s.root.dataset, segs = phone ? s.text : [s.text.join(" ")], sums = segs.map((t) => [...t].map(measure));
    s.fs = Math.min(d.size * (phone ? 0.7 : 1) * rem, ...segs.map((t) => W / widthAt(measure(t), 520, phone ? 74 : 88)));
    s.rows = segs.map((t, r) => ({ sums: sums[r], base: s.fs * (0.8 + r * 0.9), chars: [...t] })); s.under = s.rows.at(-1).base + s.fs * 0.06;
    s.beam.textContent = ""; for (const row of s.rows) row.letters = row.chars.map((c) => { const l = el("span", "", s.beam); l.textContent = c === " " ? "\u00a0" : c; l.style.fontSize = s.fs + "px"; l.style.top = row.base - 0.7775 * s.fs + "px"; return l; });
    s.own = weigh(s.fs, segs.join("").replaceAll(" ", "").length); s.EI = 1;
    s.columns = s.all.filter((c) => { const at = phone ? c.node.dataset.phone : c.node.dataset.at; c.node.hidden = at === "none"; if (c.node.hidden) return false; [c.x, c.w] = at.split(" ").map(Number); return true; });
    const HEAD = 2.875 * rem; let deep = 0;                // the button on top of a column
    for (const c of s.columns) {
      const box = document.createElement("i"); box.innerHTML = c.full; if (phone) box.querySelectorAll(".more").forEach((m) => m.remove()); const text = box.textContent.trim().replace(/\s+/g, " ").replace(" .", ".");
      c.fs = (c.node.dataset.size ?? 1.3) * (phone ? 0.8 : wide < 1100 ? 0.86 : Math.max(1, Math.min(1.4, W / 1400))) * rem; const px = c.w * W;
      c.lines = breakLines(text, px / c.fs).map((t) => ({ sum: measure(t), t }));
      c.p.textContent = ""; for (const line of c.lines) { line.el = el("span", "", c.p); line.el.textContent = line.t; c.p.append(" "); }
      c.lh = c.fs * 1.24; c.p.style.fontSize = c.fs + "px"; c.p.style.lineHeight = c.lh + "px"; c.node.style.width = px + "px";
      c.body = HEAD; c.high = HEAD + c.lines.length * c.lh + (c.after ? c.after.offsetHeight : 0); deep = Math.max(deep, c.high);
      c.part = under(c.x, c.w); c.k = 1e4 * c.w / 0.3; c.own = weigh(c.fs, text.replaceAll(" ", "").length); c.can = (phone ? 0.13 : 0.1) * px * c.fs / 20;
    }
    s.vault = d.vault * tall * (phone ? 0.75 : 1); s.high = s.under + s.vault + deep + GAP;
    for (const c of s.columns) { c.px ??= 0; c.top = s.high - GAP - c.high; c.node.style.left = c.x * W + "px"; c.node.style.top = c.top + "px"; }
    s.root.style.height = s.high + "px"; s.columns.push(...(s.props ?? []));
  }
  // The strength of each headline is chosen as an engineer would: from what it carries when nothing is missing, with room to spare.
  const outs = world.storeys.map((s) => s.columns.map((c) => c.out)); for (const s of world.storeys) { s.extra = null; for (const c of s.columns) c.out = c.prop ? 1 : 0; }
  const total = page(world.storeys).reduce((a, b) => a + b, 0);
  world.storeys.forEach((s, i) => { const spare = (s.root.dataset.spare ?? "5 5").split(" "); s.usual = Math.max(...s.M.map(Math.abs)); s.can = s.usual * spare[+phone]; s.drop = 0.2 * s.fs / (s.can * 0.044); s.columns.forEach((c, j) => c.out = outs[i][j]); });
  const rough = total / (phone ? 150 : 400); world.unit = [0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.5, 1].find((u) => u >= rough) ?? 1; world.total = total;
  let y = 0; for (const s of world.storeys) { s.y = y; y += s.high; size(s); } world.high = y;
  dispatchEvent(new Event("laidout")); compute(); for (const s of world.storeys) draw(s);
}

// The lines are drawn between the headline and the deepest column top. A storey off screen gives its canvas back: a phone has little room.
function size(s) {
  const over = Math.min(24, world.left), high = Math.max(...s.columns.map((c) => c.top)) - s.under + 0.45 * s.fs; s.over = over; s.dpr = Math.min(devicePixelRatio || 1, 2); s.inkHigh = high;
  Object.assign(s.canvas.style, { width: world.W + 2 * over + "px", height: high + "px", left: -over + "px", top: s.under + "px" }); show(s, s.seen);
}
export function show(s, seen) { s.seen = seen; s.canvas.width = seen ? (world.W + 2 * s.over) * s.dpr : 0; s.canvas.height = seen ? s.inkHigh * s.dpr : 0; }

export function compute() {
  for (const s of world.storeys) {
    s.extra = null; if (s.lean < 0.002) continue;
    const e = s.extra = new Float64Array(N + 1); let sum = 0; for (let n = 0; n <= N; n++) sum += e[n] = Math.exp(-(((n / N - s.leanAt) * 22) ** 2));
    for (let n = 0; n <= N; n++) e[n] *= s.lean * s.own * 0.45 / sum;
  }
  world.ground = page(world.storeys);
  for (const s of world.storeys) { s.work = 0; for (let n = 0; n <= N; n++) s.work = Math.max(s.work, Math.abs(s.M[n]) / s.can); for (const c of s.columns) c.work = c.prop ? 0 : c.N / c.can; }
}

export const mix = (a, x) => { const f = Math.max(0, Math.min(N - 1e-6, x * N)), i = Math.floor(f); return a[i] * (1 - f + i) + a[i + 1] * (f - i); };
const step = (w) => Math.round(w / 8) * 8;
const bold = (t, floor) => step(floor + (900 - floor) * Math.min(1, t));
// A letter is as bold as the headline is bent there. What it has to do every day takes it half way, breaking takes it all the way.
const letterWork = (s, m) => (m < s.usual ? 0.5 * (m / s.usual) ** 0.8 : 0.5 + 0.5 * Math.log(m / s.usual) / Math.log(s.can / s.usual));
export const sag = (s, x) => (s ? Math.max(-0.1 * s.fs, Math.min(0.42 * s.fs, mix(s.v, x) * s.drop)) : 0);
export let ramp = { t: 1 };                            // 0 to 1 while the page takes up its load for the first time

export function draw(s) {
  const { W, storeys } = world, floor = 100 + 26 * s.i;
  for (const row of s.rows) {
    const n = row.chars.length; let x = row.x ?? row.chars.map((_, i) => i / n * W);
    for (let pass = 0; pass < 2; pass++) { row.weights = x.map((a, i) => { const mid = (a + (x[i + 1] ?? W)) / 2 / W; return bold(ramp.t * letterWork(s, Math.abs(mix(s.M, mid))), floor); }); const set = setLetters(row.sums, row.weights, W / s.fs); x = set.x.map((a) => a * s.fs); row.wdth = set.wdth; }
    row.x = x;
    row.letters.forEach((l, i) => {
      const a = x[i], b = x[i + 1] ?? W, ya = sag(s, a / W), yb = sag(s, b / W), key = row.weights[i] + "," + row.wdth.toFixed(1);
      if (l.key !== key) { l.key = key; l.style.fontVariationSettings = `"wght" ${row.weights[i]}, "wdth" ${row.wdth.toFixed(1)}`; }
      l.style.transform = `translate(${a.toFixed(2)}px, ${ya.toFixed(2)}px) skewY(${(Math.atan2(yb - ya, b - a) * 57.3).toFixed(2)}deg)`;
      l.classList.toggle("breaks", world.alarm && Math.abs(mix(s.M, (a + b) / 2 / W)) > s.can);
    });
  }
  const below = storeys[s.i + 1];
  for (const c of s.columns) {
    c.dy = sag(below, c.x + c.w / 2); if (c.prop) { c.node.style.transform = `translateY(${c.dy + c.out * 40}px)`; c.node.style.opacity = 1 - c.out; continue; }
    const w = bold(ramp.t * c.work ** 0.62, 230); if (c.bold !== w || c.set !== world.W) { c.bold = w; c.set = world.W; for (const l of c.lines) l.el.style.fontVariationSettings = `"wght" ${w}, "wdth" ${wdthFor(l.sum, w, c.w * W / c.fs).toFixed(1)}`; }
    c.node.style.transform = `translate(${(c.px ?? 0).toFixed(1)}px, ${(c.dy + Math.abs(c.px) * 0.05).toFixed(1)}px) rotate(${((c.px ?? 0) * 0.012).toFixed(2)}deg)`;
    c.node.classList.toggle("breaks", world.alarm && c.work > 1); const t = c.out >= 1 ? "" : tonnes(c.N); if (c.shown !== t) c.head.firstChild.textContent = c.shown = t;
  }
  ink(s);
}

// The load as lines, each worth the same number of kilos. They start where weight comes in and end where it is carried, and because
// they are dealt out in order from left to right they never cross.
export function flow(s, count = Math.max(2, Math.round(s.total / world.unit))) {
  const spots = (a) => { const out = []; let sum = 0, n = 0; const all = a.reduce((x, y) => x + y, 0); for (let k = 0; k < count; k++) { const want = (k + 0.5) / count * all; while (n < N && sum + a[n] < want) sum += a[n++]; out.push(Math.max(0, Math.min(1, (n - 0.5 + (want - sum) / (a[n] || 1)) / N))); } return out; };
  const even = new Float64Array(N + 1); for (const c of s.columns) if (c.out < 1) for (let n = 0; n <= N; n++) even[n] += c.part[n] * c.N;
  return [spots(s.come), spots(even)];
}
function ink(s) {
  if (!s.seen) return;
  const g = s.canvas.getContext("2d"), { W } = world, [from, to] = flow(s); g.setTransform(s.dpr, 0, 0, s.dpr, s.over * s.dpr, 0); g.clearRect(-s.over, 0, W + 2 * s.over, s.high);
  if (ramp.t < 1) { g.save(); g.beginPath(); g.rect(-s.over, 0, W + 2 * s.over, s.vault * 1.4 * ramp.t); g.clip(); }
  const live = s.columns.filter((c) => c.out < 1).sort((a, b) => a.x - b.x); g.beginPath(); let j = 0;
  for (let k = 0; k < from.length; k++) {
    const x1 = to[k]; while (j < live.length - 1 && x1 > (live[j].x + live[j].w + live[j + 1].x) / 2) j++;
    const c = live[j]; if (!c) break;
    thread(g, from[k] * W, sag(s, from[k]) - 3, Math.max(c.x, Math.min(c.x + c.w, x1)) * W + (c.px || 0), c.top - s.under + c.dy);
  }
  g.lineWidth = 0.75; g.strokeStyle = "#000"; g.stroke(); if (ramp.t < 1) g.restore();
}
export function thread(g, x0, y0, x1, y1) { const h = y1 - y0; g.moveTo(x0, y0); g.bezierCurveTo(x0 + (x1 - x0) * 0.12, y0 + h * 0.42, x1, y0 + h * 0.36, x1, y1); }

export const calm = () => still.matches;
