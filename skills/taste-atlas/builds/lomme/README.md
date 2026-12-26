# Lomme: a shop page lit by the thing it sells

Home, repairs and a demo checkout. Plain ES modules, three.js from [`../vendor`](../vendor), no outside requests. Serve the repository over HTTP and open `index.html`. New, not judged by the owner.

**Brief.** A small lantern with nine replaceable parts, each sold as a spare for ten years. Visitors must want it, trust that it can be repaired, choose a colour, and buy the lantern or one part. **Level:** distinctive, with one real 3D object.

**Idea.** *Take the globe off and the lantern becomes a point of light. Hang a part in front of it and the wall shows its drawing, so you can find the one you broke.* The whole page is one room. Everything the shop has to say is light or shadow on the same wall.

**Rejected.** A torch that follows the cursor (any torch could have it). The page as a night of camping (mood without a job).

## Storyboard

| | What you see | What it does for the buyer |
|---|---|---|
| 1. Morning | sun through a window, the name painted on the wall, the lantern with its coin, matches, map and mug | size, price, five colours, buy; "Switch off the daylight" lights the lantern |
| 2. Nine parts, one coin | the lantern opens along a diagonal | every name and price on a line that ends on its part |
| 3. Dusk, Turn it | the sun goes, the lantern stands beside the mug | the knurled ring turns: lumens, hours, reading distance |
| 4. Nine shadows (peak) | the globe comes off, one part after another hangs on a thread, four rays run to the wall, the shadow is traced as a dimensioned drawing | price tag with steps, true size and Add; "What went wrong?" goes from fault to part |
| 5. All nine on one wall | nine drawings at one scale | the plain list: price and Add |
| 6. What it cannot do | a strip of cut paper before the lamp becomes a landscape | six limits; drag to move the light |
| 7. Facts | a second lantern hangs in the light and its shadow is the section | the table of facts beside it |
| 8. Delivery | morning again: the window panes on the wall are a calendar | bright days are the days it arrives, closed days are shuttered |
| 9. Night | the nine parts turn on a ring round the bare light | "Good until 2036. After that we publish the drawings." Last Add |
| Checkout | the same room at night, the bill hangs on a thread | the order turns the light up; if you bought a spare, its shadow is on the wall |

On a phone the object keeps the upper half, and words, price card and arrows sit under the thumb.

## Decisions

| | Value | Why |
|---|---|---|
| One source | `parts.js` holds millimetres, weights, prices, steps | model, shadow, drawing and price cannot disagree |
| Layout | the page's words are laid out in CSS; the camera is measured from them (`shots()` in `story.js`) | text and object never meet, at any size |
| Motion | the scroll is the only clock; only the thread, the ring and the light have a little inertia. The wall never rests between two parts: it takes the nearer one | you can stop, go back, link to a part (`#part-dial`) |
| Colour | five rooms; the page, the lantern, the basket and the receipt change together | you see the thing you are buying |
| Contrast | shades under the words after dark, and by day on the orange tables | checked by sampling the drawn pixels in all five colours |
| Type | Gabarito, self-hosted (OFL) | round, sturdy, like the object |

**Without 3D or scripts, or with very large text,** the same story is a stack of printed rooms: pictures of this scene per colour, drawings in SVG, all text and prices. The repairs page prints on one A4 sheet. A tab hidden for 30 seconds gives its graphics memory back.

## Files

- [`js/parts.js`](js/parts.js) the data. [`js/lantern.js`](js/lantern.js) and [`js/things.js`](js/things.js) the objects. [`js/papercut.js`](js/papercut.js) the paper landscape.
- [`js/set.js`](js/set.js) room, light and the shadow mask. [`js/story.js`](js/story.js) scroll to picture. [`js/page.js`](js/page.js) the shop, which works without the room.
- [`js/drawing.js`](js/drawing.js) sections and dimensions. [`js/cart.js`](js/cart.js), [`js/checkout.js`](js/checkout.js).
- `node make.mjs` rewrites the rows in the HTML after a change in `parts.js`. `node make-pictures.mjs` photographs the scene again (Playwright).

Shared: `techniques/recipes/scenes/_stage.js` for the film pass, the kit for buttons, forms, dialogs and toast.

## Worth learning

Make one measured data file first and draw everything from it. Let the page's text decide where the camera stands, then no screen size needs its own scene. Give the second half of the page the same object as the first, with new jobs.

## Prior art

Shadows as pictures are old: paper-cut theatre, and Moto Waganari's "Directing Shadows" (2011). We found no shop that uses a product's own shadow as its parts drawing.

## Honest weaknesses

Seen only in software rendering, never on a real phone or graphics card, so its speed there is unknown. A long page: about 15 screens at 1440 and on a phone. Between scenes the words fade, so for a short stretch the wall has only the lantern. On the smallest phones the part's description is hidden. True size depends on setting the screen once with a bank card. The company does not exist and the checkout says so.
