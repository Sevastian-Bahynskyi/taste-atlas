# Techniques

**Technique sketches, not references.** Working, dependency-free recipes for visual effects (light and auras, print textures, glass and optics, film looks, particles, maths patterns, fluids, depth, borders, moving type, transitions, surfaces, image treatments), written for this repository under MIT. They show *how* something can be built. They do not show what good looks like: that is the job of [`../references/`](../references/README.md).

Come here last: quality first, then context, then a reference, then a technique to build it.

**Drawing or moving something rather than adding an effect?** Read the guide first, then open its recipes. All run in [`recipes/gallery.html`](recipes/gallery.html); find one with `node scripts/find.mjs --draw <word>`.

| Guide | For | Recipes |
|---|---|---|
| [`svg.md`](svg.md) | illustration, diagrams, characters, maps, materials, drawn with measured points | 13 in `recipes/svg/` |
| [`scenes.md`](scenes.md) | real-time 3D that carries a page: light, lens, materials, space for text | 6 in `recipes/scenes/` |
| [`choreography.md`](choreography.md) | how everything on a page moves together; seven motion personalities with numbers | [`recipes/personalities.html`](recipes/personalities.html) plays one score in all seven |

## Files

- [`catalog.md`](catalog.md): every sketch by family, with its feeling, where it fits, where to avoid it, the recipe file and outside links; then techniques with no recipe yet.
- [`assets.md`](assets.md): where real images, 3D models and video come from, budgets, licences, and pipelines that worked.
- [`libraries.md`](libraries.md): where to find more, with licence classes (copyable, install only, learn only).
- [`recipes/galleries/`](recipes/galleries/README.md): approved galleries and carousels (velocity ribbon, curved wall, card deck, before/after, demo carousel, reorder list), phone-first, no dependencies.
- `recipes/`: `fx-runner.js` mounts any fragment shader (WebGL2), and `mountTransition()` plays a two-image transition you can scrub; `shaders/*.frag` (84, sharing `_common.glsl`; the three `grain-*.frag` are the premium gradients, see [`../gradients.md`](../gradients.md)); `css/effects.css`, `css/grain-gradient.css`; `js/effects.js` (canvas and DOM), `js/grain-palettes.js`; `gallery.json` indexes the gallery page (`index.html` at the repository root, served over HTTP).
- Imported shaders (50 kept from round 1: 19 loved, 31 good; the 51 voted "no" are deleted): `tr-*.frag` transitions from gl-transitions (MIT, one BSD-3), `paper-*.frag` from Paper Shaders (Apache-2.0), `sc-*.frag` ported from shaders.com (MIT). [`recipes/inputs.json`](recipes/inputs.json) says what each shader takes as input (generator, filter, transition, type) and which pictures suit it. [`recipes/provenance.json`](recipes/provenance.json) records the source, version, author, licence and changes of each; licence texts sit in [`recipes/LICENSES/`](recipes/LICENSES/). Keep the header and notice when you copy one; they are listed in [`catalog.md`](catalog.md#imported-recipes-round-1-december-2026).

## Proposing an effect

When someone asks for "something fancy", a background, a glow, a premium feel or a shader:

1. **Read the context:** what the screen is for, the brand tone, the platform (web, React Native with Skia, SwiftUI), the stack in `package.json` (CSS only, Tailwind, Motion, GSAP, three.js, Skia, Paper Shaders) and how much traffic is mobile. The project's own taste and brand files win over this folder.
2. **Find the quality and a reference first** ([`../references/`](../references/README.md)). Then shortlist **2–4 options**, each with: its name and feeling, where it would sit (behind the hero, a card border, one number), how it is built and the recipe file, 1–3 references, and its cost (performance, motion, accessibility).
3. **Diversity:** options from different families; at least one CSS or SVG only; at most one that needs WebGL or WebGPU; every option has a meaning hook. Never offer only the flashiest one. Say which you would pick and why.
4. **Preview when it is cheap:** for a background or hero, a quick live page beats a description. Skip it when the person has already chosen or the effect is small.

## Building one

- Start from the recipe; adapt colours, speed and scale to the brand. Prefer the project's stack: CSS first, then SVG or canvas, then a shader through `recipes/fx-runner.js` or a library already installed.
- Ship a CSS or still poster first and mount the effect after the main content has painted. Don't add a large 3D library for something CSS can do.
- Licences: install third-party components through their package or CLI, or write your own code from the idea; never paste restricted code ([`libraries.md`](libraries.md)).
- Check text contrast at the worst frame, no flashes, a pause control or off-screen pause, a still under reduced motion; then the motion checks in [`../checks.md`](../checks.md).

A shader recipe in use:

```js
import { mountShader } from "./recipes/fx-runner.js";
const common = await (await fetch("recipes/shaders/_common.glsl")).text();
const body = await (await fetch("recipes/shaders/caustics.frag")).text();
const fx = mountShader(document.querySelector(".hero"), common + body);
// fx.dispose() when done
```

A transition recipe (`tr-*.frag`: `TX` is the outgoing image, `TX2` the incoming one, `K` the progress):

```js
import { mountTransition, demoImages } from "./recipes/fx-runner.js";
const body = await (await fetch("recipes/shaders/tr-book-flip.frag")).text();
const [from, to] = demoImages();   // or two loaded images
const fx = mountTransition(el, common + body, { from, to });   // fx.seek(0.4), fx.play(), fx.dispose()
```

Every recipe pauses off-screen, caps the pixel ratio, shows a still frame under `prefers-reduced-motion` and frees its WebGL context on dispose. At the end of a smooth shader, `col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;` hides banding.

## Porting

- **React:** mount in `useEffect`, dispose in the cleanup.
- **React Native:** port the `.frag` to a Skia `RuntimeEffect` (SkSL): `half4 main(float2 xy)` replaces `gl_FragCoord`, and y is flipped; drive time with `useClock`.
- **SwiftUI:** a Metal `[[stitchable]]` shader with `.colorEffect` or `.layerEffect`, and `TimelineView` for time.
- **Libraries already in the stack** (Paper Shaders, @react-three/postprocessing, Motion): use their component instead of a raw shader.

## Editing this folder

Keep `recipes/gallery.json` in sync when you add a recipe, and check the gallery page shows it without console errors. Record the owner's ratings as ★ in the matching [element file](../elements/README.md).
- [`showcase/`](showcase/README.md): nine original demos rebuilt from the real references, each rated Good by the owner. Worked examples of how a quality is built; read them, never copy them as a reference.
