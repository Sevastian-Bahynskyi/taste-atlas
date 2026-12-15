# Numbers, stats and data

**Job:** make a number legible and believable, and show how it changed.

**Owner's verdicts first:** [library block](../library/INDEX.md#numbers-data) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
- **Odometer / rolling digits:** digits roll, never jump (owner-approved in "Type that moves": demo `r4-odometer`). Tabular figures always.
- **Count up once** when the number enters view; never loop.
- **Delta against a baseline:** "+12 min vs scheduled" (Flighty reference) beats a bare number.
- **State in words and colour:** a plain-language label per state, colour as a second channel.
- **Sparkline beside the figure**, a small chart with one highlighted point.
- **Scroll-scrubbed big numbers** for a story (Apple AirPods reference).
- **Real terrain / map as data** (Ridgeline reference: contour lines from elevation data).
- **Scrub the chart with a thumb:** a hairline follows the finger, ticks at each point, the big number becomes that day's value (Robinhood, Apple Stocks; app demo `n-chart-scrub`, [native block](../native/INDEX.md#numbers-data)).
- **Separators slide as you type** an amount (Family, https://benji.org/family-values).
- **One score, open for detail:** one number for recovery or sleep, the breakdown one tap away (Bevel, https://apps.apple.com/us/app/bevel-ai-health-coach/id6456176249).
- **Full-screen chart, one tap to switch** what it shows (Tide Guide, ADA 2026 Visuals, https://apps.apple.com/us/app/tide-guide-charts-tables/id1406371071).
- **Progress without guilt:** count towards 60 repetitions, no streak to break ((Not Boring) Habits, https://apps.apple.com/us/app/not-boring-habits/id1593891243).

**2 + 1 here:** the third colour on the one number or delta that matters.

## Build
`font-variant-numeric: tabular-nums`; `Intl.NumberFormat` for units; digits as a vertical strip moved with `transform`. Charts: route to the **dataviz** skill when it's installed. Native: `fontVariant: ['tabular-nums']`; `number-flow-react-native` for per-digit rolls; `react-native-svg` or Skia for charts; `selectionAsync` haptic on each scrub point.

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
<!-- refs:end -->
