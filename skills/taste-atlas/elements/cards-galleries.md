# Cards, galleries and carousels

**Job:** browse a set of things (work, products, photos) and pick one, quickly, on a phone too.

**Owner's verdicts first:** [library block](../library/INDEX.md#cards-galleries) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | Seen in / recipe |
|---|---|
| 3D carousel on a cylinder ★: cards stand on a drum you spin | Dzianis effects 0:16 (getlayers.ai/layer/stride) · demo `r4-tilted-drum` (★) |
| Curved wall of cards ★: a wall bent round you, near at the sides and far in the middle | Outpace Studios (reference, ★ loved 11 Dec) · demo `r4-curved-shop-wall` · recipe `curved-wall.js` |
| Infinite drag wall ★: a floor of pictures that never ends; drag it any way | Phantom (reference, ★ loved 11 Dec) · candidate: Juan Mora Romero's Lab (juanmoraromero.com) |
| Globe / sphere of items ★: every item sits on a globe you can turn | demo `r4-sphere-index` (★ "this is what I was looking for") · candidate: goodgrowth.com |
| Helix of work ★: projects climb a spiral as you scroll | 6G Studio (reference, ★ loved 11 Dec) |
| Projects on a bent arc: cards pass along a wide arc, tilting as they go | candidate: mathiasadolfsson.dev |
| Velocity ribbon ★: a band of cards that leans with your speed | demo `r4-velocity-gallery` ("Love it") · recipe `velocity-ribbon.js` |
| Card deck you throw: flick the top card away and the next is there | demo `r4-throw-stack` · recipe `card-deck.js` |
| Before / after slider: one line you drag between two states | recipe `before-after.js` |
| Demo carousel with a stage: the chosen card plays large, the others wait in a row | recipe `demo-carousel.js` |
| Reorder by drag: lift a card and the others make room | recipe `reorder-list.js` |
| Cover flow, stacking cards with depth, expand to full bleed ★: one card faces you, the rest turn away behind it | demos `r4-cover-flow`, `r4-stacking-cards-depth`, `r4-expand-to-full-bleed` |
| Image mask reveal ★: the card opens like a shutter while its photo zooms out | Dzianis effects 0:21 (getlayers.ai/layer/northwall) |
| Record crate: cards stand one behind the other and tip towards you as you flip through | recipe `forms.js` (`crate`), live in "Show work" on the atlas's page |
| Flight: you move through the middle and the cards come past out of the dark | recipe `forms.js` (`flight`), same place |
| Glass-edged layouts: the frame's rims bend the cards like liquid glass ★ | AlignCanvas (reference, ★ loved 11 Dec, "I want you to be able to build all of it") · one engine, 15 presets: demos `r11-align-flip-trio`, `-glass-gallery`, `-amphitheater`, `-twist-band`, `-flare-duo`, `-side-push`, `-glass-carousel`, `-orb-marquee`, `-marquee`, `-glass-feed`, `-glass-stream`, `-melt-row`, `-crossfire`, `-masonry`, `-tilt-grid` (engine `library/demos/showpieces/_align.js`; a new layout is one `layout(i, E)` function) |

All recipes: [`../techniques/recipes/galleries/`](../techniques/recipes/galleries/README.md) (phone-first, no dependencies, release velocity measured in an 80 ms window).

★ = the owner picked it.

**2 + 1 here:** the third colour on the active card's indicator or its action.

## Native
Horizontal FlatList with `snapToInterval`, Reanimated scroll-linked transforms, `react-native-pager-view` for full-page swipes. A photo opens with a shared element and pinch zoom (`@nandorojo/galeria`, or `Link.AppleZoom` to a detail screen).
- **Wallet stack:** one pass rises, the rest tuck into a pile (Apple Wallet; app demo `n-wallet-stack`, [native block](../native/INDEX.md#cards-galleries)).
- **In apps:** CapWords turns a photo into a cut-out word sticker, ADA 2025 (https://apps.apple.com/us/app/capwords-ai-visual-flashcards/id6738896465) · Partiful invites are themed posters (https://apps.apple.com/us/app/partiful-party-invite-maker/id1662982304).

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Growing scene | [(Not Boring) Habits](https://refero.design/apps/177) shows a yellow forest with a 20 / 60 count. | Reveal trees from a fixed SVG scene. | Seed the scene once and vary the visible count. |
| Weather model | [(Not Boring) Weather](https://refero.design/apps/159) shows rain on a rock above a table with rate and chance. | Drive the illustration from the table data. | Vary one Skia surface with the scrubbed hour. |
| Shareable result | [Loóna](https://refero.design/apps/11) pairs a sleep type with a dawn scene above share targets. | Keep share controls outside the export. | Render the result separately from the share sheet. |
| Lesson shelf | [How We Feel](https://refero.design/apps/14) pairs illustrated squares with title, author and minutes under filters. | Keep captions in the link. | Use a horizontal list and preserve filter selection. |
| Group session | [Headspace](https://refero.design/apps/4) pairs elapsed time with participant avatars and a count. | Read the total as text. | Limit the portrait row and keep the total visible. |

**What ordinary looks like** [Revolut](https://refero.design/apps/74) places spending and exchange tiles in a grid of white cards. Use that when comparing independent values.

## Profile cards

| Way | What you see | Web | App |
|---|---|---|---|
| Portrait palette | [Daze](https://refero.design/apps/246) extends the avatar colours into the page behind the name. | Draw a blurred copy under a scrim. | Cache two background colours and check text contrast. |
| Empty portrait | [The Outsiders](https://refero.design/apps/259) frames a silhouette in a gradient ring above account links. | Use an SVG fallback. | Swap in the avatar inside the same bounds. |
| Overlapping identity | [Ivory](https://refero.design/apps/84) overlaps the avatar and landscape banner beside Following. | Use a negative margin in flow. | Keep the name below the overlap at large sizes. |
| Private preview | [BeReal.](https://refero.design/apps/174) shows two blurred thumbnails marked Add to View. | Serve placeholders before access. | Fetch originals only after access is granted. |
| Support identity | [Revolut](https://refero.design/apps/74) shows tenure and compliments on a compact support card. | Pair each statistic with its label. | Group statistics for reading order. |

**What ordinary looks like** [Granola](https://refero.design/apps/313) uses editable name, role and company rows above the keyboard. Use a form when the profile is private account data.

<!-- refs:start (generated from data/refs.json) -->
## References

- ★ [6G Studio: free-fall avatar and helix of work](../references/qualities/q-space.md#6g-studio-free-fall-avatar-and-helix-of-work): https://6g-studio.com/
- ★ [Outpace Studios: work on a curved wall](../references/qualities/q-space.md#outpace-studios-work-on-a-curved-wall): https://outpacestudios.com/
- ★ [Phantom: an infinite wall of work you drag](../references/qualities/q-space.md#phantom-an-infinite-wall-of-work-you-drag): https://phantom.land/
- ★ [Daiki Fujita: an ice shard that holds the work](../references/qualities/q-glass.md#daiki-fujita-an-ice-shard-that-holds-the-work): https://daikifujita.com/
- (candidate) [Goodgrowth: projects on a globe, a CD spinning at the centre](../references/qualities/q-space.md#goodgrowth-projects-on-a-globe-a-cd-spinning-at-the-centre): https://goodgrowth.com/
- (candidate) [Mathias Adolfsson: projects on a bent arc, a barrel gallery inside](../references/qualities/q-space.md#mathias-adolfsson-projects-on-a-bent-arc-a-barrel-gallery-inside): https://mathiasadolfsson.dev/
- (candidate) [Juan Mora Romero: an endless Lab you drag](../references/qualities/q-space.md#juan-mora-romero-an-endless-lab-you-drag): https://juanmoraromero.com/
- ★ [AlignCanvas: a library of glass-edged galleries and carousels](../references/qualities/q-glass.md#aligncanvas-a-library-of-glass-edged-galleries-and-carousels): https://aligncanvas.com/
- (candidate) [CapWords: a photo becomes a word sticker](../references/qualities/q-real-scene.md#capwords-a-photo-becomes-a-word-sticker): https://apps.apple.com/us/app/capwords-ai-visual-flashcards/id6738896465
- (candidate) [Partiful: the invite is a poster](../references/qualities/q-colourway.md#partiful-the-invite-is-a-poster): https://apps.apple.com/us/app/partiful-party-invite-maker/id1662982304
- [Any Distance · turn a run into a share card](../references/qualities/q-art-direction.md#any-distance--turn-a-run-into-a-share-card): https://apps.apple.com/us/app/any-distance-running-tracker/id1545233932
- [Bears Gratitude · the first screen is a writing prompt](../references/qualities/q-art-direction.md#bears-gratitude--the-first-screen-is-a-writing-prompt): https://apps.apple.com/us/app/bears-gratitude/id6443609622
- [Craft · open a page from inside its parent](../references/qualities/q-continuity.md#craft--open-a-page-from-inside-its-parent): https://apps.apple.com/us/app/craft-notes-docs-tasks/id1487937127
- (candidate) [Maxima Therapy: nothing sits quite straight](../references/qualities/q-one-signature.md#maxima-therapy-nothing-sits-quite-straight): https://maximatherapy.com/
- (candidate) [Floema: the caption stays, the world moves](../references/qualities/q-continuity.md#floema-the-caption-stays-the-world-moves): https://floema.com/
- (candidate) [Squarespace Foundations: a brand book you operate](../references/qualities/q-control-state.md#squarespace-foundations-a-brand-book-you-operate): https://brand.squarespace.com/
- (candidate) [Dropbox Brand: the scroll ends on the menu](../references/qualities/q-space.md#dropbox-brand-the-scroll-ends-on-the-menu): https://brand.dropbox.com/
- (candidate) [Teenage Engineering: a shop window moulded from one sheet](../references/qualities/q-sheet-material.md#teenage-engineering-a-shop-window-moulded-from-one-sheet): https://teenage.engineering/
<!-- refs:end -->
