# Something special, by what you have to show

Every id below runs. ★ = people who saw many of these picked it as a favourite. Look at the content first (what is it, how many, what should someone feel or understand), then choose. The best choice is often a piece whose movement already means something here: labels on a turning can for flavours, a pinned map for a route, a book for recipes.

```
node <skill>/scripts/take.mjs r4-sphere-index src/pieces      copies it with everything it needs and prints how to mount it
python3 -m http.server -d <skill> 8000                        then open library/view.html?id=r4-sphere-index&size=fill
                                                              or techniques/recipes/gallery.html (scenes, drawings, shaders)
```

Most library pieces take three useful options: `pictures: ["a.jpg", …]` puts your own pictures in, `track: section` lets the page's scroll drive a scrolling piece through a tall section (`height: 400vh`, the piece sticky inside it), and it draws itself as large as its box.

**A taken piece is a start, not the result.** Change its words, type, colours, light and speed; give it more detail for the size you show it at; tie it to the content (names, prices, what happens when you press one). Better still, ask what this movement would be *in this subject*: a drum of cards is a spice rack, a rail of coats, a tram's destination blind. Combine two: spin a collection, then open the chosen one to the full screen with a transition.

## A collection: products, projects, dishes, people

| How many, and the feeling | Pieces |
|---|---|
| **3 to 8**, each one matters | ★ `r4-barrel-marquee` a filmstrip on the inside of a barrel · ★ `r4-cover-flow` covers with a mirror floor · ★ `r4-tilted-drum` cards on a turning drum · ★ `r4-pinned-horizontal-ribbon` a row that leans as it passes · ★ `r4-throw-stack` a pile you throw · ★ `r11-align-flip-trio` three cards that turn over · `r4-deck-unfold` a hand of prints · `r4-cloth-posters` hanging cloth |
| **one shape, many versions**: flavours, colours, sizes | ★ `r4-can-label-swap` the label changes behind the can's back · `r4-tin-turntable` · or your own model with the same trick |
| **8 to 24**, to browse with pleasure | ★ `r4-sphere-index` a sphere of plates, the nearest one names itself · ★ `r10-spiral-gallery` things on a spiral round the headline · ★ `r11-align-amphitheater` rows curving round you · ★ `r4-clothesline-prints` prints on a line · ★ `r4-spline-gallery-walk` a walk between hanging pictures · ★ `r4-hyperspace-poster-tunnel` a tunnel of posters · ★ `r11-align-masonry` · ★ `r4-layout-formations` thrown, then a grid, then a fan |
| **20 and more**, a wall of everything | ★ `r4-curved-shop-wall`, for real pictures `curved-wall` · ★ `r11-align-tilt-grid` an endless wall edged in glass · ★ `r11-align-crossfire` lanes crossing in depth · ★ `r4-elastic-lag-wall` columns that trail your scroll · ★ `r4-inside-image-tube` inside a tube of pictures |
| **edges like thick glass** (one family, all with your pictures) | ★ `r11-align-glass-gallery` · `-glass-carousel` · `-glass-stream` · `-glass-feed` · `-melt-row` · `-side-push` · `-orb-marquee` · `-flare-duo` · `-twist-band` · `-marquee` |
| **screens and projects, wide** | ★ `r10-bend-arc` frames on a drum, thrown with weight · ★ `r4-velocity-gallery` / `velocity-ribbon` pictures that smear with speed and land sharp |

**Let people put it together:** a room they furnish, a box they fill, a table they lay. Render the empty set and every thing as a layer with its own shadow (`layers` in [the Blender studio](techniques/assets.md#a-model-of-your-own)); a press puts it in or takes it out, and the price follows. [Fernway](builds/fernway/README.md) does this with six plants in an office.

A display is there to choose from: each item needs its name, its price or fact, and a way in. Put a plain list or grid one press away when people need to compare.

## One object

- Turn it, open it, look inside: `product-turntable` (a scene with chapters) · `exploded` (parts along an axis) · `r4-xray-blueprint` (the drawing of its insides under your pointer) · ★ `r10-ice-shard` (frozen in ice, hold to thaw) · ★ `r4-expand-to-full-bleed` (from card to full screen) · ★ `r4-waypoint-traveller` (one object handed from section to section) · ★ `r4-diorama-dolly` (four camera shots of a still life)
- **Your own model is usually the best thing on the page.** Build it with [scenes](techniques/scenes.md) or in [the Blender studio](techniques/assets.md#a-model-of-your-own): the real shape, label, seams and contents, baked light, its ingredients around it. Let people turn it, press it, pour it, put it in the basket.

## A place, a landscape, an hour

`ridge-flight` over a lake to a summit · `lido` under and over water · `colour-house` rooms in real light · ★ `r4-layered-zoom-through` through layers of hills · ★ `r4-block-tunnel-glide` low over a pale city · `day-lake` a lake that knows the time · `paper-dive` down through cut paper · `r4-clay-diorama` a model with walking shadows · `r4-papercut-ridges` · `r4-room-scan` a room found by laser · `r4-rack-focus`, `r4-rack-focus-scroll` focus pulled from far to near · `daylight-year`

## How it works, how it is made, a journey

`acorn-to-chair` one thing becomes another · `three-colour-press` stations that each add something · `brew-cutaway` a machine cut open · `r4-gear-train` gears that mesh · ★ `r4-tilted-route-map`, `route-map` a route drawn as you go · ★ `r4-stacking-cards-depth`, `card-deck` steps as cards · ★ `r4-page-turn-book` a book that turns itself · `r4-stepper-draw` · `before-after`, `r4-quality-meter` a change you control

## Words that are the picture

★ `r4-ghost-trails-type` · `r4-glass-rod-type` a glass rod over letters · `r4-ring-scroll`, `r4-word-ring-ticker` type on a ring · `r4-particle-hold` grains that become a word · `r4-sdf-morph`, `r4-anagram-shuffle` one word becomes another · `r4-velocity-stretch` · `r4-scroll-handoff` · `r4-scroll-reading-line` · `r4-overprint-letters` · `r4-marquee-path` · `r4-squash-drop` · `r4-depth-layers` · `plaster-relief` your words cast in plaster · `engraving`

## Photographs and films

- **Shaders on a picture:** halftone, print, glass, water, thermal, dither ([which suits what](techniques/README.md)); a filter needs the kind of picture it was made for.
- **One picture into the next:** 25 transitions, `tr-book-flip`, `tr-paper-tear`, `tr-ink-bleed`, `tr-watercolor-dissolve`, `tr-reeded-glass`, `tr-slit-scan`, `tr-cross-zoom` and more. Scrub them with the scroll or play them on a press.
- ★ `r4-scrubbed-bento` a grid that rearranges with the scroll · ★ `r4-sticky-grid-assemble` tiles that fly together · `r4-ink-bleed-article`

## To play with

`r4-sticker-peel-glsl` · `r4-jelly-slab` · `r4-lanyard-tag` · `r4-bead-curtain` · `r4-slingshot-gong` · `r4-coin-flick` · `r4-peg-field` · `r4-broom-letters` · `r4-node-cables` · `heron` (a bird that notices you) · `sealed-letter` for a confirmation

A toy is best when it does the page's job: peel the sticker to get the code, ring the gong to book.

## Backgrounds and light

`grain-silk`, `grain-mesh`, `grain-light` are the gradients that look expensive ([why](gradients.md)) · `caustics`, `paper-water` · `sc-marble`, `sc-satin` · `paper-god-rays`, `light-leak`, `anamorphic-flare` · `smoke`, `ink-in-water` · `topographic`, `moire`, `voronoi-cells`. Better behind something than instead of something.

## Small things people touch all day

`r4-btn-hold-fill` · `r4-btn-slide-confirm` · `r4-btn-spinner-check` · `r4-btn-heart-pop` · `r4-btn-grow-screen` · `r4-morph-surface` button to input to menu · `r4-shared-expand` a picture opens to the page · `r4-flip-grid-list` · `r4-odometer` · `r4-gauss-dock` · `r4-cmdk-grow` · `r4-stretchy-tabs` · `icon-morph`. More ways for every part: [elements](elements/README.md).

## Nothing fits

Good: make one nobody has. Name the real thing whose behaviour you want (how a slat blind closes, how oil finds water, how a tailor's rail slides), then build that behaviour: [3D scenes](techniques/scenes.md), [SVG](techniques/svg.md), [shaders](techniques/README.md), [physics and effect libraries](techniques/libraries.md) (mind the licences: install React Bits, Aceternity and the like from their own source, don't paste).

Study how the best did it, live: [an infinite wall](https://phantom.land/) · [a helix of work](https://6g-studio.com/) · [a curved wall](https://outpacestudios.com/) · [an ice shard](https://daikifujita.com/) · [a globe of projects](https://goodgrowth.com/) · [draw to begin](https://why.zero.university/) · [a cork coaster sold like a rocket](https://oryzo.ai/) · [a painted helmet](https://landonorris.com/) · [drive through a portfolio](https://bruno-simon.com/) · [all of them by quality](references/index.md).

## Putting it in the page

- Place it where it helps someone want, understand or choose. Text that must be read stays readable over it, real text in the page, not in the canvas.
- Works with mouse, thumb and keys. A sideways drag leaves vertical scrolling alone (`touch-action: pan-y`).
- Show a still first, start the scene when it comes near, stop it when it leaves. Several scenes on a page are fine if only one or two are alive at a time; browsers drop old WebGL contexts, and phones have little memory: there, keep the best one and show stills of the others.
- Reduced motion gets a composed still or a plain version that still does the job.
