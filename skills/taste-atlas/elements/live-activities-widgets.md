# Live Activities and widgets

**Job** Give one useful answer at a glance. A widget lives between visits. A Live Activity follows one task from start to finish. Send a [notification](notifications.md) when the person needs to act.

## Ways to do it

| Way | What happens and where it is live | App | Web equivalent |
|---|---|---|---|
| Flight board | [Flighty](https://developer.apple.com/news/?id=970ncww4) changes layout from boarding to flight to arrival. | Pick a layout by phase. Cache gate, times and last update before takeoff. Keep the compact view to a counter and a progress mark. | Swap fields in one persistent trip header. |
| Kitchen timer | [Mela](https://refero.design/apps/261) puts a huge 4:26 above the recipe name on coral. | Give the widget an end date. Keep the digits tabular and name each timer. | Derive the remaining time from that date whenever the page regains focus. |
| Editable clock | [Napper](https://refero.design/apps/239) pairs an elapsed nap with a wake time and pause and stop buttons. | Persist elapsed time on pause. Update the app and widget from the same clock. | Put two labelled buttons beside a timer. |
| Light window | [Lumy](https://refero.design/apps/197) previews sunset with start, end and time zone before the map disappears. | Share the interval model between the preview and the activity. | Render both local times with their zone. |
| Photo reply | [Locket](https://apps.apple.com/us/app/locket-widget/id1600525061) shows a friend's latest photo. A tap opens the camera. | Cache a thumbnail in the shared store. Link to the [reply camera](camera-media.md). | Make the photo a link to the composer. |
| Advice first | [Gentler Streak](https://refero.design/apps/128) leads with today's recommendation and a range bar. | Choose a short headline from the same value that positions the handle. | Pair the advice with a labelled meter. |
| Event picker | [Sunlitt](https://refero.design/apps/113) shows location and time to golden hour between event controls. | Prepare adjacent events in the timeline and update the selected index. | Use previous and next buttons around the current event. |
| Week in rows | [RAD Weather](https://refero.design/apps/306) fits seven daily ranges in one widget. | Use a shared temperature scale and align the columns. | Draw the interval between low and high inside each table row. |

**What ordinary looks like** [Telegram](https://refero.design/apps/46) lists two recent calls with photos, times and a last update. A short list works when the question is who called.

## Build and check

- Preview each state as a plain component in Expo Go. Ship [expo-widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/) in a development build. Give the isolated layout the data it needs. Keep hooks and local state in the app.
- For hand-written SwiftUI, add a widget target with [@bacons/apple-targets](https://github.com/EvanBacon/expo-apple-targets). Draw the Lock Screen and compact, minimal and expanded Island layouts separately.
- Test a delayed update, lost connection, cancelled task and a second timer. Set a stale date. End the activity when the task ends. Hide sensitive details on the Lock Screen.
- Read [ambient glance](../references/qualities/q-ambient-glance.md) for the same decision on a watch.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Flighty: flight state you read at a glance](../references/qualities/q-control-state.md#flighty-flight-state-you-read-at-a-glance): https://flighty.com/
- (candidate) [Tide Guide: full-screen charts you switch with a tap](../references/qualities/q-art-direction.md#tide-guide-full-screen-charts-you-switch-with-a-tap): https://apps.apple.com/us/app/tide-guide-charts-tables/id1406371071
- (candidate) [Locket: friends' photos on your home screen](../references/qualities/q-one-signature.md#locket-friends-photos-on-your-home-screen): https://apps.apple.com/us/app/locket-widget/id1600525061
- (candidate) [Mela · the recipe stays with the timer](../references/qualities/q-ambient-glance.md#mela--the-recipe-stays-with-the-timer): https://apps.apple.com/us/app/mela-recipe-manager/id1548466041
- (candidate) [Lumy · the short window around sunset](../references/qualities/q-ambient-glance.md#lumy--the-short-window-around-sunset): https://apps.apple.com/us/app/lumy/id908905093
- (candidate) [Sunlitt · a time picker set in the sky](../references/qualities/q-light-focus.md#sunlitt--a-time-picker-set-in-the-sky): https://apps.apple.com/us/app/sunlitt-sun-tracker-seeker/id1628751457
- (candidate) [Slopes · one press to start in gloves](../references/qualities/q-control-state.md#slopes--one-press-to-start-in-gloves): https://apps.apple.com/us/app/slopes-ski-snowboard/id643351983
- (candidate) [Tiimo · a plan you can watch shrink](../references/qualities/q-ambient-glance.md#tiimo--a-plan-you-can-watch-shrink): https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328
- (candidate) [Granola · one tap into a meeting note](../references/qualities/q-ambient-glance.md#granola--one-tap-into-a-meeting-note): https://apps.apple.com/us/app/granola-ai-meeting-notes/id6739429409
<!-- refs:end -->
