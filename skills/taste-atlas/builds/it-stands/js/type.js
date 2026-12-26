// Type that is set to an exact width. A line that has to be 312 pixels wide gets the one letter width at which it is 312 pixels wide,
// whatever its weight. So a block keeps its straight edges and its line breaks while the load on it changes.
import WIDTHS from "./widths.js";
const G = [100, 200, 300, 400, 500, 600, 700, 800, 900], S = [50, 75, 100, 125, 150];
const at = (scale, x) => { const i = Math.min(scale.length - 2, Math.max(0, Math.floor((x - scale[0]) / (scale[1] - scale[0])))); return [i, (x - scale[i]) / (scale[i + 1] - scale[i])]; };
const of = (c) => WIDTHS[c] ?? WIDTHS.n;

// How wide some text is at one weight and each of the five letter widths, in type sizes.
function row(sum, wght) { const [i, f] = at(G, wght); return S.map((_, s) => sum[i * 5 + s] * (1 - f) + sum[i * 5 + 5 + s] * f); }
const invert = (r, want) => { for (let s = 0; s < 4; s++) if (want <= r[s + 1] || s === 3) return Math.max(50, Math.min(150, S[s] + 25 * (want - r[s]) / (r[s + 1] - r[s]))); };

export function measure(text) { const sum = new Float64Array(45); for (const c of text) { const w = of(c); for (let i = 0; i < 45; i++) sum[i] += w[i] / 1000; } return sum; }
export const widthAt = (sum, wght, wdth) => { const r = row(sum, wght), [s, f] = at(S, wdth); return r[s] * (1 - f) + r[s + 1] * f; };
export const wdthFor = (sum, wght, want) => invert(row(sum, wght), want);

// A headline: every letter has its own weight, all share one letter width. Returns where each letter starts.
export function setLetters(sums, weights, want) {
  const all = [0, 0, 0, 0, 0], rows = sums.map((s, i) => { const r = row(s, weights[i]); r.forEach((w, j) => all[j] += w); return r; });
  const wdth = invert(all, want), [s, f] = at(S, wdth), x = []; let pen = 0;
  for (const r of rows) { x.push(pen); pen += r[s] * (1 - f) + r[s + 1] * f; }
  return { wdth, x, end: pen };
}

// Breaks a text into lines that all fill the width, the last one too, with letters as close to normal as possible.
export function breakLines(text, want, wght = 460, best = 98) {
  const words = text.split(/\s+/), n = words.length, cost = [0], from = [0];
  for (let end = 1; end <= n; end++) {
    cost[end] = Infinity;
    for (let start = end - 1; start >= 0; start--) {
      const r = row(measure(words.slice(start, end).join(" ")), wght); if (r[0] > want && start < end - 1) break;
      const wdth = invert(r, want), off = r[4] < want ? 4 * (want - r[4]) / want * 100 : r[0] > want ? 400 : 0, c = cost[start] + ((wdth - best) / (wdth < best ? 8 : 12)) ** 2 + off ** 2 + 1;
      if (c < cost[end]) { cost[end] = c; from[end] = start; }
    }
  }
  const lines = []; for (let end = n; end > 0; end = from[end]) lines.unshift(words.slice(from[end], end).join(" "));
  return lines;
}
