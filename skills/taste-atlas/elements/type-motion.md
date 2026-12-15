# Text and type in motion

**Job:** make words arrive, change or respond in a way that helps reading or carries the brand; never slow the reader.

**Owner's verdicts first:** [library block](../library/INDEX.md#type-motion) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
- **KAWAI DESIGN, 100 text animations** (free, Copy Code): https://kawai-text-animation.pages.dev/ (shown in Cindy's reel at 0:13, https://www.instagram.com/reel/DguwH7xo61O/). The first nine: fade in, typewriter, shuffle, slide up, scale in, blur in, glow in, bouncy letters, flip in.
- **Text scramble** (Dzianis effects reel 0:31, https://www.instagram.com/reel/DguzRP6OJqi/).
- **Line mask reveal** after a preloader (Kopp hero step 9).
- **Owner-approved** ("Type that moves", 9 Dec, seen live): `r4-split-mask-lines`, `r4-scroll-reading-line`, `r4-scroll-drum`, `r4-scroll-handoff`, `r4-velocity-stretch`, `r4-marquee-path`, `r4-curved-loop-drag`, `r4-depth-layers`, `r4-rack-focus-frame`, `r4-odometer`, `r4-anagram-shuffle`, `r4-particle-hold`, `r4-overprint-letters`, `r4-axis-specimen`, `r4-squash-drop`, `r4-sdf-morph`, `r4-word-ring-ticker`, `r4-marker-notes`, `r4-ring-scroll`. Rejected live: `r4-resize-reflow`, `r4-warp-horizon`, `r4-fold-hinge`, `r4-falling-letters`, `r4-text-wraps-shape`, `r4-long-shadow`, `r4-shatter-mend`, `r4-slice-align`. Running code: [library](../library/INDEX.md#type-motion).

**2 + 1 here:** the third colour on one highlighted word at most.

## Build
Split text with `Intl.Segmenter` or GSAP SplitText (free); animate `transform`/`opacity` only; `aria-label` holds the full string, letters `aria-hidden`. Native: Reanimated per-glyph is costly; animate lines or words, or use Skia text.

**App demo:** `n-stream-reply`, a streaming reply where each word fades up inside one selectable paragraph ([native block](../native/INDEX.md#type-motion)).

<!-- refs:start (generated from data/refs.json) -->
## References

- [The Line: wordmark as the stage](../references/qualities/q-type-object.md#the-line-wordmark-as-the-stage): https://thelinestudio.com/
- [Apple Music: time-synced lyrics](../references/qualities/q-type-object.md#apple-music-time-synced-lyrics): https://www.apple.com/apple-music/
- [Shopify Editions Winter '26: The Renaissance Edition](../references/qualities/q-art-direction.md#shopify-editions-winter-26-the-renaissance-edition): https://www.shopify.com/editions/winter2026
- (candidate) [grug: a caveman voice carries the app](../references/qualities/q-voice.md#grug-a-caveman-voice-carries-the-app): https://apps.apple.com/us/app/grug/id6751649802
- (candidate) [iA Writer: focus mode dims all but one sentence](../references/qualities/q-light-focus.md#ia-writer-focus-mode-dims-all-but-one-sentence): https://apps.apple.com/us/app/ia-writer-focused-writing/id775737172
- (candidate) [Crouton: one step at a time while you cook](../references/qualities/q-control-state.md#crouton-one-step-at-a-time-while-you-cook): https://apps.apple.com/us/app/crouton-recipe-manager/id1461650987
- (candidate) [Duolingo · a mouth that follows the words](../references/qualities/q-voice.md#duolingo--a-mouth-that-follows-the-words): https://apps.apple.com/us/app/duolingo-learn-languages/id570060128
- (candidate) [Mela · the recipe stays with the timer](../references/qualities/q-ambient-glance.md#mela--the-recipe-stays-with-the-timer): https://apps.apple.com/us/app/mela-recipe-manager/id1548466041
- (candidate) [Bear · file a note while writing](../references/qualities/q-type-object.md#bear--file-a-note-while-writing): https://apps.apple.com/us/app/bear-markdown-notes-journal/id1016366447
- (candidate) [raum. · the price on a receipt](../references/qualities/q-type-object.md#raum--the-price-on-a-receipt): https://apps.apple.com/us/app/raum/id6770083227
<!-- refs:end -->
