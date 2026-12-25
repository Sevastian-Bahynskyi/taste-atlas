# Lomme: a shop page lit by the thing it sells

Home, repairs and a demo checkout. Plain ES modules; `node make.mjs` rewrites the HTML rows after a change in [`js/parts.js`](js/parts.js). Serve the repository over HTTP and open `index.html`. New, not judged by the owner.

**Brief.** A small lantern with nine replaceable parts, each sold as a spare for ten years. Visitors must want it, trust that it can be repaired, choose a colour, and buy the lantern or one part. **Level:** distinctive, with one real 3D object.

**Idea.** *Take the globe off and the lantern becomes a point of light: hang a part in front of it and the wall shows its drawing, so you can find the one you broke.*

**Rejected.** A torch that follows the cursor across the page (any torch could have it). The page as a night of camping (mood without a job).

## Decisions

| | Value | Why |
|---|---|---|
| One source | `parts.js` holds millimetres, weights, prices, steps | the 3D model, the shadow, the section drawing and the shop row cannot disagree |
| Colour | two flat fields per lantern colour, five colourways; the whole page changes | choosing a colour is choosing the room it stands in |
| Night | "Switch off the daylight" in the first view | the product demonstrates itself before any claim |
| Dial | lumens, hours, reading distance and path distance move together | the trade is honest: brighter is shorter |
| Type | Gabarito, self-hosted (OFL) | round, sturdy, like the object |
| True size | a part at 1:1 on screen, set with a bank card | "is this the one I broke?" answered without a ruler |

## Storyboard as built

Day, name, price and colour · taken apart, nine names and prices · dusk and the dial · **nine shadows** (peak, pinned, one part per step) · all parts with how to change each · what it cannot do · delivery · night again, "Good until 2036. After that we publish the drawings."

On a phone the shadow keeps the upper half and the price card sits under the thumb.

## Parts used

`techniques/recipes/scenes/_stage.js`, the scene page's light and bevel rules, the SVG page's section hatching, kit CSS. New here: [`lantern.js`](js/lantern.js) (the object), [`set.js`](js/set.js) (room, light, shadow), [`drawing.js`](js/drawing.js) (dimensions), [`cart.js`](js/cart.js).

## Worth learning

Make one measured data file first and draw everything from it. The wall drawing is a real projection of the part's outline, so its dimension lines sit where they should.

## Honest weaknesses

Seen only in software rendering, never on a real phone. three.js comes from jsDelivr; without it, still pictures of each colour stand in. True size depends on the visitor setting their screen once. The company does not exist and the checkout says so.
