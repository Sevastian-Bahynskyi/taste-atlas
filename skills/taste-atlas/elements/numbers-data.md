# Numbers, stats and data

**Job:** make a number legible and believable, and show how it changed.

**Owner's verdicts first:** [library block](../library/INDEX.md#numbers-data) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Live and build |
|---|---|---|
| Rolling digits | Digits roll to the new value, never jump | demo `r4-odometer`, owner-approved in "Type that moves"; tabular figures always |
| Count up once | The number runs up when it comes into view, then stays | never loop |
| Against a baseline | "+12 min vs scheduled" instead of a bare number | Flighty reference |
| State in words and colour | A plain word for each state, with colour as the second sign | label first |
| Sparkline beside the figure | A small chart with one point marked | one highlighted point |
| Big numbers you scroll through | A figure fills the screen and changes as you scroll | Apple AirPods reference |
| Real terrain as data | A landscape drawn from measured heights | Ridgeline reference: contour lines from elevation data |
| Scrub the chart with a thumb | A hairline follows the finger and the big number becomes that day's value | Robinhood, Apple Stocks; app demo `n-chart-scrub`, [native block](../native/INDEX.md#numbers-data) |
| Separators slide as you type | Commas move over while you enter an amount | Family, https://benji.org/family-values |
| One score, open for detail | One number for the night, the reasons one tap away | Bevel, https://apps.apple.com/us/app/bevel-ai-health-coach/id6456176249 |
| Full-screen chart | One tap changes what it shows | Tide Guide, ADA 2026 Visuals, https://apps.apple.com/us/app/tide-guide-charts-tables/id1406371071 |
| Progress without guilt | Counts towards 60 times, with no streak to break | (Not Boring) Habits, https://apps.apple.com/us/app/not-boring-habits/id1593891243 |

**2 + 1 here:** the third colour on the one number or delta that matters.

## Build
`font-variant-numeric: tabular-nums`; `Intl.NumberFormat` for units; digits as a vertical strip moved with `transform`. Charts: route to the **dataviz** skill when it's installed. Native: `fontVariant: ['tabular-nums']`; `number-flow-react-native` for per-digit rolls; `react-native-svg` or Skia for charts; `selectionAsync` haptic on each scrub point.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Readout on subject | [(Not Boring) Camera](https://refero.design/apps/222) puts 1/250 on the photo above the camera controls. | Overlay a tabular output. | Bind the value to the same step as the dial. |
| Inspect a span | [The Outsiders](https://refero.design/apps/259) links a sleep stage interval to rows of percentages and durations. | Make each interval focusable. | Snap a scrubber to interval boundaries and expose a text summary. |
| Relative and absolute | [Lumy](https://refero.design/apps/197) pairs time until glow with 5:01 AM and the time zone. | Format one timestamp two ways. | Recompute the countdown on foreground. |
| Observations | [How We Feel](https://refero.design/apps/14) plots coloured mood samples against a temperature scale. | Give the SVG a table equivalent. | Offer the observations as labelled text on selection. |
| Numbers in a sentence | [CapWords](https://refero.design/apps/196) embeds word count and recall rate in a readable sentence. | Use inline emphasis. | Nest Text with localised plurals and let the sentence wrap. |

**What ordinary looks like** [Copilot](https://refero.design/apps/100) shows the amount left and a line in a budget card. A direct value often answers the whole question.

## Maps as data

| Way | What you see | Web | App |
|---|---|---|---|
| Live session | [Any Distance](https://refero.design/apps/19) keeps recording metrics and pause immediately under the route map. | Separate the controls from map gestures. | Reserve the bottom inset for session controls. |
| Places counted | [raum.](https://refero.design/apps/301) fills visited areas with halftone dots and shows 12 / 200. | Clip a repeating SVG pattern by region. | Draw a patterned path from the same IDs as the count. |
| Route sketch | [Miles](https://refero.design/apps/207) pairs a thin route with distance, duration and pace. | Fit a polyline to its bounds. | Scale the path to the tile and stack the metrics. |
| Scrub time | [Apple Weather](https://refero.design/apps/65) pairs a radar legend with a playback slider. | Use a range to select the timestamp. | Keep the viewport fixed while switching time layers. |
| Style samples | [Sunlitt](https://refero.design/apps/113) previews three map styles in a tray over the same location. | Use thumbnail radios. | Change only the map style as the option changes. |

**What ordinary looks like** [Revolut](https://refero.design/apps/74) shows one pin on a small delivery map beside an editable address. Keep the written address even with a larger map.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple AirPods Pro 3 page](../references/qualities/q-scroll-playhead.md#apple-airpods-pro-3-page): https://www.apple.com/airpods-pro/
- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
- [Flighty: flight state you read at a glance](../references/qualities/q-control-state.md#flighty-flight-state-you-read-at-a-glance): https://flighty.com/
- [Ridgeline: real terrain, built by Claude through the Webflow MCP](../references/qualities/q-scroll-playhead.md#ridgeline-real-terrain-built-by-claude-through-the-webflow-mcp): https://topography.webflow.io/
- (candidate) [Tide Guide: full-screen charts you switch with a tap](../references/qualities/q-art-direction.md#tide-guide-full-screen-charts-you-switch-with-a-tap): https://apps.apple.com/us/app/tide-guide-charts-tables/id1406371071
- (candidate) [Bevel: one score, open for detail](../references/qualities/q-control-state.md#bevel-one-score-open-for-detail): https://apps.apple.com/us/app/bevel-ai-health-coach/id6456176249
- (candidate) [(Not Boring) Habits: no streaks, no guilt](../references/qualities/q-voice.md#not-boring-habits-no-streaks-no-guilt): https://apps.apple.com/us/app/not-boring-habits/id1593891243
- (candidate) [Gentler Streak: rest keeps the streak](../references/qualities/q-voice.md#gentler-streak-rest-keeps-the-streak): https://apps.apple.com/us/app/gentler-streak-workout-tracker/id1576857102
- (candidate) [Watch Duty: alerts checked by people](../references/qualities/q-control-state.md#watch-duty-alerts-checked-by-people): https://apps.apple.com/us/app/watch-duty-wildfire-floods/id1574452924
- [Rainbow · a line that bends to the new range](../references/qualities/q-control-state.md#rainbow--a-line-that-bends-to-the-new-range): https://apps.apple.com/us/app/rainbow-ethereum-wallet/id1457119021
- ★ [Lumy · the short window around sunset](../references/qualities/q-ambient-glance.md#lumy--the-short-window-around-sunset): https://apps.apple.com/us/app/lumy/id908905093
- [Any Distance · turn a run into a share card](../references/qualities/q-art-direction.md#any-distance--turn-a-run-into-a-share-card): https://apps.apple.com/us/app/any-distance-running-tracker/id1545233932
- [Copilot Money · spending as an inbox](../references/qualities/q-control-state.md#copilot-money--spending-as-an-inbox): https://apps.apple.com/us/app/copilot-track-budget-money/id1447330651
- ★ [Tiimo · a plan you can watch shrink](../references/qualities/q-ambient-glance.md#tiimo--a-plan-you-can-watch-shrink): https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328
- ★ [The Outsiders · trace a readiness score to its inputs](../references/qualities/q-control-state.md#the-outsiders--trace-a-readiness-score-to-its-inputs): https://apps.apple.com/us/app/the-outsiders-fitness-tracker/id6751584800
- [Transit · read the next departure by row](../references/qualities/q-control-state.md#transit--read-the-next-departure-by-row): https://apps.apple.com/us/app/transit-subway-bus-times/id498151501
- [Waterllama · a drink fills the character](../references/qualities/q-colourway.md#waterllama--a-drink-fills-the-character): https://apps.apple.com/us/app/water-tracker-waterllama/id1454778585
- [Loóna · one dial for both ends of sleep](../references/qualities/q-control-state.md#loóna--one-dial-for-both-ends-of-sleep): https://apps.apple.com/us/app/lo%C3%B3na-sleep-reduce-anxiety/id1465238901
- (candidate) [Moto: light passing over one piece of metal](../references/qualities/q-light-focus.md#moto-light-passing-over-one-piece-of-metal): https://www.moto-card.com/
<!-- refs:end -->
