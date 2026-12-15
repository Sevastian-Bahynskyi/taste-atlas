# Page, section and state transitions

**Job:** show where something came from and where it went, so nothing teleports.

**Owner's verdicts first:** [library block](../library/INDEX.md#transitions) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
- **Shared element / morph:** a card grows into its page; a button grows into its screen (Arshan button 0:09). Web: View Transitions API (`document.startViewTransition`, cross-document `@view-transition`), Motion `layoutId`. Native: expo-router shared transitions / Reanimated layout animations.
- **Sheet push / pop**, **curtain wipe** (`clip-path`), **page drop** (Kopp nav 0:58), **diagonal page move** (Kopp nav 0:44), **zoom-through**.
- **Paper and sheet material** (reference quality "Transitions made of paper and sheets": push, tear, peel, turn).
- **Section transitions:** Details has a filter for them (Page Transitions, Section Transitions).

**2 + 1 here:** no third colour in transitions; they carry the surfaces they move.

- **App specifics** ([motion contract](../mobile/motion.md)): a tab slides the way you tapped (Family); a multi-step tray changes height per step; a pending spinner flies to where the task now lives; the tuner moves from the outer to the inner display when a foldable opens (Guitar Wiz, ADA 2026, https://apps.apple.com/us/app/guitar-wiz-tuner-chords/id6740015002).
- **Native build:** app demos in the [native block](../native/INDEX.md#transitions); expo-router `Link.AppleZoom` + `Link.AppleZoomTarget` for a zoom from thumbnail to screen (iOS 18+, alpha since SDK 55, degrades to a push: https://docs.expo.dev/router/advanced/zoom-transition/); Reanimated `sharedTransitionTag`, on by default from 4.8 (the lab runs 4.7.1); layout transitions for anything that stays on screen.

## Build
Keep under 300–400 ms for navigation; longer only for a one-off story. Respect reduced motion: crossfade instead. Never block input during a transition.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
- (candidate) [Guitar Wiz: the tuner unfolds with the phone](../references/qualities/q-continuity.md#guitar-wiz-the-tuner-unfolds-with-the-phone): https://apps.apple.com/us/app/guitar-wiz-tuner-chords/id6740015002
- (candidate) [Shop · a save that lands in the tab](../references/qualities/q-continuity.md#shop--a-save-that-lands-in-the-tab): https://apps.apple.com/us/app/shop-track-pay-discover/id1223471316
- (candidate) [Callie · a letter that curls under your finger](../references/qualities/q-sheet-material.md#callie--a-letter-that-curls-under-your-finger): https://apps.apple.com/us/app/callie-food-self-care-pet/id6480029953
- (candidate) [Mela · the recipe stays with the timer](../references/qualities/q-ambient-glance.md#mela--the-recipe-stays-with-the-timer): https://apps.apple.com/us/app/mela-recipe-manager/id1548466041
- (candidate) [Craft · open a page from inside its parent](../references/qualities/q-continuity.md#craft--open-a-page-from-inside-its-parent): https://apps.apple.com/us/app/craft-notes-docs-tasks/id1487937127
<!-- refs:end -->
