// The numerals as markup. No page in here, so prerender.mjs can use it too.
export const NAME = { ":": "colon", "€": "euro" };
export const WIDE = { 0: 122, 1: 82, 2: 118, 3: 114, 4: 128, 5: 116, 6: 120, 7: 110, 8: 120, 9: 120, ":": 52, "€": 118 };   // as in oven/digits.js, plus 20 of air on every side
export const LAP = 0.2;                                               // how far neighbours lie over each other's air, as in .nums
export const one = (ch, look, sizes, lazy = "") => { const w = WIDE[ch] + 40, f = `img/${look}/${NAME[ch] ?? ch}`; return `<img src="${f}-s.webp" srcset="${f}-s.webp ${Math.round(w * 1.4)}w, ${f}.webp ${Math.round(w * 3.2)}w" sizes="${sizes}" width="${w}" height="200" alt="" draggable="false"${lazy}>`; };
export const nums = (text, look, sizes = "7rem", lazy = false) => `<span class="nums" aria-hidden="true">${[...text].map((ch) => one(ch, look, sizes, lazy ? ' loading="lazy"' : "")).join("")}</span>`;
export const timeHtml = (text, look, sizes, lazy) => `<span class="sr-only">${text}</span>${nums(text, look, sizes, lazy)}`;
