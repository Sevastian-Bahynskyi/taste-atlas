# Empty states, errors, 404 and loaders

**Job:** turn a dead end into a next step; show progress honestly.

**Owner's verdicts first:** [library block](../library/INDEX.md#states-empty-404-loaders) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Live |
|---|---|---|
| A game made of the 404 | Space Invaders (0:04), brick breaker made of the page (0:10), Tetris of 4s and 0s (0:15), warp speed (0:20), tilt maze that spells 404 (0:27) | Kopp 404 reel, https://www.instagram.com/reel/DgvuZ99RW1Z/ |
| Falling numbers | 4s and 0s tumble down the screen forever; no game | same reel 0:32 |
| Find the hidden character | A search game in a wall of stickers | same reel 0:41 |
| Skeletons over spinners | The loading state already has the final layout | Dzianis motion tips |
| Short first-visit preloader | ≤ 1.2 s, skipped on revisit, then the text reveals | Kopp hero steps |
| Rolling numbers, honest progress | Digits roll; progress never goes backwards | [numbers](numbers-data.md) |
| Error in place, with the fix | Says what happened and how to fix it; shake + haptic for a wrong code | Arshan buttons reel 0:07, https://www.instagram.com/reel/Dgp_nxgSOdu/ |
| Empty with one action | One sentence of why it's empty and the button that fills it | — |
| Live state at a glance | The state lives on the item itself (Dynamic Island, Flighty) | references below |
| A miss is not a failure | Rest days keep the streak alive; the empty day is framed as recovery | Gentler Streak, ADA 2024 (https://apps.apple.com/us/app/gentler-streak-workout-tracker/id1576857102) |
| Something to play with while waiting | The logo is a fidget spinner | Arc Search (https://apps.apple.com/us/app/arc-search-find-it-faster/id6472513080) |

**2 + 1 here:** the third colour on the action that gets people out of the state.

## Native
Skeletons at the final row height and radius; `expo-image` with a blurhash `placeholder` and `transition`; `RefreshControl` for refresh, distinct from first load; an offline banner with cached content; errors inline with a retry, never `Alert.alert`. Every data screen has empty, error, offline and refresh branches ([mobile/slop.md](../mobile/slop.md)).

## Look for more
Originkit → Loader (31) · Details → filter by 404 / Empty.

**App demo:** `n-skeleton-swap`, a skeleton in the final layout that the posts fade in over ([native block](../native/INDEX.md#states-empty-404-loaders)).

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Empty filter | [Telegram](https://refero.design/apps/46) pairs a duck holding a phone with an invitation to start a call. | Link to the call picker. | Name the active filter and leave the call action enabled. |
| Query in progress | [Arc Search](https://refero.design/apps/121) shows the actual query above a first result and pending cards. | Keep a stable list under the query. | Replace placeholders in place as results arrive. |
| Quiet wait | [Pi](https://refero.design/apps/111) sets a short thinking message over three layers of hills. | Use a static illustration and a status region. | Keep the status readable independently of the art. |
| Scene first | [Sky Guide](https://refero.design/apps/236) opens on the curve of Earth under stars. | Reuse a background in the first view. | Keep the same scene under live content and show a retry if needed. |
| Purpose at launch | [Locket Widget](https://refero.design/apps/80) shows a friend's photo as a home screen tile above the loading indicator. | Use a small product preview. | Reuse a local widget preview while starting up. |

**What ordinary looks like** [Family](https://refero.design/apps/47) shows two pale collectible placeholders, an explanation and Receive. A first-use state still needs the next action.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Igloo Inc: dust hologram landing](../references/qualities/q-real-scene.md#igloo-inc-dust-hologram-landing): https://www.igloo.inc/
- [Flighty: flight state you read at a glance](../references/qualities/q-control-state.md#flighty-flight-state-you-read-at-a-glance): https://flighty.com/
- [Bruno Simon: drive a toy car through the portfolio](../references/qualities/q-real-scene.md#bruno-simon-drive-a-toy-car-through-the-portfolio): https://bruno-simon.com/
- [Dynamic Island and Live Activities](../references/qualities/q-control-state.md#dynamic-island-and-live-activities): https://developer.apple.com/design/human-interface-guidelines/live-activities
- (candidate) [Arc Search: opens straight into typing](../references/qualities/q-one-signature.md#arc-search-opens-straight-into-typing): https://apps.apple.com/us/app/arc-search-find-it-faster/id6472513080
- (candidate) [(Not Boring) Habits: no streaks, no guilt](../references/qualities/q-voice.md#not-boring-habits-no-streaks-no-guilt): https://apps.apple.com/us/app/not-boring-habits/id1593891243
- (candidate) [Gentler Streak: rest keeps the streak](../references/qualities/q-voice.md#gentler-streak-rest-keeps-the-streak): https://apps.apple.com/us/app/gentler-streak-workout-tracker/id1576857102
<!-- refs:end -->
