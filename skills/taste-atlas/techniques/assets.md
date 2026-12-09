# Assets: where the real images, 3D and video come from

Layout skills move a page from bad to fine. Assets and art direction move it from fine to good. Every Claude-built site in the atlas that reached the bar had a human direction plus real, or consistently made, assets; the rejected ones had neither (see [`../references/README.md`](../references/README.md) and the round-5 report in `log.md`). So before building a hero, a product story or a gallery, decide where its assets come from. Write that decision down in the direction, next to the reference.

## Decide by what the screen needs

| The screen needs | Best source | Second best | Never |
|---|---|---|---|
| The product itself (app, device, object) | Real screenshots or screen recordings of the product; photos of the object | A 3D model built from it (Blender, a CAD export) | A generic device mock (P4), a stock "app" render |
| A physical product that does not exist yet | A 3D model made in Blender (script it from Claude through the Blender MCP or `blender --background --python`) | A photogrammetry or AI 3D draft (Meshy, Tripo), cleaned up in Blender | An abstract blob (P2) |
| People | Real people with consent: the team, customers, the owner's own photos | Documentary stock that shows a real situation | Placeholder faces (P3), floating torsos, AI faces (P1) |
| A world or mood (cinematic hero) | Footage or photos shot for it | **One consistent generated world**: same model, same seed and style prompt, same palette for every frame (the Pear pattern: Kling or Higgsfield clips scrubbed by scroll) | A mix of generated styles; a single generated image used as wallpaper |
| Material and light (glass, metal, ceramic, paper) | three.js physical materials with `RoomEnvironment` or an HDRI | CC0 textures and HDRIs (Poly Haven, ambientCG) | Faked shine with CSS gradients (G-rules: fake chrome, orb, foil) |
| Data, maps, terrain | Real data (open elevation, open map tiles where the licence allows, the product's own numbers) | Procedural data shaped like the real thing, labelled as a sample | Invented charts presented as real |
| Texture, grain, noise | Procedural in a shader (`recipes/shaders/`) | A small tiled CC0 texture | A large blurred JPEG |
| Icons | The platform's own set (SF Symbols, Material Symbols) or one open set used throughout (Lucide, Phosphor) | Hand-drawn by one designer in one style | Mixed sets, emoji as icons (I-rules) |

## Pipelines that worked (Claude-built, verified in round 5)

- **6G Studio:** Claude Code drove Blender from the command line for the avatar and the helix of work, and Figma through its MCP for layout. About 40 layout variants were tried, and frame times were measured in headless Chrome. Lesson: script the 3D, then let Claude iterate on composition.
- **Ridgeline:** real elevation data plus the Blender MCP for the terrain; React Three Fiber, GSAP and Lenis in Webflow through the Webflow MCP. Lesson: real data makes a 3D scene credible.
- **Meridian:** the product model was built by a Blender Python script. A `CLAUDE.md` set a budget of 3 MB and 60 fps, and checks at 1440×900 and 375×812. Lesson: a written budget and two fixed check sizes keep the quality from drifting.
- **Pear:** consistent generated clips (Kling, Higgsfield) cut into a scroll-scrubbed frame sequence, with three words per scene. Lesson: generated imagery passes P1 only when it is one deliberate world, not filler.

## Rules of thumb

- **One source per page.** Mixing photo, 3D render and illustration styles reads as assembled from parts. If you need two, give each its own section and its own light.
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
- **When there is no asset:** say so in the direction and design without it. A typographic layout, the product's real UI, or a procedural material is better than a stand-in. Don't fill the slot with a stock image to finish the job (P2, P5).

## Asking the owner

If the screen's quality depends on an asset you can't make well (real product photos, a shoot, a 3D model of a physical object), say so with the direction. Name the asset, what it must show, its size and budget, and the cheapest way to get it. A placeholder is only acceptable while it is labelled as one.
