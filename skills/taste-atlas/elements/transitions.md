# Page, section and state transitions

**Job:** show where something came from and where it went, so nothing teleports.

**Owner's verdicts first:** [library block](../library/INDEX.md#transitions) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Build |
|---|---|---|
| Shared element | A card grows into its page, a button into its screen | Web: View Transitions API (`document.startViewTransition`, cross-document `@view-transition`), Motion `layoutId`. Native: expo-router shared transitions / Reanimated layout animations. Seen: Arshan button 0:09 |
| Sheet push and pop | The old page steps back a little while the new one slides over it | `transform` on both |
| Curtain wipe | An edge crosses the screen and the next page is behind it | `clip-path` |
| Page drop | The page falls away and the other pages stand stacked above it | Kopp nav 0:58 |
| Diagonal move | The page leaves towards one corner, the next comes from the other | Kopp nav 0:44 |
| Zoom through | You fly into a detail of this page and it is the next page | scale from the detail's centre |
| Paper | Pages tear, peel or turn like sheets | reference quality "Transitions made of paper and sheets" |
| Section change | The end of one section becomes the start of the next | Details has a filter for them (Page Transitions, Section Transitions) |

**2 + 1 here:** no third colour in transitions; they carry the surfaces they move.

- **App specifics** ([motion contract](../mobile/motion.md)): a tab slides the way you tapped (Family); a multi-step tray changes height per step; a pending spinner flies to where the task now lives; the tuner moves from the outer to the inner display when a foldable opens (Guitar Wiz, ADA 2026, https://apps.apple.com/us/app/guitar-wiz-tuner-chords/id6740015002).
- **Native build:** app demos in the [native block](../native/INDEX.md#transitions); expo-router `Link.AppleZoom` + `Link.AppleZoomTarget` for a zoom from thumbnail to screen (iOS 18+, alpha since SDK 55, degrades to a push: https://docs.expo.dev/router/advanced/zoom-transition/); Reanimated `sharedTransitionTag`, on by default from 4.8 (the lab runs 4.7.1); layout transitions for anything that stays on screen.

## Build
Keep under 300–400 ms for navigation; longer only for a one-off story. Respect reduced motion: crossfade instead. Never block input during a transition.

## Where it is live on iOS

These are still frames. The transitions below are ways to connect them. Under Reduce Motion, preserve position and change content without travel.

| Way | What you see | Web | App |
|---|---|---|---|
| Stacked steps | [Haptic](https://refero.design/apps/146) shows the edges of two orange cards beside the current step. | Use a snap track with inline padding. | Keep neighbours visible in a paged FlatList. |
| Registration mark | [VWFNDR + MBL](https://refero.design/apps/320) opens on a white cross at the centre of black. | Reuse that point as the first focus target. | Align the launch mark and the camera overlay. |
| Recipe close-up | [Crouton](https://refero.design/apps/120) fills the width with the recipe photo under a round close control. | Connect thumbnail and dialog with a view transition. | Expand from the measured crop and return to it. |
| Lift to edit | [Cosmos](https://refero.design/apps/54) shows one image above the grid with three actions around it. | Give the tile a keyboard menu. | Keep the source cell in place under a context preview. |
| Selection to playback | [Locket Widget](https://refero.design/apps/80) shows checked photos in a grid above Play. | Keep selected IDs through the view change. | Build playback from the same ordered selection. |

**What ordinary looks like** [Revolut](https://refero.design/apps/74) shows one question, selectable chips and a disabled Continue button. A plain step change is fine when nothing needs to carry over.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
- (candidate) [Guitar Wiz: the tuner unfolds with the phone](../references/qualities/q-continuity.md#guitar-wiz-the-tuner-unfolds-with-the-phone): https://apps.apple.com/us/app/guitar-wiz-tuner-chords/id6740015002
- ★ [Shop · a save that lands in the tab](../references/qualities/q-continuity.md#shop--a-save-that-lands-in-the-tab): https://apps.apple.com/us/app/shop-track-pay-discover/id1223471316
- ★ [Callie · a letter that curls under your finger](../references/qualities/q-sheet-material.md#callie--a-letter-that-curls-under-your-finger): https://apps.apple.com/us/app/callie-food-self-care-pet/id6480029953
- [Mela · the recipe stays with the timer](../references/qualities/q-ambient-glance.md#mela--the-recipe-stays-with-the-timer): https://apps.apple.com/us/app/mela-recipe-manager/id1548466041
- [Craft · open a page from inside its parent](../references/qualities/q-continuity.md#craft--open-a-page-from-inside-its-parent): https://apps.apple.com/us/app/craft-notes-docs-tasks/id1487937127
- (candidate) [Lama Lama: transitions built from the logo](../references/qualities/q-continuity.md#lama-lama-transitions-built-from-the-logo): https://lamalama.com/
<!-- refs:end -->
