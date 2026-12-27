# Assets: where the real images, 3D and video come from

Layout skills move a page from bad to fine. Assets and art direction move it from fine to good. Every Claude-built site in the atlas that reached the bar had a human direction plus real, or consistently made, assets; the weak ones had neither. So before building a hero, a product story or a gallery, decide where its assets come from. Write that decision down in the direction, next to the reference.

## Decide by what the screen needs

| The screen needs | Best source | Second best | Never |
|---|---|---|---|
| The product itself (app, device, object) | Real screenshots or screen recordings of the product; photos of the object | A 3D model built from it (Blender, a CAD export) | A generic device mock, a stock "app" render |
| A physical product that does not exist yet | A 3D model made in Blender by script ([how](#a-model-of-your-own)) | A photogrammetry or AI 3D draft (Meshy, Tripo), cleaned up in Blender | An abstract blob |
| People | Real people with consent: the team, customers, their own photos | Documentary stock that shows a real situation | Placeholder faces, floating torsos, AI faces |
| A world or mood (cinematic hero) | Footage or photos shot for it | **One consistent generated world**: same model, same seed and style prompt, same palette for every frame (the Pear pattern: Kling or Higgsfield clips scrubbed by scroll) | A mix of generated styles; a single generated image used as wallpaper |
| Material and light (glass, metal, ceramic, paper) | three.js physical materials with `RoomEnvironment` or an HDRI | CC0 textures and HDRIs (Poly Haven, ambientCG) | Faked shine with CSS gradients |
| Data, maps, terrain | Real data (open elevation, open map tiles where the licence allows, the product's own numbers) | Procedural data shaped like the real thing, labelled as a sample | Invented charts presented as real |
| Texture, grain, noise | Procedural in a shader (`recipes/shaders/`) | A small tiled CC0 texture | A large blurred JPEG |
| Icons | The platform's own set (SF Symbols, Material Symbols) or one open set used throughout (Lucide, Phosphor) | Hand-drawn by one designer in one style | Mixed sets, emoji as icons |

## A model of your own

Blender runs without a window, from Python, so an agent can model, light and photograph an object by itself. This is the shortest way from "a cylinder with a colour" to something people want to buy. [`recipes/blender/studio.py`](recipes/blender/studio.py) is a small studio: turned shapes, printed labels, boxes with soft edges, fruit, glass, a window light with a bright edge, a seamless ground, stills, cut-outs, turntable frames and baked models. [`example_jar.py`](recipes/blender/example_jar.py) makes [this jar](recipes/blender/example_jar.webp) in half a minute.

```
uv run --python 3.13 --with bpy --with pillow example_jar.py out --quick      # bpy is Blender as a Python package, about 400 MB once
```

1. **Look at photographs of the real thing first** and write down proportions, wall thickness, where the parts meet, what is printed, what wears.
2. **Model what the eye checks:** the profile, rounded edges, the seam between lid and body, thickness of glass, the level of the liquid, the label as a real picture (design it like print).
3. **Add its company:** the ingredients, the tool, the hand-sized thing beside it.
4. **Light it like a packshot:** one large window from the side, a strip behind for a bright edge, a coloured ground. Long lens, camera a little above.
5. **Render small, look, correct**, five to ten times: quick renders take seconds. Then render large in the background.
6. **Take it to the page:** stills and cut-outs where it stands; `layers` where people put things in and take them out; 24 to 60 frames where it turns, opens, melts or wilts; a GLB with [baked light](recipes/blender/studio.py) where people hold it. For glass, liquid and chrome in three.js export plain shapes and use physical materials with an environment ([scenes](scenes.md)).

**Living and complicated things** come from one good part repeated with small differences. A leaf is a strip along a bent line: give it a width, a fold, a wave, a lighter midrib and some light coming through, then place forty with random turn, size and tone. That made [six recognisable house plants](../builds/fernway/making/plants.py) in about 150 lines, with one number that makes them wilt. The same goes for feathers, scales, tiles, bread crust, crowds.

**Draft first.** Render everything at half size with 10 to 16 samples, build the whole page with those, and start the final renders in the background when the layout is right. Render time is then never what you wait for.

## Pipelines that worked (sites built with an agent)

- **6G Studio:** Claude Code drove Blender from the command line for the avatar and the helix of work, and Figma through its MCP for layout. About 40 layout variants were tried, and frame times were measured in headless Chrome. Lesson: script the 3D, then let Claude iterate on composition.
- **Ridgeline:** real elevation data plus the Blender MCP for the terrain; React Three Fiber, GSAP and Lenis in Webflow through the Webflow MCP. Lesson: real data makes a 3D scene credible.
- **Meridian:** the product model was built by a Blender Python script. A `CLAUDE.md` set a budget of 3 MB and 60 fps, and checks at 1440×900 and 375×812. Lesson: a written budget and two fixed check sizes keep the quality from drifting.
- **Pear:** consistent generated clips (Kling, Higgsfield) cut into a scroll-scrubbed frame sequence, with three words per scene. Lesson: generated imagery reads as art direction only when it is one deliberate world, not filler.

## Rules of thumb

- **One world per page.** Photo, render and drawing can live together if they share light, colour and grain; thrown together they read as assembled from parts.
- **Ship a still first.** Poster frame or still render, then the video or WebGL mounts when it is on screen. On a phone, at most one autoplaying video at a time, muted with `playsinline`, and a poster.
- **Budgets:**
  - hero still: under 200 KB (AVIF or WebP at 2× the shown size);
  - hero video: under 1.5 MB, 6–8 s, H.264, plus a WebM if the platform allows;
  - 3D model: under 2 MB as GLB with Draco or Meshopt;
  - textures: up to 2K, KTX2 where the stack supports it.
- **Frame sequences** (scroll-scrubbed video): export 60–120 WebP frames rather than seeking a `<video>`, preload the first 10, and draw to a canvas.
- **Licences:** record each asset's source and licence next to it, in a `CREDITS.md` or the asset's folder.
  - CC0 (Poly Haven, ambientCG) needs nothing.
  - CC-BY (many Sketchfab models) needs visible credit.
  - Check the commercial terms of any generator plan before shipping its output.
  - Never use another brand's product photography or marketing renders.
- **When there is no asset:** make it (above, or a [drawing](svg.md)). Text alone is the last resort, and a stock picture that shows something else is worse than that.

## When you need something from them

If the screen's quality depends on an asset you can't make well (real product photos, a shoot, a 3D model of a physical object), say so with the direction. Name the asset, what it must show, its size and budget, and the cheapest way to get it. A placeholder is only acceptable while it is labelled as one.
