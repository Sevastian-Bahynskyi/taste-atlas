# Taste Atlas

Your agent ships the average: the same centred headline, three cards and a purple gradient for every brief. Taste Atlas is a free folder of design knowledge that **Claude Code**, **Codex**, **Cursor** and other AI coding tools read before they build. With it you get:

- **Whole websites** that make people want the thing, with real pictures and moments worth sending to a friend, built and compared with the best until they hold up.
- **App screens and flows** in React Native, start to finish, with the states where things go wrong.
- **Parts and styles**: the elements of a page with many ways to build each one, named styles, and shaders to start from.
- **A better version of the site you have:** it looks at every part, decides what to keep, restyle, rebuild or add, removes the AI look and puts something of its own there.

Say “make me a site for my ceramics studio”, “redesign this page, it looks like AI” or “three gallery ideas for a ceramicist, on a phone”. You don't have to know how to brief a designer. If you leave the look open, it thinks like an art director, shows you two or three small working directions to try, and builds the one you pick. Say “you choose” and it won't stop to ask; describe what you want and it builds that. Ask for options or an opinion and it changes nothing. Any language works.

**See it:** [sevastian-bahynskyi.github.io/taste-atlas](https://sevastian-bahynskyi.github.io/taste-atlas/), with finished sites to walk into. The [Mobile tab](https://sevastian-bahynskyi.github.io/taste-atlas/mobile/) has app flows you can play in the browser. The source is in [`site/`](site/).

Taste Atlas V5 is on `main`. The [previous version](https://github.com/Sevastian-Bahynskyi/taste-atlas/tree/legacy/pre-v5) is available on `legacy/pre-v5`.

## Where to go

| Job | Go to |
|---|---|
| The entry point the agent reads first | [`skills/taste-atlas/SKILL.md`](skills/taste-atlas/SKILL.md) |
| Choosing a creative direction and checking the details | [Creative brief](skills/taste-atlas/brief.md), [small parts](skills/taste-atlas/small-parts.md) |
| Making a page, from request to finished | [`make.md`](skills/taste-atlas/make.md) |
| Changing a page that exists: improve, redesign, remove the AI look | [`change.md`](skills/taste-atlas/change.md) |
| 80 running pieces by what you have to show | [`special.md`](skills/taste-atlas/special.md) |
| Comparing with the best and fixing the gap | [`bar.md`](skills/taste-atlas/bar.md), [25 sites taken apart](skills/taste-atlas/sites/teardowns/README.md) |
| Signs that nobody decided | [`slop.md`](skills/taste-atlas/slop.md) |
| A base to start from | [web kit](skills/taste-atlas/kit/README.md), [React Native kit](skills/taste-atlas/native/kit/README.md) |
| Drawing, 3D and motion in code | [a Blender studio](skills/taste-atlas/techniques/assets.md#a-model-of-your-own), [SVG](skills/taste-atlas/techniques/svg.md), [3D scenes](skills/taste-atlas/techniques/scenes.md), [choreography](skills/taste-atlas/techniques/choreography.md) |
| The seven sites in the [corridor](https://sevastian-bahynskyi.github.io/taste-atlas/#builds) | [Selected sites](special-sites/), [door order and descriptions](site/src/data/builds.json) |
| Finished examples, brief to page | [`builds/`](skills/taste-atlas/builds/README.md) |
| Ways to build an element | [`elements/`](skills/taste-atlas/elements/README.md) |
| Named styles | [`styles.md`](skills/taste-atlas/styles.md) |
| Where to look, and look-then-rebuild | [`sources.md`](skills/taste-atlas/sources.md) |
| Live references | [`references/`](skills/taste-atlas/references/index.md) |
| App work: native first, motion, real apps, libraries, slop | [`mobile.md`](skills/taste-atlas/mobile.md) and [`mobile/`](skills/taste-atlas/mobile/) |
| React Native flows and demos you can run in the lab app (`native-lab/`) | [`native/`](skills/taste-atlas/native/README.md) |
| Everything tried so far, liked and rejected, with running demos | [`library/INDEX.md`](skills/taste-atlas/library/INDEX.md) |
| This repo's own effect recipes | [`techniques/`](skills/taste-atlas/techniques/README.md) |

## What's inside

```
skills/taste-atlas/
  SKILL.md        picks the job and says what good means
  make.md         a new page, in eight steps
  change.md       a page that exists: look, understand, decide about every part, rebuild, compare
  special.md      running pieces by what you have to show
  bar.md          comparing with the best, and the rounds that close the gap
  slop.md         the signs that nobody decided, and what to do instead
  sites/          what each type of page must answer, 25 award sites taken apart
  kit/            web foundation: tokens, components, behaviours, starter pages; no build step
  builds/         finished sites and an app made with the skill, with notes
  elements/       one page per element: ways, live examples (URL or reel + second), web and app build, references
  styles.md       named styles with palette, type and examples
  sources.md      sources (free and paid) and how to rebuild from looking
  references/     live references by element, quality and context (generated)
  library/        INDEX.md (verdicts, aliases, by element), demos/ (running code), view.html (runner); generated by scripts/build-library.mjs
  mobile.md       app entry: native first (Expo SDK 58), the distinctive layer, which Expo skill does what
  mobile/         composing flows, motion and haptics, benchmark apps by element, libraries, slop and craft markers, looking at real apps
  native/         a kit to start an app from, four whole flows, and React Native demos you can run in the lab app, native-lab/
  techniques/     recipes (a Blender studio, 13 SVG drawings, 6 3D scenes, 84 shaders incl. 25 transitions, galleries, showcase), effects catalog, libraries and licences, assets
  scripts/        search, take a piece, choose between running directions, read an existing page, compare, browser checks
native-lab/       Expo app that runs the native/ demos on a phone, the simulator or the web (bun run ios | web)
data/             refs.json, qualities.json (the reference atlas)
scripts/          build.mjs (generate), build-library.mjs, build-native.mjs (native index + lab registry), check-structure.mjs (verify)
archive/          earlier versions of the skill, kept for history
index.html        a live page of the technique sketches (open over HTTP)
```

## Install

One line, for Claude Code, Codex, Cursor and [more than 40 other agents](https://github.com/vercel-labs/skills):

```sh
npx skills add sevastian-bahynskyi/taste-atlas -g
```

To update it: `npx skills update taste-atlas -g`. The installer sends anonymous usage counts to its makers; `DISABLE_TELEMETRY=1` in front turns that off.

Without the installer, clone the repository and link the folder into your agent's skills (`~/.claude/skills`, or `~/.codex/skills` for Codex):

```sh
git clone https://github.com/Sevastian-Bahynskyi/taste-atlas.git ~/.taste-atlas
mkdir -p ~/.claude/skills
ln -s ~/.taste-atlas/skills/taste-atlas ~/.claude/skills/taste-atlas
```

For websites it also needs the [Playwright MCP](https://github.com/microsoft/playwright-mcp) (Node 20), so your agent can use the page like a visitor. The skill checks for it and asks, or add it now:

```sh
claude mcp add playwright -- npx @playwright/mcp@latest --caps=vision --isolated --save-session
codex mcp add playwright -- npx @playwright/mcp@latest --caps=vision --isolated --save-session
```

This repository brings it along in [`.mcp.json`](.mcp.json). Restart the session after changing the command. The log includes what you type. Use test data and keep the log private. The [web gate](skills/taste-atlas/scripts/README.md#browser-verification) also needs Playwright and Chromium.

**Upgrading from round 7:** remove the `taste-design`, `taste-audit` and `taste-fix` links; `taste-atlas` does all three jobs now.

## Editing

```sh
node scripts/build.mjs             # regenerate references and element reference blocks
node scripts/build-library.mjs     # regenerate library/index.json + INDEX.md (add --lab <dir> to refresh demos from the private lab)
node scripts/build-native.mjs      # regenerate native/index.json + INDEX.md and the lab's demo registry
node scripts/check-structure.mjs   # links, anchors, orphans, size budgets, no images in references
node --test scripts/test-skill.mjs # set PLAYWRIGHT_FROM to include rendered checks
```

## Credits

Element ideas come from the creators credited on each element page (Kevin Kopp / Details, Arshan Adili, Dzianis Kravchu / Textura, Cindy Zhu, Charles Liu, Diego Aranda, Anthony Alexander) and from the live sites they show. The archived rule system cited its sources inline; see `archive/`. Craft guidance comes from [impeccable](https://github.com/pbakaus/impeccable), Emil Kowalski's skills and Expo's skills.

The technique recipes were written for this repository. Several are modelled on ideas from [Paper Shaders](https://shaders.paper.design), [Magic UI](https://magicui.design), [The Book of Shaders](https://thebookofshaders.com) and other sources listed in [`techniques/libraries.md`](skills/taste-atlas/techniques/libraries.md); check licences there before you copy anything.

MIT licence.
