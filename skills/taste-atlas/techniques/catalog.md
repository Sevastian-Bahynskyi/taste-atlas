# Technique catalog

**Technique sketches, not references.** Every effect with a working recipe in `recipes/`, grouped by family; the gallery page (`index.html` at the repository root) shows them running. Start from the element page ([`../elements/`](../elements/README.md)) or a reference ([`../references/`](../references/index.md)); come here for a way to build an effect. The owner's ratings are ★ on the element pages. ✗ marks an effect the owner rated no: don't offer it unless asked.

## Light and auras

Fields of light with a shape, drifting noise and moving grain.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Horizon aura**<br>An arc of light low on the screen, drifting, with grain and vignette. | calm, cinematic, alive | hero or dashboard backdrop under one big number | busy pages; behind long text | shader `aura.frag` | [Paper Shaders mesh](https://shaders.paper.design/mesh-gradient), [Inigo Quilez: domain warping](https://iquilezles.org/articles/warp/) |
| **Ring aura**<br>The light closes into a ring with a dark core around a number. | focused, dramatic | a single figure or state (balance, score, status) | more than one per screen | shader `aura.frag` | [Inigo Quilez: domain warping](https://iquilezles.org/articles/warp/) |
| **Ring aura, soft**<br>The same ring in blush and plum. | soft, warm | light-hearted products, wellbeing | corporate tools | shader `aura.frag` | — |
| **Pale aura**<br>A light, warm palette for light themes. | airy, optimistic | light themes, onboarding | dark UIs | shader `aura.frag` | — |
| **Premium lit edge, horizon, ring**<br>One light form on a tinted near-black or pale ground: a light ramp in OKLCH (chroma peaks mid-ramp, near-white core), film grain, dither. | expensive, calm, cinematic | hero, launch, onboarding, paywall backdrops | behind long text; as a fill for text or buttons | shader `grain-light.frag` + `js/grain-palettes.js`; still: `css/grain-gradient.css` | [grainient.supply](https://grainient.supply/) · [rules](../gradients.md) |
| **Silk folds**<br>Long folds of light, crisp where they catch it, decaying softly, with a lens split on the bright edge. | fashion, music, premium dark | dark heroes, covers, event pages | light themes; busy layouts | shader `grain-silk.frag` | [grainient.supply](https://grainient.supply/) |
| **Smooth blend**<br>A pale (or dark) mesh of four fields mixed in OKLab, one firm S-fold, one quiet corner. | airy, soft, friendly | light themes, wellness, onboarding | hues more than 90° apart; a still blob mesh as the hero | shader `grain-mesh.frag`; poster: `css/grain-gradient.css` `.gg--mesh` | [grainient.supply](https://grainient.supply/) |
| **Aura that changes mood**<br>Colours and shape morph between states. | responsive, meaningful | state changes (good → warning), paged screens | random colour cycling with no meaning | shader `aura.frag` | — |
| **Heat number on aura**<br>A dark core behind the digits, digits filled with flowing heat colours. | energetic, rewarding | one hero number at a rare moment | body text, repeated labels | shader `heat-number.frag` | [Codrops: WebGL text effects](https://tympanus.net/codrops/tag/text/) |
| **Thermal number**<br>Heat-camera digits that burn in. Tap to replay. | scientific, surprising | reveal of a key stat, data stories | small text | shader `thermal-number.frag` | [Ditther heat-map look](https://ditther.com/) |
| **Living halo**<br>A ring of light that wobbles and shifts colour. | mysterious, premium | loading/AI-thinking state, an avatar or logo frame | behind body copy; as the default "AI" look | shader `living-halo.frag` | [Aceternity glowing effects](https://ui.aceternity.com/components) |
| **Two lights meeting**<br>Two coloured lights drift together and flash white. | connection, togetherness | two-party products (pairing, matching, sync) | generic decoration | shader `two-lights.frag` | — |
| **Water caustics**<br>Light on the bottom of a pool. | water, calm, summer | wellness, travel, anything about water | dense UIs | shader `caustics.frag` | original Voronoi caustics; idea: [Inigo Quilez voronoi](https://iquilezles.org/articles/voronoilines/) |
| ✗ **Light shafts**<br>God rays from above. | spiritual, dramatic | rarely: a reveal | ambient decoration (reads as cliché) | shader `light-shafts.frag` | [Codrops: god rays](https://tympanus.net/codrops/?s=god+rays) |
| ✗ **Aurora curtains**<br>Northern-light curtains with streaks. | night, nature | — | most UIs (reads as stock wallpaper) | shader `aurora-curtains.frag` | [Aceternity aurora background](https://ui.aceternity.com/components/aurora-background) |

## Print textures

Colour fields turned into dots, dither, ink and letters.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Ordered dither**<br>Two inks with a Bayer pattern. | retro-computer, crafted | editorial, dev tools, playful brands | premium-luxury tone | shader `ordered-dither.frag` | [Paper Shaders dithering](https://shaders.paper.design), [Codrops: ASCII and dithering](https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders/) |
| **Halftone**<br>Two dot screens at different angles on paper. | print, comic, editorial | magazines, posters, playful heroes | tiny sizes (moiré on scaling) | shader `halftone.frag` | [Paper Shaders halftone dots](https://shaders.paper.design) |
| **Risograph**<br>Two inks out of register, with speckle. | indie, handmade, warm | creative studios, zines, culture | fintech seriousness | shader `risograph.frag` | — |
| **ASCII field**<br>A moving colour field drawn in letters. | hacker, clever | dev tools, AI products, 404 pages | accessibility-critical text | canvas `js/effects.js` | [Codrops: ASCII and dithering](https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders/), [Ditther](https://ditther.com/) |
| **Pixel mosaic**<br>A drifting gradient in big soft pixels. | game-like, friendly | loading, transitions, playful brands | luxury | shader `pixel-mosaic.frag` | — |

## Glass and optics

Seen through a lens, ribbed glass, a prism or a soap film.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Liquid glass lens**<br>Refraction and colour fringes. Follows the pointer. | optical, premium, tactile | hero toy, magnifier, iOS-26-like accents | over long text | shader `liquid-glass-lens.frag` | [liquidglass](https://github.com/ybouane/liquidglass) |
| **Fluted glass**<br>A field behind ribbed glass. | architectural, calm | hero backgrounds, cards over imagery | small elements | shader `fluted-glass.frag` | [Reshaders fluted glass](https://reshaders.com/effects) |
| **Chromatic edge**<br>Edges split into red, green and blue. | optical, edgy | a logo or icon moment, lens flavour | body text | shader `chromatic-edge.frag` | [Reshaders chromatic aberration](https://reshaders.com/effects) |
| **Iridescent film**<br>Pearl with soap-bubble colours. | pearl, delicate, luxury | beauty, cosmetics, premium cards | large text on top | shader `iridescent-film.frag` | — |
| **Torch**<br>Colour shows only under the pointer. | discovery, intimacy | reveal sections, dark heroes | touch-only flows (needs an idle path) | shader `torch.frag` | [Aceternity spotlight](https://ui.aceternity.com/components) |

## Film, screens and lenses

Looks borrowed from cameras and old screens.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Glitch**<br>RGB split and slices that jump for a moment. | digital, tense | error states, music, gaming | calm products; long loops | shader `glitch.frag` | [Codrops glitch effects](https://tympanus.net/codrops/?s=glitch) |
| **CRT screen**<br>Curved glass, scanlines, phosphor glow. | nostalgic, warm tech | retro products, terminals, games | modern minimal brands | shader `crt-screen.frag` | — |
| **VHS tape**<br>Tracking noise, colour bleed, jitter. | nostalgic, lo-fi | music, video, retro campaigns | premium tone | shader `vhs-tape.frag` | — |
| **Light leak**<br>Warm film leaks with halation and heavy grain. | filmic, warm, human | photography, lifestyle, editorial heroes | data UIs | shader `light-leak.frag` | — |
| **Anamorphic flare**<br>A blue horizontal streak, like cinema lenses. | cinematic, sci-fi | launches, film, tech heroes | everyday UI | shader `anamorphic-flare.frag` | — |
| **Bokeh**<br>Out-of-focus lights drifting. | festive, dreamy | celebration, photography | productivity | shader `bokeh.frag` | — |

## Particles

Many small things moving together.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Star warp**<br>Stars streaking out from the centre. | speed, launch | loading, launch moments | ambient backgrounds | shader `star-warp.frag` | — |
| **Dust in light**<br>Floating dust motes catching light, with depth. | quiet, atmospheric | editorial heroes, storytelling | bright themes | shader `dust-motes.frag` | — |
| **Constellation**<br>Drifting points joined by fine lines when close. | network, connection | data, AI, social graphs | overused in 2015-era sites | canvas `js/effects.js` | [particles.js style](https://vincentgarreau.com/particles.js/) |
| **Meteors**<br>Thin streaks falling across a dark card. | launch, energy | dark hero cards | light themes | CSS `css/effects.css` | [Magic UI meteors](https://magicui.design/docs/components/meteors) |
| **Sparkles**<br>Tiny stars that twinkle around a word. | magic, delight | one highlighted word, success | everywhere | CSS `css/effects.css` | [Magic UI sparkles text](https://magicui.design/docs/components/sparkles-text) |
| **Confetti burst**<br>A celebration burst. Tap to fire again. | celebration | success moments only | repeated actions | canvas `js/effects.js` | [canvas-confetti](https://github.com/catdad/canvas-confetti) |

## Patterns from maths

Noise and geometry turned into images.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Voronoi cells**<br>Moving cells like stained glass or foam. | organic, structural | science, architecture, games | text-heavy pages | shader `voronoi-cells.frag` | [Inigo Quilez: voronoi](https://iquilezles.org/articles/voronoilines/) |
| **Flow field**<br>Thousands of threads following an invisible current. | generative, fluid | creative-coding heroes, data art | small cards | canvas `js/effects.js` | [Tyler Hobbs: flow fields](https://www.tylerxhobbs.com/words/flow-fields) |
| **Topographic lines**<br>Contour lines of a slowly moving landscape. | outdoors, maps, calm | travel, outdoors, maps, editorial | — | shader `topographic.frag` | — |
| **Moiré**<br>Two ring patterns interfering. | op-art, hypnotic | art, experimental | anything readable (vibrates) | shader `moire.frag` | — |

## Fluids and elements

Smoke, ink, water.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Smoke**<br>Soft white smoke curling on black. | moody, mysterious | dark heroes, fashion, music | bright themes | shader `smoke.frag` | — |
| **Ink in water**<br>Blue and magenta ink spreading on paper-white. | artistic, organic | creative, editorial, beauty | data UIs | shader `ink-in-water.frag` | — |
| **Water ripple**<br>Rings spreading from the pointer. | water, touch feedback | tap feedback, water brands | long-running backgrounds | shader `ripple.frag` | — |
| **Watercolour**<br>Pigment pools with darker dried edges on paper. | handmade, gentle | children, wellness, invitations | tech | shader `watercolor.frag` | — |

## Depth and 3D

Space, perspective, rotating forms.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Dot globe**<br>A rotating sphere of dots. | global, connected | presence, maps, SaaS reach | small screens | canvas `js/effects.js` | [cobe (WebGL globe)](https://github.com/shuding/cobe) |
| **Dot grid that reacts**<br>Dots push away and light up near the pointer. | interactive, technical | dev tools heroes, portfolio | mobile-first (needs idle path) | canvas `js/effects.js` | [React Bits dot grid](https://reactbits.dev) |

## Lines and borders

Light running along edges and paths.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Border beam**<br>A short beam of light travelling round a card. | precise, premium SaaS | a highlighted card, new features | every card; more than one per page | CSS `css/effects.css` | [Magic UI border beam](https://magicui.design/docs/components/border-beam) |
| **Spotlight cards**<br>Borders and surfaces light up near the pointer. | responsive, polished | feature grids on dark | touch (needs fallback) | canvas `js/effects.js` | [Aceternity card spotlight](https://ui.aceternity.com/components/card-spotlight) |
| **Animated beam**<br>Light travelling along lines that connect things. | systems, integrations | "connects with" diagrams | decoration | CSS `css/effects.css` | [Magic UI animated beam](https://magicui.design/docs/components/animated-beam) |
| **Glowing grid**<br>A faint grid with lights running along its lines. | engineering, blueprint | dev-tool heroes | soft brands | CSS `css/effects.css` | [Vercel-style grid (Setproduct)](https://www.setproduct.com/blog/complete-guide-to-blueprint-grid-design) |
| ✗ **Radar sweep**<br>A sweeping beam with fading blips. | searching, scanning | search/loading states | idle decoration; running when nothing is searched | CSS `css/effects.css` | — |

## Type in motion

Effects on words.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Text scramble**<br>Letters decode into words. | hacker, reveal | headlines, loading text | body copy | canvas `js/effects.js` | [Magic UI hyper text](https://magicui.design/docs/components/hyper-text) |
| **Split-flap board**<br>An airport board flipping to new words. | travel, mechanical | departures, counters, timers | long text | canvas `js/effects.js` | — |
| **Breathing type**<br>A variable font growing wider and bolder. | expressive, editorial | one hero word | UI labels | CSS `css/effects.css` | [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex) |
| **Outline reveal**<br>Letters drawn as an outline, then filled. | drawn, elegant | logo or headline reveal | repeating loops | CSS `css/effects.css` | — |
| **Wave text**<br>Letters rising one after another. | playful | short labels | long headlines | CSS `css/effects.css` | [Fancy Components](https://www.fancycomponents.dev) |
| **Hand-drawn boil**<br>A wobbly line, redrawn a few times a second. | hand-drawn, alive | illustrated brands | precise UIs | canvas `js/effects.js` | — |

## Transitions

Ways one image turns into another.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Burning dissolve**<br>Noise eats one image to reveal the next, with a glowing edge. | dramatic transition | page or image transitions | frequent navigation | shader `burning-dissolve.frag` | — |
| ✗ **Pixel dissolve**<br>Blocks switch at random. | digital transition | game-like, retro | premium | shader `pixel-dissolve.frag` | — |
| ✗ **Liquid wipe**<br>A wavy, refracting edge sweeps across. | fluid transition | hero image changes, carousels | dense UIs | shader `liquid-wipe.frag` | — |

## Surfaces

What a card or background is made of.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Frosted glass, done right**<br>Blur, fine noise, a bright top edge, over moving colour. | soft depth | overlays on rich colour or imagery | plain white pages (needs something behind) | CSS `css/effects.css` | [Josh Comeau: backdrop-filter](https://www.joshwcomeau.com/css/backdrop-filter/) |
| **Soft clay**<br>Puffy 3D shapes from inner and outer shadows. | toy-like, friendly | kids, playful apps | serious products | CSS `css/effects.css` | — |
| **Embossed paper**<br>Letters pressed into paper. | tactile, paper | stationery, invitations | dark themes | CSS `css/effects.css` | — |
| **Shimmer loading**<br>A soft light sweeping over placeholders. | loading, polite | skeleton states | decoration | CSS `css/effects.css` | — |

## Image treatments

Effects applied to a picture.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| ✗ **Displacement on hover**<br>The picture melts near the pointer. | liquid, interactive | portfolio images, galleries | product photos that must stay exact | shader `displacement-hover.frag` | [Codrops hover effects](https://tympanus.net/codrops/?s=hover+effect) |
| ✗ **Gradient map**<br>A grey image recoloured with two colours (duotone). | editorial, branded photos | unifying mixed photography | skin tones that must stay natural | shader `gradient-map.frag` | — |
| ✗ **Pixel sorting**<br>Bright pixels dragged into streaks. | glitch-art, edgy | music, art | calm | shader `pixel-sort.frag` | — |
| ✗ **Posterize**<br>Colour flattened into a few bands. | graphic, flat | posters, illustration-like heroes | photography | shader `posterize.frag` | — |

## Imported recipes (round 1, December 2026)

Third-party shaders copied under permissive licences, with the notice kept in each file header and the licence texts in [`recipes/LICENSES/`](recipes/LICENSES/). [`recipes/provenance.json`](recipes/provenance.json) lists the source, version, author, licence and changes of each. Transitions (`tr-*.frag`) take two images and a progress: play them with `mountTransition()` in [`recipes/fx-runner.js`](recipes/fx-runner.js), which also paints two demo images. Image treatments read `TX`. None of these has an owner rating yet.

## Transitions: paper, print and folds

One image becomes the next as if it were printed, folded or torn. From gl-transitions (MIT; the page curl is BSD-3).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Book page turn**<br>The right half turns over on the spine like a page. | editorial, tactile | stories, onboarding steps, catalogues | fast repeated navigation | shader `tr-book-flip.frag` · transition (TX → TX2) | [gl-transitions: BookFlip](https://gl-transitions.com/editor/BookFlip) (MIT) |
| **Page curl**<br>The image curls away from a corner like a sheet of paper. | classic, tactile | reading apps, menus, lookbooks | dense dashboards | shader `tr-inverted-page-curl.frag` · transition (TX → TX2) | [gl-transitions: InvertedPageCurl](https://gl-transitions.com/editor/InvertedPageCurl) (BSD-3-Clause) |
| **Paper fold**<br>The sheet folds in half in 3D along a vertical crease. | crafted, quiet | cards, invitations, greetings | data screens | shader `tr-paper-fold.frag` · transition (TX → TX2) | [gl-transitions: PaperFold](https://gl-transitions.com/editor/PaperFold) (MIT) |
| **Paper tear**<br>The image tears along a ragged line and the halves pull apart. | bold, physical | reveals, campaign launches | frequent navigation | shader `tr-paper-tear.frag` · transition (TX → TX2) | [gl-transitions: PaperTear](https://gl-transitions.com/editor/PaperTear) (MIT) |
| **Crumple and toss**<br>The image crumples into a shaded paper ball that is thrown away. | playful, decisive | discard, delete, start again | serious or financial flows | shader `tr-crumple.frag` · transition (TX → TX2) | [gl-transitions: Crumple](https://gl-transitions.com/editor/Crumple) (MIT) |
| **Falling sheet**<br>The image drops away and glides from side to side like paper. | light, airy | dismissing a card, stories | fast UI | shader `tr-flutter.frag` · transition (TX → TX2) | [gl-transitions: Flutter](https://gl-transitions.com/editor/Flutter) (MIT) |
| **Poster paste-up**<br>The next image is pasted on in sheets, each smoothed flat. | street, editorial | culture, music, events | corporate | shader `tr-poster-paste.frag` · transition (TX → TX2) | [gl-transitions: PosterPaste](https://gl-transitions.com/editor/PosterPaste) (MIT) |
| **Cut-paper layers**<br>The next image is rebuilt as stacked cut-paper sheets with shadows. | crafted, layered | children, illustration, storytelling | photographs that must stay exact | shader `tr-paper-layers.frag` · transition (TX → TX2) | [gl-transitions: PaperLayers](https://gl-transitions.com/editor/PaperLayers) (MIT) |
| **Map fold**<br>The image collapses along zigzag creases like a folded map. | clever, mechanical | travel, maps, guides | small thumbnails | shader `tr-herringbone-fold.frag` · transition (TX → TX2) | [gl-transitions: HerringboneFold](https://gl-transitions.com/editor/HerringboneFold) (MIT) |
| **Accordion pleats**<br>Pleated panels fold one image away and unfold the next. | mechanical, rhythmic | galleries, step changes | text-heavy images | shader `tr-accordion.frag` · transition (TX → TX2) | [gl-transitions: Accordion](https://gl-transitions.com/editor/Accordion) (MIT) |
| **Screen-print pass**<br>A squeegee pushes the next image through in ink passes. | print, handmade | posters, merch, studios | calm product UI | shader `tr-screen-print-wipe.frag` · transition (TX → TX2) | [gl-transitions: ScreenPrintWipe](https://gl-transitions.com/editor/ScreenPrintWipe) (MIT) |
| **Stipple dissolve**<br>The image breaks into pen stipple on paper and re-forms. | illustrated, literary | editorial, books, museums | busy colourful photos | shader `tr-stipple-dissolve.frag` · transition (TX → TX2) | [gl-transitions: StippleDissolve](https://gl-transitions.com/editor/StippleDissolve) (MIT) |
| **Pencil sketch**<br>The old image fades to paper while the new one is drawn in pencil. | handmade, gentle | portfolios, education | high-contrast tech | shader `tr-sketch-dissolve.frag` · transition (TX → TX2) | [gl-transitions: SketchDissolve](https://gl-transitions.com/editor/SketchDissolve) (MIT) |

## Transitions: cards, fabric and 3D

Images as physical things: curtains, cards, cubes and prisms. From gl-transitions (MIT).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Stage curtains**<br>The image parts in the middle and gathers into shaded folds. | theatrical, grand | launches, reveals, entertainment | everyday navigation | shader `tr-curtains.frag` · transition (TX → TX2) | [gl-transitions: Curtains](https://gl-transitions.com/editor/Curtains) (MIT) |
| **Dropped drape**<br>The image falls like released fabric into soft folds. | soft, luxurious | fashion, interiors | quick UI | shader `tr-drape.frag` · transition (TX → TX2) | [gl-transitions: Drape](https://gl-transitions.com/editor/Drape) (MIT) |
| **Handkerchief lift**<br>The image is pinched at one point and lifted away. | delicate, physical | fashion, reveals | data views | shader `tr-pinch-lift.frag` · transition (TX → TX2) | [gl-transitions: PinchLift](https://gl-transitions.com/editor/PinchLift) (MIT) |
| **Cube turn**<br>Both images are faces of a box turning a quarter turn. | classic, spatial | tabs, onboarding | subtle brands (it is a cliché) | shader `tr-cube.frag` · transition (TX → TX2) | [gl-transitions: Cube](https://gl-transitions.com/editor/Cube) (MIT) |
| **Gallery wall**<br>The camera pulls back to slides hung on a wall and slides along. | curated, spatial | portfolios, galleries | small cards | shader `tr-gallery.frag` · transition (TX → TX2) | [gl-transitions: Gallery](https://gl-transitions.com/editor/Gallery) (MIT) |
| **Corner pin**<br>The next image appears as a small card and its corners pin out to fill. | motion-graphics, crisp | product reveals, case studies | slow pages | shader `tr-corner-pin.frag` · transition (TX → TX2) | [gl-transitions: CornerPin](https://gl-transitions.com/editor/CornerPin) (MIT) |
| **Tumbling card**<br>The image is thrown away, tumbling end over end. | energetic, playful | dismiss, swipe away | calm brands | shader `tr-tumble.frag` · transition (TX → TX2) | [gl-transitions: Tumble](https://gl-transitions.com/editor/Tumble) (MIT) |
| **Rotating prisms**<br>Slats turn like a rotating billboard, one after another. | mechanical, retail | promos, before/after | long text | shader `tr-prisms.frag` · transition (TX → TX2) | [gl-transitions: Prisms](https://gl-transitions.com/editor/Prisms) (MIT) |
| **Split-flap board**<br>Each cell flips like a station departure board. | nostalgic, precise | travel, schedules, numbers | soft brands | shader `tr-split-flap.frag` · transition (TX → TX2) | [gl-transitions: SplitFlap](https://gl-transitions.com/editor/SplitFlap) (MIT) |
| **Grid of cards**<br>The image splits into cards that lift and turn over in a wave. | orderly, lively | grids, collections | single portraits | shader `tr-grid-flip.frag` · transition (TX → TX2) | [gl-transitions: GridFlip](https://gl-transitions.com/editor/GridFlip) (MIT) |

## Transitions: lens, light and film

Changes borrowed from cameras, projectors and glass. From gl-transitions (MIT).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Bokeh dissolve**<br>Focus falls away into bokeh discs and returns on the next image. | cinematic, soft | photography, hero image changes | flat illustrations | shader `tr-bokeh-dissolve.frag` · transition (TX → TX2) | [gl-transitions: BokehDissolve](https://gl-transitions.com/editor/BokehDissolve) (MIT) |
| **Cross zoom**<br>A crossfade through a strong zoom blur. | fast, energetic | sport, music, launches | calm reading | shader `tr-cross-zoom.frag` · transition (TX → TX2) | [gl-transitions: CrossZoom](https://gl-transitions.com/editor/CrossZoom) (MIT) |
| **Wide-lens push**<br>The next image pushes in as if through a wide-angle lens. | dynamic, cinematic | carousels, story steps | precise UI | shader `tr-lens-push.frag` · transition (TX → TX2) | [gl-transitions: LensPush](https://gl-transitions.com/editor/LensPush) (MIT) |
| **Split diopter**<br>A lens seam slides across, one side sharp and one soft. | cinematic, considered | film, photography | busy images | shader `tr-split-diopter.frag` · transition (TX → TX2) | [gl-transitions: SplitDiopter](https://gl-transitions.com/editor/SplitDiopter) (MIT) |
| **Reeded glass pass**<br>A pane of reeded glass slides across and changes the image behind. | architectural, premium | interiors, hospitality, product | tiny thumbnails | shader `tr-reeded-glass.frag` · transition (TX → TX2) | [gl-transitions: ReededGlass](https://gl-transitions.com/editor/ReededGlass) (MIT) |
| **Faceted glass**<br>The frame is seen through cut-glass facets that settle. | crystalline, rich | jewellery, fragrance | plain UI | shader `tr-faceted-glass.frag` · transition (TX → TX2) | [gl-transitions: FacetedGlass](https://gl-transitions.com/editor/FacetedGlass) (MIT) |
| **Glass relief**<br>The next image rises through the old one as moulded clear glass. | refined, optical | product launches, luxury | low-contrast images | shader `tr-glass-relief.frag` · transition (TX → TX2) | [gl-transitions: GlassRelief](https://gl-transitions.com/editor/GlassRelief) (MIT) |
| **Slit-scan**<br>A bright slit sweeps across and freezes the change. | experimental, photographic | music, art, portfolios | corporate | shader `tr-slit-scan.frag` · transition (TX → TX2) | [gl-transitions: SlitScan](https://gl-transitions.com/editor/SlitScan) (MIT) |
| **Light wipe**<br>A band of light sweeps across like a glint on glass. | clean, premium | product reveals, cards | dark moody palettes (washes them) | shader `tr-light-wipe.frag` · transition (TX → TX2) | [gl-transitions: LightWipe](https://gl-transitions.com/editor/LightWipe) (MIT) |
| **Film burn**<br>Light leaks wash over the frame and burn into the next shot. | analogue, warm | film, travel, memories | clean tech UI | shader `tr-film-burn.frag` · transition (TX → TX2) | [gl-transitions: FilmBurn](https://gl-transitions.com/editor/FilmBurn) (MIT) |
| **Photo develop**<br>The image fades to a blank print and the next one develops. | nostalgic, slow | photo apps, albums | fast navigation | shader `tr-photo-develop.frag` · transition (TX → TX2) | [gl-transitions: PhotoDevelop](https://gl-transitions.com/editor/PhotoDevelop) (MIT) |
| **Projector throw**<br>The lights dim and a projector throws the next image onto the wall. | cinematic, staged | presentations, film, events | small screens | shader `tr-projector-throw.frag` · transition (TX → TX2) | [gl-transitions: ProjectorThrow](https://gl-transitions.com/editor/ProjectorThrow) (MIT) |
| **Focal-plane shutter**<br>A camera shutter fires across the frame. | mechanical, photographic | camera, photo apps | soft brands | shader `tr-shutter-wipe.frag` · transition (TX → TX2) | [gl-transitions: ShutterWipe](https://gl-transitions.com/editor/ShutterWipe) (MIT) |
| **Whip pan**<br>A fast camera pan streaks both images with motion blur. | fast, filmic | video, sport, energetic heroes | calm reading | shader `tr-whip-pan.frag` · transition (TX → TX2) | [gl-transitions: WhipPan](https://gl-transitions.com/editor/WhipPan) (MIT) |
| **Snapshot**<br>A flash freezes the image into a printed photo that is tossed aside. | playful, nostalgic | photo sharing, memories | serious tools | shader `tr-snapshot.frag` · transition (TX → TX2) | [gl-transitions: Snapshot](https://gl-transitions.com/editor/Snapshot) (MIT) |

## Transitions: liquid, ink and smoke

Fluid changes: ink, paint, water, smoke, dust. From gl-transitions (MIT).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Billow wipe**<br>The next image flows over like one fluid rolling over another. | fluid, graceful | creative heroes, wellness | data UIs | shader `tr-billow-wipe.frag` · transition (TX → TX2) | [gl-transitions: BillowWipe](https://gl-transitions.com/editor/BillowWipe) (MIT) |
| **Flow dissolve**<br>Both images ride a current; the front winds into curls. | organic, flowing | art, nature, water brands | precise product shots | shader `tr-flow-dissolve.frag` · transition (TX → TX2) | [gl-transitions: FlowDissolve](https://gl-transitions.com/editor/FlowDissolve) (MIT) |
| **Ink bleed**<br>The next image spreads like ink drops blooming in water. | artistic, soft | editorial, beauty, culture | tech dashboards | shader `tr-ink-bleed.frag` · transition (TX → TX2) | [gl-transitions: InkBleed](https://gl-transitions.com/editor/InkBleed) (MIT) |
| **Paper marbling**<br>Ink bands are raked into zigzags and combed into the next image. | crafted, striking | books, stationery, art | subtle brands (very busy) | shader `tr-marbling-dissolve.frag` · transition (TX → TX2) | [gl-transitions: MarblingDissolve](https://gl-transitions.com/editor/MarblingDissolve) (MIT) |
| **Unstir**<br>The image whirls into marbled curls and settles as the next one. | hypnotic, liquid | art, music, intros | everyday navigation | shader `tr-unstir.frag` · transition (TX → TX2) | [gl-transitions: Unstir](https://gl-transitions.com/editor/Unstir) (MIT) |
| **Viscous fingers**<br>The next image pushes in like air into oil, in branching fingers. | scientific, organic | science, nature, labs | small cards | shader `tr-viscous-fingers.frag` · transition (TX → TX2) | [gl-transitions: ViscousFingers](https://gl-transitions.com/editor/ViscousFingers) (MIT) |
| **Watercolour wash**<br>The image washes off wet paper and the next is painted in. | gentle, handmade | wellness, children, invitations | tech | shader `tr-watercolor-dissolve.frag` · transition (TX → TX2) | [gl-transitions: WatercolorDissolve](https://gl-transitions.com/editor/WatercolorDissolve) (MIT) |
| **Paint strokes**<br>The next image is painted over in layers of brush strokes. | painterly, rich | art, galleries, food | UI screenshots | shader `tr-paint-dissolve.frag` · transition (TX → TX2) | [gl-transitions: PaintDissolve](https://gl-transitions.com/editor/PaintDissolve) (MIT) |
| **Brush wipe**<br>Broad brush strokes sweep back and forth and paint in the next image. | bold, handmade | campaigns, culture | corporate | shader `tr-brush-wipe.frag` · transition (TX → TX2) | [gl-transitions: BrushWipe](https://gl-transitions.com/editor/BrushWipe) (MIT) |
| **Rain on a puddle**<br>The image becomes a puddle reflection as rain starts. | moody, quiet | weather, travel, film | bright playful brands | shader `tr-rain-puddle.frag` · transition (TX → TX2) | [gl-transitions: RainPuddle](https://gl-transitions.com/editor/RainPuddle) (MIT) |
| **Condensation**<br>Breath fogs glass in front of the image and wipes clear on the next. | intimate, tactile | weather, beverages, winter | fast UI | shader `tr-condensation.frag` · transition (TX → TX2) | [gl-transitions: Condensation](https://gl-transitions.com/editor/Condensation) (MIT) |
| **Paper soak**<br>A drop soaks into the image like water into paper. | soft, tactile | stationery, tea, slow brands | urgent states | shader `tr-soak.frag` · transition (TX → TX2) | [gl-transitions: Soak](https://gl-transitions.com/editor/Soak) (MIT) |
| **Smoke dissolve**<br>Billowing smoke drifts across and clears on the next image. | moody, mysterious | music, fashion, dark heroes | bright themes | shader `tr-smoke-dissolve.frag` · transition (TX → TX2) | [gl-transitions: SmokeDissolve](https://gl-transitions.com/editor/SmokeDissolve) (MIT) |
| **Vaporize**<br>The image goes up in smoke from one side. | dramatic, ephemeral | deletions, endings, reveals | routine navigation | shader `tr-vaporize.frag` · transition (TX → TX2) | [gl-transitions: Vaporize](https://gl-transitions.com/editor/Vaporize) (MIT) |
| **Disintegrate**<br>The image crumbles into dust blown away by the wind. | poetic, final | endings, archive, delete | playful brands | shader `tr-disintegrate.frag` · transition (TX → TX2) | [gl-transitions: Disintegrate](https://gl-transitions.com/editor/Disintegrate) (MIT) |
| **Tonal hills**<br>The image slumps into layered flat hills of its own colours. | graphic, calm | travel, outdoors, posters | photos that must stay exact | shader `tr-tonal-hills.frag` · transition (TX → TX2) | [gl-transitions: TonalHills](https://gl-transitions.com/editor/TonalHills) (MIT) |

## Transitions: cuts and grids

Changes built from cuts, layouts and layers. From gl-transitions (MIT).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Shredded strips**<br>The image is cut into strips that drop away at uneven speeds. | editorial, decisive | news, delete, archive | soft brands | shader `tr-shred.frag` · transition (TX → TX2) | [gl-transitions: Shred](https://gl-transitions.com/editor/Shred) (MIT) |
| **Magazine grid**<br>Gutters open into an asymmetric grid; panels change in turn. | editorial, structured | magazines, portfolios, case studies | single photos | shader `tr-layout-grid.frag` · transition (TX → TX2) | [gl-transitions: LayoutGrid](https://gl-transitions.com/editor/LayoutGrid) (MIT) |
| **Wedge cleave**<br>The next image is driven in like a wedge into a log. | bold, physical | launches, versus, comparisons | gentle flows | shader `tr-cleave.frag` · transition (TX → TX2) | [gl-transitions: Cleave](https://gl-transitions.com/editor/Cleave) (MIT) |
| **Shatter**<br>The image cracks like glass and the shards break away. | dramatic, loud | games, launches, error-to-success | calm or premium brands | shader `tr-shatter.frag` · transition (TX → TX2) | [gl-transitions: Shatter](https://gl-transitions.com/editor/Shatter) (MIT) |
| **Parallax push**<br>The camera tracks past a soft pillar close to the lens. | cinematic, subtle | hero carousels, story steps | tiny tiles | shader `tr-parallax-push.frag` · transition (TX → TX2) | [gl-transitions: ParallaxPush](https://gl-transitions.com/editor/ParallaxPush) (MIT) |
| **Stratify**<br>Light and dark shapes separate like oil and water. | abstract, graphic | art, music | portraits | shader `tr-stratify.frag` · transition (TX → TX2) | [gl-transitions: Stratify](https://gl-transitions.com/editor/Stratify) (MIT) |

## Gradients and backdrops (imported)

Moving fields of colour and light. From Paper Shaders (Apache-2.0) and shaders.com (MIT); palettes re-lit with the atlas ramps where the defaults broke gradients.md.

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Mesh gradient, peach**<br>Colour spots drift along their own paths, bent by a soft swirl. | airy, warm | light themes, onboarding, wellness | behind long text | shader `paper-mesh-gradient.frag` | [Paper Shaders: mesh-gradient](https://shaders.paper.design/mesh-gradient) (Apache-2.0) |
| **Still mesh, sea**<br>A still four-colour mesh with waves, deep blue to pale. | calm, cool | posters, covers, emails | dark warm brands | shader `paper-static-mesh-gradient.frag` | [Paper Shaders: static-mesh-gradient](https://shaders.paper.design/static-mesh-gradient) (Apache-2.0) |
| **Corner light, ember**<br>A radial light from the lower right on a tinted near-black. | warm, cinematic | hero backdrops, cards with white type | pale themes | shader `paper-static-radial-gradient.frag` | [Paper Shaders: static-radial-gradient](https://shaders.paper.design/static-radial-gradient) (Apache-2.0) |
| **God rays, gold**<br>Warm rays rise from below with a soft bloom. | uplifting, dramatic | reveals, achievements, launches | busy pages | shader `paper-god-rays.frag` | [Paper Shaders: god-rays](https://shaders.paper.design/god-rays) (Apache-2.0) |
| **Colour panels**<br>Translucent panels turn in 3D in an ember palette. | graphic, modern | tech heroes, product launches | behind text | shader `paper-color-panels.frag` | [Paper Shaders: color-panels](https://shaders.paper.design/color-panels) (Apache-2.0) |
| **Warp, live ink**<br>Checks folded by a slow swirl into marbled ink. | artistic, monochrome | editorial, galleries | colourful brands | shader `paper-warp.frag` | [Paper Shaders: warp](https://shaders.paper.design/warp) (Apache-2.0) |
| **Warp, nectar**<br>Honey-coloured stripes folded by a slow swirl. | warm, liquid | food, beauty, hospitality | cold tech | shader `paper-warp-nectar.frag` | [Paper Shaders: warp](https://shaders.paper.design/warp) (Apache-2.0) |
| **Flowing gradient, dusk**<br>Liquid silk bands: cool blue in the shadows, warm orange in the light. | rich, flowing | music, events, hero backdrops | behind small text | shader `sc-flowing-gradient.frag` | [shaders.com: FlowingGradient](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/FlowingGradient) (MIT) |
| **Studio backdrop**<br>A grey cove lit by soft studio lights. | neutral, product-ready | product shots, 3D renders, cards | warm handmade brands | shader `sc-studio-background.frag` | [shaders.com: StudioBackground](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/StudioBackground) (MIT) |
| **Light strands**<br>Ribbons of light weave across a dark ground. | elegant, kinetic | music, audio, loading states | busy screens | shader `sc-strands.frag` | [shaders.com: Strands](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Strands) (MIT) |

## Materials and surfaces (imported)

What a surface is made of: metal, cloth, stone, smoke. From Paper Shaders (Apache-2.0) and shaders.com (MIT).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Liquid metal badge**<br>A chrome diamond with flowing reflections and a red/blue split at its edges. | premium, futuristic | badges, icons, a single hero mark | large areas | shader `paper-liquid-metal.frag` | [Paper Shaders: liquid-metal](https://shaders.paper.design/liquid-metal) (Apache-2.0) |
| **Liquid metal field**<br>The same chrome filling the frame. | bold, slick | fashion, music, launches | calm UIs | shader `paper-liquid-metal-backdrop.frag` | [Paper Shaders: liquid-metal](https://shaders.paper.design/liquid-metal) (Apache-2.0) |
| **Gem smoke**<br>Smoke curls inside and around a cut-gem outline on pale stone. | refined, mysterious | jewellery, beauty, premium badges | dark themes | shader `paper-gem-smoke.frag` | [Paper Shaders: gem-smoke](https://shaders.paper.design/gem-smoke) (Apache-2.0) |
| **Smoke ring**<br>A ring of white smoke turning slowly on black. | moody, minimal | loading of something big, audio | as a status marker | shader `paper-smoke-ring.frag` | [Paper Shaders: smoke-ring](https://shaders.paper.design/smoke-ring) (Apache-2.0) |
| **Neuro threads**<br>Fine glowing threads like nerves, warm on near-black. | organic, intelligent | science, health, research | light themes | shader `paper-neuro-noise.frag` | [Paper Shaders: neuro-noise](https://shaders.paper.design/neuro-noise) (Apache-2.0) |
| **Satin**<br>Draped satin with soft folds, a sheen and fine thread grain. | luxurious, sensual | fashion, beauty, invitations | tech, data | shader `sc-satin.frag` | [shaders.com: Satin](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Satin) (MIT) |
| **Brushed metal disc**<br>A satin anodised disc with fine directional grain. | precise, industrial | hardware, controls, badges | soft brands | shader `sc-brushed-metal.frag` | [shaders.com: BrushedMetal](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/BrushedMetal) (MIT) |
| **Carbon fibre disc**<br>Woven carbon twill whose sheen flips across the weave. | technical, sporty | automotive, sport, hardware | gentle brands | shader `sc-carbon-fiber.frag` | [shaders.com: CarbonFiber](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/CarbonFiber) (MIT) |
| **Marble**<br>Warm marble veins slowly moving. | classic, material | interiors, beauty, luxury | playful | shader `sc-marble.frag` | [shaders.com: Marble](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Marble) (MIT) |
| **Weave**<br>Interlaced threads in two greys, over and under. | textile, quiet | fashion, crafts, textures under type | busy pages | shader `sc-weave.frag` | [shaders.com: Weave](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Weave) (MIT) |
| **Isometric cubes**<br>A tumbling-blocks tiling in coral, forest and cream. | graphic, geometric | posters, architecture, games | behind text | shader `sc-isometric-cubes.frag` | [shaders.com: IsometricCubes](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/IsometricCubes) (MIT) |
| **Gabor grain**<br>Oriented sine grain with a fingerprint-like flow. | organic, technical | textures, overlays, scientific | as a lone hero | shader `sc-gabor-noise.frag` | [shaders.com: GaborNoise](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/GaborNoise) (MIT) |
| **Film scratches**<br>Fine hairline scratches like worn film. | analogue, raw | overlays on photos, music | clean product UI | shader `sc-scratches.frag` | [shaders.com: Scratches](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Scratches) (MIT) |

## Image treatments (imported)

Effects applied to a picture (TX). From Paper Shaders (Apache-2.0) and shaders.com (MIT).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Printed on paper**<br>The image printed on paper with fibres, folds, wrinkles and drops. | tactile, handmade | editorial, invitations, portfolios | UI screenshots | shader `paper-paper-texture.frag` · on an image (TX) | [Paper Shaders: paper-texture](https://shaders.paper.design/paper-texture) (Apache-2.0) |
| **CMYK halftone**<br>Four ink screens with grain, like a printed page. | print, pop | posters, magazines, merch | subtle photos | shader `paper-halftone-cmyk.frag` · on an image (TX) | [Paper Shaders: halftone-cmyk](https://shaders.paper.design/halftone-cmyk) (Apache-2.0) |
| **Gooey halftone**<br>One ink in soft hex dots that melt together. | graphic, bold | posters, music, culture | skin tones | shader `paper-halftone-dots.frag` · on an image (TX) | [Paper Shaders: halftone-dots](https://shaders.paper.design/halftone-dots) (Apache-2.0) |
| **Noise dither**<br>The image in two tones of random dither. | lo-fi, raw | music, zines, dev tools | premium photography | shader `paper-image-dithering.frag` · on an image (TX) | [Paper Shaders: image-dithering](https://shaders.paper.design/image-dithering) (Apache-2.0) |
| **Copper engraving**<br>The image redrawn as flowing line work whose weight follows the tones. | classic, crafted | banknote feel, editorial, heritage brands | small thumbnails | shader `sc-engraving.frag` · on an image (TX) | [shaders.com: Engraving](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Engraving) (MIT) |
| **Watercolour filter**<br>Kuwahara flattening, pigment edges and paper grain. | painterly, gentle | illustrated stories, travel | UI screenshots | shader `sc-watercolor.frag` · on an image (TX) | [shaders.com: Watercolor](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Watercolor) (MIT) |
| **Chalkboard**<br>The image as chalk outlines and hatching on a blackboard. | educational, handmade | education, menus, workshops | luxury | shader `sc-chalkboard.frag` · on an image (TX) | [shaders.com: Chalkboard](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Chalkboard) (MIT) |

## Optics and distortion (imported)

The image seen through glass, bent or folded. From Paper Shaders (Apache-2.0) and shaders.com (MIT).

| Effect | Feeling | Fits | Avoid | Build | References |
|---|---|---|---|---|---|
| **Prism lens**<br>The image through a fisheye ring of prisms with colour dispersion. | optical, striking | product heroes, music | text inside the image | shader `paper-lens-distortion.frag` · on an image (TX) | [Paper Shaders: lens-distortion](https://shaders.paper.design/lens-distortion) (Apache-2.0) |
| **Under water**<br>The image under a moving water surface with caustics. | calm, summer | travel, wellness, pools | data | shader `paper-water.frag` · on an image (TX) | [Paper Shaders: water](https://shaders.paper.design/water) (Apache-2.0) |
| **Fluted glass over an image**<br>The image behind ribbed glass with shadows and highlights. | architectural, premium | interiors, hospitality, hero photos | faces | shader `paper-fluted-glass.frag` · on an image (TX) | [Paper Shaders: fluted-glass](https://shaders.paper.design/fluted-glass) (Apache-2.0) |
| **Glass tiles**<br>Refraction in a grid of glass tiles. | architectural, graphic | interiors, covers | faces | shader `sc-glass-tiles.frag` · on an image (TX) | [shaders.com: GlassTiles](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/GlassTiles) (MIT) |
| **Spherize**<br>The image mapped onto a lit sphere. | playful, bold | planets, toys, badges | photos that must stay exact | shader `sc-spherize.frag` · on an image (TX) | [shaders.com: Spherize](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Spherize) (MIT) |
| **Curved display**<br>The ends bend toward you like a curved screen. | techy, immersive | product screens, video | long reading | shader `sc-bend.frag` · on an image (TX) | [shaders.com: Bend](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Bend) (MIT) |
| **Wave distortion**<br>The image sways on a slow wave. | dreamy, liquid | music, summer, intros | UI | shader `sc-wave-distortion.frag` · on an image (TX) | [shaders.com: WaveDistortion](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/WaveDistortion) (MIT) |
| **Flow field**<br>Fluid-like distortion with constant smooth motion. | organic, alive | art, nature, backgrounds from photos | faces | shader `sc-flow-field.frag` · on an image (TX) | [shaders.com: FlowField](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/FlowField) (MIT) |
| **Twirl**<br>The image twists around a point. | playful, surreal | transitions, music | serious content | shader `sc-twirl.frag` · on an image (TX) | [shaders.com: Twirl](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/Twirl) (MIT) |
| **Bar shift**<br>The image sliced into bars, each shifted a little. | editorial glitch, sharp | music, fashion, campaigns | calm brands | shader `sc-bar-shift.frag` · on an image (TX) | [shaders.com: BarShift](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/BarShift) (MIT) |
| **Page peel**<br>A corner curls up like a peeling page. | tactile, inviting | stickers, reveals, 'turn the page' | full-screen use | shader `sc-page-peel.frag` · on an image (TX) | [shaders.com: PagePeel](https://github.com/shader-effects-inc/shaders/tree/main/packages/core/src/shaders/PagePeel) (MIT) |

---

# More techniques: no recipe yet

These techniques have no recipe here yet. Build them from the linked docs and demos, keeping licences in mind ([`libraries.md`](libraries.md)); write your own code from the idea.

**Hint:** ★ is close to techniques that rated well (living light, grain, print, optics). ⚠ is close to techniques that rated poorly.

## Film and camera

| Effect | Feeling · fits · cliché when | Build · premium settings | References |
|---|---|---|---|
| **Halation** ★ | Red-orange glow bleeding round highlights (CineStill). Night, cinematic. Cliché when every edge glows. | Threshold highlights, blur twice (r, 2.5r), tint (1.0, 0.34, 0.08), screen-blend; tint only the halo. | [Dehancer: halation](https://blog.dehancer.com/articles/halation/) · [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) |
| **Bloom** ★ | Light spilling past bright pixels. Cliché as a blanket haze. | Mip-chain bloom in linear/HDR; threshold ≥ 0.8, intensity < 0.5. | [three.js UnrealBloom](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_postprocessing_unreal_bloom.html) · [react-postprocessing](https://github.com/pmndrs/react-postprocessing) |
| **Lens flare (ghosts + starburst)** | Sun, stage, sci-fi. Only with a real light source. | Ghosts along source→centre, starburst, chromatic fringe; 3–6 faint ghosts. | [three.js WebGPU lensflare](https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_postprocessing_lensflare.html) · [r3f-ultimate-lens-flare](https://github.com/ektogamat/r3f-ultimate-lens-flare) |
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
