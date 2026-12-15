# Toggles, segmented controls and pickers

**Job:** switch between a few options and show the current one at a glance (monthly/yearly, list/grid, a colourway).

**Owner's verdicts first:** [library block](../library/INDEX.md#toggles-segmented) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Build |
|---|---|---|
| Sliding pill | One highlight slides under the active option | Motion `layoutId`, or one absolutely positioned pill moved with `transform` |
| Rolling value | The price or number rolls to the new value when you switch | odometer digits (see [numbers](numbers-data.md)) |
| Morphing card | The whole card retints or resizes with the choice | CSS custom properties + View Transitions |
| Colourway picker | Each swatch restages the product in its own world | see the Apple iMac reference below |
| Native segmented / switch | System control, free accessibility and haptics | `@expo/ui` / SwiftUI `Picker` (route to **expo-ui**) |
| Switch with a bounce | The thumb overshoots slightly | Arshan buttons reel 0:16, https://www.instagram.com/reel/Dgp_nxgSOdu/ |

## Pricing pages (where the toggle usually lives)
Monthly/yearly toggle with the saving shown before you switch, plan cards, a comparison table. Live: https://linear.app/pricing · https://www.raycast.com/pricing · https://vercel.com/pricing · https://www.framer.com/pricing · https://www.notion.com/pricing · more on Awwwards: https://www.awwwards.com/websites/pricing/

**2 + 1 here:** the third colour on the recommended plan's button, not on the toggle.

## Pitfalls
A toggle whose state reads only by colour; a pill that jumps instead of sliding; yearly savings hidden until you switch.

**App demo:** `n-drag-segments`, a segmented control whose thumb you can tap or drag, with a selection tick per segment ([native block](../native/INDEX.md#toggles-segmented)).

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Oversize flash | [(Not Boring) Camera](https://refero.design/apps/222) makes a single orange lightning switch fill the screen. | Give a checkbox the whole track. | Expose switch state and move the thumb on toggle. |
| One tint | [Lungy](https://refero.design/apps/52) matches violet switches to the settings glyphs. | Set accent-color on inputs. | Share the tint with Switch tracks. |
| Range and year | [Gentler Streak](https://refero.design/apps/128) shows a selected Year segment above the year picker. | Use radios and a select. | Bind a native segmented control and picker to the same date. |
| Title switch | [Loóna](https://refero.design/apps/11) sets Music and Ambience as two large headings with one brighter. | Style the selected tab at heading size. | Expose selected state on both tabs. |
| Local range | [(Not Boring) Weather](https://refero.design/apps/159) puts Day and Week immediately under the forecast. | Group two radios with the chart. | Limit range changes to that chart. |

**What ordinary looks like** [BeReal.](https://refero.design/apps/174) groups native switches with a title and one explanation per row. Use this for independent preferences.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple iMac: seven colours, one product](../references/qualities/q-colourway.md#apple-imac-seven-colours-one-product): https://www.apple.com/imac/
- (candidate) [Notion Calendar: pull to another time zone](../references/qualities/q-control-state.md#notion-calendar-pull-to-another-time-zone): https://apps.apple.com/us/app/notion-calendar/id1607562761
- (candidate) [Halide: manual focus with peaking and a loupe](../references/qualities/q-control-state.md#halide-manual-focus-with-peaking-and-a-loupe): https://apps.apple.com/us/app/halide-mark-iii-pro-camera/id885697368
- (candidate) [Kino: one-tap colour grades by named filmmakers](../references/qualities/q-colourway.md#kino-one-tap-colour-grades-by-named-filmmakers): https://apps.apple.com/us/app/kino-pro-video-camera/id6472380172
- (candidate) [CARROT Weather · a setting for the forecast’s voice](../references/qualities/q-voice.md#carrot-weather--a-setting-for-the-forecasts-voice): https://apps.apple.com/us/app/carrot-weather-alerts-radar/id961390574
- (candidate) [Lumy · the short window around sunset](../references/qualities/q-ambient-glance.md#lumy--the-short-window-around-sunset): https://apps.apple.com/us/app/lumy/id908905093
- (candidate) [The Outsiders · trace a readiness score to its inputs](../references/qualities/q-control-state.md#the-outsiders--trace-a-readiness-score-to-its-inputs): https://apps.apple.com/us/app/the-outsiders-fitness-tracker/id6751584800
- (candidate) [Sky Guide · point at a star and move through time](../references/qualities/q-space.md#sky-guide--point-at-a-star-and-move-through-time): https://apps.apple.com/us/app/sky-guide/id576588894
- (candidate) [Darkroom · the image stays put while tools change](../references/qualities/q-control-state.md#darkroom--the-image-stays-put-while-tools-change): https://apps.apple.com/us/app/darkroom-photo-video-editor/id953286746
<!-- refs:end -->
