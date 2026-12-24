// The atlas laid out as a galaxy: which star sits where, which family gathers in which cluster, which stars pair up.
// Pure data, no DOM and no GL. World units: the galaxy lies in the y = 0 plane and is about 13 across the radius.
import { shortTitle, familyName } from "../chrome.js";
import { rng, smooth } from "./vec.js";
import { noiseAt } from "./gl.js";

export const KW = 2.35;                                   // how tightly the arms wind (cosmos-map.frag uses the same)
export const KNOTS = 42;                                  // room for nurseries in the shader
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
const gauss = (R) => Math.sqrt(-2 * Math.log(Math.max(1e-6, R()))) * Math.cos(6.2832 * R());

/** How far the arms bend off the ideal spiral at (x, z), as an angle (the same bend as in cosmos-map.frag). */
export function bendAt(x, z) {
  const c = Math.cos(0.7), s = Math.sin(0.7), qx = (c * x + s * z) * 0.063 + 0.41, qz = (-s * x + c * z) * 0.063 + 0.41;
  return (0.30 * (noiseAt(x * 0.021 + 0.13, z * 0.021 + 0.13, 0) - 0.5) + 0.18 * (noiseAt(qx, qz, 1) - 0.5)) * smooth(0.6, 4, Math.hypot(x, z));
}
/** The crest of arm k at radius r, as an angle in the galaxy's own frame. */
export function crest(k, r) {
  const base = (2 * Math.PI * k) / 3 - KW * Math.log(r + 0.3); let a = base;
  for (let i = 0; i < 3; i++) a = base - bendAt(r * Math.cos(a), r * Math.sin(a));
  return a;
}
/** Own frame (x, z) at height y -> world, with the galaxy turned by rot. */
export const toWorld = (x, z, y, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return [x * c - z * s, y, x * s + z * c]; };

/* Which element pairs with which effects and styles: words in the effect's "fits" and the style's notes. */
const PAIR = {
  "navigation-web": /\bmenu|\bnav/, "tab-bar": /tab bar|bottom bar|app nav/, "buttons-controls": /button|\bcta\b|call to action|press/,
  "toggles-segmented": /toggle|switch|picker|segment/, "forms-inputs": /\bform|input|field|sign.?up|search/, hero: /hero|first screen|landing|splash/,
  "steps-how-it-works": /steps|how it works|process|sequence/, "lists-sections": /\blist|feature|services|index/,
  "cards-galleries": /card|gallery|carousel|tile|thumbnail|portfolio/, "sheets-modals": /modal|sheet|drawer|overlay|popover/,
  footer: /footer|end of (the )?page/, backgrounds: /background|backdrop|surface|wallpaper/, "type-motion": /headline|title|\btype|word|letter/,
  "scroll-and-pointer-effects": /scroll|pointer|parallax|hover|mouse/, "cursor-pointer": /cursor|pointer|mouse/, transitions: /transition|page change|reveal|wipe/,
  "numbers-data": /number|figure|stat|data|score|chart|balance/, "states-empty-404-loaders": /loading|loader|404|empty|error|wait/,
  onboarding: /onboarding|first run|welcome|intro/, "logos-brand-marks": /logo|brand/,
};
const TECH = ["grain", "noise", "glass", "halftone", "dither", "crt", "scanline", "glow", "neon", "blur", "chrome", "metal", "liquid", "particle", "grid", "pixel", "ascii", "glitch", "holo", "iridescen", "riso", "aura", "caustic", "water", "smoke", "3d", "vhs", "film", "duotone", "mesh", "terminal", "starfield", "ink"];
const techOf = (s) => TECH.filter((w) => s.toLowerCase().includes(w));

/** { stars, knots, byKey }. A star: { kind, i, t name, d line, fam, x, z, y, size, dim, rel: [stars that suit it] }. */
export function layout(atlas) {
  const { elements: elems, styles, effects } = atlas, R = rng(11), stars = [], knots = [];
  const mk = (kind, i, t, d, fam, x, z, y, size) => ({ kind, i, t, d, fam, x, z, y, size, dim: 1, rel: [], sx: 0, sy: 0, sz: 0, on: false });
  // Elements: one bright star each along the first arm, unevenly spaced and a little off its crest, richer for more ways.
  elems.forEach((e, i) => {
    const ra = 2.3 + ((i + (R() - 0.5) * 0.9) / (elems.length - 1)) * 8.6, th = crest(0, ra) + (R() - 0.5) * 0.06, r = ra + gauss(R) * 0.4;
    const x = r * Math.cos(th), z = r * Math.sin(th);
    knots.push([x, z, 0.2 + Math.min(0.22, e.ways.length * 0.015), Math.min(9, e.ways.length / 2)]);
    stars.push(mk("element", i, shortTitle(e), cap(e.job), `${e.ways.length} ways`, x, z, (R() - 0.5) * 0.1, 0.85 + Math.min(0.3, e.ways.length * 0.02)));
  });
  // Styles and effects: a family is a cluster on its arm; members scatter around it, more along the arm than across.
  const clusters = (kind, k, list, rFrom, rTo) => {
    const fams = [...new Set(list.map((x) => x.family))];
    fams.forEach((f, j) => {
      const members = list.map((x, i) => [x, i]).filter(([x]) => x.family === f);
      const rc = rFrom + (j / Math.max(1, fams.length - 1)) * (rTo - rFrom), sig = 0.28 + 0.07 * Math.sqrt(members.length), tc = crest(k, rc);
      knots.push([rc * Math.cos(tc), rc * Math.sin(tc), sig * 1.25, (kind === "style" ? 1 : 2) * 10 + Math.min(9, members.length)]);
      for (const [x, i] of members) {
        const r = rc + gauss(R) * sig * 0.85, th = tc + (gauss(R) * sig * 1.6) / rc;
        stars.push(mk(kind, i, x.name, kind === "style" ? x.marks?.[0] ?? x.words : x.what, kind === "style" ? familyName(x.family) : x.family, r * Math.cos(th), r * Math.sin(th), (R() - 0.5) * 0.12, 0.55 + 0.45 * R() ** 2));
      }
    });
  };
  clusters("style", 1, styles, 2.4, 10.6);
  clusters("effect", 2, effects, 2.2, 10.4);

  // Pairs: element to effects and styles that fit it; style to effects that share its technique. Both ways.
  const byKey = new Map(stars.map((s) => [s.kind + s.i, s]));
  const link = (a, b) => { if (a && b && a !== b && !a.rel.includes(b)) { a.rel.push(b); b.rel.push(a); } };
  elems.forEach((e, i) => {
    const re = PAIR[e.id]; if (!re) return;
    const src = byKey.get("element" + i);
    effects.map((f, j) => [j, re.test(f.fits.toLowerCase()) ? 2 : re.test(f.what.toLowerCase()) ? 1 : 0]).filter(([, w]) => w).sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([j]) => link(src, byKey.get("effect" + j)));
    styles.map((s, j) => [j, re.test(((s.fits || []).join(" ") + " " + (s.web || "")).toLowerCase())]).filter(([, w]) => w).slice(0, 3).forEach(([j]) => link(src, byKey.get("style" + j)));
  });
  styles.forEach((s, i) => {
    const t = techOf((s.web || "") + " " + (s.marks || []).join(" "));
    if (t.length) effects.map((f, j) => [j, techOf(f.name + " " + f.what).filter((w) => t.includes(w)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 2).forEach(([j]) => link(byKey.get("style" + i), byKey.get("effect" + j)));
  });
  for (const s of stars) s.rel = s.rel.slice(0, 8);
  return { stars, knots, byKey };
}

/** The nurseries as a flat vec4 array for the shader; unused slots sit far away. */
export function knotUniform(knots) {
  const u = new Float32Array(KNOTS * 4);
  for (let i = 0; i < KNOTS; i++) u.set(knots[i] ?? [1e4, 1e4, 1, 0], i * 4);
  return u;
}
