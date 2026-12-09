# Premium or cheap

What decides whether an effect feels crafted or generated. The patterns below come from research and from rating about 120 effects side by side. They are tendencies, not laws: a brand's own taste file wins.

## What reads as premium

1. **It's alive, but slow.** The light drifts and breathes; grain moves every frame. Cycles take 20 s or more, with small amplitude. Still is always allowed. Fast spins, pulses and colour cycling read as cheap.
2. **Light has a shape and a source.** An arc low on the horizon, a ring around one number, light running along a border, two lights meeting, caustics on a pool floor. These read as designed. Formless blobs scattered over a page read as a template.
3. **It means something.** The palette changes with state (calm, warning, success), or the effect stands for the product's idea (two people, water, heat, money). Decoration for its own sake is the strongest sign of AI-made design.
4. **There's material, not decoration.** Film grain, print (dither, halftone, riso), glass that refracts, iridescent film, paper and ink all feel made by hand or by a camera. Grain also hides banding.
5. **It's done at shader quality.** For fields of light, a fragment shader beats stacked CSS radials. You get domain-warped noise, blur, a vignette and grain, with no hard edges or banding. Static CSS blob meshes were rejected almost every time.
6. **There's one hero per screen.** One effect carries the screen, and everything else stays quiet. Controls, body text, inputs and progress bars stay plain and solid.
7. **Dark with one light.** A deep base with a single vivid source (eclipse, halo, torch) is a dependable premium pattern. Full-bleed saturated colour everywhere is not.
8. **Colours blend cleanly.** Interpolate in OKLCH and keep hues close. Choose your own palette over defaults. Push the middle stop towards saturation so the midpoint isn't grey.
9. **The craft details are there:** a vignette, moving grain, a soft blur, a tiny chromatic fringe on optics, a capped pixel ratio, and fading into the page with no seam.

## What reads as cheap

1. **The default AI gradient:** indigo to violet at 135°, purple to blue, pink to purple, on everything.
2. **Gradients on controls and text:** buttons, progress bars, gradient headings and numbers. One exception works: text filled by a *living* shader for one rare moment, like a burning-in number.
3. **Fake shine:** glossy plastic orbs, chrome lettering, holographic foil, bevels.
4. **Static CSS blob meshes:** several radial gradients sitting still, saturated and edge-to-edge. They read as wallpaper.
5. **Literal effects:** lava-lamp metaballs used as a metaphor, hypnotic swirls, beating hearts, god rays and aurora curtains used as decoration.
6. **Gimmicky interaction:** a whole card tilting under the pointer. This needs care; subtle pointer light (a torch, a spotlight border, a lens) works better.
7. **Glow everywhere:** coloured shadows and halos stacked on glass on gradient.
8. **Banding and muddy middles:** two-stop sRGB blends between far-apart hues.
9. **Motion that competes with the content:** anything moving fast behind text you're meant to read.
10. **Filters that overwrite a photo:** gradient maps, posterize, pixel sorting and displacement on hover replace the image's own colour or structure, and read as a filter app. Optical treatments that keep the photo (a chromatic edge, fluted glass, a lens) were liked.
11. **Blocky or wipe transitions:** pixel dissolves, liquid wipes and radar sweeps read as dated. A burning dissolve with a lit edge reads as crafted.

## Craft rules

- **Motion:** respect `prefers-reduced-motion`. Show a still frame or a gentle cross-fade, never nothing. Bursts (glitch, VHS) stay short and rare. Nothing flashes more than three times a second.
- **Performance:**
  - pause off-screen and when the tab is hidden;
  - cap the pixel ratio (1.5 for full-screen fields);
  - keep a handful of WebGL contexts per page at most, because browsers allow about 16;
  - mount only near the viewport.
- **Legibility:** text on an effect keeps 4.5:1 (3:1 for large text) at its worst frame. Put a dark core or a scrim behind numbers; the aura's "inside" does this.
- **Fallbacks:** give a CSS gradient or a still image when WebGL is missing. Effects are enhancement.
- **Mobile:** test on a mid-range Android. Fluid simulations, many particles and full-screen blur cost battery.
- **Device pixels:** size grain, dither and scanline masks in device pixels. Scaled up, they turn to mush or moiré.
- **One renderer:** share a single canvas or renderer and merge post-passes (grain, vignette and aberration in one shader). Never one canvas per card.
- **Pause control:** anything moving for more than 5 s next to content should be pausable ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)).
- **One light:** keep the same light direction and colour temperature everywhere. Mismatched light is what reads as "fake shiny".
- **Licences:** React Bits uses MIT with Commons Clause (no reselling), and Aceternity's paid parts have their own licence. Some 21st.dev items list no licence. Recipes in this repo are MIT.

## Sources

- [Grainy gradients](https://frontendmasters.com/blog/grainy-gradients/): grain against banding.
- [OKLCH in CSS](https://developer.chrome.com/docs/css-ui/access-colors-spaces): clean interpolation.
- [The AI purple problem](https://dev.to/jaainil/ai-purple-problem-make-your-ui-unmistakable-3ono) and [AI slop design tells](https://www.925studios.co/blog/ai-slop-design-tells).
- [Gradient UI in 2026](https://www.eggradients.com/blog/gradient-ui-in-2026): slow motion, ambient light behind heroes.
- [Gradient techniques](https://peasydesign.com/guides/gradient-design-trends-techniques/): middle stops, grain at 2–6 %, dark base with one accent.
- [WebGL shader effects field guide](https://horizonx.so/blog/webgl-shader-effects): when dither, halftone and glass fit.
- [Animating a blur (Chrome)](https://developer.chrome.com/blog/animated-blur): the cost of large blurs.
- [WCAG 2.3.1 Three Flashes](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html).
