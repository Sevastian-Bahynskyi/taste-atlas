---
name: effects-atlas
description: Propose and build visual effects for web and app UI, from gradients to shaders. Covers living light and auras, grain, glass and refraction, chromatic aberration, dither, halftone, risograph and ASCII, particles, fluids, film and CRT looks, light on borders, moving type, transitions and image treatments. Use when someone asks for a gradient, a background, a hero, "something fancy", "premium", "make it pop", a glow or a shader, wants a screen to feel alive, or asks what effect would suit a design. Also use to judge whether an existing gradient or effect looks cheap.
---

# Effects Atlas

A catalog of visual effects with working recipes and references. The skill **proposes options first** and does not decide for the person. Then it builds the chosen one, drawing on one or more references.

## When this runs

Use it when a request involves:
- a gradient;
- a background or a hero;
- glow, light, a premium feel, "fancy", "alive" or "wow";
- a shader;
- a loading or celebration moment;
- an effect on text, cards, borders or images.

Use it as well when the person asks whether an effect looks cheap.

## How to work

1. **Read the context.** Find out:
   - what the screen or page is for;
   - the brand tone (soft, playful, technical, editorial, luxury, retro);
   - the platform (web, React Native/Skia, SwiftUI);
   - the stack: read `package.json` (or the equivalent) for CSS only, Tailwind, Motion, GSAP, three.js/R3F, Skia, Paper Shaders;
   - the share of mobile traffic.

   **Taste is data.** If the project has a design system, brand rules or an `.effects-atlas/taste.md` with liked and disliked effects, those win over this skill. The skill's own signals (✅/❌ in the catalog) are only hints.
2. **Shortlist 2–4 options** from [`catalog.md`](catalog.md) that fit that tone. Mix risk levels: one safe option, one distinctive, and an optional bold one. For each option give:
   - **name**, and the **feeling** it gives, in a few words;
   - **where it would sit** (behind the hero, a card border, one number);
   - **how it's built** (CSS, SVG, Canvas or a shader), plus the recipe file in [`recipes/`](recipes/);
   - **1–3 references** (a library component, a demo or a tutorial, with links);
   - **cost:** performance, motion and accessibility.

   **Diversity rule:**
   - options come from different families;
   - at least one option is CSS/SVG only (cheap and robust);
   - at most one needs WebGL/WebGPU;
   - every option has a **meaning hook**: the state, data or story it stands for.

   Don't repeat an option already proposed in the conversation. Never offer only the flashiest effect. Say which one you'd pick, and why.
3. **Preview when it's cheap.** For a background or hero, a quick live preview (an HTML page or a dev route) beats describing it. Skip the preview when the person has already chosen, or the effect is small (a border beam or a shimmer).
4. **Build it.**
   - Start from the recipe, then adapt colours, speed and scale to the brand.
   - Prefer the project's stack: CSS first, then SVG or Canvas, then a shader through [`recipes/fx-runner.js`](recipes/fx-runner.js) or a library already installed.
   - **Licences:** link or install third-party components (their CLI, their package). Never paste React Bits, Aceternity, Animate UI, Shadertoy, Lygia or Hydra code into the project. Port the idea in your own code instead (see [`libraries.md`](libraries.md)).
   - Ship a CSS or still poster first and load the shader after the page's main content (LCP). Don't add a 600 KB 3D library for something CSS can do.
   - Apply the checklist below.
5. **Check it for slop.** Run the [`slop-detector`](../slop-detector/SKILL.md) quick check on the result (gradient, glow, motion and type tells). A casual "make it cool" is never a licence to improvise: every option must come from the catalog or a cited reference.
6. **Check it.**
   - Look at it running: a screenshot or the device, at phone width and in both themes.
   - Turn on reduced motion and confirm it still reads.
   - Check text contrast on its lightest and darkest points.

## Taste: what separates premium from cheap

Read [`principles.md`](principles.md). In short:

- **Alive, not busy.** Slow drift, grain and light that breathes. Avoid fast spins, rainbows and anything that pulls the eye off the content.
- **Light with a shape and a reason:**
  - an arc on the horizon, a ring around a number, two lights meeting, light along an edge;
  - not formless blobs sprinkled everywhere.
- **Material over decoration.** Grain, film, print (dither, halftone, riso), glass, refraction and iridescence feel crafted. Fake shine does not: plastic orbs, chrome text, foil.
- **Colour means something.** It changes with state, such as good, warning or calm. It is never a default purple-to-blue diagonal.
- **One hero effect per screen.** Controls and body text stay plain; gradients never go on buttons, progress bars or text.
- **Shader quality beats CSS approximations** for fields of light. Blur, blend in OKLCH, add grain, and keep it moving slowly.

## Build checklist

- [ ] It respects `prefers-reduced-motion`: a still frame or a gentle fade.
- [ ] It pauses off-screen and when the tab is hidden; GPU work stops.
- [ ] Pixel ratio is capped (1.5 on full-screen shaders) and there is at most a handful of live WebGL contexts per page.
- [ ] Text on top keeps 4.5:1 contrast (3:1 for large text) at every frame.
- [ ] It doesn't flash more than three times a second; glitch and VHS bursts stay short and rare.
- [ ] Banding is hidden with grain or dither, and colours blend in OKLCH. At the end of a smooth shader, add `col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;`.
- [ ] Grain, dither and CRT masks are sized in device pixels; never scale them with CSS.
- [ ] There is one renderer per page where possible, not one canvas per card: browsers silently drop the oldest contexts past about 16.
- [ ] Pointer effects have a touch story: tap, an idle drift path or the gyroscope. Never hijack scroll.
- [ ] Anything that moves for more than 5 s next to content can be paused (WCAG 2.2.2). Glass honours `prefers-reduced-transparency`.
- [ ] Light is consistent: one direction and one colour temperature across glows, shadows and emboss.
- [ ] There is a fallback without WebGL: a CSS gradient or a still image.
- [ ] The licence allows the use: check any copied component (see [`libraries.md`](libraries.md)).
- [ ] It works in light and dark themes, at phone width, and on a mid-range Android.

## Files

- [`catalog.md`](catalog.md): every effect, grouped by family. For each: what it is, the feeling, when it fits, how to build it, references, recipe.
- [`principles.md`](principles.md): premium versus cheap, with sources.
- [`libraries.md`](libraries.md): where to find more (component libraries, shader collections, tools), with licences.
- [`recipes/`](recipes/):
  - `fx-runner.js` mounts any shader;
  - `shaders/*.frag` holds 45 fragment shaders sharing `_common.glsl`;
  - `css/effects.css` holds the CSS effects;
  - `js/effects.js` holds the Canvas and DOM effects.
- The live gallery of everything is in the repository's `docs/` folder (GitHub Pages).

## Porting

- **React:** mount in `useEffect` and dispose in the cleanup.
- **React Native:**
  - port the `.frag` into a Skia `RuntimeEffect` (SkSL): `half4 main(float2 xy)` replaces `gl_FragCoord`, and y is flipped;
  - drive time with `useClock`.
- **SwiftUI:** use a Metal `[[stitchable]]` shader with `.colorEffect` or `.layerEffect`, and `TimelineView` for time.
- **Libraries already in the stack:** when a library is installed (Paper Shaders, @react-three/postprocessing, Motion), use its component instead of a raw shader.
