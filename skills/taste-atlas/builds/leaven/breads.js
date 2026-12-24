// The five things this bakery sells, drawn with the same rolled strand and the same light as the numerals.
// Box 120 x 84, standing on y = 78. fall 0..1: what is left of it when it has waited too long: lower, wider, cuts closed, paler.
import { arc, strand } from "./digits.js";
const r1 = (n) => Math.round(n * 10) / 10, path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const leaf = (x, y, l, h, a) => `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${a})" d="M${-l} 0Q0 ${-h} ${l} 0Q0 ${h * 1.2} ${-l} 0Z" fill="#ffe9b8" stroke="#93420f" stroke-width="1.6"/>`;
const line = (d, w = 2.4, c = "#8a4a10") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

const DRAW = {
  country: (f) => ["#7c330d", "#bf5f1b"].map((c, i) => `<path transform="translate(${-i * 1.6} ${-i * 2.4}) translate(60 50) scale(${1 - i * 0.075}) translate(-60 -50)" d="M11 60C9 36 32 20 60 20C88 20 111 36 109 60C108 74 101 78 91 78H29C19 78 12 74 11 60Z" fill="${c}"/>`).join("") + path("M19 54C20 36 40 26 60 26C72 26 82 28 90 33C72 31 58 34 46 42C36 48 30 55 26 64C21 63 19 60 19 54Z", "#e59a42")
    + (f < 0.35 ? leaf(62, 43, 35, 11 - f * 22, -10) + leaf(54, 61, 20, 6 - f * 12, -12) : line("M34 46Q58 34 88 38", 2, "#93420f")),
  baguette: (f) => strand([[10, 67], [30, 63], [50, 60], [70, 58], [90, 57], [111, 58]], "crust", 27, false, { tip: 0.5, scored: f < 0.35 }) + (f < 0.35 ? "" : line("M28 62L52 58M60 57L88 55", 2, "#93420f")),
  croissant: (f) => strand(arc(60, 74, 43, 32, 186, 354), "butter", 42, false, { tip: 0.26 })
    + ["M30 70Q22 58 24 46", "M43 62Q34 46 38 30", "M56 57Q51 38 58 21", "M69 58Q71 40 80 26", "M82 64Q89 52 97 43"].map((d) => line(d, f < 0.35 ? 2.6 : 1.4)).join(""),
  bun: (f) => strand(arc(60, 57, 30, 15, 150, 395), "butter", 24, false, { tip: 0.7 }) + strand([[36, 62], [48, 46], [64, 40], [80, 44], [88, 56]], "butter", 23, false, { tip: 0.6 }) + strand([[46, 44], [54, 56], [68, 62], [82, 64]], "butter", 21, false, { tip: 0.6 })
    + [[44, 36], [58, 33], [70, 40], [54, 50], [74, 57], [88, 50], [38, 52], [64, 47]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3.6" height="3.6" rx="1" fill="#fffaf0" transform="rotate(${x * 7} ${x} ${y})"/>`).join(""),
  rye: () => { const d = "M16 40C13 24 32 17 60 17C88 17 107 24 104 40L101 72Q100 78 94 78H26Q20 78 19 72Z"; return path(d, "#33160a") + `<g transform="translate(-1.6 -2.2) translate(60 48) scale(.945) translate(-60 -48)">${path(d, "#6b3517")}</g>` + path("M22 36C22 26 38 22 58 22C70 22 80 23 87 26C70 27 34 28 22 36Z", "#9c5c2c")
    + line("M24 42Q60 34 97 42", 2.4, "#33160a") + line("M38 27L46 33L58 28L68 34L82 29", 2.2, "#33160a") + [[34, 52], [50, 60], [66, 50], [82, 62], [42, 68], [90, 52], [60, 70], [74, 68]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.4" fill="#c48a55" transform="rotate(${x * 5} ${x} ${y})"/>`).join(""); },
};
/** Markup inside a 120 x 84 box. */
export function bread(id, fall = 0) {
  const w = 1 + fall * 0.09, h = 1 - fall * 0.42;
  return `<g transform="translate(60 78) scale(${r1(w * 100) / 100} ${r1(h * 100) / 100}) translate(-60 -78)"${fall > 0.35 ? ' opacity=".999" style="filter:saturate(.72) brightness(1.06)"' : ""}>${DRAW[id](fall)}</g>`;
}
export const breadSvg = (id, fall = 0, attrs = "") => `<svg viewBox="0 0 120 84" ${attrs} aria-hidden="true"><ellipse cx="61" cy="78" rx="${r1(47 + fall * 7)}" ry="5" fill="var(--cast, #79acce)"/>${bread(id, fall)}</svg>`;
