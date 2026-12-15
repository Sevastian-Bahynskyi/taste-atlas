# Lists of services, projects, features

**Job:** let people scan many items quickly and open the one they want; it's where most templates look identical.

**Owner's verdicts first:** [library block](../library/INDEX.md#lists-sections) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
Reel https://www.instagram.com/reel/DgdzEbsIdqC/ (Kopp)
| Way | Example site | At |
|---|---|---|
| Rows unfold on scroll ★ | Graphic Hunters | 0:06 |
| Diagonal entry, rows scale in, images react to cursor ★ | Graal | 0:13 |
| Rows expand sideways, oversized numbers ★ | Vuban | 0:21 |
| Rows stack over each other | OH Architecture | 0:28 |
| Rows expand with parallax images | DHK Architect | 0:33 |
| Hover turns the row dark and shows an image | United Careers | 0:41 |
| Small shift + a button appears on hover | Calada | 0:47 |
| Image follows the cursor | Paris by Emily | 0:54 |
| Collapsed rows open on hover | Estrella Studio | 1:00 |
| Hover enlarges the images | Grifflan | 1:06 |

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

<!-- refs:start (generated from data/refs.json) -->
## References

- [Things 3: the Magic Plus button](../references/qualities/q-control-state.md#things-3-the-magic-plus-button): https://culturedcode.com/things/
- (candidate) [Structured: the day as one timeline](../references/qualities/q-continuity.md#structured-the-day-as-one-timeline): https://apps.apple.com/us/app/structured-daily-planner-todo/id1499198946
- (candidate) [Crouton: one step at a time while you cook](../references/qualities/q-control-state.md#crouton-one-step-at-a-time-while-you-cook): https://apps.apple.com/us/app/crouton-recipe-manager/id1461650987
<!-- refs:end -->
