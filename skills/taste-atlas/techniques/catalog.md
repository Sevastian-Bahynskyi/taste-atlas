# Catalog

Every effect, grouped by family. Each has a working recipe in `recipes/`; the live gallery shows them all.

**Signal** shows how the effect fared in side-by-side ratings: ✅ liked, ❌ disliked, · not yet rated. It is a hint, not a rule.

## Light and auras

Fields of light with a shape, drifting noise and moving grain.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Horizon aura**<br>An arc of light low on the screen, drifting, with grain and vignette. | calm, cinematic, alive | hero or dashboard backdrop under one big number | busy pages; behind long text | shader `aura.frag` | [Paper Shaders mesh](https://shaders.paper.design/mesh-gradient), [Inigo Quilez: domain warping](https://iquilezles.org/articles/warp/) | ✅ |
| **Ring aura**<br>The light closes into a ring with a dark core around a number. | focused, dramatic | a single figure or state (balance, score, status) | more than one per screen | shader `aura.frag` | [Inigo Quilez: domain warping](https://iquilezles.org/articles/warp/) | ✅ |
| **Ring aura, soft**<br>The same ring in blush and plum. | soft, warm | light-hearted products, wellbeing | corporate tools | shader `aura.frag` | — | ✅ |
| **Pale aura**<br>A light, warm palette for light themes. | airy, optimistic | light themes, onboarding | dark UIs | shader `aura.frag` | — | ✅ |
| **Aura that changes mood**<br>Colours and shape morph between states. | responsive, meaningful | state changes (good → warning), paged screens | random colour cycling with no meaning | shader `aura.frag` | — | ✅ |
| **Heat number on aura**<br>A dark core behind the digits, digits filled with flowing heat colours. | energetic, rewarding | one hero number at a rare moment | body text, repeated labels | shader `heat-number.frag` | [Codrops: WebGL text effects](https://tympanus.net/codrops/tag/text/) | ✅ |
| **Thermal number**<br>Heat-camera digits that burn in. Tap to replay. | scientific, surprising | reveal of a key stat, data stories | small text | shader `thermal-number.frag` | [Ditther heat-map look](https://ditther.com/) | ✅ |
| **Living halo**<br>A ring of light that wobbles and shifts colour. | mysterious, premium | loading/AI-thinking state, an avatar or logo frame | behind body copy | shader `living-halo.frag` | [Aceternity glowing effects](https://ui.aceternity.com/components) | ✅ |
| **Two lights meeting**<br>Two coloured lights drift together and flash white. | connection, togetherness | two-party products (pairing, matching, sync) | generic decoration | shader `two-lights.frag` | — | ✅ |
| **Water caustics**<br>Light on the bottom of a pool. | water, calm, summer | wellness, travel, anything about water | dense UIs | shader `caustics.frag` | original Voronoi caustics; idea: [Inigo Quilez voronoi](https://iquilezles.org/articles/voronoilines/) | ✅ |
| **Light shafts**<br>God rays from above. | spiritual, dramatic | rarely: a reveal | ambient decoration (reads as cliché) | shader `light-shafts.frag` | [Codrops: god rays](https://tympanus.net/codrops/?s=god+rays) | ❌ |
| **Aurora curtains**<br>Northern-light curtains with streaks. | night, nature | — | most UIs (reads as stock wallpaper) | shader `aurora-curtains.frag` | [Aceternity aurora background](https://ui.aceternity.com/components/aurora-background) | ❌ |

## Print textures

Colour fields turned into dots, dither, ink and letters.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Ordered dither**<br>Two inks with a Bayer pattern. | retro-computer, crafted | editorial, dev tools, playful brands | premium-luxury tone | shader `ordered-dither.frag` | [Paper Shaders dithering](https://shaders.paper.design), [Codrops: ASCII and dithering](https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders/) | ✅ |
| **Halftone**<br>Two dot screens at different angles on paper. | print, comic, editorial | magazines, posters, playful heroes | tiny sizes (moiré on scaling) | shader `halftone.frag` | [Paper Shaders halftone dots](https://shaders.paper.design) | ✅ |
| **Risograph**<br>Two inks out of register, with speckle. | indie, handmade, warm | creative studios, zines, culture | fintech seriousness | shader `risograph.frag` | — | ✅ |
| **ASCII field**<br>A moving colour field drawn in letters. | hacker, clever | dev tools, AI products, 404 pages | accessibility-critical text | canvas `js/effects.js` | [Codrops: ASCII and dithering](https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders/), [Ditther](https://ditther.com/) | ✅ |
| **Pixel mosaic**<br>A drifting gradient in big soft pixels. | game-like, friendly | loading, transitions, playful brands | luxury | shader `pixel-mosaic.frag` | — | ✅ |

## Glass and optics

Seen through a lens, ribbed glass, a prism or a soap film.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Liquid glass lens**<br>Refraction and colour fringes. Follows the pointer. | optical, premium, tactile | hero toy, magnifier, iOS-26-like accents | over long text | shader `liquid-glass-lens.frag` | [liquidglass](https://github.com/ybouane/liquidglass) | ✅ |
| **Fluted glass**<br>A field behind ribbed glass. | architectural, calm | hero backgrounds, cards over imagery | small elements | shader `fluted-glass.frag` | [Reshaders fluted glass](https://reshaders.com/effects) | ✅ |
| **Chromatic edge**<br>Edges split into red, green and blue. | optical, edgy | a logo or icon moment, lens flavour | body text | shader `chromatic-edge.frag` | [Reshaders chromatic aberration](https://reshaders.com/effects) | ✅ |
| **Iridescent film**<br>Pearl with soap-bubble colours. | pearl, delicate, luxury | beauty, cosmetics, premium cards | large text on top | shader `iridescent-film.frag` | — | ✅ |
| **Torch**<br>Colour shows only under the pointer. | discovery, intimacy | reveal sections, dark heroes | touch-only flows (needs an idle path) | shader `torch.frag` | [Aceternity spotlight](https://ui.aceternity.com/components) | ✅ |

## Film, screens and lenses

Looks borrowed from cameras and old screens.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Glitch**<br>RGB split and slices that jump for a moment. | digital, tense | error states, music, gaming | calm products; long loops | shader `glitch.frag` | [Codrops glitch effects](https://tympanus.net/codrops/?s=glitch) | ✅ |
| **CRT screen**<br>Curved glass, scanlines, phosphor glow. | nostalgic, warm tech | retro products, terminals, games | modern minimal brands | shader `crt-screen.frag` | — | · |
| **VHS tape**<br>Tracking noise, colour bleed, jitter. | nostalgic, lo-fi | music, video, retro campaigns | premium tone | shader `vhs-tape.frag` | — | · |
| **Light leak**<br>Warm film leaks with halation and heavy grain. | filmic, warm, human | photography, lifestyle, editorial heroes | data UIs | shader `light-leak.frag` | — | · |
| **Neon sign**<br>Glowing tubes with a slight flicker. | nightlife, signage | bars, events, gaming | soft brands | shader `neon-tube.frag` | — | · |
| **Anamorphic flare**<br>A blue horizontal streak, like cinema lenses. | cinematic, sci-fi | launches, film, tech heroes | everyday UI | shader `anamorphic-flare.frag` | — | · |
| **Bokeh**<br>Out-of-focus lights drifting. | festive, dreamy | celebration, photography | productivity | shader `bokeh.frag` | — | · |

## Particles

Many small things moving together.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Star warp**<br>Stars streaking out from the centre. | speed, launch | loading, launch moments | ambient backgrounds | shader `star-warp.frag` | — | · |
| **Dust in light**<br>Floating dust motes catching light, with depth. | quiet, atmospheric | editorial heroes, storytelling | bright themes | shader `dust-motes.frag` | — | · |
| **Constellation**<br>Drifting points joined by fine lines when close. | network, connection | data, AI, social graphs | overused in 2015-era sites | canvas `js/effects.js` | [particles.js style](https://vincentgarreau.com/particles.js/) | · |
| **Meteors**<br>Thin streaks falling across a dark card. | launch, energy | dark hero cards | light themes | CSS `css/effects.css` | [Magic UI meteors](https://magicui.design/docs/components/meteors) | · |
| **Sparkles**<br>Tiny stars that twinkle around a word. | magic, delight | one highlighted word, success | everywhere | CSS `css/effects.css` | [Magic UI sparkles text](https://magicui.design/docs/components/sparkles-text) | ✅ |
| **Confetti burst**<br>A celebration burst. Tap to fire again. | celebration | success moments only | repeated actions | canvas `js/effects.js` | [canvas-confetti](https://github.com/catdad/canvas-confetti) | ✅ |

## Patterns from maths

Noise and geometry turned into images.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Plasma**<br>The classic demo-scene colour field. | retro demo-scene, loud | music, rave, demo pages | most UIs | shader `plasma.frag` | [The Book of Shaders](https://thebookofshaders.com) | ✅ |
| **Voronoi cells**<br>Moving cells like stained glass or foam. | organic, structural | science, architecture, games | text-heavy pages | shader `voronoi-cells.frag` | [Inigo Quilez: voronoi](https://iquilezles.org/articles/voronoilines/) | ✅ |
| **Flow field**<br>Thousands of threads following an invisible current. | generative, fluid | creative-coding heroes, data art | small cards | canvas `js/effects.js` | [Tyler Hobbs: flow fields](https://www.tylerxhobbs.com/words/flow-fields) | ✅ |
| **Topographic lines**<br>Contour lines of a slowly moving landscape. | outdoors, maps, calm | travel, outdoors, maps, editorial | — | shader `topographic.frag` | — | ✅ |
| **Moiré**<br>Two ring patterns interfering. | op-art, hypnotic | art, experimental | anything readable (vibrates) | shader `moire.frag` | — | ✅ |
| **Truchet tiles**<br>Random quarter-circles forming endless paths. | geometric, playful | patterns, loading, brand textures | calm products | shader `truchet-tiles.frag` | — | · |
| **Kaleidoscope**<br>Noise mirrored eight ways. | psychedelic | music, festivals | most UIs | shader `kaleidoscope.frag` | — | · |

## Fluids and elements

Smoke, ink, fire, water.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Smoke**<br>Soft white smoke curling on black. | moody, mysterious | dark heroes, fashion, music | bright themes | shader `smoke.frag` | — | ✅ |
| **Ink in water**<br>Blue and magenta ink spreading on paper-white. | artistic, organic | creative, editorial, beauty | data UIs | shader `ink-in-water.frag` | — | · |
| **Fire**<br>A flickering flame from layered noise. | heat, danger, energy | gaming, streaks, warnings | calm products | shader `fire.frag` | — | · |
| **Water ripple**<br>Rings spreading from the pointer. | water, touch feedback | tap feedback, water brands | long-running backgrounds | shader `ripple.frag` | — | · |
| **Watercolour**<br>Pigment pools with darker dried edges on paper. | handmade, gentle | children, wellness, invitations | tech | shader `watercolor.frag` | — | ✅ |

## Depth and 3D

Space, perspective, rotating forms.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Dot globe**<br>A rotating sphere of dots. | global, connected | presence, maps, SaaS reach | small screens | canvas `js/effects.js` | [cobe (WebGL globe)](https://github.com/shuding/cobe) | · |
| **Retro grid**<br>Synthwave sun and an endless perspective grid. | 80s synthwave | music, gaming, retro launches | serious products | shader `retro-grid.frag` | [Magic UI retro grid](https://magicui.design/docs/components/retro-grid) | · |
| **Dot grid that reacts**<br>Dots push away and light up near the pointer. | interactive, technical | dev tools heroes, portfolio | mobile-first (needs idle path) | canvas `js/effects.js` | [React Bits dot grid](https://reactbits.dev) | · |

## Lines and borders

Light running along edges and paths.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Border beam**<br>A short beam of light travelling round a card. | precise, premium SaaS | a highlighted card, new features | every card | CSS `css/effects.css` | [Magic UI border beam](https://magicui.design/docs/components/border-beam) | ✅ |
| **Spotlight cards**<br>Borders and surfaces light up near the pointer. | responsive, polished | feature grids on dark | touch (needs fallback) | canvas `js/effects.js` | [Aceternity card spotlight](https://ui.aceternity.com/components/card-spotlight) | ✅ |
| **Animated beam**<br>Light travelling along lines that connect things. | systems, integrations | "connects with" diagrams | decoration | CSS `css/effects.css` | [Magic UI animated beam](https://magicui.design/docs/components/animated-beam) | ✅ |
| **Glowing grid**<br>A faint grid with lights running along its lines. | engineering, blueprint | dev-tool heroes | soft brands | CSS `css/effects.css` | [Vercel-style grid (Setproduct)](https://www.setproduct.com/blog/complete-guide-to-blueprint-grid-design) | ✅ |
| **Radar sweep**<br>A sweeping beam with fading blips. | searching, scanning | search/loading states | idle decoration | CSS `css/effects.css` | — | ❌ |

## Type in motion

Effects on words.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Text scramble**<br>Letters decode into words. | hacker, reveal | headlines, loading text | body copy | canvas `js/effects.js` | [Magic UI hyper text](https://magicui.design/docs/components/hyper-text) | ✅ |
| **Split-flap board**<br>An airport board flipping to new words. | travel, mechanical | departures, counters, timers | long text | canvas `js/effects.js` | — | · |
| **Breathing type**<br>A variable font growing wider and bolder. | expressive, editorial | one hero word | UI labels | CSS `css/effects.css` | [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex) | ✅ |
| **Outline reveal**<br>Letters drawn as an outline, then filled. | drawn, elegant | logo or headline reveal | repeating loops | CSS `css/effects.css` | — | ✅ |
| **Wave text**<br>Letters rising one after another. | playful | short labels | long headlines | CSS `css/effects.css` | [Fancy Components](https://www.fancycomponents.dev) | ✅ |
| **Hand-drawn boil**<br>A wobbly line, redrawn a few times a second. | hand-drawn, alive | illustrated brands | precise UIs | canvas `js/effects.js` | — | ✅ |

## Transitions

Ways one image turns into another.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Burning dissolve**<br>Noise eats one image to reveal the next, with a glowing edge. | dramatic transition | page or image transitions | frequent navigation | shader `burning-dissolve.frag` | — | ✅ |
| **Pixel dissolve**<br>Blocks switch at random. | digital transition | game-like, retro | premium | shader `pixel-dissolve.frag` | — | ❌ |
| **Liquid wipe**<br>A wavy, refracting edge sweeps across. | fluid transition | hero image changes, carousels | dense UIs | shader `liquid-wipe.frag` | — | ❌ |

## Surfaces

What a card or background is made of.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Frosted glass, done right**<br>Blur, fine noise, a bright top edge, over moving colour. | soft depth | overlays on rich colour or imagery | plain white pages (needs something behind) | CSS `css/effects.css` | [Josh Comeau: backdrop-filter](https://www.joshwcomeau.com/css/backdrop-filter/) | ✅ |
| **Soft clay**<br>Puffy 3D shapes from inner and outer shadows. | toy-like, friendly | kids, playful apps | serious products | CSS `css/effects.css` | — | ✅ |
| **Embossed paper**<br>Letters pressed into paper. | tactile, paper | stationery, invitations | dark themes | CSS `css/effects.css` | — | ✅ |
| **Shimmer loading**<br>A soft light sweeping over placeholders. | loading, polite | skeleton states | decoration | CSS `css/effects.css` | — | ✅ |

## Image treatments

Effects applied to a picture.

| Effect | Feeling | Fits | Avoid | Build | References | Signal |
|---|---|---|---|---|---|---|
| **Displacement on hover**<br>The picture melts near the pointer. | liquid, interactive | portfolio images, galleries | product photos that must stay exact | shader `displacement-hover.frag` | [Codrops hover effects](https://tympanus.net/codrops/?s=hover+effect) | ❌ |
| **Gradient map**<br>A grey image recoloured with two colours (duotone). | editorial, branded photos | unifying mixed photography | skin tones that must stay natural | shader `gradient-map.frag` | — | ❌ |
| **Pixel sorting**<br>Bright pixels dragged into streaks. | glitch-art, edgy | music, art | calm | shader `pixel-sort.frag` | — | ❌ |
| **Posterize**<br>Colour flattened into a few bands. | graphic, flat | posters, illustration-like heroes | photography | shader `posterize.frag` | — | ❌ |

---

# More effects: references, no recipe yet

These effects have no recipe here yet. Build them from the references, keeping licences in mind ([`libraries.md`](libraries.md)). Write your own code from the idea.

**Signal:** ★ is close to effects that rated well (living light, grain, print, optics). ⚠ is close to effects that rated poorly.

## Film and camera

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Halation** ★ | Red-orange glow bleeding round highlights (CineStill). Night, cinematic. Cliché when every edge glows. | Threshold highlights, blur twice (r, 2.5r), tint (1.0, 0.34, 0.08), screen-blend; tint only the halo. | [Dehancer: halation](https://blog.dehancer.com/articles/halation/) · [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) |
| **Bloom** ★ | Light spilling past bright pixels. Cliché as a blanket haze. | Mip-chain bloom in linear/HDR; threshold ≥ 0.8, intensity < 0.5. | [three.js UnrealBloom](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_postprocessing_unreal_bloom.html) · [react-postprocessing](https://github.com/pmndrs/react-postprocessing) |
| **Lens flare (ghosts + starburst)** | Sun, stage, sci-fi. Only with a real light source. | Ghosts along source→centre, starburst, chromatic fringe; 3–6 faint ghosts. | [three.js WebGPU lensflare](https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_postprocessing_lensflare.html) · [r3f-ultimate-lens-flare (CC0)](https://github.com/ektogamat/r3f-ultimate-lens-flare) |
| **Tilt-shift** ★ | Toy-like, miniature. Maps, product shots. | Vertical progressive-blur mask, soft falloff, slightly raised saturation. | [shaders.com](https://shaders.com/docs/components) |
| **Lens distortion + vignette** | Shot through glass; draws focus inward. | Barrel k ≈ 0.02–0.08 plus vignette; keep it almost invisible. | [shaders.com](https://shaders.com/docs/components) |
| **Animated film grain** ★ | Analogue, expensive print. | One device pixel, 2–6 %, refreshed at 12–24 fps, monochrome. | [CSS-Tricks grainy gradients](https://css-tricks.com/grainy-gradients/) · [fffuel gggrain](https://www.fffuel.co/gggrain/) |

## Signal and glitch

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Datamosh** ★ | Pixels smear along motion. Fashion, music, art. | Feedback buffer advected by motion or noise; keep a clean frame visible; reset often. | [Codrops: real-time datamosh](https://tympanus.net/codrops/2026/09/02/breaking-the-frame-building-a-real-time-datamosh-effect-with-three-js/) |
| **Character rain / letter glitch** ⚠ | Code, terminal. Heavy Matrix cliché. | Canvas glyph grid with per-cell timers; low contrast, never behind body text. | [React Bits Letter Glitch](https://reactbits.dev/backgrounds/letter-glitch) · [Eldora hacker background](https://www.eldoraui.site/docs/components/hacker-background) |

## Particles

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **GPGPU point-cloud morph** ★ | Thousands of points forming shapes or text: "made of data". | Positions in float textures, a compute pass, curl-noise idle, eased targets. | [three.js compute particles](https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_compute_particles.html) · [Codrops: GPGPU particles](https://tympanus.net/codrops/2024/12/19/crafting-a-dreamy-particle-effect-with-three-js-and-gpgpu/) |
| **Boids / strange attractors** ★ | Collective life, emergence. | Compute-shader flocking; long trails, slow, muted palette. | [three.js attractors](https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_tsl_compute_attractors_particles.html) |
| **Magnetic filings** ★ | Short strokes aligning to an invisible field or the cursor. Physics made visible. | A grid of hairline segments rotated by a field gradient, with damping. | [shaders.com](https://shaders.com/docs/components) |

## Patterns

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Reaction-diffusion** ★ | Biological, growing. Health, science. | Gray-Scott ping-pong targets; seed with text or a logo; "coral" feed/kill values. | [Karl Sims tutorial](https://www.karlsims.com/rd.html) · [Gray-Scott demo](https://pmneila.github.io/jsexp/grayscott/) |
| **Engraving / line screen** ★ | Banknote line art: trust, heritage, print. | Parallel lines whose width follows luminance; the angle follows the form. | [Maxime Heckel: halftone](https://blog.maximeheckel.com/posts/shades-of-halftone/) · [shaders.com](https://shaders.com/docs/components) |
| **Waveform / oscilloscope** | Sound, voice, signal. Audio and voice AI. | Anti-aliased sum of sines, ideally driven by real audio. | [shaders.com](https://shaders.com/docs/components) |

## Fluids and elements

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Pointer fluid (ink or smoke)** ★ | Tactile, alive. Turning into a "splash cursor" cliché. | Stable fluids at ¼ resolution; monochrome ink on paper beats rainbow. | [WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) · [React Bits Liquid Ether](https://reactbits.dev/backgrounds/liquid-ether) · [Codrops: WebGPU fluids](https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/) |
| **Volumetric clouds / fog** ★ | Atmosphere, weather, calm. | Raymarched fbm at half resolution with blue-noise jitter, or 2D layered fog. | [Maxime Heckel: cloudscapes](https://blog.maximeheckel.com/posts/real-time-cloudscapes-with-volumetric-raymarching/) · [Paper smoke ring](https://shaders.paper.design/smoke-ring) |
| **Rain on glass** ★ | Melancholy, cosy, intimate. | Drop SDFs refracting a blurred photo; sparse drops; trails clear the fog. | [Codrops: rain and water](https://tympanus.net/codrops/2015/11/04/rain-water-effect-experiments/) |
| **Gooey merge** ⚠ | Playful, soft. Use on functional parts (tabs, toggles), not backgrounds. | SVG blur plus alpha-contrast `feColorMatrix`. | [CSS-Tricks: gooey](https://css-tricks.com/gooey-effect/) · [Fancy gooey filter](https://www.fancycomponents.dev/docs/components/filter/gooey-svg-filter) |
| **Lightning** | Power, alert. Single strikes only, no strobing. | Midpoint-displaced polylines plus glow. | [React Bits Lightning](https://reactbits.dev/backgrounds/lightning) |

## Depth and 3D

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Dotted world map** | Presence, distribution. Pulse only real points. | SVG dot grid masked by land. | [Magic UI dotted map](https://magicui.design/docs/components/dotted-map) · [Aceternity world map](https://ui.aceternity.com/components/world-map) |
| **Wireframe terrain** ★ | Exploration, survey. | Noise-displaced plane, `fwidth` lines, atmospheric fade. | [three.js TSL terrain](https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_tsl_procedural_terrain.html) |
| **Ribbons / tubes** | Flow, luxury fabric. One or two thin, matte ribbons. | Tube or meshline geometry along splines. | [React Bits Ribbons](https://reactbits.dev/animations/ribbons) · [Codrops: mesh lines](https://tympanus.net/codrops/2019/01/08/animated-mesh-lines/) |
| **2D global illumination** ★ | UI shapes that emit light and cast real shadows. New in 2025–26. | Radiance cascades on WebGPU; few emitters. | [vgpu registry](https://21st.dev/@vgpu/library/vgpu) (demo unverified) |

## Lines and borders

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Proximity edge glow** ★ | Only the card edge nearest the cursor lights up. | Pointer position in CSS variables, radial gradient in the border mask. | [Aceternity glowing effect](https://ui.aceternity.com/components/glowing-effect) |
| **Flickering grid / LED matrix** | Status board. Encode real state; slow flicker. | Canvas cells with random opacity. | [Magic UI flickering grid](https://magicui.design/docs/components/flickering-grid) |
| **Light cone / lamp** ★ | "Spotlight on this". One source, motes inside. | Gradient cone with additive blending and noise. | [Aceternity lamp](https://ui.aceternity.com/components/lamp-effect) · [React Bits Light Pillar](https://reactbits.dev/backgrounds/light-pillar) |

## Type

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Variable-font proximity** ★ | Letters grow heavier near the cursor. | `font-variation-settings` by distance; one axis, small range. | [React Bits Variable Proximity](https://reactbits.dev/text-animations/variable-proximity) · [Text Pressure](https://reactbits.dev/text-animations/text-pressure) |
| **Shape-aware ASCII** ★ | ASCII that follows the shape, not only brightness. | Glyph chosen by shape match. | [Codrops: shape-aware ASCII](https://tympanus.net/codrops/2026/09/04/beyond-the-luminance-ramp-a-shape-aware-ascii-renderer-in-three-js/) |
| **Kinetic type on scroll** | Editorial energy. One statement per screen. | SplitText plus a scroll-linked stagger, no scroll hijack. | [Codrops: kinetic typography](https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/) · [GSAP SplitText](https://gsap.com/docs/v3/Plugins/SplitText/) |
| **Text dissolving into dust or petals** ★ | Ephemeral, poetic. Endings and deletions. | MSDF text with a noise-threshold dissolve that emits particles. | [Codrops: Gommage](https://tympanus.net/codrops/2026/01/28/webgpu-gommage-effect-dissolving-msdf-text-into-dust-and-petals-with-three-js-tsl/) |
| **Text shimmer sweep** ⚠ | Loading or "thinking" only. | One highlight sweep on a muted base. | [Motion Primitives text shimmer](https://motion-primitives.com/docs/text-shimmer) |

## Transitions

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Shared-element morph** | Continuity, native-app feel. 200–350 ms. | View Transitions API with `view-transition-name`. | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) · [Chrome guide](https://developer.chrome.com/docs/web-platform/view-transitions) |
| **Scroll-driven reveals** | Editorial pacing without JavaScript. | `animation-timeline: view()`. | [scroll-driven-animations.style](https://scroll-driven-animations.style) |
| **Composite scene transitions** | Seamless storytelling. | Render both scenes to targets, blend with a mask shader. | [Codrops: composite rendering](https://tympanus.net/codrops/2026/02/23/composite-rendering-the-brilliance-behind-inspiring-webgl-transitions/) |

## Surfaces and images

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Paper and ink** ★ | Handmade, literary. | Paper-fibre texture plus ink-bleed edges. | [Paper texture](https://shaders.paper.design/paper-texture) · [Maxime Heckel: painterly shaders](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders/) |
| **Hand-drawn post-process (Moebius)** ★ | Illustrated, comic, sketch. | Sobel outlines, hatching by luminance, wobble. | [Maxime Heckel: Moebius](https://blog.maximeheckel.com/posts/moebius-style-post-processing/) · [Rough.js](https://roughjs.com) |
| **Flowmap hover** ★ | Photos that react to the mouse's speed. | A mouse-velocity flowmap offsets UVs, decaying in under a second. | [Codrops: OGL flowmap](https://tympanus.net/codrops/2019/09/25/mouse-flowmap-deformation-with-ogl/) |
| **Progressive de-pixelate on load** | Anticipation while images load. | Pixel size steps from 64 down to 1. | [Codrops: pixelated loading](https://tympanus.net/codrops/2023/05/24/on-scroll-pixelated-image-loading-effect/) · [Aceternity pixelated canvas](https://ui.aceternity.com/components/pixelated-canvas) |
| **Scroll-velocity RGB shift** | Speed, momentum. Clamp, return to rest. | A velocity uniform drives a chroma offset. | [Codrops: grid displacement](https://tympanus.net/codrops/2024/08/27/grid-displacement-texture-with-rgb-shift-using-three-js-gpgpu-and-shaders/) |

**Watch in 2026:**
- [HTML in canvas](https://github.com/WICG/html-in-canvas) puts live DOM into WebGL/WebGPU textures. It is experimental, so feature-detect it.
- [WebGPU now ships in all major browsers](https://web.dev/blog/webgpu-supported-major-browsers), with gaps on some platforms.
