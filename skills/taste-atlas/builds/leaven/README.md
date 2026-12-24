# Leaven: a SaaS site without WebGL

Home with a working planner, price, sign-up, 404. Plain ES modules, no build. Serve the repository over HTTP and open `index.html`. The method is worth copying. The look, the numerals and the planner belong to this subject.

**Brief.** Software that plans a bakery's night: from the opening time and tomorrow's orders back to when each dough is mixed, shaped and baked in the ovens there are. A bakery owner on a phone at four in the afternoon must get it in ten seconds, try it without an account, see the price, start. **Level:** distinctive.

**Idea.** *The site is one bakery night read backwards: you set the doors, and every dough falls into place behind them, drawn as high as it has risen.*

Rejected: order dockets on a rail (any kitchen app could have it); a page that follows the clock (already the example under method 8 in [concept](../../sites/concept.md)); the three results of `directions.mjs`, which read the subject as "food" and offered a cut-open ingredient. The idea came from method 2 (it demonstrates itself) meeting a fact: leaven for a 06:30 opening is fed at 16:25, the hour the visitor is reading this.

## Decisions

| | Value | Why |
|---|---|---|
| Ground | `#a9d2ee`, then `#f0733a` ovens, `#ffcb52` proof, `#2b1710` night, `#d7ebf8` facts, blue again | blue sugar paper makes dough look whiter; after that the hour decides |
| Material | raw = pale dough, baked = crust with cuts. One light, top left; three tones and a cast shadow mixed for each ground | input and result differ by what they are made of, not by a label |
| Type | Sofia Sans Condensed 900 and Sofia Sans, 82 KB, self-hosted (OFL) | flat and loud beside round numerals; condensed keeps chart labels at 14 px |
| Motion | numerals re-roll 260 ms; loads trail the doors by 22 ms each, 340 ms ease-out; the chart is uncovered once from the doors backwards, 1.1 s | the night is pulled by the doors |
| One action | "Keep this plan", everywhere | the visitor already has one |

## Storyboard as built (1440 × 900: 8.3 screens, 390 × 844: 8.8)

| Beat | Screens, desktop / phone | Ground | Job |
|---|---|---|---|
| Two times: open 06:30, mix 22:35 | 1.0 / 1.0 | blue | the ten seconds. Both numbers come from the planner |
| **The night** (peak) | 1.0 / 1.1 | blue | try it: drag the doors, change orders, ovens, hands |
| The oven is the queue | 1.0 / 1.3 | ember | why backwards |
| Dough waits for nobody | 1.0 / 1.4 | butter | what 45 minutes late does to five breads |
| Then it hangs on the wall | 1.1 / 1.4 | rye | the printable sheet, free |
| What it does not do, price | 1.4 / 1.6 | sky | doubts, then two sentences of price |
| 16:25, feed the leaven | 0.9 / 0.9 | blue | first picture again, one step earlier: now |

Section times are read from the same plan and move with it.

## The planner

[`plan.js`](plan.js) has no page in it. Ovens are filled first, latest bake nearest the doors; then each load goes back through proof, shape and bulk to a shared mix; one leaven feeds them all. It tries every order of giving out the ovens (120 at most, 4 to 35 ms) and keeps the kindest. Times are minutes before opening, so moving the doors needs no new plan. If hands are busy the dough waits longer, and what passes its window is hatched and said. Ways out are offered only after they were solved. [`plan.test.mjs`](plan.test.mjs) checks 3,000 random nights: pieces add up, nobody is in two places, no step is cut short, every problem is reported.

Baking times: [poolish bread](https://www.kingarthurbaking.com/pro/formulas/french-bread-with-poolish) (bulk 2 h, proof 1 h), [baguettes](https://www.kingarthurbaking.com/pro/formulas/sourdough-baguettes) (20 min rest, 23 min bake), [pain au levain](https://www.kingarthurbaking.com/recipes/pain-au-levain-recipe) and a [6 h leaven at 26 °C](https://www.theperfectloaf.com/country-sourdough-less-levain-longer-autolyse), [70 % rye](https://www.thefreshloaf.com/node/69856/70-rye-ryebarley-mash) (30 min, then 50 to 60 min; rests a day), [croissants](https://www.weekendbakery.com/posts/classic-french-croissant-recipe) (2 h at 24 to 26.5 °C), [cardamom buns](https://wwww.swedishfood.com/biscuits-and-cakes/cardamom-buns). Deck of four 40 × 60 trays: [range](https://www.wachtel.de/fileadmin/Broschueren/Englisch/Produktpalette_ENG_ONLINE.pdf). **Our own estimates:** how long a dough may wait past ready, freshness limits, loads per deck, minutes of handwork, heating 4 °C and cooling 2 °C a minute.

## Parts used

Kit CSS (tokens, reset, base, layout, buttons, forms, print), `env.js`, `form.js` with its own `send`. Changed: the kit's stepper and plan cards did not fit, so `.count` and the oven tower are new. SVG page: centre lines from measured points, one light, "judge at 1400 px". No GSAP: one short frame loop that ends.

| File | Does |
|---|---|
| [`digits.js`](digits.js), [`breads.js`](breads.js) | strands of dough become numerals and five breads, as SVG strings |
| [`chart.js`](chart.js), [`night.js`](night.js) | the drawing as numbers and markup; the controls on it |
| [`prerender.mjs`](prerender.mjs) | writes the default night into the HTML: complete before, or without, scripts. Run after changing a drawing or the planner |

**Measured** (headless Chrome, 4× throttle, 390 px): 0 animation frames at rest, no WebGL, no layout library.

## Hard, and how it was solved

- **Bread numerals looked like balloons** while strands had one width. Tapered ends, slanted cuts that skip where a strand crosses itself, and no outline on the cuts made them bread.
- **A chart of thin bars said nothing.** Letting thickness be volume made mix, rise, knock-back and proof readable without a legend, and gave the site its picture.
- **Phone.** Sideways, a 25 minute bake is 8 px. Turned upright, time runs up, the breads stand on the door line, and the controls sit in the empty afternoon, under the thumb.

## Honest weaknesses

The drag was tested with a mouse and emulated touch, not on a phone in a floury hand. The planner knows one mixer, one leaven and equal ovens. "Say how late you are" and importing orders are described but not in the demo. The sign-up answers are simulated (`taken@`, `slow@`, `down@`, code 1625). Not judged by the owner yet.
