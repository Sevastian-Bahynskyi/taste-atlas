# Effects Atlas

Three agent skills for **Claude Code** and **Codex** that keep web and app UI from looking AI-made:

| Skill | What it does |
|---|---|
| [`effects-atlas`](skills/effects-atlas/SKILL.md) | Proposes and builds crafted visual effects (gradients, light, shaders, motion) from references, instead of improvising cheap ones. |
| [`slop-detector`](skills/slop-detector/SKILL.md) | Finds AI slop: 98 sourced tells across colour, gradients, type, layout, components, icons, imagery, motion, copy, UX and mobile, plus a code scanner and an audit protocol. |
| [`unslop`](skills/unslop/SKILL.md) | Fixes slop per tell, with accepted and forbidden fixes, without swapping one trend for another, and verifies every fix on screen. |

## effects-atlas

An agent skill that proposes and builds visual effects for web and app UI. It covers gradients, and also:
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

```
skills/slop-detector/
  SKILL.md          quick check and report format
  tells.md          98 tells: detect, why people read it as AI-made (sources), severity, what is not slop
  audit-protocol.md whole-site or whole-app audit
  taste.md          how "good" is decided; premium principles (shared with unslop)
  sources.md        every source the tells cite
  scripts/scan.mjs  dependency-free scanner for code-detectable tells
skills/unslop/
  SKILL.md          triage, passes, verification
  fix-protocol.md   per tell: accepted fixes, forbidden fixes, how to verify
```

Run the scanner on any project: `node skills/slop-detector/scripts/scan.mjs src/`.

## Install

**Claude Code** (user-wide):

```sh
git clone https://github.com/Sevastian-Bahynskyi/effects-atlas.git ~/.effects-atlas
for s in effects-atlas slop-detector unslop; do ln -s ~/.effects-atlas/skills/$s ~/.claude/skills/$s; done
```

**Codex:**

```sh
git clone https://github.com/Sevastian-Bahynskyi/effects-atlas.git ~/.effects-atlas
mkdir -p ~/.codex/skills && for s in effects-atlas slop-detector unslop; do ln -s ~/.effects-atlas/skills/$s ~/.codex/skills/$s; done
```

**One project only:** copy the three folders under `skills/` into the project's `.claude/skills/` or `.agents/skills/` folder.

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

The slop tells cite their sources inline; quotes are short paraphrases. The tell format and several mobile tells build on Expo's `native-slop` notes (MIT), Draftbit's mobile taste skill (MIT), the `unslop` signs by Damir Sokolovsky (CC BY 4.0), Emil Kowalski's animation skills (MIT) and [impeccable](https://github.com/pbakaus/impeccable).

MIT licence.
