# Building a whole site

From brief to finished page. For one component use [elements](elements/README.md); for a repair use [checks](checks.md). Numbers marked *sample* come from the [sites we measured](sites/teardowns/README.md); budgets are our own targets.

## 1. Pick the level first

Level sets where effort goes. It never lowers craft: a quiet site is judged on type, copy and spacing alone, so it has nowhere to hide.

| | Quiet product site | Distinctive site | Showpiece |
|---|---|---|---|
| Choose when | people arrive with an errand: buy, compare, sign up, look something up | the brand must be remembered and the errand still matters. **Default when unsure** | the visit is the product: launch, portfolio, campaign, culture; or the user says wow, award, crazy |
| Effort goes to | copy, real product imagery, type, states | one idea drawn by hand and carried through every section | one scene or mechanism, its first 5 s and its phone version |
| Peak | the product doing its job in the hero | one scrubbed or dragged moment, 2 to 5 screens | a world or object that changes across the whole page |
| Technical ceiling | CSS, View Transitions, one small SVG or canvas | GSAP, SVG paths, one shader or small canvas | one persistent WebGL canvas, or a very ambitious SVG/2D scene |
| Never | loader, smooth-scroll library, pinned sections | a second signature | a gate before content, sound on by default |
| Length | 5 to 12 screens (*sample 3 to 17*) | 8 to 16 (*sample 7 to 18, one 29*) | 12 to 40 (*sample 15 to 46*) |
| Phone weight, whole page | 1 MB | 2.5 MB | 5 MB, geometry and textures compressed |
| Headline readable | 1.0 s | 1.5 s | 2.5 s, before the scene is ready |
| At rest | 0 animation frames | 0 outside the signature | only while the scene is on screen; DPR ≤ 2 |

**Quiet gone wrong:** three effects because the page felt empty. Remove them, sharpen the headline, enlarge the product. **Showpiece gone timid:** a normal landing page with a canvas behind the headline. If the canvas can be deleted and the page still makes sense, start again at step 3. Two *sample* winners weigh under 2 MB with no video or 3D ([MindMarket, Maxima](sites/teardowns/places-and-organisations.md)): illustration plus one mechanism reaches award level.

## 2. The steps

Keep the outputs of steps 2 to 6 in one short `DESIGN.md` in the project. Each step ends with something you can point at; do not continue without it.

| # | Do | Output | Read |
|---|---|---|---|
| 1 | Name the visitor, the errand, the one action. Collect **ten facts only this subject has**: objects, units, tools, words, hours, places, sizes | errand line + ten facts | the brief, the user's own files |
| 2 | Generate directions. Run `node "<skill>/scripts/directions.mjs" "<subject>" --level <level>`, argue with it, add two of your own from the facts. Kill the weak with the tests | one **idea sentence**: "the site is a … that …" | [concept](sites/concept.md) |
| 3 | Decide what the pictures are made of, before layout (below) | asset list, each with its maker: SVG, shader, 3D, type, user's photo | [assets](techniques/assets.md), [SVG](techniques/svg.md), [scenes](techniques/scenes.md) |
| 4 | Derive type and colour from the idea. Two families at most, two display sizes, one body size; ground, ink, main, at most one accent, in OKLCH | tokens + a specimen screenshot with the real headline | [concept: derive everything](sites/concept.md#from-idea-to-every-decision), [styles](styles.md) |
| 5 | Score the page: beats, screens each, ground, what moves, where it rests | filled storyboard, desktop and phone columns | [storyboard](sites/storyboard.md), [page types](sites/page-types.md) |
| 6 | Copy the base and set the tokens. Change its proportions, not only its colours | running page with real copy, no effects, readable with JS off | [kit](kit/README.md) |
| 7 | **Build the signature alone** on an empty page with real content | a frame strip that is good at every frame, at 1440 and 390 | [choreography](techniques/choreography.md), [scroll and pointer](elements/scroll-and-pointer-effects.md) |
| 8 | Build the rest around it, quiet and exact, in reading order | complete page, every state and link | [elements](elements/README.md) |
| 9 | Polish loop (below), at least three rounds | contact sheets, a list of what changed each round | [checks](checks.md) |
| 10 | Finish: metadata, focus, reduced motion, 404, share image, speed | passed checklist | [finish](sites/finish.md), [mobile web](mobile/mobile-web.md) |

If the direction is the user's to choose, stop after step 2 with the idea sentences, a recommendation and one tradeoff each. If they delegated it, choose and go on.

**Why the signature comes before the page.** It is the only part that can fail completely, and it decides the ground, the palette and the scroll length of everything near it. Pages built first and "enhanced" later get an effect glued on top.

## 3. What the hero is made of

Pick the first row you can do *really well* with what exists. A lower row done perfectly beats a higher one done roughly.

| You have | Make | Watch |
|---|---|---|
| the product's real screens | the live interface, cropped to one part, running on specific data | shrinking a full screenshot to unreadable |
| the user's own photographs or film | one picture very large, one drawing rule over all of them (duotone, line, halftone) | mixing unrelated styles |
| an object with simple geometry | a 3D scene with honest materials and one light setup | bare primitives, floating shapes |
| a process, route, sound or data set | a drawn line, a chart that is the layout, an instrument | decorative data with no labels |
| only words and an attitude | type at 13 to 24 vw, set like an object, plus one drawn thing | centring a sentence on a gradient |

Never fill a gap with stock-looking people, abstract blobs or grey boxes. If the hero needs an asset nobody can make, change the idea.

## 4. Proving the signature

Pass all six before building anything else:

1. **Still:** any single frame at 0, 25, 50, 75 and 100 % would work as a poster.
2. **Slow and fast:** it reads at one wheel notch and at a flick; scrubbing back is clean.
3. **Job:** finish the sentence "after this, the visitor knows that …".
4. **Phone:** the finger version exists and is not a cropped desktop.
5. **Off:** with reduced motion the final state is designed, not merely unanimated.
6. **Cost:** at 390 px with 4× CPU throttle it holds the level's budget.

Three rounds without passing the first test means the mechanism is wrong for the material. Change the mechanism, keep the idea.

## 5. The polish loop

Capture, answer in writing, fix the worst thing, repeat. Fix one level at a time: structure, then type, then motion. Never polish a section you may delete.

```sh
node "<skill>/scripts/verify.mjs" story page.html      # whole scroll as one contact sheet per viewport
node "<skill>/scripts/verify.mjs" strip page.html --sel .signature --do scroll
node "<skill>/scripts/verify.mjs" audit page.html      # invisible text, contrast, targets, look-alike patterns
```

| Look at | Ask |
|---|---|
| Contact sheet, at thumbnail size | Can I tell the sections apart by silhouette? Where do two neighbours have the same ground and the same layout? Which frame would someone post? Is that frame in the first two thirds? Any stretch of more than 1.5 screens where nothing new is said? |
| First screen, 5 seconds | What is it, for whom, what can I do? Cover the logo: could it be a competitor? What is the biggest thing, and is it the most important? |
| Type, at 100 % | Is anything between display and body that could go? Do lines break where a person would pause? Any single word on a last line, any headline over three lines, any measure over 75 characters? |
| Colour | Squint: is there one brightest thing per screen, and is it the right one? Does the accent appear anywhere that is not a decision? |
| Motion strip | Is something always arriving? Remove a third. Do things leave faster than they came? Does text ever move while it must be read? |
| Phone, thumb over the lower third | Is each screen composed, or just stacked? Is the peak still the peak? Clipped words, covered buttons? |
| Copy, read aloud | Is there one sentence a competitor could not say? Delete every sentence that survives being negated ("we don't craft slow, ugly experiences"). |
| As a hostile art director | Which part looks like a template? Rebuild that part, not its colours. |

Stop when a full round changes nothing at thumbnail size. Then compare against the bar in [awards](sites/awards.md#what-separates-a-7-from-a-9).

## 6. What the finished builds taught

Learned while making [four builds](builds/README.md) and the Atlas's own site. Each one cost a round of work.

- **Write one measured data file first** and draw the model, the diagram, the chart and the price list from it. They can then never disagree.
- **Ask what else it looks like** at 300 px wide. Backlit salt with branching red veins was raw meat. The cure was in the material, not in the brightness.
- **The product demonstrates itself before the first claim**: a planner already holding a plan, a lantern that switches the daylight off.
- **Paint the first frame before the script** and make it the opening's first beat. First paint fell from 1.4 s to 0.1 s on slow 4G, and the wait became the idea.
- **Film the opening.** Stills hid a flash and a two second stall.
- **Neighbouring sections need different silhouettes**, not just different content. Four 3D walls of tiles in a row read as one long section.
- **If the copy promises an action, show it.** "It swallows every default" needs something being swallowed.
- **Words over a moving picture** leave before the light arrives, or stand on a plate.
- **Emulating a phone is not testing on one.** This site passed every phone-sized check and was then closed by a real iPhone for using too much memory: [what to measure](mobile/mobile-web.md#memory-the-page-ios-closes).
- **Cut hard from spectacle to the ordinary task.** Booking, basket and price are plain pages in the same type and colour.

## 7. Pages behind this one

[Concept](sites/concept.md) · [Storyboard](sites/storyboard.md) · [What winners do, measured](sites/awards.md) · [Teardowns](sites/teardowns/README.md) · [Page types](sites/page-types.md) · [Finish](sites/finish.md) · [Kit](kit/README.md) · [SVG](techniques/svg.md) · [Scenes](techniques/scenes.md) · [Choreography](techniques/choreography.md) · [Mobile web](mobile/mobile-web.md) · [References](references/index.md)
