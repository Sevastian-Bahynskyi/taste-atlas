# Scroll, 3D and pointer effects

**Job:** the page's one signature moment: it should explain or reveal something, not just move.

## Ways to do it
**Dzianis, 9 effects** (all are getlayers.ai layers; open them live): https://www.instagram.com/reel/DguzRP6OJqi/
| Way | Live reference | At |
|---|---|---|
| Fluid simulation under the cursor | getlayers.ai/layer/altitude | 0:00 |
| Image trail (a photo every ~90 px of cursor travel) | getlayers.ai/layer/dantora | 0:05 |
| Scroll-driven 3D particles along a path | getlayers.ai/layer/relay | 0:10 |
| 3D carousel on a cylinder ★ | getlayers.ai/layer/stride | 0:16 |
| Image mask reveal (card unmasks as the photo zooms out) ★ | getlayers.ai/layer/northwall | 0:21 |
| Halftone video scrubbed by the cursor | getlayers.ai/layer/stackside | 0:26 |
| Text scramble | getlayers.ai/layer/creative-director | 0:31 |
| Ripple distortion | getlayers.ai/layer/herbier-blanc | 0:36 |
| Hover image preview | getlayers.ai/layer/halden | 0:41 |

**Owner-approved earlier** ("Scroll in depth"): hyperspace poster tunnel, tilted drum, can-label swap, genie pinch list, cursor swarm build, layered zoom-through, block tunnel glide, spline gallery walk, diorama dolly, inside an image tube, sticky grid assemble, scrubbed bento, elastic lag wall, velocity skew stack, waypoint traveller, layout formations, cover flow, stacking cards with depth, expand to full bleed, tilted route map, ghost trails, pinned horizontal ribbon, page-turn book. Rejected: tea-box turn, contour-map camera, frame-sequence vase.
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
<!-- refs:end -->
