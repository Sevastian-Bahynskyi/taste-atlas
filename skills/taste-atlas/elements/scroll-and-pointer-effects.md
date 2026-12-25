# Scroll, 3D and pointer effects

**Job:** the page's one signature moment: it should explain or reveal something, not just move.

**Owner's verdicts first:** [library block](../library/INDEX.md#scroll-and-pointer-effects) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
**Dzianis, 9 effects** (all are getlayers.ai layers; open them live): https://www.instagram.com/reel/DguzRP6OJqi/
| Way | Live reference | At |
|---|---|---|
| Fluid simulation under the cursor: colour swirls behind the pointer like ink in water | getlayers.ai/layer/altitude | 0:00 |
| Image trail: a photo drops every 90 px or so of pointer travel | getlayers.ai/layer/dantora | 0:05 |
| Scroll-driven 3D particles along a path: thousands of points fly along a line as you scroll | getlayers.ai/layer/relay | 0:10 |
| 3D carousel on a cylinder ★: pictures stand on a drum that turns with the scroll | getlayers.ai/layer/stride | 0:16 |
| Image mask reveal ★: the card opens like a shutter while its photo zooms out | getlayers.ai/layer/northwall | 0:21 |
| Halftone video scrubbed by the cursor: a film made of dots, and your pointer moves its time | getlayers.ai/layer/stackside | 0:26 |
| Text scramble: letters run through others before the right ones settle | getlayers.ai/layer/creative-director | 0:31 |
| Ripple distortion: the picture bends in rings where you touch it | getlayers.ai/layer/herbier-blanc | 0:36 |
| Hover image preview: point at a name and its picture appears beside it | getlayers.ai/layer/halden | 0:41 |

**Owner-approved ("Scroll in depth", every one ★ loved on 11 Dec, seen live):** `r4-page-tilt-plane` (the page leans back into a plane: the 3D fly-through), `r4-hyperspace-poster-tunnel`, `r4-tilted-drum`, `r4-genie-pinch-list`, `r4-cursor-swarm-build`, `r4-can-label-swap`, `r4-layered-zoom-through`, `r4-block-tunnel-glide`, `r4-spline-gallery-walk`, `r4-diorama-dolly`, `r4-inside-image-tube`, `r4-sticky-grid-assemble`, `r4-scrubbed-bento`, `r4-elastic-lag-wall`, `r4-velocity-skew-stack`, `r4-waypoint-traveller`, `r4-layout-formations`, `r4-cover-flow`, `r4-stacking-cards-depth`, `r4-expand-to-full-bleed`, `r4-tilted-route-map`, `r4-ghost-trails-type`, `r4-pinned-horizontal-ribbon`, `r4-page-turn-book`. Rejected live: `r4-tea-box-turn`, `r4-contour-map-camera`, `r4-frame-sequence-vase`. All in the [library](../library/INDEX.md#scroll-and-pointer-effects), running code included.
**Owner's note on physics toys** ("Things with weight"): "Most of them are useless": a toy without a job fails.

★ = the owner picked it.

**2 + 1 here:** the effect carries the two main colours; the third marks what the effect points at.

## Build
Scroll: CSS scroll-driven animations first; Motion `useScroll` or GSAP ScrollTrigger when it needs pinning. 3D: CSS 3D transforms for carousels and cylinders; three.js/React Three Fiber only for a real scene. Pointer: one rAF loop that runs only while the pointer moves. Approved recipes: [`../techniques/catalog.md`](../techniques/catalog.md).

## Native
Reanimated scroll handlers + Skia for shaders; keep it to one screen.

<!-- refs:start (generated from data/refs.json) -->
## References

- [ERA Residence: editorial real-estate story](../references/qualities/q-art-direction.md#era-residence-editorial-real-estate-story): https://www.era-residence.com/
- [Oryzo AI: a cork coaster sold like a launch](../references/qualities/q-scroll-playhead.md#oryzo-ai-a-cork-coaster-sold-like-a-launch): https://oryzo.ai/
- [Apple AirPods Pro 3 page](../references/qualities/q-scroll-playhead.md#apple-airpods-pro-3-page): https://www.apple.com/airpods-pro/
- [Meridian Calibre 01: a watch taken apart by the scroll](../references/qualities/q-scroll-playhead.md#meridian-calibre-01-a-watch-taken-apart-by-the-scroll): https://meridian-mu-brown.vercel.app/
- [Getty: Tracing Art, a painting's life on a timeline](../references/qualities/q-scroll-playhead.md#getty-tracing-art-a-paintings-life-on-a-timeline): https://www.getty.edu/tracingart/
- [Anime.js: a mechanical engine as the homepage](../references/qualities/q-real-scene.md#animejs-a-mechanical-engine-as-the-homepage): https://animejs.com/
- (candidate) [ITom Dev: a hand-drawn corridor of doors](../references/qualities/q-real-scene.md#itom-dev-a-hand-drawn-corridor-of-doors): https://itomdev.com/
- (candidate) [MindMarket: a ribbon you pull through the page](../references/qualities/q-scroll-playhead.md#mindmarket-a-ribbon-you-pull-through-the-page): https://mindmarket.com/
- (candidate) [Maxima Therapy: nothing sits quite straight](../references/qualities/q-one-signature.md#maxima-therapy-nothing-sits-quite-straight): https://maximatherapy.com/
- (candidate) [Floema: the caption stays, the world moves](../references/qualities/q-continuity.md#floema-the-caption-stays-the-world-moves): https://floema.com/
- (candidate) [Aardvark Book Club: go inside the box](../references/qualities/q-real-scene.md#aardvark-book-club-go-inside-the-box): https://www.aardvarkbookclub.com/
- (candidate) [Moto: light passing over one piece of metal](../references/qualities/q-light-focus.md#moto-light-passing-over-one-piece-of-metal): https://www.moto-card.com/
- (candidate) [Seasats: every product has its own hour of the day](../references/qualities/q-colourway.md#seasats-every-product-has-its-own-hour-of-the-day): https://www.seasats.com/
- (candidate) [Lightweight: a wheel inspected on a bench](../references/qualities/q-real-scene.md#lightweight-a-wheel-inspected-on-a-bench): https://lightweight.info/en
- (candidate) [Sleep Well Creative: argument, then picture](../references/qualities/q-art-direction.md#sleep-well-creative-argument-then-picture): https://sleep-well-creatives.com/
- (candidate) [The Watch: an object between layers of type](../references/qualities/q-type-object.md#the-watch-an-object-between-layers-of-type): https://thewatch.60fps.fr/
<!-- refs:end -->
