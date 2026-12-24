# SVG as a serious medium

Drawings made in code, good enough to carry a page. Thirteen finished ones are in [`recipes/svg/`](recipes/svg/_kit.js); see them run in [`recipes/gallery.html`](recipes/gallery.html) (serve the skill folder over HTTP). Search: `node scripts/find.mjs --draw map`. Real-time 3D is in [scenes](scenes.md), timing in [choreography](choreography.md).

**Pick SVG** when the picture has edges, labels, parts or states, must stay sharp, must be readable by assistive tech, or must be recoloured. Pick canvas for more than about 2 000 moving marks, a shader for light and fields, a photo for faces, food and hands.

## Why model-drawn SVG looks bad, and the fix

| You see | Cause | Do instead |
|---|---|---|
| A wobbly blob that is "an animal" | Handles guessed in one long path | List 8 to 20 **measured points** on the outline, run a spline through them (`spline()` in the kit). Move points, never handles |
| Parts that don't meet | Each part drawn in its own guess of space | One coordinate system and named anchors (`SHOULDER`, `WATER`). Derive parts from them |
| Clip-art flatness | One flat fill per shape | Three tones per form (light, body, shade) from **one light direction**, plus one cast shadow |
| Sticker look | The same outline round everything | No outline, or a weight system: 1 silhouette, 0.5 inner edge, 0.3 texture |
| Toy geometry | Circles and rounded rects used as they are | Break every primitive once: a cut, a taper, an overlap, a flat |
| Rainbow | Colours picked one by one | 5 to 7 colours; every tint is `mix(colour, light or shade, k)` in OKLab |
| Confetti detail | Random scatter | Detail follows form: feathers in rows, hatch along the surface, leaves at 137.5° |
| Right at 200 px, empty at 1200 | Never seen big | Judge at 1400 px wide; add the second and third level of detail there |

If a subject fails the silhouette test twice, change the subject. A heron, a pear, a pot, a boat and a fern are easy to name from their outline; a dog from the front, a hand or a crowd is not.

## Construct, don't guess

1. **Write the measurements first**, as data: proportions, angles, positions. Turned objects are `[position, radius]` lists ([exploded](recipes/svg/exploded.js)); a section is an outer and an inner profile ([brew-cutaway](recipes/svg/brew-cutaway.js)); an animal is a neck, a trunk and feathers placed in rows ([heron](recipes/svg/heron.js)).
2. **Project, don't fake.** Isometric: `x' = (x − y)·cos 30°, y' = (x + y)/2 − z`, one light per plane (top light, left middle, right dark). A circle in perspective is an ellipse whose axes come from the tilt. A cone's sides are the tangents of its two end ellipses, so take the convex hull of both.
3. **Let the structure make the detail.** A stem is a curvature integrated along its length, so growing, coiling and swaying are the same number changing ([herbarium](recipes/svg/herbarium.js)). Relief comes from heights ([route-map](recipes/svg/route-map.js)). Tone comes from a surface normal ([engraving](recipes/svg/engraving.js)).
4. **Seed all chance** (`rng(seed)`), so the drawing is the same on every visit and a bad roll can be replaced.
5. **Real numbers.** If it looks like data, it is: [daylight-year](recipes/svg/daylight-year.js) computes sunrise from latitude.

```js
import { root, s, spline, stroke, sample, mix, drive } from "./recipes/svg/_kit.js";
const back = [[-372,206],[-330,138],[-160,78],[50,84],[230,126],[372,164]];     // measured, then a spline through every point
s("path", { d: spline(back) }, g);
s("path", { d: stroke(sample(neck, 7), (u) => 35 - 22 * u ** 0.7) }, g);          // a line with a changing width: necks, stems, brush strokes
```

## Light, line, depth, colour

- **One light**, written down as a constant and used by every gradient, highlight, facet and filter. Shade is a cooler, darker version of the colour, never black. Give the shadow side a little bounce near the ground.
- **Metal** is a gradient *across* the form with hard steps: dark, mid, near-white at 25 to 35 %, mid, dark, a thin lighter edge. Matte is the same ramp with a third of the contrast. Use `gradientUnits="userSpaceOnUse"`, so neighbouring pieces share one ramp.
- **Depth without blur:** overlap, size, speed, and colour that moves toward the sky or water with distance (30 % per layer). Paper adds a soft shadow and a 1.5 px paler cut edge ([paper-dive](recipes/svg/paper-dive.js)).
- **A picture of light** needs a table, not a filter: one row per hour (sky top, middle, horizon, light, land, haze), everything mixed from the row ([day-lake](recipes/svg/day-lake.js)).
- **Gradients that behave:** 4 to 6 stops mixed in OKLab. SVG interpolates in sRGB, so two far stops go grey between. Rules in [gradients](../gradients.md).
- **Hatching** is tone by width, not by count: `width = gap × darkness × 0.7`, taper both ends, cross with a second family only above 60 % dark. Real hatched sections alternate direction where two parts touch.

## Filters as materials

**Alpha is height.** Draw the shape as a relief (more opaque = higher), blur it 1 to 2 px so edges become slopes, then light the slope with `feDiffuseLighting` and `feSpecularLighting`, multiply by the colour and clip. That gives wax, enamel and embossing. [`sealed-letter.js`](recipes/svg/sealed-letter.js) exports `material(defs, "wax" | "paper" | "press" | "riso" | "stamp")`.

| Material | Recipe | Numbers |
|---|---|---|
| Paper tooth | `feTurbulence` → diffuse light → multiply | frequency 0.4 to 0.5, 4 octaves, `surfaceScale` 0.5 to 0.8. Lower frequencies look like crumpled foil |
| Pressed type | inner shadow on the lamp side, light lip on the far side | offset 1.3 px, blur 1 |
| Wax | displacement 5, blur 2, `surfaceScale` 9, two highlights: exponent 34 and a wide 9 | body never white; one hot spot |
| Riso ink | noise as holes in alpha, `mix-blend-mode: multiply`, plates 1 to 2 px out of register | frequency 0.7 |
| Rough edge | `feDisplacementMap` | scale 2 to 5, or it looks melted |

Set `color-interpolation-filters="sRGB"`. A filtered group is repainted whenever anything inside it changes: filter still things, animate `transform` or `opacity` on a parent, keep filtered areas that must repaint under about 400 × 400 px.

## Motion

- **Drawing a line:** `pathLength="1"`, `stroke-dasharray="p 2"`. Don't combine it with `vector-effect: non-scaling-stroke`: the dashes are then measured in screen pixels, so the line stops short and repeats (seen in Chrome). Draw guides in the order a hand would.
- **Along a path:** `getPointAtLength` once into a table at mount, or CSS `offset-path`. Calling it per frame on a long path is slow.
- **Morphing:** same point count, matched start and direction, corners kept. Take the rotation out first and turn the shape in its own frame, or bars collapse through a point ([icon-morph](recipes/svg/icon-morph.js), `icon(el, "menu").to("close")`). Morph only between states of one thing.
- **Rigging:** give each joint a pivot and a limit. One control drives a chain (the heron's neck follows its head). Soft parts trail by 60 to 120 ms. Anticipate the other way first, hold 80 to 120 ms, then strike in 3 frames and recover in 20. Blinks take 90 ms closed-to-open, irregularly every 4 to 7 s, sometimes double. Breathing is 1 to 2 units at 0.25 Hz. Feet never slide.
- **Pure function of (p, t).** Every recipe draws a whole frame from story `p` (0..1) and life `t` (s). So it scrubs backwards, has a poster at any point, and can be tested ([`drive.js`](recipes/drive.js)).

```js
const h = mount(el, { by: "scroll", track: section });   // or by: "time", "none"; idle: true keeps it alive at rest
h.seek(0.4); h.frame(0.4, 2.5); h.destroy();              // ease there · draw exactly that · clean up
```

## Type in a drawing

- Labels that must be read: set the `viewBox` to the element's own pixel size (route-map, exploded), or scale the font by `12 / shown size` as daylight-year does. A 15-unit label in a 1000-unit drawing is 6 px on a phone.
- Halo with `paint-order="stroke"` and a stroke in the ground colour. Map lettering follows the thing it names: `textPath`, wide tracking for water and regions.
- Custom letters: one circle, one stem width, joins that overlap ([mark-assembly](recipes/svg/mark-assembly.js)). Four letters are a logo; a whole alphabet is a typeface, so use a real one.

## Phone, access, cost

- **Compose twice.** `fit: "slice"` crops scenes, `"meet"` keeps diagrams whole. For portrait give the view another crop and move the pieces (heron, sealed-letter), or turn the axis (exploded stands upright). The choice is made at mount: destroy and mount again when the orientation changes.
- `role="img"` with a title and a description of what is seen. Anything the drawing teaches is also in the page's text. Interactive ones take focus and arrow keys. Sliders are real `<input type="range">`.
- `touch-action: pan-y` on anything that drags sideways. Reduced motion shows one designed frame (`still`), never frame 0 of an empty stage.
- **Budget:** measured in Chrome on a slow 2-core machine, most recipes cost 1 to 3 ms of main thread a frame at 40 to 400 nodes. Rewriting long paths is the expensive part: the herbarium takes 11 ms, a relit engraving 18 ms. Mount those after first paint and let them rest.
- Merge marks of one colour into one path. Round to 2 decimals. Give every `id` a unique suffix (`uid()`): two copies sharing a gradient id break each other.
- Inline SVG under about 30 KB; larger still ones as a file. A finished frame can be saved: `svg.outerHTML`.

## Check a drawing

1. Render at 1400 px and at 390 px, and look at both. At 1400 ask what is still empty.
2. **Silhouette:** all fills black. Can a stranger name it?
3. **Squint** (blur 12 px): is there one clear light mass and one dark one?
4. **Flip** it horizontally: leaning, bent axes and uneven halves jump out.
5. **Seams:** zoom to 400 % where parts meet, and at five points of the story, not just the end.
6. **Truth:** would someone who owns the object nod? Which way does the thread turn, where does the shadow fall, does the bill open at the jaw?
7. Count colours, light directions and line weights. More than 7, 1 and 3 needs a reason.

## The recipes

| | Fits | |
|---|---|---|
| [paper-dive](recipes/svg/paper-dive.js) | a story with depth, one line through a page | layered sheets, scroll |
| [day-lake](recipes/svg/day-lake.js) | weather, travel, the visitor's own hour | 24 h of light |
| [heron](recipes/svg/heron.js) | a mascot or a place, 404 | rig, idle life, a strike |
| [exploded](recipes/svg/exploded.js) · [brew-cutaway](recipes/svg/brew-cutaway.js) | product anatomy · how it works | callouts · section with conserved volume |
| [three-colour-press](recipes/svg/three-colour-press.js) | a process with stations | isometric, runs by itself |
| [route-map](recipes/svg/route-map.js) · [daylight-year](recipes/svg/daylight-year.js) | journeys · personal data | relief and profile · 365 threads |
| [herbarium](recipes/svg/herbarium.js) · [engraving](recipes/svg/engraving.js) | gardens, food, books | grows · relit line by line |
| [sealed-letter](recipes/svg/sealed-letter.js) · [mark-assembly](recipes/svg/mark-assembly.js) · [icon-morph](recipes/svg/icon-morph.js) | invitations · brand openings · toggles | filters · construction · matched strokes |

None is judged by the owner yet. Recolour and reshape through the options at the top of each file. Change the subject by replacing the data, not by restyling: a second site with the same heron is a template.
