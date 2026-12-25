# Footer

**Job:** a last chance to act (contact, sign up, the next step) and a calm end to the page.

**Owner's verdicts first:** [library block](../library/INDEX.md#footer) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
Reel https://www.instagram.com/reel/DgtEFA2ItQ-/ (Kopp; all from Details' 400 footers)
| Way | At |
|---|---|
| Frosted glass ★: the CTA shrinks on scroll, the footer slides over it with a blur | 0:06 |
| Photo reveal ★: a photo fades in behind, text turns white, the footer rises over it | 0:14 |
| Stretching letters: the wordmark's letters stretch down to different lengths | 0:22 |
| Parallax from under an object: the page lifts off like a lid and the footer was lying under it | 0:30 |
| Huge logo, half blurred by the footer ★: the name stands behind frosted glass, sharp above and soft below | 0:38 |
| Staircase: steps slide in from both sides | 0:49 |
| Letters turn into photos on hover: point at a letter of the name and it becomes a window onto a picture | 0:58 |

**Also:** the curtain reveal (footer fixed under the page, the page lifts away), a giant wordmark cropped by the viewport, a sitemap set as an index.

★ = the owner picked it.

**2 + 1 here:** the third colour on the footer's one action (sign up, contact).

## Build
Curtain: footer `position: sticky; bottom: 0` under a page with a background and `z-index` above. Blur: `backdrop-filter` on the sliding layer (check contrast both themes). Stretch: scroll-driven `scaleY` per letter with `transform-origin: top`.

## Look for more
Details → Footer (≈400) · Godly.

<!-- refs:start (generated from data/refs.json) -->
## References

- (candidate) [Crav: one sauce-shaped edge for every section](../references/qualities/q-type-object.md#crav-one-sauce-shaped-edge-for-every-section): https://www.cravburgers.shop/
<!-- refs:end -->
