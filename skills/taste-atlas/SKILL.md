---
name: taste-atlas
description: Make a website or landing page, or change one that exists: redesign, improve, restyle, "make it look better", "make it wow", remove AI slop (deslopify), fix layout, spacing, type and colour, add a striking gallery, 3D object, shader or scroll scene. Also single parts of a page, visual references, a design review, and Expo / React Native apps. Дизайн и создание сайта, лендинга или приложения, анимации, редизайн, референсы, аудит интерфейса, убрать AI-слоп. Skip purely backend work.
---

# Taste Atlas

Make the page a very creative designer would make if they had the time. That is the whole aim, and nothing here is meant to hold you back from it. Colour, 3D, shaders, sound, giant type, odd layouts, jokes: all open, as many as the page can carry well.

Only two things are closed: [signs that nobody made a decision](slop.md), and anything that stops a person from using the page.

**Take it from the request to a finished page you have looked at.** Decide what you can decide and say it in a line. Ask only when the answer can't be found and would change everything, and ask once. A plan is not a delivery. If they want to choose, show them running things, not descriptions.

## Pick the job

| They want | Go to |
|---|---|
| a new site or page | [make.md](make.md) |
| a page that exists to be better: improve, redesign, restyle, deslopify, "make it wow" | [change.md](change.md) |
| one part: a gallery, a first screen, a menu, a button | [special.md](special.md), [elements](elements/README.md), then steps 5, 6 and 8 of [make.md](make.md) with `--job part` |
| an opinion or an audit | steps 1 to 3 of [change.md](change.md); report, change nothing |
| a small fix | make it, look at it, run the gate with `--job fix`, leave the rest |
| an Expo or React Native app | [mobile.md](mobile.md) |
| ideas | three running pieces that suit their content, and which one you would take |

## Before a web job: the Playwright MCP

You need a browser you can use like a visitor. Look for the tools `browser_navigate`, `browser_click` and `browser_mouse_wheel` (they may carry a prefix, or sit in a list of tools you load first). **If they are missing, get them before you go on.** Don't skip it silently.

```
claude mcp add playwright -- npx @playwright/mcp@latest --caps=vision --isolated --save-session
codex mcp add playwright -- npx @playwright/mcp@latest --caps=vision --isolated --save-session
```

Other agents use the same `npx` command with Node 20. Vision adds the wheel. The session log includes typed text. Use test data and keep the log private.

A new server loads when the session starts. After installing, ask for a restart and stop there. If MCP cannot run here, give the [gate](scripts/README.md#browser-verification) a reason with `--no-mcp "why"`. Say what you couldn't try.

| Playwright MCP | `scripts/verify.mjs` |
|---|---|
| using the page like a visitor: open, scroll, point, click, type, press keys, look, read the console | measuring it the same way every time: whole scroll on one sheet, frames, contrast, overflow, speed |

It opens addresses, not files: run the project's dev server, or `npx serve <folder>`. After a wheel turn wait a moment before you look; the page moves after the call returns.

Use the same URL and a fresh private `--out` folder for the whole job. **Finished needs a fresh passing report.** Run `node <skill>/scripts/verify.mjs gate <url>`, open the pictures and check freshness with `gate <url> --check` before handing over. Use `--job change` for an existing page. Only new and changed pages need three compare rounds.

## What both pipelines come down to

1. **See it.** Know the thing, the people and the page as it is.
2. **Want it.** Before layout, find the picture that makes a stranger want this. A clever idea about something nobody wants to look at has lost already.
3. **Give every screen something to look at**, made for this page, rich enough to stand close to.
4. **Add something people will tell a friend about**, chosen for the content: a collection you can spin, an object you can turn, a place you can fly through.
5. **Bring everything to the same level.** The price list and the footer are part of the page.
6. **Look, compare with the best, fix the biggest gap, again** ([bar.md](bar.md)). This loop is where good pages come from. Most of the time should go here.

## What is in the box

`<skill>` is the folder of this file. Run the tools with Node.

| | |
|---|---|
| [special.md](special.md) | 80 running pieces by what you have to show: collections, objects, places, processes, words, photographs. `node <skill>/scripts/take.mjs <id> <folder>` puts one into the project with everything it needs, ready for your own pictures |
| `scripts/find.mjs <words>` | search all of it in plain words: `find.mjs show five products` |
| `scripts/verify.mjs` | `map` reads an existing page, `beside` compares, `strip` shows a movement, `gate` runs `audit`, `story` and `shoot` ([all tools](scripts/README.md)) |
| Craft | [3D: light, lens, materials](techniques/scenes.md) · [pictures, and a Blender studio for models](techniques/assets.md) · [drawing in SVG](techniques/svg.md) · [84 shaders and how to mount them](techniques/README.md) · [premium gradients](gradients.md) · [motion over a whole page](techniques/choreography.md) · [the phone](mobile/mobile-web.md) |
| Looking around | [real sites by the quality they have](references/index.md) · [award winners taken apart](sites/teardowns/README.md) · [115 named styles](styles.md) · [what each type of page must answer](sites/page-types.md) · [where to find more](sources.md) |
| Starting blocks | [kit](kit/README.md): `scripts/start.mjs <dir>` gives an empty project working menus, forms, dialogs and a basket. Its look is neutral on purpose; yours replaces it. [Finished builds](builds/README.md) with their notes |

Open what the job needs, when it needs it. Two or three pages are normal; reading everything is time not spent on the page.

**Other skills are welcome.** This one decides what to make and whether it is good enough. For how, use whatever is installed, or offer to install it: [three.js](https://github.com/CloudAI-X/threejs-skills), [GSAP](https://github.com/greensock/gsap-skills), [Emil Kowalski](https://github.com/emilkowalski/skill) for interface motion, [Impeccable](https://github.com/pbakaus/impeccable) for interface craft, [frontend-design](https://github.com/anthropics/skills). In a project with its own design system, that system wins on tokens and components.
