# Gallery recipes

Galleries and carousels the owner approved, rebuilt as dependency-free modules for the Taste Atlas guide page (December 2026). Each file starts with a header that states what it is, its inputs, what it returns and how it behaves on a phone. Every module:
- registers itself on `window.TG`;
- returns `dispose()`;
- stops off screen;
- respects `prefers-reduced-motion`;
- keeps vertical swipes for page scroll (`touch-action: pan-y`).

Styles are in `galleries.css`, prefixed per recipe.

| Recipe | Feel | Use it for | Approved as |
|---|---|---|---|
| [`velocity-ribbon.js`](velocity-ribbon.js) | Real screenshots on a WebGL ribbon that stretches and splits colour with speed, then snaps clean at rest | Opening of a portfolio, an index of work, a references wall | r4-velocity-gallery ("Love it") |
| [`curved-wall.js`](curved-wall.js) | Rows of plates wrapped round a cylinder you stand inside, drifting at different speeds | A collection of 20–40 items: shop wall, archive, case studies | r4-curved-shop-wall |
| [`card-deck.js`](card-deck.js) | A stack you throw aside one card at a time; the cards behind step forward in depth | 3–6 steps, features or products told one at a time | r4-stacking-cards-depth |
| [`before-after.js`](before-after.js) | Two full screenshots split by a handle you drag | Before/after, default vs fixed, two themes | owner brief, round 6 |
| [`demo-carousel.js`](demo-carousel.js) + [`demo-stage.js`](demo-stage.js) | Native scroll-snap row of heavy live demos; only the front one runs | Several WebGL or interactive demos on one page | showcase demos |
| [`reorder-list.js`](reorder-list.js) | A short list ordered by dragging the rows; press and hold on touch | Priorities, rankings, settings order | owner brief, round 6 |

**Rules of use**
- One gallery is the page's focal moment (A3). A second one sits lower and is quieter.
- Feed galleries real pictures (see [`../../assets.md`](../../assets.md)). A velocity ribbon of placeholders is slop with motion.
- On a phone, the gallery must fit the width and work with a thumb. Hover is never the only way in.
- Keep one WebGL context alive at a time. `demo-carousel` already does this for live demos.

`demo-stage.js` mounts a demo object of the showcase shape (`techniques/showcase/`) into a slide. The other modules have no dependencies.
