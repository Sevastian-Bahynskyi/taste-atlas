// Makes a line exactly as wide as the page by changing the width of the letters, never by stretching them.
// Each word is measured once at ten widths of the font; between those the width of a word is a straight line.
const STOPS = [50, 60, 70, 80, 92, 105, 120, 140, 165, 200];
const tables = new Map();
let bench;

const key = w => `${w.text}|${w.wt}|${w.two ? 1 : 0}`;

/** Measure all words of many lines in one go: ten layouts for the whole page. */
export function measure(words) {
  const fresh = new Map();
  for (const w of words) if (!tables.has(key(w))) fresh.set(key(w), w);
  if (!fresh.size) return;
  if (!bench) {
    bench = document.createElement("div");
    bench.setAttribute("aria-hidden", "true");
    bench.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:pre;font:100px/1 "Science Gothic";width:0;height:0;overflow:hidden';
    document.body.append(bench);
  }
  const spans = [...fresh].map(([k, w]) => {
    const s = document.createElement("span");
    s.textContent = w.text;
    s.style.cssText = `position:absolute;font-weight:${w.wt};${w.two ? 'font-variation-settings:"CTRS" 85' : ""}`;
    bench.append(s);
    tables.set(k, []);
    return [s, tables.get(k)];
  });
  for (const stop of STOPS) {
    bench.style.fontStretch = stop + "%";
    for (const [s, t] of spans) t.push(s.getBoundingClientRect().width / 100);
  }
  bench.textContent = "";
}

/** Width of one word in em at a given font width. */
export function widthOf(word, stretch) {
  const t = tables.get(key(word));
  if (stretch <= 50) return t[0];
  for (let i = 1; i < STOPS.length; i++) if (stretch <= STOPS[i])
    return t[i - 1] + (t[i] - t[i - 1]) * (stretch - STOPS[i - 1]) / (STOPS[i] - STOPS[i - 1]);
  return t.at(-1);
}

const clamp = v => Math.max(50, Math.min(200, v));

/** The font width of every word so that together they fill `room` em. `scale` is under 1 if even the narrowest is too wide, and up to `most` if the widest is too short. */
export function fit(words, room, most = 1.3) {
  const total = s => words.reduce((sum, w) => sum + widthOf(w, clamp(s * w.mod)), 0);
  let lo = 25, hi = 260;
  for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; total(mid) > room ? hi = mid : lo = mid; }
  return { stretch: words.map(w => clamp(lo * w.mod)), scale: Math.min(most, room / total(lo)) };
}
