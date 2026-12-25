# Where to look, and how to rebuild what you see

The point of these sources is to know **what exists and what can be built**. A paywall on a prompt or on code does not hide the result: the live site, the preview video or the demo shows it. Look at it, understand it, build your own.

## Look, then rebuild
1. **Open the reference live** in the browser (vibe-browser, Playwright, or the owner's screen). Record a short clip ([`scripts/verify.mjs`](scripts/README.md) `ref <url>` captures stills and `strip` frame strips; a screen recording catches motion).
2. **Name what you see:** the element, the trigger (load, scroll, hover, tap, drag), the properties that change (position, scale, clip, blur, colour), the timing (duration, delay, stagger, spring or ease), what stays still.
3. **Measure, don't guess:** step through the recording frame by frame; read the DOM and CSS in DevTools when the site is public; note sizes at 390 and 1440.
4. **Rebuild from free parts:** CSS, Motion, GSAP (free), View Transitions, Paper Shaders, three.js, the open registries below; Reanimated, Gesture Handler, Skia and expo-haptics on mobile.
5. **Make it yours:** the content, palette and type come from the product; the mechanic may come from the reference.

**Licence lines that stay:** don't paste their code or their prompt text into a product; don't copy their images, fonts, logos or 3D files; a mechanic, a layout idea or a timing is free to learn from. Copyable licences (MIT, Apache-2.0, ISC, CC0) may be copied with the notice. Full list with licence classes: [`techniques/libraries.md`](techniques/libraries.md).

## Sources (owner-approved 10 Dec 2026)
| Source | What you get | Free part | Paid part | Best for |
|---|---|---|---|---|
| **Details** (details.so) | Hand-picked details from top live sites, filed by element (hero, footer, navigation, button, services, scroll and page transitions); remix to a prompt; MCP | browse | Pro $9/mo, Vault $19/mo (code + MCP) | finding 3–5 real options for one element |
| **Supahero** (supahero.io) | 573 hero sections, each linked to the live site | all | — | hero options |
| **Originkit** (originkit.dev) | 873 animated components: 317 backgrounds, 149 interactive, 118 animations, 95 text, 62 galleries, 44 image, 31 loaders, 30 buttons, 24 cursors; MCP | browse, a few copies a day | Pro $144/yr | effects and backgrounds |
| **KAWAI DESIGN** (kawai-text-animation.pages.dev) | 100 text animations, Copy Code | all | — | text reveals |
| **Use & Modify** (usemodify.com) | Hand-picked open-source typefaces | all (check each licence) | — | type with character |
| **shadcn registry directory** (ui.shadcn.com/docs/directory) | 650+ open registries: React Bits (221 animated), Magic UI, coss ui (Origin UI), Motion Primitives, Cult UI, Kokonut, Fancy, Animata, Aceternity | install with `npx shadcn add @registry/item` | some Pro tiers | real component code |
| **21st.dev** | 12,000+ community components with prompts | browse; 2 copies/day | $6/mo | discovery (the originals are in the directory above) |
| **getlayers.ai** (Textura) | Whole-site prompts; 13 free tools (text animation, cursors, ASCII, SVG to 3D, gradients) | free layers + tools | $139+ lifetime | cinematic references, free tools |
| **MotionSites** | Interactive site designs with prompts | browse | $129 / 3 months | looks to study |
| **Paper Shaders** (shaders.paper.design) | Grain, dither, halftone, fluted glass, paper, water, liquid metal, mesh gradients | all, Apache-2.0 | — | backgrounds and surfaces |
| **React Three Fiber** | Real 3D scenes | all, MIT | — | only when 3D is the signature (owner: maybe) |
| Godly, Awwwards, Land-book, Siteinspire, Mobbin (free: 4 screens/app) | Galleries of live sites and apps | browse | Mobbin full | wide looking |

**Breakdowns of award sites, found 24 Dec 2026, not yet approved by the owner:** [Animorio journal](https://animorio.com/en/journal) and [Rick Xi](https://rickcreates.com/design) describe how recent winners move, with timings. Our own measurements are in [sites/teardowns](sites/teardowns/README.md).

Not used: liquid-glass-js (owner: no; iOS has native glass), paying for prompt shops (we rebuild from looking), prompts.chat, uberdesigner (its [licence](https://uberdesigner.ai/license), read 25 Dec 2026, forbids using its templates for a tool that generates designs or prompts; open it only when the user asks and has their own account).

## App screens and motion
Use the [app index](mobile/apps.md), [structure](mobile/structure.md) and [mobile styles](styles/mobile.md) first. The [element pages](elements/README.md) pair specific screens with ordinary examples. Treat motion inferred from stills as a suggestion.

Checked 14 Dec 2026, not yet rated by the owner. How to use them: [mobile/references.md](mobile/references.md).

| Source | What you get | Free part | Paid part | Best for |
|---|---|---|---|---|
| **Pablooo MCP** (pablooo.club) | ~10,000 real iOS, Android and web screenshots searched by intent; vision-ready images; `claude mcp add --transport http pablooo --scope project https://mcp.pablooo.club` | all, no account | — | real app screens for any element |
| **iTunes Search / Lookup API** | Each app's App Store screenshots, description and release notes as JSON (`itunes.apple.com/search?entity=software`) | all, no key | — | an app's visual language; confirming a mechanic in the developer's words |
| **Mobbin MCP** (mobbin.com/mcp) | Screens, flows and sections from shipped apps | browsing is limited; no MCP | Pro $10/mo yearly | breadth of flows |
| **ScreensDesign MCP** (screensdesign.com/mcp) | 3,000+ top-grossing iOS apps recorded end to end, with revenue estimates | connect | Pro for research | paywalls and onboarding |
| **60fps.design MCP** (60fps.design/mcp) | iOS motion shots with frame breakdowns and SwiftUI code | browse the site | $29/mo | motion timing |
| **Refero MCP** (refero.design) | Web and iOS screens, flows and web styles | — | Pro, Team, Lifetime | web and iOS together |
| Spotted in Prod (spottedinprod.com) | Short clips of shipped iOS apps | browse | — | motion to watch |

## Install only when a project needs it
Keep a `taste.json` in the project listing the on-demand tools it uses (for example `{"tools": ["paper-shaders", "details-mcp"]}`); add an MCP with `claude mcp add --scope project …`, remove it with `claude mcp remove …` when the element is done.
