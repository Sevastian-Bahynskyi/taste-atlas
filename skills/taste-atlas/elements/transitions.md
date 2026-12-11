# Page, section and state transitions

**Job:** show where something came from and where it went, so nothing teleports.

**Owner's verdicts first:** [library block](../library/INDEX.md#transitions) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
- **Shared element / morph:** a card grows into its page; a button grows into its screen (Arshan button 0:09). Web: View Transitions API (`document.startViewTransition`, cross-document `@view-transition`), Motion `layoutId`. Native: expo-router shared transitions / Reanimated layout animations.
- **Sheet push / pop**, **curtain wipe** (`clip-path`), **page drop** (Kopp nav 0:58), **diagonal page move** (Kopp nav 0:44), **zoom-through**.
- **Paper and sheet material** (reference quality "Transitions made of paper and sheets": push, tear, peel, turn).
- **Section transitions:** Details has a filter for them (Page Transitions, Section Transitions).

**2 + 1 here:** no third colour in transitions; they carry the surfaces they move.

## Build
Keep under 300–400 ms for navigation; longer only for a one-off story. Respect reduced motion: crossfade instead. Never block input during a transition.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
<!-- refs:end -->
