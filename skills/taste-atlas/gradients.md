# Premium gradients

**Gradients are not the problem; bad gradients are.** grainient.supply (★ loved, 11 Dec) is what a good one looks like. The rules below come from measuring it: 362 gradients from 8 of its sets, 4 full-size covers, 8 animated previews and its live shader tool, sampled in OKLab. The slop gradients the owner rejected (AI purple, candy, still blob meshes, gradient text and buttons) break these rules; the ones the owner liked (colour fading to black, rings, the Apple-style glow, moving grain) follow them.

**A gradient is light falling on a ground, not two colours blended.**
1. **Negative space first.** Half of them are a dark ground (median L < 0.3). On those, 57 % of the frame is near-dark (L < 0.2) and only 9 % is lit (L > 0.6). Pale grounds (L 0.95–0.97) are the other common case, about 1 in 6.
2. **The light ramp.** Chroma rises and falls with lightness: C 0.02–0.05 in the darks, a peak of 0.13–0.25 at L 0.45–0.65, and back under 0.03 at the core (L > 0.9). The brightest point is near-white, never the most saturated colour. Five stops: ground, deep, body, glow, core.
3. **Hue holds, or walks warm.** One-hue ramps stay within ±10°. Multi-hue ramps step 20–40° toward yellow as they brighten, the way fire goes from red (27°) to orange (50°) to yellow-white (100°). Never walk the long way round the wheel.
4. **Two hues are split by lightness, not by position.** The cool hue sits in the shadows (L < 0.5, C 0.05–0.1) and the warm hue in the light (L 0.5–0.85). Two hues side by side at the same lightness is the AI wash.
5. **No #000, no #fff.** A dark ground is L 0.10–0.16 with C 0.01–0.03, tinted toward the ramp's hue (or the cool hue). A pale ground is L 0.95–0.97 with C 0.01–0.02.
6. **Mix in OKLab.** sRGB mixing makes muddy, grey midpoints. Within a mesh, keep neighbouring fields under 90° apart. Complementary hues meet through the light core or through the dark, never through a mid-lightness grey.
7. **Soft, large forms with one firm edge.** Even the crispest edge takes at least 9 % of the frame width to go from dark to light (steepest about 0.07 L per 1 % of width). About a third have one firm side (σ ≈ 0.08 of the height) and a long tail (0.2–0.7 of the height) on the lit side. Light comes in off-centre (66 %) from an edge or a corner, more often from the bottom or right. A form floating in the middle reads as a blob.
8. **The shapes they use:** a lit edge from a corner, a horizon or limb from below, a ring or eclipse, rays from one point, silk folds (long, motion-blurred), and the smooth blend (a pale mesh with one S-curved fold). Rings and lit edges split the colours slightly at the brightest edge, like a lens.
9. **Grain is film, not static.** It is luminance only (channel correlation 0.99), close to gaussian, slightly clumped (lag-1 correlation about 0.3), and scales with tone. In their heavy "noisy" set, a 2× screen shows about 3/255 in the blacks and 12/255 in the midtones, fading again in the white core. Their smooth sets show almost no grain and still don't band. Their live tool's RGB grain (17/255 per channel, uncorrelated) reads as dirty next to it. Keep the grain still, or refresh it at 12–24 fps; never at 60.
10. **Dither always.** Add a ±1-step triangular dither before 8-bit output even with grain off. In our recipes it cut the pixels in visible bands (runs of 16 px or more) from 22–69 % to 1 % or less.
11. **Slow motion.** Drift at most 2–3 % of the frame per second, and let a form breathe once every 20–40 s. Their hero changes about 8–12/255 per pixel per second. The pointer moves the light by at most 7 % of the frame, eased. Under reduced motion show a still frame.
12. **Type sits in the dark, never on the core.** White type goes on the L < 0.2 negative space, with the light beside or below the text block. On pale grounds use dark type on the quiet corner. Keep a soft corner falloff of about 25 % on dark grounds.

**Don't:** blue-to-purple at equal lightness · a straight two-stop sRGB `linear-gradient` · a saturated colour at the brightest point · a centred round blob · a mesh of hues more than 90° apart · grain in colour or at 60 fps · a gradient on text, buttons or bars (see the 8 Dec calibration) · any gradient without grain or dither.

**Build it:**
- **Shader** (the default, alive). [`grain-light.frag`](techniques/recipes/shaders/grain-light.frag) draws a lit edge, horizon or ring (`SHAPE` 0/1/2, `RAYS`, `DISP` for the split). [`grain-mesh.frag`](techniques/recipes/shaders/grain-mesh.frag) draws a smooth blend with a fold. [`grain-silk.frag`](techniques/recipes/shaders/grain-silk.frag) draws silk folds. All three take `C0`–`C4` as OKLCH, ramp in OKLab with gamut mapping, and add film grain (`GRAIN`, `GFPS`) and TPDF dither. They cost 2.5–3.7 ms per frame at 2880 × 1800 on an Apple GPU and hold 60 fps. The palettes are in [`grain-palettes.js`](techniques/recipes/js/grain-palettes.js) (`uniformsOf(p)` makes the uniforms).
- **CSS only** (the still or poster). [`grain-gradient.css`](techniques/recipes/css/grain-gradient.css) has `.gg--edge`, `--horizon`, `--ring` and `--mesh`, all `in oklab` with gaussian-eased stops (no creases). On top go an overlay-blended `feTurbulence` grain and a faint dither layer (bands: 0 %).
- **Live:** `library/view.html?id=r11-grain-palettes&size=fill` flips through all 18 palettes ([how to serve it](library/README.md#see-it-live)).

**Palettes** (OKLCH `L C h`, ground → deep → body → glow → core; for a mesh, ground then four fields). The ramps follow rules 2–5; the meshes follow rule 6.

| Palette | Shape | Stops |
|---|---|---|
| Ember | lit edge | 0.14 0.02 40 · 0.33 0.1 32 · 0.6 0.2 38 · 0.8 0.15 62 · 0.97 0.04 95 |
| Cobalt | lit edge | 0.13 0.025 265 · 0.3 0.12 264 · 0.55 0.2 262 · 0.8 0.09 250 · 0.97 0.015 240 |
| Ultraviolet | lit edge | 0.12 0.03 295 · 0.32 0.15 292 · 0.56 0.24 296 · 0.79 0.12 305 · 0.97 0.02 310 |
| Glacier | lit edge | 0.13 0.02 225 · 0.36 0.07 218 · 0.63 0.11 210 · 0.85 0.07 205 · 0.98 0.015 200 |
| Dusk (cool shadow, warm light) | lit edge | 0.13 0.03 265 · 0.3 0.08 258 · 0.56 0.16 42 · 0.78 0.15 58 · 0.96 0.04 85 |
| Rose horizon | horizon | 0.13 0.025 5 · 0.35 0.12 8 · 0.6 0.21 6 · 0.82 0.1 355 · 0.97 0.015 350 |
| Gilt | horizon + rays | 0.14 0.02 75 · 0.38 0.08 65 · 0.67 0.15 68 · 0.86 0.11 86 · 0.98 0.03 100 |
| Lime limb | horizon | 0.14 0.02 128 · 0.4 0.1 128 · 0.75 0.19 126 · 0.9 0.13 115 · 0.985 0.04 105 |
| Eclipse | ring | 0.1 0.015 265 · 0.28 0.1 268 · 0.52 0.18 262 · 0.78 0.1 225 · 0.97 0.02 200 |
| Solar ring | ring | 0.11 0.02 30 · 0.3 0.12 30 · 0.56 0.2 38 · 0.8 0.14 65 · 0.97 0.035 95 |
| Infrared silk | silk | 0.12 0.03 25 · 0.32 0.15 27 · 0.55 0.22 30 · 0.73 0.18 42 · 0.93 0.07 75 |
| Oil slick (walks warm) | silk | 0.12 0.02 280 · 0.3 0.1 280 · 0.55 0.16 330 · 0.78 0.13 20 · 0.96 0.03 70 |
| Lagoon silk | silk | 0.12 0.025 250 · 0.3 0.08 225 · 0.55 0.13 205 · 0.78 0.11 180 · 0.96 0.03 160 |
| Graphite silk | silk | 0.15 0.005 260 · 0.3 0.01 260 · 0.55 0.015 255 · 0.8 0.01 250 · 0.97 0.003 250 |
| Porcelain | mesh, pale | 0.97 0.012 250 · 0.84 0.08 232 · 0.68 0.15 262 · 0.9 0.06 300 · 0.62 0.17 255 |
| Peach milk | mesh, pale | 0.97 0.015 70 · 0.84 0.1 48 · 0.7 0.17 25 · 0.91 0.09 85 · 0.64 0.19 15 |
| Mint paper | mesh, pale | 0.97 0.015 150 · 0.85 0.1 168 · 0.72 0.13 195 · 0.92 0.1 125 · 0.66 0.13 215 |
| Midnight bloom | mesh, dark | 0.13 0.02 270 · 0.4 0.15 285 · 0.32 0.11 255 · 0.6 0.19 318 · 0.72 0.14 300 |

To make a new palette, take the brand hue as the body (L about 0.58, C 0.15–0.24). Set the deep stop at L 0.3 with about 0.6× the chroma, the glow at L 0.8 shifted 10–25° warmer with about 0.6× the chroma, the core at L 0.97 with C ≤ 0.04, and the ground at L 0.13 with C 0.02. Render it, then check rules 1 and 12 on the real copy.

**Range: the 18 are a starting kit, not the catalogue.** Feedback, 12 Dec: "I love them all, but they're very similar." Most are one light on a dark ground. grainient.supply has many more collections than the 8 sets sampled here. When a project needs a gradient, open its collections first, pick what fits the brand, then rebuild it with these shaders and rules. Vary on purpose:
- shape family (ring, horizon, light edge, rays, silk, mesh);
- ground (dark, pale or a mid colour);
- hue pairing (one hue, analogous, or complementary split by light and shadow);
- light direction;
- grain amount.

Two looks on one page should never share all five. The CSS file is the still, no-WebGL version of a look (`techniques/recipes/css/grain-gradient.css`): use it for static backgrounds, emails, or when WebGL is off. The shaders are for anything that moves.

Where gradients sit among other backgrounds, and the owner's marks on them: [`elements/backgrounds.md`](elements/backgrounds.md).
