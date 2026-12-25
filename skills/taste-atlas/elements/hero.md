# Hero (first screen)

**Job:** say what this is and why it matters in one look, and set the page's one signature.

**Owner's verdicts first:** [library block](../library/INDEX.md#hero) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
**Openings**: reel https://www.instagram.com/reel/DggL9gwqxbW/ (Kopp)
| Way | At |
|---|---|
| Animated logo reveal: letters slide in, the logo lifts to reveal the site | 0:05 |
| Minimal hero reveal ★: quick logo beat, a swipe, the hero fades in | 0:15 |
| Bold typography reveal: logo fills, loader slides up, huge type | 0:22 |
| Shrinking hero: the whole hero scales down as you scroll | 0:28 |
| Expanding frame: a small frame grows into the full hero | 0:33 |
| Video inside an abstract shape: a film plays inside a cut-out form instead of a rectangle | 0:40 |
| Circular reveal + subtle text animation: the first picture opens as a circle, then the words rise a little | 0:46 |

**Unslop a hero (Kopp, 10 steps)**: reel https://www.instagram.com/reel/DgqhvlxoEa1/
No eyebrow label · cut text that does nothing · a real typeface · 3–4 font sizes max · full-screen imagery · spread the layout · a simple header · a short preloader · text reveal after it · media switch (the background changes).

**Other strong patterns** (references in [`../references/`](../references/index.md)): product as object (scroll scrubs it), wordmark as the stage, live product demo as the hero, a data/number hero, an interactive toy hero (one gesture teaches the product).

★ = the owner picked it.

**2 + 1 here:** the third colour on the hero's one button or one highlighted word, nowhere else on the first screen.

## Build
Text reveal: split lines, mask each, rise 100% → 0 with a stagger of 40–80 ms. Preloader ≤ 1.2 s, skip on revisit. Media switch: crossfade or `clip-path` wipe on an interval or on hover of the headline words. Shrinking/expanding: scroll-driven `animation-timeline: view()` or Motion `useScroll`.

## Look for more
Supahero (573 heroes, free, each links to the live site) · Details → Hero · Godly · Land-book. Open the live site; record it; rebuild (see [Look, then rebuild](../sources.md#look-then-rebuild)).

<!-- refs:start (generated from data/refs.json) -->
## References

- [Igloo Inc: dust hologram landing](../references/qualities/q-real-scene.md#igloo-inc-dust-hologram-landing): https://www.igloo.inc/
- [Mecha Corporation: isometric robot street](../references/qualities/q-real-scene.md#mecha-corporation-isometric-robot-street): https://mechacorp.ai/
- ★ [6G Studio: free-fall avatar and helix of work](../references/qualities/q-space.md#6g-studio-free-fall-avatar-and-helix-of-work): https://6g-studio.com/
- [ERA Residence: editorial real-estate story](../references/qualities/q-art-direction.md#era-residence-editorial-real-estate-story): https://www.era-residence.com/
- [The Line: wordmark as the stage](../references/qualities/q-type-object.md#the-line-wordmark-as-the-stage): https://thelinestudio.com/
- [Oryzo AI: a cork coaster sold like a launch](../references/qualities/q-scroll-playhead.md#oryzo-ai-a-cork-coaster-sold-like-a-launch): https://oryzo.ai/
- [Pear: a classical-painting world for an SEO agency](../references/qualities/q-art-direction.md#pear-a-classical-painting-world-for-an-seo-agency): https://pear.no/
- [Ponpon Mania: an interactive comic as a homepage](../references/qualities/q-art-direction.md#ponpon-mania-an-interactive-comic-as-a-homepage): https://ponpon-mania.com/
- [Anime.js: a mechanical engine as the homepage](../references/qualities/q-real-scene.md#animejs-a-mechanical-engine-as-the-homepage): https://animejs.com/
- [Terminal Industries: a movie-trailer homepage for yard software](../references/qualities/q-art-direction.md#terminal-industries-a-movie-trailer-homepage-for-yard-software): https://terminal-industries.com/
- [Active Theory: glass spine, projects in orbit](../references/qualities/q-glass.md#active-theory-glass-spine-projects-in-orbit): https://activetheory.net/
- [Bruno Simon: drive a toy car through the portfolio](../references/qualities/q-real-scene.md#bruno-simon-drive-a-toy-car-through-the-portfolio): https://bruno-simon.com/
- ★ [Daiki Fujita: an ice shard that holds the work](../references/qualities/q-glass.md#daiki-fujita-an-ice-shard-that-holds-the-work): https://daikifujita.com/
- ★ [Grainient: what premium gradients look like](../references/qualities/q-light-focus.md#grainient-what-premium-gradients-look-like): https://grainient.supply/
- (candidate) [Lando Norris: paint the helmet onto the face](../references/qualities/q-pointer-purpose.md#lando-norris-paint-the-helmet-onto-the-face): https://landonorris.com/
- (candidate) [Son Daven: a valley engraved in vertical lines](../references/qualities/q-art-direction.md#son-daven-a-valley-engraved-in-vertical-lines): https://sondaven.com/en
- (candidate) [Aardvark Book Club: go inside the box](../references/qualities/q-real-scene.md#aardvark-book-club-go-inside-the-box): https://www.aardvarkbookclub.com/
- (candidate) [Linear: claim in white, consequence in grey](../references/qualities/q-voice.md#linear-claim-in-white-consequence-in-grey): https://linear.app/
- (candidate) [Stripe: everything readable in the first second](../references/qualities/q-voice.md#stripe-everything-readable-in-the-first-second): https://stripe.com/
- (candidate) [Plnty: you are already a cursor on the canvas](../references/qualities/q-pointer-purpose.md#plnty-you-are-already-a-cursor-on-the-canvas): https://plnty.app/
- (candidate) [Crav: one sauce-shaped edge for every section](../references/qualities/q-type-object.md#crav-one-sauce-shaped-edge-for-every-section): https://www.cravburgers.shop/
- (candidate) [Lightweight: a wheel inspected on a bench](../references/qualities/q-real-scene.md#lightweight-a-wheel-inspected-on-a-bench): https://lightweight.info/en
- (candidate) [The Watch: an object between layers of type](../references/qualities/q-type-object.md#the-watch-an-object-between-layers-of-type): https://thewatch.60fps.fr/
<!-- refs:end -->
