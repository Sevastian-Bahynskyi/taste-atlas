# Scenes: 3D in code that can carry a page

Six composed scenes are in [`recipes/scenes/`](recipes/scenes/_stage.js); see them in [`recipes/gallery.html`](recipes/gallery.html). This page is how to direct a new one. Drawings are in [SVG](svg.md), timing in [choreography](choreography.md), single effects in [the catalog](catalog.md), models and photos in [assets](assets.md).

**Use 3D whenever** going round, into or through something makes people want it, understand it or remember it. It can be one object that comes back in every section, several scenes, or a whole world. For a hero object, modelling by script in Blender with baked light ([assets](assets.md#a-model-of-your-own)) gets further than shapes put together in three.js; both beat a blob.

## Why model-made 3D looks cheap, and the fix

| You see | Cause | Fix |
|---|---|---|
| Grey plastic everything | Ambient plus one directional light, nothing to reflect | An environment of 3 to 6 soft boxes (`studio()`); metal and gloss *are* their reflections |
| Toy blocks | Razor edges | A radius on everything made: 1 to 3 % of the size (`roundedBox`, `lathe` with a bevel) |
| A floating object | No contact | Contact shadow from below plus one soft cast shadow |
| Dull and dirty | Underexposed, white painted `#ddd` | Expose so a white object reaches 235 to 250 at its lit side. Check the histogram, not your feeling |
| A video-game look | 75° field of view, camera at the middle | 50 to 135 mm for objects, 24 to 28 mm for rooms at eye height 1.6 m |
| No idea of size | Nothing known in frame | A scale cue: printed type, screws, a door, a jar, trees |
| A flat metal disc that is one grey | A plane mirrors one point of the room | Dish or dome it by 2 to 5 %, so the reflection slides across |
| Perfect surfaces | Constant roughness | Bump or roughness break-up at two sizes: grain under 1 mm, unevenness over 5 cm |
| Shadows that are black holes | No bounced light | Bake it, or tint the shadow with the sky and the nearest wall |
| "Abstract orb" | No subject | Name the thing in one noun a child knows, or don't build it |

## Direct it like a photograph

1. **Subject, verb, place** in a line: "a radio, turned to show its dial, on a blue studio table".
2. **Lens before position.** `lens(mm, aspect)` turns millimetres into a field of view.

| mm | Reads as | For |
|---|---|---|
| 18 to 24 | inside it, stretched | small rooms, speed |
| 27 to 35 | a person standing there | walks, streets, landscape |
| 50 to 60 | plain | tables, groups |
| 80 to 100 | a portrait, dignified | one product |
| 135 + | flat, graphic, expensive | details, layers of hills |

3. **Leave a place for the words.** Decide the copy zone per chapter and keep it under 15 % contrast: sky, wall, floor, water. Move the object off centre with `setViewOffset` (`shift` in [product-turntable](recipes/scenes/product-turntable.js)), not by turning the camera.
4. **Chapters, not orbit.** 3 to 6 fixed poses, each a good still, joined by eased moves (`shots()`). Each move changes one thing: distance, height or side. The camera goes round a thing, never through it.
5. **Move the object or the camera, not both.** On a turntable the lamps stay and the object turns, so every side meets the same key light.
6. **The first frame is the poster.** If p = 0 isn't the picture you would print, start later.

## Light

- **Product (studio):** key = a box as wide as the object is far away, high on one side, power 5 to 7. Strip = tall and narrow, other side and a little behind, power 8 to 12: the bright edge that cuts the object out. Top box for upper faces. A weak fill near the camera, 1 to 2.5, because a face turned to the lens mirrors what stands beside it. The floor's colour from below, 0.5. Add one shadow-casting directional light from the key and one rim from behind without shadow.
- **Sun:** one direction, warm, 5 to 6 against a sky of about 1, blue. Low sun (15 to 20°) for land and relief: long shadows are the drawing. High sun (50 to 60°) for colour and architecture.
- **Window:** a big soft source from one side and a darker opposite side. Never light a room evenly.
- **Environment maps are code:** a dark sphere with a few glowing planes, brighter in the middle than at the edge, through `PMREMGenerator`. That falloff shapes the highlight. `RoomEnvironment` is a fair default and looks like one.
- **Bake what doesn't move.** [`colour-house.bake.mjs`](recipes/scenes/colour-house.bake.mjs) path traces a plan of boxes into one 512 px map (150 KB, about 10 s for a draft, a minute for the final). Sky and bounce come from the map, the sun stays live for crisp edges. Terrain gets one shadow and one sky value per vertex. Nothing else buys as much realism per millisecond.

## Materials that read

| Material | Base colour (sRGB) | Rough | Metal | Also |
|---|---|---|---|---|
| Painted or moulded shell, white | `#f6f3ea`, never `#fff` | 0.5 | 0 | clearcoat 0.12, fine bump |
| Rubber | `#26272a` | 0.78 | 0 | stronger bump |
| Polished steel | `#c9ccce` | 0.24 | 1 | needs strips to mirror |
| Spun aluminium | `#d4d6d7` | 0.34 | 1 | anisotropy 0.85, dished |
| Leather | `#7a4526` | 0.66 | 0 | bump of short strokes, sheen 0.3 |
| Plaster wall | full colour, one step lighter than you think | 0.94 | 0 | trowel bump in real metres |
| Fired clay | `#b5512e` | 0.86 | 0 | speckle 1.2 |
| Leaves | 3 or 4 greens per tree | 0.42 | 0 | double sided, folded along the rib |

Black is `#17181a`. Coal is about 0.04 in linear light and snow 0.9; anything outside breaks the exposure. Metals have no "colour plus shine": their colour is the reflection's tint.

## Form

- Build from the way it is made: turned (`lathe`), moulded (two shells with a **shadow gap**), bent (extrude along a curve), cut (holes in a shape), repeated (instances). The parting line, screws and feet are what make it a product.
- Real holes and real knurls where the camera goes close; bump elsewhere.
- **Design every side the camera sees.** The back of the radio has a battery door, vents and a type plate, because a chapter ends there.
- Land needs erosion: ridged noise alone looks like crumpled paper. [ridge-flight](recipes/scenes/ridge-flight.js) runs water drops over it, then snow lies only where it is flat enough and trees stop at a line.
- Particles only ever form nameable things, sampled from surfaces with normals and lit ([acorn-to-chair](recipes/scenes/acorn-to-chair.js)). Dots must nearly touch, or the form is a sieve.

## Film

One pass does it all in `_stage.js`: depth of field, bloom, halation, exposure, a filmic curve, contrast, tint, vignette, grain, dither. Set these; don't stack libraries.

| Look | exposure | bloom | halation | contrast | vignette | grain | depth of field |
|---|---|---|---|---|---|---|---|
| Daylight product | 1.75 | 0.05 | 0.05 | 0.3 | 0.24 | 0.018 | 0.3, macro 1.1 |
| Noon architecture | 0.98 | 0.03 | 0.03 | 0.22 | 0.16 | 0.02 | 0 |
| Last sun | 1.12 | 0.1 | 0.09 | 0.28 | 0.25 | 0.03 | 0 |

- **Colour management:** colours in sRGB, all light in linear, one tone curve at the very end, then gamma. Here the renderer outputs linear and the film pass finishes. Data textures (bump, roughness) are `NoColorSpace`. A washed-out or neon scene is nearly always gamma applied twice or never.
- Bloom above 0.2 is the default look of 2015. Depth of field is a pointer: use it where one thing matters, never on a wide view. Grain changes at 18 fps, not 60.
- **Air:** fog in the sky's colour, thicker low down, warmer toward the sun. It gives distance and hides the edge of the world.

## The contract

```js
import { mount } from "./recipes/scenes/product-turntable.js";
const s = await mount(stage, { by: "scroll", track: section, shift: 0.16, body: "#f6f3ea" });   // some scenes load a map first: always await
s.seek(0.33); s.frame(0.66, 0); s.destroy();
```

```css
/* the stage stays, the page scrolls past: 100svh per chapter, plus one */
.track { height: 400svh } .stage { position: sticky; top: 0; height: 100svh; background: #8fbdd2 url(posters/product-turntable.webp) center / cover }
```

To start your own: `createStage(el, opts, ({ scene, camera, film, renderer }) => ({ render(p, t) {…}, resize?, dispose? }))`. Full-screen shader scenes use [`_shader.js`](recipes/scenes/_shader.js) instead and need no three.js (12 to 17 KB): [lido](recipes/scenes/lido.js), [plaster-relief](recipes/scenes/plaster-relief.js).

- **Poster first.** Paint the still, mount after first paint and only within one screen of the viewport. If WebGL is missing or the context is lost, the poster is simply still there.
- **Keep few WebGL contexts alive.** Browsers drop the oldest and phones run out of memory: share one canvas, or destroy a scene that has left before mounting the next.
- Real words stay in the DOM: a canvas headline needs the same `<h1>` for readers and search.
- Reduced motion: one designed frame, no scroll link. Touch: never trap the page's scroll; `touch-action: pan-y`.
- Bundlers: change the import line in `_stage.js` to `three` (0.170.0).

## Phone and budget

- Portrait is another picture. Shorten the lens (`shots(keys, portrait)`), centre the object, put copy above or below it. Look at 390×844 for every chapter.
- **Targets:** under 60 draw calls and 700 k triangles on desktop, half on a phone; pixel ratio capped at 1.75, 1.5 on phones; textures 512 to 1024; shadow map baked once if nothing moves; scene ready within 1.5 s of mounting.
- Slow? In this order: lower `maxDpr`, drop depth of field, halve the shadow map, fewer instances. Merge by material: the coloured house is one draw call.
- Script cost of all six is under 7 ms a frame here. **GPU time is not measured**: this machine has none. Test on a mid-range Android before promising 60 fps.

## Look at it critically

1. Render every chapter at 1440×900 and 390×844, and make one contact sheet. At thumbnail size: is it desirable, and is it obvious what it is?
2. Cover the object: is the light still interesting? Cover the light: is the shape?
3. Histogram: a clear peak of light and one of dark. All in the middle means flat.
4. Hold it beside a photograph of the same thing. List three differences and fix the first.
5. Look at the worst moments: between chapters, at the edges, at the back, at 1 × zoom on noise and stair-steps.
6. Would you buy it, eat it, go there? If not, the model or its light needs another round, not an effect on top.

| Scene | Fits |
|---|---|
| [colour-house](recipes/scenes/colour-house.js) | places, interiors, a page told as rooms |
| [product-turntable](recipes/scenes/product-turntable.js) | one object with details worth a chapter |
| [lido](recipes/scenes/lido.js) | summer, travel, a headline under water |
| [ridge-flight](recipes/scenes/ridge-flight.js) | outdoor, journeys, three beats of text |
| [acorn-to-chair](recipes/scenes/acorn-to-chair.js) | from material to product |
| [plaster-relief](recipes/scenes/plaster-relief.js) | a calm opening made of your own words |

