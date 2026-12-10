# Cards, galleries and carousels

**Job:** browse a set of things (work, products, photos) and pick one, quickly, on a phone too.

## Ways to do it
| Way | Seen in / recipe |
|---|---|
| 3D carousel on a cylinder ★ | Dzianis effects 0:16 (getlayers.ai/layer/stride) |
| Curved wall of cards | Outpace Studios (reference) · recipe `curved-wall.js` |
| Infinite drag wall | Phantom (reference) |
| Velocity ribbon (cards lean with speed) | recipe `velocity-ribbon.js` |
| Card deck you throw | recipe `card-deck.js` |
| Before / after slider | recipe `before-after.js` |
| Demo carousel with a stage | recipe `demo-carousel.js` |
| Reorder by drag | recipe `reorder-list.js` |
| Cover flow, stacking cards with depth, expand to full bleed | owner-approved in "Scroll in depth" |
| Image mask reveal ★ | Dzianis effects 0:21 (getlayers.ai/layer/northwall) |

All recipes: [`../techniques/recipes/galleries/`](../techniques/recipes/galleries/README.md) (phone-first, no dependencies, release velocity measured in an 80 ms window).

★ = the owner picked it.

**2 + 1 here:** the third colour on the active card's indicator or its action.

## Native
Horizontal FlatList with `snapToInterval`, Reanimated scroll-linked transforms, `react-native-pager-view` for full-page swipes.

<!-- refs:start (generated from data/refs.json) -->
## References

- [6G Studio: free-fall avatar and helix of work](../references/qualities/q-space.md#6g-studio-free-fall-avatar-and-helix-of-work): https://6g-studio.com/
- [Outpace Studios: work on a curved wall](../references/qualities/q-space.md#outpace-studios-work-on-a-curved-wall): https://outpacestudios.com/
- [Phantom: an infinite wall of work you drag](../references/qualities/q-space.md#phantom-an-infinite-wall-of-work-you-drag): https://phantom.land/
<!-- refs:end -->
