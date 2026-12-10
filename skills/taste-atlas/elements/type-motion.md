# Text and type in motion

**Job:** make words arrive, change or respond in a way that helps reading or carries the brand; never slow the reader.

## Ways to do it
- **KAWAI DESIGN, 100 text animations** (free, Copy Code): https://kawai-text-animation.pages.dev/ (shown in Cindy's reel at 0:13, https://www.instagram.com/reel/DguwH7xo61O/). The first nine: fade in, typewriter, shuffle, slide up, scale in, blur in, glow in, bouncy letters, flip in.
- **Text scramble** (Dzianis effects reel 0:31, https://www.instagram.com/reel/DguzRP6OJqi/).
- **Line mask reveal** after a preloader (Kopp hero step 9).
- **Owner-approved earlier** ("Type that moves" page): split-mask lines, scroll reading line, scroll drum, velocity stretch, marquee on a path, curved loop drag, depth layers, rack-focus, odometer, anagram shuffle, particle hold, overprint, variable-axis specimen, squash drop, SDF morph, word ring ticker, marker notes, ring scroll. Rejected: resize reflow, warp horizon, fold hinge, falling letters, text wraps shape, long shadow, shatter, slice align.

**2 + 1 here:** the third colour on one highlighted word at most.

## Build
Split text with `Intl.Segmenter` or GSAP SplitText (free); animate `transform`/`opacity` only; `aria-label` holds the full string, letters `aria-hidden`. Native: Reanimated per-glyph is costly; animate lines or words, or use Skia text.

<!-- refs:start (generated from data/refs.json) -->
## References

- [The Line: wordmark as the stage](../references/qualities/q-type-object.md#the-line-wordmark-as-the-stage): https://thelinestudio.com/
- [Apple Music: time-synced lyrics](../references/qualities/q-type-object.md#apple-music-time-synced-lyrics): https://www.apple.com/apple-music/
- [Shopify Editions Winter '26: The Renaissance Edition](../references/qualities/q-art-direction.md#shopify-editions-winter-26-the-renaissance-edition): https://www.shopify.com/editions/winter2026
<!-- refs:end -->
