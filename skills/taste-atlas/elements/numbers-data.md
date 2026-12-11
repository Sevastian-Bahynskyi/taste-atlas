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

**2 + 1 here:** the third colour on the one number or delta that matters.

## Build
`font-variant-numeric: tabular-nums`; `Intl.NumberFormat` for units; digits as a vertical strip moved with `transform`. Charts: route to the **dataviz** skill when it's installed.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple AirPods Pro 3 page](../references/qualities/q-scroll-playhead.md#apple-airpods-pro-3-page): https://www.apple.com/airpods-pro/
- [Flighty: flight state you read at a glance](../references/qualities/q-control-state.md#flighty-flight-state-you-read-at-a-glance): https://flighty.com/
- [Ridgeline: real terrain, built by Claude through the Webflow MCP](../references/qualities/q-scroll-playhead.md#ridgeline-real-terrain-built-by-claude-through-the-webflow-mcp): https://topography.webflow.io/
<!-- refs:end -->
