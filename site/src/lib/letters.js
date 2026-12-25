// The letter posters of the hero: any of T A S E L, drawn in a named style, for a tile of any shape.
//   poster(style, letter, aspect) -> an <svg> string. The drawing is 100 units high and 100 * aspect wide.
//   POSTERS: { "Swiss Style": { tone, flood, draw } }  tone: the ground's lightness family (neighbours should differ);
//   flood: how the style takes over a tile (hero.css), the same families as "Wear it" (lib/skin.js).
// The letters are outlines of each style's own free typeface (Google Fonts: OFL or Apache), five glyphs a face, made
// by scripts/letters.py. As paths they draw with the first paint: no font has to arrive.
import FACES from "../data/letters.json";

const n = (v) => +v.toFixed(2);
let uid = 0;

/** One glyph fitted into a box. It may stretch up to `max` times either way (a phone tile is tall), then it centres. */
function glyph(face, L, [x, y, w, h], attrs = "", max = 1.4) {
  const [gw, d] = FACES[face][L];
  let sx = w / gw, sy = h / 1000;
  if (sx / sy > max) sx = sy * max; else if (sy / sx > max) sy = sx * max;
  return `<path ${attrs} transform="translate(${n(x + (w - gw * sx) / 2)} ${n(y + (h - 1000 * sy) / 2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})" d="${d}"/>`;
}
const ground = (c, W) => `<rect width="${n(W)}" height="100" fill="${c}"/>`;
const box = (W, mx, top, bottom = top) => [W * mx, top, W * (1 - 2 * mx), 100 - top - bottom];
const line = "vector-effect=\"non-scaling-stroke\"";
const star = (x, y, r, c) => `<path fill="${c}" d="M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}z"/>`;
const FACE_AT = { T: [0.5, 30], A: [0.5, 60], S: [0.52, 51], E: [0.46, 52], L: [0.56, 77] }; // where a kawaii letter has room for its face
const range = (k, fn) => Array.from({ length: k }, (_, i) => fn(i)).join("");

export const POSTERS = {
  "Swiss Style": { tone: "red", flood: "columns", draw: (L, W) => ground("#E30613", W) + glyph("swiss", L, [W * 0.09, 15, W * 1.02, 100], 'fill="#fff"') },

  "Future Medieval": { tone: "dark", flood: "diamond", draw: (L, W) => ground("#0E0A0A", W)
    + `<g fill="none" stroke="#D4A017" stroke-width=".7"><rect x="5" y="5" width="${n(W - 10)}" height="90"/><rect x="7.4" y="7.4" width="${n(W - 14.8)}" height="85.2" stroke-width=".3"/></g>`
    + [[5, 5], [W - 5, 5], [5, 95], [W - 5, 95]].map(([x, y]) => `<path fill="#0E0A0A" stroke="#D4A017" stroke-width=".7" d="M${n(x)} ${y - 4}l4 4-4 4-4-4z"/>`).join("")
    + glyph("medieval", L, box(W, 0.17, 17), 'fill="#F1E6CB"') },

  "Bauhaus": { tone: "light", flood: "circle", draw: (L, W) => ground("#F2EDE0", W)
    + `<path fill="#1F4E9E" d="M${n(W)} 100V${n(100 - Math.min(W, 100) * 0.62)}A${n(Math.min(W, 100) * 0.62)} ${n(Math.min(W, 100) * 0.62)} 0 0 0 ${n(W - Math.min(W, 100) * 0.62)} 100z"/><rect width="${n(W * 0.36)}" height="36" fill="#F2B705"/>`
    + `<circle cx="${n(W * 0.6)}" cy="40" r="${n(Math.min(30, W * 0.34))}" fill="#D02B2B"/>` + glyph("bauhaus", L, box(W, 0.17, 18), 'fill="#141414"') },

  "Constructivism": { tone: "light", flood: "diamond", draw: (L, W) => ground("#EFE6D2", W)
    + `<path fill="#C8102E" d="M0 100V44L${n(W)} 8V100z"/><path stroke="#111" stroke-width="2.6" d="M0 36L${n(W)} 0M0 30L${n(W * 0.8)} 0"/>`
    + `<g transform="rotate(${W > 80 ? -13 : -8} ${n(W / 2)} 54)">${glyph("constructivism", L, box(W, 0.2, 14, 6), 'fill="#111"', 1.7)}</g>` },

  "Art Deco": { tone: "dark", flood: "diamond", draw: (L, W) => ground("#0B0B0B", W)
    + `<g stroke="#C9A227" stroke-width=".45">${range(25, (i) => { const a = Math.PI * i / 24; return `<path d="M${n(W / 2)} 100L${n(W / 2 - Math.cos(a) * 130)} ${n(100 - Math.sin(a) * 130)}"/>`; })}</g>`
    + `<circle cx="${n(W / 2)}" cy="100" r="22" fill="#0B0B0B" stroke="#C9A227" stroke-width=".9"/>`
    + glyph("deco", L, box(W, 0.16, 15), 'fill="#F4ECD8" stroke="#0B0B0B" stroke-width="70" paint-order="stroke"') },

  "Memphis": { tone: "bright", flood: "circle", draw: (L, W, id) => ground("#FFD23F", W)
    + `<defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="5" fill="#111"/></pattern></defs>`
    + `<circle cx="${n(W * 0.84)}" cy="17" r="15" fill="#FF6FAE"/><path fill="#1EC8B7" d="M0 100V62L${n(W * 0.42)} 100z"/><path fill="none" stroke="#3B5BFF" stroke-width="3.2" stroke-linejoin="round" d="M4 12l6 7 6-7 6 7 6-7 6 7"/>`
    + glyph("memphis", L, [W * 0.2, 21, W * 0.68, 66], `fill="url(#${id})"`) + glyph("memphis", L, [W * 0.15, 16, W * 0.68, 66], 'fill="#fff" stroke="#111" stroke-width="34"') },

  "Psychedelic": { tone: "purple", flood: "circle", draw: (L, W) => ground("#2B0F5C", W)
    + [[980, "#FF6A00"], [800, "#2B0F5C"], [640, "#FF2E93"], [490, "#FFD23F"], [350, "#2B0F5C"], [220, "#FF6A00"], [100, "#2B0F5C"]].map(([w, c]) => glyph("psychedelic", L, box(W, 0.24, 24), `fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`)).join("")
    + glyph("psychedelic", L, box(W, 0.24, 24), 'fill="#FFE9C9"') },

  "Y2K": { tone: "blue", flood: "circle", draw: (L, W, id) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".46" stop-color="#7FB6FF"/><stop offset=".52" stop-color="#1B49D6"/><stop offset="1" stop-color="#BFE3FF"/></linearGradient><radialGradient id="${id}b" cx=".3" cy=".2" r="1"><stop stop-color="#F6FBFF"/><stop offset="1" stop-color="#9CC3EE"/></radialGradient></defs>` + ground(`url(#${id}b)`, W)
    + `<g fill="none" stroke="#fff" stroke-width=".8">${range(4, (i) => `<ellipse cx="${n(W / 2)}" cy="50" rx="${n(W * (0.3 + i * 0.11))}" ry="${12 + i * 4}" transform="rotate(-24 ${n(W / 2)} 50)"/>`)}</g>`
    + glyph("y2k", L, box(W, 0.13, 25), `fill="url(#${id})" stroke="#0E1630" stroke-width="26"`, 1.7) + star(W * 0.82, 20, 11, "#FF7AC8") + star(W * 0.17, 82, 7, "#fff") },

  "Vaporwave": { tone: "purple", flood: "rise", draw: (L, W, id) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#1B0B3A"/><stop offset=".68" stop-color="#C13BB5"/></linearGradient><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#FFE45E"/><stop offset="1" stop-color="#FF4FA3"/></linearGradient></defs>` + ground(`url(#${id})`, W)
    + `<circle cx="${n(W / 2)}" cy="44" r="${n(Math.min(34, W * 0.42))}" fill="url(#${id}s)"/>${range(5, (i) => `<rect y="${48 + i * 5.4}" width="${n(W)}" height="${1 + i * 0.5}" fill="#9A2FA0"/>`)}`
    + `<rect y="70" width="${n(W)}" height="30" fill="#140829"/><g stroke="#FF71CE" stroke-width=".5">${range(6, (i) => `<path d="M0 ${n(70 + i * i * 1.15)}H${n(W)}"/>`)}${range(13, (i) => `<path d="M${n(W / 2 + (i - 6) * W * 0.05)} 70L${n(W / 2 + (i - 6) * W * 0.3)} 100"/>`)}</g>`
    + glyph("vapor", L, box(W, 0.17, 20), 'fill="#8CFBFF" stroke="#1B0B3A" stroke-width="22" paint-order="stroke"') },

  "Pixel Art": { tone: "navy", flood: "steps", draw: (L, W) => ground("#1D2B53", W)
    + `<g shape-rendering="crispEdges"><rect y="88" width="${n(W)}" height="12" fill="#008751"/><rect y="88" width="${n(W)}" height="3" fill="#00E436"/>${[[12, 14], [80, 10], [66, 24], [24, 40], [90, 46], [8, 66]].map(([x, y]) => `<rect x="${n(x * W / 100)}" y="${y}" width="2.4" height="2.4" fill="#FFF1E8"/>`).join("")}`
    + glyph("pixel", L, [W * 0.22, 23, W * 0.64, 64], 'fill="#7E2553"') + glyph("pixel", L, [W * 0.18, 19, W * 0.64, 64], 'fill="#FFEC27"') + "</g>" },

  "Western / Americana": { tone: "tan", flood: "rise", draw: (L, W) => ground("#D9BC86", W)
    + `<g fill="none" stroke="#3B2412"><rect x="5" y="5" width="${n(W - 10)}" height="90" stroke-width="1.6"/><rect x="8" y="8" width="${n(W - 16)}" height="84" stroke-width=".5"/></g>` + glyph("western", L, [W * 0.17, 17, W * 0.7, 70], 'fill="#A0522D"') + glyph("western", L, [W * 0.15, 15, W * 0.7, 70], 'fill="#3B2412"') },

  "Dark Luxury": { tone: "dark", flood: "diamond", draw: (L, W) => ground("#0A0A0A", W) + `<path stroke="#C8A96B" stroke-width=".4" d="M${n(W / 2)} 8V28M${n(W / 2)} 72V92"/>` + glyph("luxury", L, box(W, 0.3, 34), 'fill="#EDE6DA"', 1.05) },

  "70s Retro": { tone: "light", flood: "rise", draw: (L, W) => ground("#F4E4C1", W)
    + ["#4A2E1A", "#A63D17", "#E86A1C", "#F2A91F", "#F4E4C1"].map((c, i) => `<circle cx="0" cy="100" r="${n((112 - i * 13) * Math.min(1.25, Math.max(0.75, W / 100)))}" fill="${c}"/>`).join("") + glyph("seventies", L, box(W, 0.14, 15), 'fill="#4A2E1A" stroke="#F4E4C1" stroke-width="60" paint-order="stroke" stroke-linejoin="round"') },

  "Acid Graphics": { tone: "dark", flood: "slices", draw: (L, W) => ground("#050505", W)
    + `<g fill="none" stroke="#B6FF00" stroke-width=".5">${range(11, (i) => `<ellipse cx="${n(W / 2)}" cy="50" rx="${n(W * 0.06 * (i + 1))}" ry="${n(62 - i * 4.6)}"/>`)}</g>` + glyph("acid", L, box(W, 0.1, 22), 'fill="#B6FF00" stroke="#050505" stroke-width="110" paint-order="stroke" stroke-linejoin="round"', 1.7) },

  "Gothic / Occult": { tone: "dark", flood: "diamond", draw: (L, W) => ground("#C21A1A", W)
    + `<path fill="#0A0808" d="M${n(W * 0.1)} 100V48Q${n(W * 0.12)} 18 ${n(W / 2)} 5Q${n(W * 0.88)} 18 ${n(W * 0.9)} 48V100z"/>` + glyph("gothic", L, [W * 0.2, 25, W * 0.6, 66], 'fill="#E8E1D3"', 1.7) },

  "Risograph": { tone: "light", flood: "columns", draw: (L, W, id) => ground("#F7F1E3", W)
    + `<defs><pattern id="${id}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="1.6" cy="1.6" r="1.36" fill="#0A4F86"/></pattern></defs><g style="mix-blend-mode:multiply">${glyph("riso", L, [W * 0.08, 11, W * 0.76, 74], 'fill="#FF48B0"')}</g><g style="mix-blend-mode:multiply">${glyph("riso", L, [W * 0.17, 17, W * 0.76, 74], `fill="url(#${id})"`)}</g>` },

  "Halftone Print": { tone: "pink", flood: "circle", draw: (L, W) => ground("#D4007F", W)
    + `<g fill="#FFFDF2">${range(11, (r) => range(Math.ceil(W / 8) + 1, (c) => `<circle cx="${n(c * 8 + (r % 2) * 4)}" cy="${n(100 - r * 7)}" r="${n(Math.max(0, 5 - r * 0.46))}"/>`))}</g>`
    + `<g transform="rotate(-7 ${n(W / 2)} 50)">${glyph("halftone", L, [W * 0.24, 20, W * 0.6, 68], 'fill="#1B1B1B" stroke="#1B1B1B" stroke-width="90" stroke-linejoin="round"', 1.7)}${glyph("halftone", L, [W * 0.19, 15, W * 0.6, 68], 'fill="#FFE14D" stroke="#1B1B1B" stroke-width="60" paint-order="stroke" stroke-linejoin="round"', 1.7)}</g>` },

  "Cut-paper": { tone: "orange", flood: "circle", draw: (L, W, id) => `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${n(W)}" height="100"><feDropShadow dx="0" dy="1.6" stdDeviation="1.4" flood-color="#2A1408" flood-opacity=".5"/></filter></defs>` + ground("#1F6F78", W)
    + [[900, "#F6A23C"], [660, "#FF7043"], [430, "#FBE7C6"], [220, "#E23E57"]].map(([w, c]) => `<g filter="url(#${id})">${glyph("bubble", L, box(W, 0.25, 25), `fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`)}</g>`).join("") + `<g filter="url(#${id})">${glyph("bubble", L, box(W, 0.25, 25), 'fill="#2A2A3A"')}</g>` },

  "Chrome / Liquid Metal": { tone: "dark", flood: "slices", draw: (L, W, id) => `<defs><linearGradient id="${id}" x1=".2" x2=".5" y2="1"><stop stop-color="#fff"/><stop offset=".3" stop-color="#8E97A6"/><stop offset=".47" stop-color="#F7FAFF"/><stop offset=".53" stop-color="#15171C"/><stop offset=".72" stop-color="#A8D8FF"/><stop offset="1" stop-color="#F5F5F5"/></linearGradient></defs>` + ground("#0E0F12", W)
    + glyph("chrome", L, box(W, 0.07, 20), `fill="url(#${id})" stroke="#F5F5F5" stroke-width="16"`, 1.9) + star(W * 0.77, 27, 12, "#fff") },

  "Kawaii": { tone: "pink", flood: "circle", draw: (L, W) => ground("#FFB7C5", W)
    + `<g fill="#FFF5F7">${[[16, 20, 9], [30, 17, 12], [45, 21, 8]].map(([x, y, r]) => `<circle cx="${n(x * W / 100)}" cy="${y}" r="${r}"/>`).join("")}</g>` + glyph("kawaii", L, box(W, 0.18, 20, 14), 'fill="#fff" stroke="#5A3A4A" stroke-width="64" paint-order="stroke" stroke-linejoin="round"')
    + `<g transform="translate(${n(W * FACE_AT[L][0])} ${FACE_AT[L][1]}) scale(.86)"><circle cx="-8" r="2.5" fill="#5A3A4A"/><circle cx="8" r="2.5" fill="#5A3A4A"/><path d="M-2.6 2q2.6 3.2 5.2 0" fill="none" stroke="#5A3A4A" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="-13.4" cy="4" rx="3" ry="1.8" fill="#FF7E9D"/><ellipse cx="13.4" cy="4" rx="3" ry="1.8" fill="#FF7E9D"/></g>` },

  "Blueprint / Technical": { tone: "blue", flood: "columns", draw: (L, W, id) => `<defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="#F4F8FF" stroke-opacity=".2" stroke-width=".3"/></pattern></defs>` + ground("#1E3A8A", W) + `<rect width="${n(W)}" height="100" fill="url(#${id})"/>`
    + glyph("swiss", L, box(W, 0.2, 22), 'fill="#F4F8FF" fill-opacity=".1" stroke="#F4F8FF" stroke-width="16"')
    + `<g fill="none" stroke="#FDE047" stroke-width=".55"><path d="M${n(W * 0.2)} 12H${n(W * 0.8)}M${n(W * 0.2)} 9v6M${n(W * 0.8)} 9v6M${n(W * 0.9)} 22V78M${n(W * 0.87)} 22h${n(W * 0.06)}M${n(W * 0.87)} 78h${n(W * 0.06)}"/><circle cx="${n(W / 2)}" cy="50" r="${n(Math.min(40, W * 0.4))}" stroke-dasharray="2 1.6"/><path d="M${n(W / 2)} 4V96M4 50H${n(W - 4)}" stroke-dasharray="6 1.4 1 1.4" stroke-width=".35"/></g>` },

  "Dither / 1-bit": { tone: "light", flood: "steps", draw: (L, W, id) => `<defs>${[1, 2, 3].map((k) => `<pattern id="${id}${k}" width="3" height="3" patternUnits="userSpaceOnUse"><g fill="#111" shape-rendering="crispEdges">${[[0, 0], [1.5, 1.5], [1.5, 0]].slice(0, k).map(([x, y]) => `<rect x="${x}" y="${y}" width="1.5" height="1.5"/>`).join("")}</g></pattern>`).join("")}<clipPath id="${id}c">${glyph("riso", L, box(W, 0.13, 15))}</clipPath></defs>` + ground("#F2F0E8", W)
    + `<rect y="62" width="${n(W)}" height="38" fill="url(#${id}1)"/><g clip-path="url(#${id}c)"><rect width="${n(W)}" height="100" fill="#F2F0E8"/><rect width="${n(W)}" height="34" fill="#111"/><rect y="34" width="${n(W)}" height="15" fill="url(#${id}3)"/><rect y="49" width="${n(W)}" height="17" fill="url(#${id}2)"/><rect y="66" width="${n(W)}" height="34" fill="url(#${id}1)"/></g>` + glyph("riso", L, box(W, 0.13, 15), 'fill="none" stroke="#111" stroke-width="18"') },

  "ASCII / Terminal": { tone: "dark", flood: "steps", draw: (L, W, id) => `<defs><clipPath id="${id}">${glyph("riso", L, box(W, 0.12, 13))}</clipPath></defs>` + ground("#0C0C0C", W)
    + `<g font-family="ui-monospace,Menlo,monospace" font-size="4.6" fill="#33FF66"><g opacity=".2">${range(21, (r) => `<text x="0" y="${n(r * 4.9 + 3)}" xml:space="preserve">${ascii(W, r + 7)}</text>`)}</g><g clip-path="url(#${id})"><rect width="${n(W)}" height="100" fill="#0C0C0C"/>${range(21, (r) => `<text x="0" y="${n(r * 4.9 + 3)}" font-weight="700" xml:space="preserve">${ascii(W, r).replace(/[.:;]/g, "#")}</text>`)}</g></g>` },

  "Glitch Art": { tone: "dark", flood: "slices", draw: (L, W, id) => ground("#050505", W)
    + [[0, 24, 0], [24, 11, 9], [35, 19, -3], [54, 8, -12], [62, 14, 4], [76, 24, 0]].map(([y, h, dx], i) => `<clipPath id="${id}${i}"><rect y="${y}" width="${n(W)}" height="${h}"/></clipPath><g clip-path="url(#${id}${i})"><g style="mix-blend-mode:screen" transform="translate(${dx - 2.4})">${glyph("riso", L, box(W, 0.14, 15), 'fill="#ff0040"')}</g><g style="mix-blend-mode:screen" transform="translate(${dx + 2.4})">${glyph("riso", L, box(W, 0.14, 15), 'fill="#00ffff"')}</g></g>`).join("") },

  "Neo-brutalism": { tone: "pink", flood: "cut", draw: (L, W) => ground("#FF90E8", W)
    + `<rect x="${n(W * 0.16)}" y="17" width="${n(W * 0.74)}" height="74" fill="#000"/><rect x="${n(W * 0.1)}" y="11" width="${n(W * 0.74)}" height="74" fill="#FFDC58" stroke="#000" stroke-width="1.8"/>` + glyph("riso", L, [W * 0.18, 21, W * 0.58, 54], 'fill="#000"') },

  "Claymorphism": { tone: "lilac", flood: "circle", draw: (L, W, id) => `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${n(W)}" height="100"><feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".75" specularExponent="16" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s"/><feDropShadow in="SourceGraphic" dx="0" dy="4" stdDeviation="3.4" flood-color="#5B3FA8" flood-opacity=".55" result="d"/><feMerge><feMergeNode in="d"/><feMergeNode in="s"/></feMerge></filter></defs>` + ground("#C9B6FF", W)
    + `<g filter="url(#${id})">${glyph("bubble", L, box(W, 0.18, 18, 20), 'fill="#FF8FA3" stroke="#FF8FA3" stroke-width="90" stroke-linejoin="round"')}</g>` },

  "Isometric": { tone: "blue", flood: "columns", draw: (L, W) => { const k = Math.min(1, W / 88); return ground("#2F6FED", W)
    + range(17, (i) => `<g transform="translate(${n(W / 2)} ${n(60 - i * k)}) scale(${n(k)}) matrix(.866 -.5 .866 .5 0 0) translate(-29 -29)">${glyph("swiss", L, [0, 0, 58, 58], `fill="${i < 16 ? "#0F2E78" : "#fff"}"`, 1.2)}</g>`); } },

  "Grainy Gradients": { tone: "orange", flood: "circle", draw: (L, W, id) => `<defs><radialGradient id="${id}" cx=".72" cy=".86" r=".95"><stop stop-color="#FFE3B8"/><stop offset=".22" stop-color="#FF7A59"/><stop offset=".5" stop-color="#B3123F"/><stop offset=".8" stop-color="#1B1030"/><stop offset="1" stop-color="#0F172A"/></radialGradient><filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .9 0 0 0 -.38"/></filter></defs>` + ground(`url(#${id})`, W)
    + glyph("swiss", L, box(W, 0.18, 18), 'fill="#FFF3EA"') + `<rect width="${n(W)}" height="100" filter="url(#${id}n)" opacity=".28"/>` },

  "Kinetic Typography": { tone: "dark", flood: "columns", draw: (L, W) => ground("#0b0b0c", W) + glyph("kinetic", L, [W * 0.05, 7, W * 0.9, 76], 'fill="#f1eee6"', 1.9) },
};

/** Can this letter still be read in this style on a tile of this shape? The wall spells a name, so a poster that hides its letter stays out. */
const HIDES = { "Future Medieval": "TSE", "Chrome / Liquid Metal": "A", "Blueprint / Technical": "A", Isometric: "TL", "Glitch Art": "S" }, NARROW = ["Isometric", "ASCII / Terminal", "Glitch Art"];
export const readable = (name, L, aspect) => !HIDES[name]?.includes(L) && (aspect > 0.85 || !NARROW.includes(name));

/** The page before anyone names a style: every tile the same card, the same grey, the same face. */
export const AVERAGE = { draw: (L, W, id) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#f0f0f1"/><stop offset="1" stop-color="#d9d9dc"/></linearGradient></defs>` + ground(`url(#${id})`, W) + glyph("average", L, box(W, 0.3, 33), 'fill="#8b8b90"', 1.05) };

/** Lines of terminal noise, the same on every draw. */
function ascii(W, row) {
  const set = "/\\|-+=:;.#%*";
  return range(Math.ceil(W / 2.7) + 1, (i) => set[Math.abs((i * 7919 + row * 104729 + i * row * 31) % set.length)]);
}

export function poster(style, L, aspect) {
  const p = style === "average" ? AVERAGE : POSTERS[style], W = 100 * aspect;
  return `<svg viewBox="0 0 ${n(W)} 100" preserveAspectRatio="none" aria-hidden="true">${p.draw(L, W, "lt" + ++uid)}</svg>`;
}
