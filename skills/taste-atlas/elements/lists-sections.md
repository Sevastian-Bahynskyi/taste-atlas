# Lists of services, projects, features

**Job:** let people scan many items quickly and open the one they want; it's where most templates look identical.

**Owner's verdicts first:** [library block](../library/INDEX.md#lists-sections) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
Reel https://www.instagram.com/reel/DgdzEbsIdqC/ (Kopp)
| Way | Example site | At |
|---|---|---|
| Rows unfold on scroll ★: each row opens to full height as it reaches the middle, and closes behind you | Graphic Hunters | 0:06 |
| Diagonal entry, rows scale in, images react to cursor ★: rows arrive on a slant and grow, their pictures lean towards the pointer | Graal | 0:13 |
| Rows expand sideways, oversized numbers ★: the row you point at stretches across the screen beside a huge numeral | Vuban | 0:21 |
| Rows stack over each other: every row slides over the last one and leaves a strip of it showing | OH Architecture | 0:28 |
| Rows expand with parallax images: an opened row shows a picture that moves slower than the page | DHK Architect | 0:33 |
| Hover turns the row dark and shows an image: the row flips to the dark colour and its picture appears in it | United Careers | 0:41 |
| Small shift + a button appears on hover: the name steps aside and makes room for one button | Calada | 0:47 |
| Image follows the cursor: a picture of the row under your pointer travels with it | Paris by Emily | 0:54 |
| Collapsed rows open on hover: thin rows, and the one you touch opens | Estrella Studio | 1:00 |
| Hover enlarges the images: small pictures at the edge of each row grow when you point at them | Grifflan | 1:06 |

**Also:** bento grid (only when sizes mean something), sticky-stacking cards, horizontal pinned ribbon, accordion with real content, comparison table, a timeline. Approved gallery recipes: [`../techniques/recipes/galleries/`](../techniques/recipes/galleries/README.md).

★ = the owner picked it.

**2 + 1 here:** the third colour on the hovered or open row, or on its arrow.

## Build
Rows = semantic list of links; the effect sits on `:hover`/`:focus-visible` (and a tap state on phones). Scroll unfold: `animation-timeline: view()` with a `@supports` fallback. Cursor image: one absolutely positioned image, lerped with rAF only while hovering.

## Native
FlashList 2 for feeds, Legend List for chat; a pressable row with `Link.Preview` and `Link.Menu`; expand with Reanimated layout transitions; images via expo-image. Grouped, inset sections for settings, not a card per row.

| Way (app) | What happens | Seen in |
|---|---|---|
| Swipe with a commit point | The action grows from the edge; past the line it fills the row with a tick, release and the gap closes, Undo offered | Apple Mail; app demo `n-swipe-actions` ([native block](../native/INDEX.md#lists-sections)) |
| Drag to insert | Drag the add button into the list; a gap opens where the item will land | Things 3 Magic Plus (https://apps.apple.com/us/app/things-3/id904237743) |
| Day as a timeline | Tasks and calendar on one drag-and-drop line | Structured, ADA 2026 finalist (https://apps.apple.com/us/app/structured-daily-planner-todo/id1499198946) |

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Sentence row | [How We Feel](https://refero.design/apps/14) pairs a feeling in its own colour with a timestamp and collage. | Emphasise the word inside a sentence. | Nest Text spans and read the row as one phrase. |
| Day album | [Any Distance](https://refero.design/apps/19) groups route photos and distances under Today and Yesterday. | Use headings and legible photo captions. | Use SectionList with an ImageBackground and scrim. |
| Reveal actions | [Telegram](https://refero.design/apps/46) shows Mute, Delete and Archive behind a half-swiped row. | Provide the actions through a menu. | Reveal actions with a pan and duplicate them as accessibility actions. |
| Bookends | [Sunlitt](https://refero.design/apps/113) puts sunrise and sunset above the day's other events. | Lead a definition list with a pair of times. | Use a two-column section header that can stack. |
| Next phase | [Moonlitt](https://refero.design/apps/221) puts the next phase and date above illumination, distance and moon times. | Lead with the next change. | Derive header and rows from the same observation. |

**What ordinary looks like** [Crouton](https://refero.design/apps/120) uses grouped rows with switches, footnotes and detail links in Settings. Keep those conventions where they tell the whole story.

## Settings rows

| Way | What you see | Web | App |
|---|---|---|---|
| Icon catalogue | [Bear](https://refero.design/apps/43) labels each variation of the same bear with colour and designer. | Render labelled radio thumbnails. | Use a three-column grid with selected state. |
| Live specimen | [Ivory](https://refero.design/apps/84) shows a post above contrast choices and accent swatches. | Apply CSS variables to one example. | Render a real row in the chosen theme. |
| Mixer | [Loóna](https://refero.design/apps/11) separates voice, music and effects under grouped switches. | Label each range by channel. | Bind each slider to its own volume. |
| Classify in place | [Opal](https://refero.design/apps/76) puts a category menu beside every app in a searchable list. | Use a select per row. | Keep the menu anchored to the row and preserve filters. |
| Paid state | [Crouton](https://refero.design/apps/120) shows the active plan and three included features. | Replace the offer with entitlement details. | Read the current entitlement before showing a purchase button. |

**What ordinary looks like** [Headspace](https://refero.design/apps/4) uses nine hairline-separated rows with chevrons. Add a current value only if it saves a visit.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Things 3: the Magic Plus button](../references/qualities/q-control-state.md#things-3-the-magic-plus-button): https://culturedcode.com/things/
- (candidate) [Structured: the day as one timeline](../references/qualities/q-continuity.md#structured-the-day-as-one-timeline): https://apps.apple.com/us/app/structured-daily-planner-todo/id1499198946
- (candidate) [Crouton: one step at a time while you cook](../references/qualities/q-control-state.md#crouton-one-step-at-a-time-while-you-cook): https://apps.apple.com/us/app/crouton-recipe-manager/id1461650987
- ★ [Callie · a letter that curls under your finger](../references/qualities/q-sheet-material.md#callie--a-letter-that-curls-under-your-finger): https://apps.apple.com/us/app/callie-food-self-care-pet/id6480029953
- [Copilot Money · spending as an inbox](../references/qualities/q-control-state.md#copilot-money--spending-as-an-inbox): https://apps.apple.com/us/app/copilot-track-budget-money/id1447330651
- ★ [Headspace · a short list for this hour](../references/qualities/q-art-direction.md#headspace--a-short-list-for-this-hour): https://apps.apple.com/us/app/headspace-sleep-meditation/id493145008
- [Transit · read the next departure by row](../references/qualities/q-control-state.md#transit--read-the-next-departure-by-row): https://apps.apple.com/us/app/transit-subway-bus-times/id498151501
- (candidate) [Linear: claim in white, consequence in grey](../references/qualities/q-voice.md#linear-claim-in-white-consequence-in-grey): https://linear.app/
- (candidate) [Stripe: everything readable in the first second](../references/qualities/q-voice.md#stripe-everything-readable-in-the-first-second): https://stripe.com/
<!-- refs:end -->
