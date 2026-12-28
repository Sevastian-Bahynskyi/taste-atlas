---
name: taste-atlas
description: Make a website or landing page, or change one that exists: redesign, improve, restyle, "make it look better", "make it wow", remove AI slop (deslopify), fix layout, spacing, type and colour, add a striking gallery, 3D object, shader or scroll scene. Also single parts of a page, visual references, a design review, and Expo / React Native apps. Дизайн и создание сайта, лендинга или приложения, анимации, редизайн, референсы, аудит интерфейса, убрать AI-слоп. Skip purely backend work.
---

# Taste Atlas

Make the page a very creative designer would make if they had the time. Nothing here is meant to hold you back. Colour, 3D, shaders, sound, giant type, odd layouts, jokes: all open.

Only two things are closed: [signs that nobody made a decision](slop.md), and anything that stops a person from using the page.

**One ordinary sentence should get what a page of expert direction would have got.** You write that page. If they left the look open, they choose once, between [running directions](make.md#let-them-choose-by-trying). Decide the rest and say it in a line. Ask for a fact only when it would change everything. Go on to a finished page you have looked at.

## Pick the job

| They want | Go to |
|---|---|
| a new site or page | [make.md](make.md) |
| a page that exists to be better: improve, redesign, restyle, deslopify, "make it wow" | [change.md](change.md) |
| one part: a gallery, a first screen, a menu, a button | [special.md](special.md), [elements](elements/README.md), then steps 5, 6 and 8 of [make.md](make.md) with `--job part` |
| an opinion or an audit | steps 1 to 3 of [change.md](change.md), then the gate with `--job audit`; report, change nothing |
| a small fix | make it, look at it, run the gate with `--job fix` |
| an Expo or React Native app | [mobile.md](mobile.md) |
| ideas | [running directions](make.md#let-them-choose-by-trying) made for their content, and which one you would take |

## Before a web job: the Playwright MCP

Look for the tools `browser_navigate`, `browser_click` and `browser_mouse_wheel` (they may carry a prefix, or sit in a list of tools you load first). **If they are missing, get them.**

```
claude mcp add playwright -- npx @playwright/mcp@latest --caps=vision --isolated --save-session
codex mcp add playwright -- npx @playwright/mcp@latest --caps=vision --isolated --save-session
```

A new server loads when the session starts. Until then, or in a host that never loads it, [`browser.mjs`](scripts/README.md#the-playwright-mcp-from-a-shell) drives the same server from the shell. If neither runs, give the [gate](scripts/README.md#browser-verification) a reason with `--no-mcp "why"` and say what you couldn't try.

Use the page with the MCP; measure it with `scripts/verify.mjs`. Both open addresses, so run the dev server or `npx serve <folder>`. After a wheel turn wait a moment before you look. The session log includes typed text: use test data and keep it private.

Use the same URL and a fresh private `--out` folder for the whole job. **Finished needs a fresh passing report:** `node <skill>/scripts/verify.mjs gate <url>`, then open the pictures, then `gate <url> --check` just before handing over. Use `--job change` for an existing page.

## What both pipelines come down to

1. **See it.** Know the thing, the people and the page as it is.
2. **Want it.** Find the picture that makes a stranger want this. A clever idea about something nobody wants to look at has lost already.
3. **Give every screen something to look at**, made for this page, rich enough to stand close to.
4. **Add something people will tell a friend about**, and carry its idea into the price list, the smallest control and the last screen.
5. **Look, compare with the best, fix the biggest gap, again** ([bar.md](bar.md)). Most of the time should go here.

## What is in the box

`<skill>` is the folder of this file. Run the tools with Node.

| | |
|---|---|
| [special.md](special.md) | 80 running pieces by what you have to show: collections, objects, places, processes, words, photographs. `node <skill>/scripts/take.mjs <id> <folder>` puts one into the project with everything it needs |
| `scripts/find.mjs <words>` | search all of it in plain words: `find.mjs show five products` |
| `scripts/choose.mjs` | shows running directions one at a time and keeps the decision |
| `scripts/verify.mjs` | `map` reads an existing page, `beside` compares, `strip` shows a movement, `gate` checks it all ([all tools](scripts/README.md)) |
| Craft | [3D: light, lens, materials](techniques/scenes.md) · [pictures, and a Blender studio for models](techniques/assets.md) · [drawing in SVG](techniques/svg.md) · [84 shaders and how to mount them](techniques/README.md) · [premium gradients](gradients.md) · [motion over a whole page](techniques/choreography.md) · [the phone](mobile/mobile-web.md) |
| Looking around | [real sites by the quality they have](references/index.md) · [award winners taken apart](sites/teardowns/README.md) · [81 named styles](styles.md) · [what each type of page must answer](sites/page-types.md) · [where to find more](sources.md) |
| Starting blocks | [kit](kit/README.md): `scripts/start.mjs <dir>` gives an empty project working menus, forms, dialogs and a basket. Its neutral look is there to be replaced. [Finished builds](builds/README.md) with their notes |

Open what the job needs, when it needs it.

**Other skills are welcome.** This one decides what to make and whether it is good enough. For how, use whatever is installed: [three.js](https://github.com/CloudAI-X/threejs-skills), [GSAP](https://github.com/greensock/gsap-skills), [Emil Kowalski](https://github.com/emilkowalski/skill) for interface motion, [Impeccable](https://github.com/pbakaus/impeccable) for interface craft, [frontend-design](https://github.com/anthropics/skills). In a project with its own design system, that system wins on tokens and components.
