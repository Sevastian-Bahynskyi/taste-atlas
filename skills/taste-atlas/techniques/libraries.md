# Libraries and sources

Where to find more effects, and what you may do with them. **Link or install; never paste restricted code** into a client repo or into this skill. Licences were checked in December 2026. Re-check before shipping.

## Licence classes

| Class | Meaning | Examples |
|---|---|---|
| **Copyable** | MIT, Apache-2.0, BSD, ISC, Zlib, Unlicense, CC0: copy with the notice | Magic UI, Motion Primitives, Fancy Components, Paper Shaders, gl-transitions, shaders.com's repo, three.js, OGL, canvas-confetti, COBE, Inigo Quilez's article snippets, this repo |
| **Install, don't redistribute** | Use in your product through their CLI or package; don't republish the source, and don't port it either | React Bits and Animate UI (MIT + Commons Clause: no redistribution "alone, in a bundle, or as a ported version", so never copy or port them into this skill; rebuild from the idea), Aceternity UI (custom licence: no resale or redistribution) |
| **Learn only** | Non-commercial, copyleft or all rights reserved: port the idea, write your own code | Shadertoy (default CC BY-NC-SA 3.0; copy only a shader whose own header says MIT, CC0, Unlicense or public domain), Lygia (dual: Prosperity 3.0 for everyone, non-commercial; the Patron licence, for sponsors and contributors, allows commercial use), Hydra (AGPL-3.0), The Book of Shaders (all rights reserved: links and unmodified screenshots only), Inigo Quilez's shader art (protected; only his article snippets are MIT) |
| **Check each item** | Mixed or unstated licences | 21st.dev, Skiper UI, Chamaac, shadcn.io shaders |

## Shader and effect libraries

| Source | Licence | Stack | Strongest for |
|---|---|---|---|
| [Paper Shaders](https://github.com/paper-design/shaders) | Apache-2.0 (keep LICENSE and NOTICE) | Vanilla, React | Mesh and grain gradients, dithering, halftone, fluted glass, paper texture, voronoi, liquid metal. 19 ported here as `paper-*.frag` |
| [shaders.com](https://shaders.com) · [repo](https://github.com/shader-effects-inc/shaders) | MIT for all 201 components in the repo; only the Pro library and the app are restricted | WebGPU (a TypeScript DSL that emits WGSL); React, Vue, Svelte, Solid, vanilla | 200+ composable effects: film grain, light leak, bokeh, tilt-shift, VHS, datamosh, flow field, engraving, duotone, transitions. Has an [llms.txt](https://shaders.com/llms.txt). 22 ported here to GLSL as `sc-*.frag` |
| [vgpu](https://github.com/vercel-labs/vgpu) and [its 21st.dev registry](https://21st.dev/@vgpu/library/vgpu) | MIT | TypeScript WebGPU | Agent-friendly WGSL components with validation |
| [VFX-JS](https://github.com/fand/vfx-js) | MIT | Vanilla, React | WebGL effects on DOM elements: glitch, RGB shift |
| [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) · [react-postprocessing](https://github.com/pmndrs/react-postprocessing) | Zlib / MIT | three.js / R3F | Merged-pass bloom, depth of field, noise, chromatic aberration |
| [three.js](https://github.com/mrdoob/three.js) (+ TSL, WebGPU examples) | MIT | Vanilla; [R3F/drei](https://github.com/pmndrs/drei), [Threlte](https://threlte.xyz), [TresJS](https://tresjs.org) | Anything 3D; bloom, lens flare, anamorphic, compute particles, procedural terrain |
| [tslfx](https://github.com/verekia/tslfx) | MIT | three.js TSL | VFX building blocks |
| [OGL](https://github.com/oframe/ogl) | Unlicense (stated only in package.json and the README; the repo has no LICENSE file) | Vanilla | Tiny WebGL: flowmaps, image effects |
| [curtains.js](https://www.curtainsjs.com) · [gpu-curtains](https://github.com/martinlaxenaire/gpu-curtains) | MIT | Vanilla | Shaders on DOM-synced image planes |
| [gl-transitions](https://gl-transitions.com) | MIT per file (479 of 482); `InvertedPageCurl` BSD-3, `StereoViewer` BSD-2: keep their notices | GLSL; npm also ships GLSL ES 3.00, WGSL, Metal, SkSL | 482 image transitions (npm `gl-transitions@3.7.0`). 60 imported here as `tr-*.frag` |
| [PixiJS filters](https://pixijs.io/filters/examples/) | MIT | Pixi | 2D filters: CRT, glitch, bloom |
| [WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | MIT | Vanilla | Pointer-driven fluid |
| [stegu/webgl-noise](https://github.com/stegu/webgl-noise) | MIT | GLSL | Safe simplex and classic noise |
| [Unicorn Studio](https://www.unicorn.studio) | Proprietary SaaS | No-code, embed | Layered WebGL scenes for designers |

## Component libraries (React unless noted)

| Source | Licence | Strongest for |
|---|---|---|
| [React Bits](https://reactbits.dev) | MIT + Commons Clause (install only; no copies or ports) | The widest free set of WebGL backgrounds (Galaxy, Liquid Ether, Dot Grid, Grid Distortion, Light Pillar) and text effects |
| [Aceternity UI](https://ui.aceternity.com) | Custom | Beams, lamp, glowing effect, sparkles, meteors, world map, pixelated canvas |
| [Magic UI](https://magicui.design) | MIT | Border beam, animated beam, globe, flickering grid, meteors, confetti |
| [Motion Primitives](https://motion-primitives.com) | MIT | Text scramble, border trail, text shimmer, spotlight |
| [Fancy Components](https://www.fancycomponents.dev) | MIT | Variable-font text, breathing text, gooey filter |
| [Animate UI](https://animate-ui.com) | MIT + Commons Clause | Backgrounds (stars, bubbles), animated primitives |
| [Cult UI](https://www.cult-ui.com) · [Eldora UI](https://www.eldoraui.site) · [Kokonut UI](https://kokonutui.com) | MIT | Assorted shadcn-style effects |
| [Lightswind UI](https://lightswind.com) | MIT (free part) | ASCII wave, shader backgrounds |
| [Skiper UI](https://skiper-ui.com) | Free + Pro; licence unstated | Image reveals, cursor trails |
| [21st.dev](https://21st.dev) | Per component | Discovery across all of the above |

## Animation and motion

| Source | Licence | Use |
|---|---|---|
| [Motion](https://motion.dev) | MIT | Springs, layout, scroll, React and vanilla |
| [GSAP](https://gsap.com) | Free, [own licence](https://gsap.com/standard-license) | SplitText, ScrambleText, DrawSVG, ScrollTrigger |
| [Rive](https://rive.app) | Runtime MIT; editor SaaS | Interactive illustrations with state machines (web, iOS, Android, React Native) |
| [Lottie](https://airbnb.io/lottie/) · [dotLottie](https://github.com/lottiefiles/dotlottie-web) | MIT | After Effects playback |
| [tsParticles](https://github.com/tsparticles/tsparticles) · [canvas-confetti](https://github.com/catdad/canvas-confetti) | MIT / ISC | Particles, confetti |
| [COBE](https://github.com/shuding/cobe) · [globe.gl](https://github.com/vasturiano/globe.gl) | MIT | Globes |
| [CSS scroll-driven animations](https://scroll-driven-animations.style) · [View Transitions](https://developer.chrome.com/docs/web-platform/view-transitions) | Platform | Scroll reveals and shared-element morphs with no library |

## Learning

- [The Book of Shaders](https://thebookofshaders.com): all rights reserved; read it, link it, don't copy its code
- [Inigo Quilez articles](https://iquilezles.org/articles/): domain warping, palettes, voronoi. Article code snippets are MIT (copy with credit); his shader art is not
- [Maxime Heckel](https://blog.maximeheckel.com): halftone, painterly, volumetrics, Moebius
- [Codrops](https://tympanus.net/codrops/): real-time ASCII and dithering, progressive blur, datamosh, dissolves
- [Shadertoy](https://www.shadertoy.com): learn from it, don't paste
- [fffuel](https://www.fffuel.co): grain, noise and gradient generators
- [Three.js Journey](https://threejs-journey.com)
