# Leaven: a SaaS site with rendered dough and no WebGL

Home with a working planner, price, sign-up, 404. Plain ES modules, no build. Serve the repository over HTTP and open `index.html`. The method is worth copying. The look, the numerals and the planner belong to this subject.

**Brief.** Software that plans a bakery's night: from the opening time and tomorrow's orders back to when each dough is mixed, shaped and baked in the ovens there are. A bakery owner on a phone at four in the afternoon must get it in ten seconds, try it without an account, see the price, start. **Level:** distinctive.

**Idea.** *The site is one bakery night read backwards: you set the doors, every dough falls into place behind them, and at the end one loaf un-bakes under your thumb, down to the bowl of leaven it came from.*

Rejected: order dockets on a rail (any kitchen app could have it); a page that follows the clock (already the example under method 8 in [concept](../../sites/concept.md)); the three results of `directions.mjs`, which read the subject as "food" and offered a cut-open ingredient. The idea came from method 2 (it demonstrates itself) meeting a fact: leaven for a 06:30 opening is fed at 16:25, the hour the visitor is reading this.

## Decisions

| | Value | Why |
|---|---|---|
| Ground | `#a9d2ee`, then `#f0733a` ovens, `#ffcb52` proof, `#2b1710` night, `#d7ebf8` facts, blue again | blue sugar paper makes dough look whiter; after that the hour decides |
| Material | raw = floured dough, baked = crust with cuts, rendered once offline from distance fields, one light from the top left. The site only shows pictures | input and result differ by what they are made of, not by a label |
| Type | Sofia Sans Condensed 900 and Sofia Sans, 82 KB, self-hosted (OFL) | flat and loud beside round numerals; condensed keeps chart labels at 14 px |
| Motion | a changed numeral drops onto the table, 280 ms; loads trail the doors by 18 ms each; the last section has no clock but the scroll; only the leaven moves by itself | the night is pulled by the doors |
| One action | "Keep this plan", everywhere | the visitor already has one |

## Storyboard as built (1440 × 900: 13 screens, 402 × 760: 12; six of them are the pinned ending)

| Beat | Ground | Job |
|---|---|---|
| You open at 06:30, so you mix at 22:35, and the loaf | blue | the ten seconds. Both numbers come from the planner; scrolling away already turns the loaf to dough |
| **The night** | blue | try it: drag the doors, change orders, ovens, people. On a phone it fits 690 px |
| 03:05, first bread goes in | ember | why backwards: each oven as one long mouth up to the doors |
| 00:35, first dough is cut | butter | how five breads fall when the oven is late |
| 22:35, mixing starts | rye | the sheet with tick boxes, free, one A4 up to fifty jobs |
| Three things it does not do, and the price | sky | doubts, then two sentences |
| **One loaf, backwards** (peak) | blue, ember, butter, rye, dusk, blue | the clock runs back through the visitor's own night in bread, then dough; it ends at 16:25: feed the leaven, keep this plan |

Section times are read from the same plan and move with it. Without motion the ending is a list of eight pictures with their hours; without scripts too.

## The planner

[`plan.js`](plan.js) has no page in it. Ovens are filled first, latest bake nearest the doors; then each load goes back through proof, shape and bulk to a shared mix; one leaven feeds them all. It tries every order of giving out the ovens (120 at most, 4 to 35 ms) and keeps the kindest. Times are minutes before opening, so moving the doors needs no new plan. If hands are busy the dough waits longer, and what passes its window goes slack and sour on the drawing, with the minutes on it. Ways out are offered only after they were solved. [`plan.test.mjs`](plan.test.mjs) checks 3,000 random nights: pieces add up, nobody is in two places, no step is cut short, every problem is reported.

Baking times: [poolish bread](https://www.kingarthurbaking.com/pro/formulas/french-bread-with-poolish) (bulk 2 h, proof 1 h), [baguettes](https://www.kingarthurbaking.com/pro/formulas/sourdough-baguettes) (20 min rest, 23 min bake), [pain au levain](https://www.kingarthurbaking.com/recipes/pain-au-levain-recipe) and a [6 h leaven at 26 °C](https://www.theperfectloaf.com/country-sourdough-less-levain-longer-autolyse), [70 % rye](https://www.thefreshloaf.com/node/69856/70-rye-ryebarley-mash) (30 min, then 50 to 60 min; rests a day), [croissants](https://www.weekendbakery.com/posts/classic-french-croissant-recipe) (2 h at 24 to 26.5 °C), [cardamom buns](https://www.swedishfood.com/biscuits-and-cakes/cardamom-buns). Deck of four 40 × 60 trays: [range](https://www.wachtel.de/fileadmin/Broschueren/Englisch/Produktpalette_ENG_ONLINE.pdf). **Our own estimates:** how long a dough may wait past ready, freshness limits, loads per deck, minutes of handwork, heating 4 °C and cooling 2 °C a minute.

## Parts used

Kit CSS (tokens, reset, base, layout, buttons, forms, print), `env.js`, `form.js` with its own `send`. The kit's stepper and plan cards did not fit, so `.count` and the deck oven are new. The renderer follows the raymarching recipe's idea, written for this subject. No GSAP.

| File | Does |
|---|---|
| [`oven/`](oven) | makes the pictures, never runs on the site: `dough.glsl.js` is the dough, `digits.js` the numerals' centre lines, `states.mjs` every state as numbers, `bake.mjs` draws them, `chart.mjs` and `og.mjs` take the no-script and share pictures |
| [`skin.js`](skin.js), [`chart.js`](chart.js), [`night.js`](night.js) | dough painted into a 2D canvas; the night as numbers; the controls on it |
| [`film.js`](film.js), [`back.js`](back.js) | 54 loaf and 16 leaven frames, ends first, then finer; the two places that scrub them |
| [`nums.js`](nums.js), [`time.js`](time.js), [`breads.js`](breads.js), [`top.js`](top.js) | numerals, breads that fall in three steps, the header that wears the ground under it |
| [`prerender.mjs`](prerender.mjs) | writes the default night into the HTML. Run after changing a drawing or the planner |

**Measured** (headless Chrome without a graphics card): dragging the doors 17 ms a frame at 402 px and 3× density, 33 ms at 1440; no animation frames at rest except beside the leaven; no WebGL. All frames together weigh 4.9 MB on a wide screen and 1.2 MB on a phone (every second frame); the first screen asks for half of the loaf only.

## Hard, and how it was solved

- **Bread drawn as SVG looked like balloons,** however many tones it got. Crust is roughness, flour and torn edges, so it is rendered: slow, once, offline, and shipped as pictures.
- **Strands on a chart read as baseball bats.** Dough is not one strand all night. Drawing what happens (one mass that rises, pieces cut from it that swell, bread in the oven) made it readable without a legend.
- **Phone.** Sideways, a 25 minute bake is 8 px. Turned upright, time runs up, the breads stand on the door line, the answer to a touch opens beside the finger, and all counters stay in view.

## Honest weaknesses

The drag was tested with a mouse and emulated touch, not on a phone in a floury hand. The planner knows one mixer, one leaven and equal ovens. What the account adds (own times, more nights) is described, not shown. The dough is one light and one flour; the bubbles of the ripe leaven are a little too round. The sign-up answers are simulated (`taken@`, `slow@`, `down@`, code 1625). Not judged by the owner yet.
