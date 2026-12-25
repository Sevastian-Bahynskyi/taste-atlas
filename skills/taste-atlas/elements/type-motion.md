# Text and type in motion

**Job:** make words arrive, change or respond in a way that helps reading or carries the brand; never slow the reader.

**Owner's verdicts first:** [library block](../library/INDEX.md#type-motion) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Live |
|---|---|---|
| Text scramble | Letters run through others before the right ones settle | Dzianis effects reel 0:31, https://www.instagram.com/reel/DguzRP6OJqi/ |
| Line mask reveal | Each line rises from behind an edge, one after another | Kopp hero step 9; demo `r4-split-mask-lines` |
| Reading line | Words light up one by one as you scroll past them | demo `r4-scroll-reading-line` |
| Type drum | Lines turn on a drum, and the one facing you is the largest | demo `r4-scroll-drum` |
| Stretch with speed | Letters get wider the faster you scroll, and settle when you stop | demo `r4-velocity-stretch` |
| Words on a path | A sentence travels along a drawn curve | demos `r4-marquee-path`, `r4-curved-loop-drag` |
| Rolling digits | Each figure turns on its own wheel | demo `r4-odometer` |
| Anagram | The same letters change places and make another word | demo `r4-anagram-shuffle` |
| Dust to letters | Hold, and a word gathers out of particles | demo `r4-particle-hold` |
| Letters make room | The letter under the pointer widens and its neighbours give up the space, so the line keeps its length | https://morphiq.prathampatel.design/ (Pressure Text, read) |
| Overprint | Two inks slide over each other and mix where they meet | demo `r4-overprint-letters` |

**A hundred more to copy:** KAWAI DESIGN, free code: https://kawai-text-animation.pages.dev/ (shown in Cindy's reel at 0:13, https://www.instagram.com/reel/DguwH7xo61O/).

**Seen live and approved** ("Type that moves", 9 Dec), besides those above: `r4-scroll-handoff`, `r4-depth-layers`, `r4-rack-focus-frame`, `r4-axis-specimen`, `r4-squash-drop`, `r4-sdf-morph`, `r4-word-ring-ticker`, `r4-marker-notes`, `r4-ring-scroll`. Rejected live: `r4-resize-reflow`, `r4-warp-horizon`, `r4-fold-hinge`, `r4-falling-letters`, `r4-text-wraps-shape`, `r4-long-shadow`, `r4-shatter-mend`, `r4-slice-align`. Running code: [library](../library/INDEX.md#type-motion).

**2 + 1 here:** the third colour on one highlighted word at most.

## Build
Split text with `Intl.Segmenter` or GSAP SplitText (free); animate `transform`/`opacity` only; `aria-label` holds the full string, letters `aria-hidden`. Native: Reanimated per-glyph is costly; animate lines or words, or use Skia text.

**App demo:** `n-stream-reply`, a streaming reply where each word fades up inside one selectable paragraph ([native block](../native/INDEX.md#type-motion)).

## Where it is live on iOS

The screens show type and placement. Treat any timing or movement as a build choice.

| Way | What you see | Web | App |
|---|---|---|---|
| Dimensional digits | [(Not Boring) Weather](https://refero.design/apps/159) fills half the screen with a condensed temperature above a small data table. | Offset text shadows behind live digits. | Overlap duplicate glyphs but expose a single reading. |
| Station bands | [ROVR](https://refero.design/apps/311) crops huge yellow capitals at the edge beside play controls. | Clip the display layer only. | Keep accessible names whole on the play buttons. |
| Count over context | [pushr](https://refero.design/apps/305) puts a heavy black 3 over the blurred previous screen. | Swap a centred digit over a backdrop. | Place one tabular digit above a blur. |
| Bare countdown | [Miles](https://refero.design/apps/207) sets a thin white 2 against black with Cancel below. | Keep Cancel outside the changing text. | Reuse the numeral frame and leave Cancel mounted. |
| Stacked headline | [Revolut](https://refero.design/apps/74) places white capitals over fanned metal coins. | Stagger the coins below a stable heading. | Keep text in flow and move the artwork separately. |
| Lead and list | [mymind](https://refero.design/apps/3) pairs a large serif statement with six small lines beneath. | Use a heading and list. | Reveal lines as a group without moving the action. |

**What ordinary looks like** [Loóna](https://refero.design/apps/11) uses a small label and bold sleep result over an illustration. The words can stay still when size already explains the hierarchy.

<!-- refs:start (generated from data/refs.json) -->
## References

- [The Line: wordmark as the stage](../references/qualities/q-type-object.md#the-line-wordmark-as-the-stage): https://thelinestudio.com/
- [Apple Music: time-synced lyrics](../references/qualities/q-type-object.md#apple-music-time-synced-lyrics): https://www.apple.com/apple-music/
- [Shopify Editions Winter '26: The Renaissance Edition](../references/qualities/q-art-direction.md#shopify-editions-winter-26-the-renaissance-edition): https://www.shopify.com/editions/winter2026
- (candidate) [grug: a caveman voice carries the app](../references/qualities/q-voice.md#grug-a-caveman-voice-carries-the-app): https://apps.apple.com/us/app/grug/id6751649802
- (candidate) [iA Writer: focus mode dims all but one sentence](../references/qualities/q-light-focus.md#ia-writer-focus-mode-dims-all-but-one-sentence): https://apps.apple.com/us/app/ia-writer-focused-writing/id775737172
- (candidate) [Crouton: one step at a time while you cook](../references/qualities/q-control-state.md#crouton-one-step-at-a-time-while-you-cook): https://apps.apple.com/us/app/crouton-recipe-manager/id1461650987
- ★ [Duolingo · a mouth that follows the words](../references/qualities/q-voice.md#duolingo--a-mouth-that-follows-the-words): https://apps.apple.com/us/app/duolingo-learn-languages/id570060128
- [Mela · the recipe stays with the timer](../references/qualities/q-ambient-glance.md#mela--the-recipe-stays-with-the-timer): https://apps.apple.com/us/app/mela-recipe-manager/id1548466041
- [Bear · file a note while writing](../references/qualities/q-type-object.md#bear--file-a-note-while-writing): https://apps.apple.com/us/app/bear-markdown-notes-journal/id1016366447
- [raum. · the price on a receipt](../references/qualities/q-type-object.md#raum--the-price-on-a-receipt): https://apps.apple.com/us/app/raum/id6770083227
- (candidate) [Butter: the sentence is made of the things it names](../references/qualities/q-continuity.md#butter-the-sentence-is-made-of-the-things-it-names): https://www.butter.video/
- (candidate) [Squarespace Foundations: a brand book you operate](../references/qualities/q-control-state.md#squarespace-foundations-a-brand-book-you-operate): https://brand.squarespace.com/
<!-- refs:end -->
