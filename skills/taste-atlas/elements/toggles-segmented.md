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

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple iMac: seven colours, one product](../references/qualities/q-colourway.md#apple-imac-seven-colours-one-product): https://www.apple.com/imac/
<!-- refs:end -->
