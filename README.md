# Effects Atlas

An agent skill for **Claude Code** and **Codex** that proposes and builds visual effects for web and app UI. It covers gradients, and also:
- auras and living light, grain, glass and refraction, chromatic aberration;
- dither, halftone, risograph and ASCII;
- particles, fluids, film and CRT looks, light along borders;
- moving type, transitions and image treatments.

**Live gallery:** https://sevastian-bahynskyi.github.io/effects-atlas/

The skill doesn't pick one component for you. When you ask for something fancy, it shortlists 2–4 options that fit your brand. Each option comes with the feeling it gives, where it would sit, how it's built, references and its cost. After you choose, it builds the effect from a working recipe.

## What's inside

```
skills/effects-atlas/
  SKILL.md          how the agent works: shortlist → (preview) → build → check
  catalog.md        every effect by family: feeling, fit, build, references, recipe
  principles.md     what makes an effect look premium or cheap, with sources
  libraries.md      where to find more: component libraries, shader collections, tools
  recipes/
    fx-runner.js    mounts any fragment shader on an element (WebGL2, no dependencies)
    shaders/        45 fragment shaders sharing _common.glsl
    css/effects.css CSS-only effects (edge glow, border beam, progressive blur, meteors…)
    js/effects.js   canvas and DOM effects (dot grid, constellation, flow field, scramble…)
    gallery.json    the gallery's index
index.html          the live gallery (open over HTTP)
```

## Install

**Claude Code** (user-wide):

```sh
git clone https://github.com/Sevastian-Bahynskyi/effects-atlas.git ~/.effects-atlas
ln -s ~/.effects-atlas/skills/effects-atlas ~/.claude/skills/effects-atlas
```

**Codex:**

```sh
git clone https://github.com/Sevastian-Bahynskyi/effects-atlas.git ~/.effects-atlas
mkdir -p ~/.codex/skills && ln -s ~/.effects-atlas/skills/effects-atlas ~/.codex/skills/effects-atlas
```

**One project only:** copy `skills/effects-atlas` into the project's `.claude/skills/` or `.agents/skills/` folder.

Or use the skills CLI: `npx skills add Sevastian-Bahynskyi/effects-atlas`.

## Use a recipe directly

```js
import { mountShader } from "./recipes/fx-runner.js";
const common = await (await fetch("recipes/shaders/_common.glsl")).text();
const body = await (await fetch("recipes/shaders/caustics.frag")).text();
const fx = mountShader(document.querySelector(".hero"), common + body);
// fx.dispose() when done
```

Every recipe:
- pauses off-screen;
- caps the pixel ratio;
- shows a still frame under `prefers-reduced-motion`;
- frees its WebGL context on dispose.

## Credits

The recipes were written for this repo. Several are modelled on ideas from:
- [Paper Shaders](https://shaders.paper.design), [React Bits](https://reactbits.dev), [Aceternity UI](https://ui.aceternity.com) and [Magic UI](https://magicui.design);
- [Shadertoy](https://www.shadertoy.com), [The Book of Shaders](https://thebookofshaders.com) and [Codrops](https://tympanus.net/codrops/).

See `libraries.md` for licences before you copy anything from those sources.

MIT licence.
