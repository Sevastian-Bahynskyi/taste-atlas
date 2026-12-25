# Navigation (web)

**Job:** show where you are and get you anywhere in one or two moves, then get out of the way of the content.

**Owner's verdicts first:** [library block](../library/INDEX.md#navigation-web) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Seen in |
|---|---|---|
| Morphing menu ★ | The menu button grows into the panel; images change as you hover or click links | Kopp nav reel 0:06 |
| Top morph ★ | A bar pinned at the top stretches into the menu with a small bounce | Kopp nav reel 0:12 |
| Pill grows ★ | A small pill stretches into the full menu | Kopp nav reel 0:52 |
| Bottom morph ★ | A bar at the bottom of the page grows up into the menu; thumb-friendly on phones | Kopp nav reel 0:31 |
| Layered drawer | Coloured layers fall one after another, then the links | Kopp nav reel 0:18 |
| Push drawer (side) | The menu slides in from the side and pushes the page over, as if it lived underneath | Kopp nav reel 0:24 |
| Push-down drawer ★ | The whole page slides down and reveals the links under it | Kopp nav reel 1:07 |
| Diagonal full screen ★ | The page moves away diagonally; the menu comes in on the diagonal | Kopp nav reel 0:44 |
| Page drop | The page drops and the other pages appear stacked above it, like cards | Kopp nav reel 0:58 |
| Serif side drawer | A drawer grows from the button; links set in a large serif | Kopp nav reel 0:37 |
| Hide on scroll down, show on scroll up | The bar leaves while you read on and returns when you turn back; a good default for long pages | everywhere |
| Index as navigation | The home page is the list of pages/projects (rows, hover previews) | Kopp lists reel |

★ = the owner picked it (10 Dec 2026). Reel: https://www.instagram.com/reel/DgbTe9aIbU8/

**2 + 1 here:** the third colour on the one call to action inside the open menu (Contact, Book, Start), never on every link.

## Build
- **Web:** one shared element that changes size is a *layout animation*: Motion `layout`/`layoutId`, or the View Transitions API (`view-transition-name`) with no library. Springs for the grow (Emil: no bounce on chrome unless it's the brand move), `clip-path` for reveals, `inert` + focus trap + Esc + `aria-expanded` for the open state.
- **Push and drop variants:** transform the page wrapper (`translate`, `scale`, `rotate`) instead of animating layout; keep the menu under it at `z-index` below.
- **Native:** not a pattern for apps; use the tab bar (see [tab bar](tab-bar.md)) or a sheet.

## Look for more
Details → Navigation filter (details.so) · Originkit → Interactive Elements · Godly / Awwwards "menu" · search the shadcn registries for "menu", "dock", "navbar".

## Pitfalls
Menu that traps scroll on iOS; morph that drops focus; hover-only reveals on touch; long open animation (> 400 ms) on a control people use often.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Mecha Corporation: isometric robot street](../references/qualities/q-real-scene.md#mecha-corporation-isometric-robot-street): https://mechacorp.ai/
- (candidate) [ITom Dev: a hand-drawn corridor of doors](../references/qualities/q-real-scene.md#itom-dev-a-hand-drawn-corridor-of-doors): https://itomdev.com/
- (candidate) [Seasats: every product has its own hour of the day](../references/qualities/q-colourway.md#seasats-every-product-has-its-own-hour-of-the-day): https://www.seasats.com/
- (candidate) [Dropbox Brand: the scroll ends on the menu](../references/qualities/q-space.md#dropbox-brand-the-scroll-ends-on-the-menu): https://brand.dropbox.com/
<!-- refs:end -->
