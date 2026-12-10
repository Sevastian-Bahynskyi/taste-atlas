# Taste Atlas

An agent skill for **Claude Code** and **Codex** that widens what an agent considers when it builds or corrects web and mobile UI. It knows the elements (navigation, tab bar, buttons, hero, lists, footers, backgrounds, text motion, transitions…), many ways to build each one and where each is live; named styles; 32 owner-approved live references; free and paid sources and how to rebuild from looking at them. Craft and checks come from the skills it routes to: [Impeccable](https://github.com/pbakaus/impeccable), Emil Kowalski's design-engineering skill, apple-design, Anthropic's frontend-design and the Expo skills.

## Where to go

| Job | Go to |
|---|---|
| The entry point the agent reads first | [`skills/taste-atlas/SKILL.md`](skills/taste-atlas/SKILL.md) |
| Ways to build an element | [`elements/`](skills/taste-atlas/elements/README.md) |
| A problem and the moves that solve it | [`problems.md`](skills/taste-atlas/problems.md) |
| Named styles | [`styles.md`](skills/taste-atlas/styles.md) |
| Where to look, and look-then-rebuild | [`sources.md`](skills/taste-atlas/sources.md) |
| Live references | [`references/`](skills/taste-atlas/references/index.md) |
| This repo's own effect recipes | [`techniques/`](skills/taste-atlas/techniques/README.md) |

## What's inside

```
skills/taste-atlas/
  SKILL.md        router, the 5-step flow, colour 2 + 1, who does what
  elements/       one page per element: ways, live examples (URL or reel + second), web and app build, references
  problems.md     problems and different moves for each
  styles.md       named styles with palette, type and examples
  sources.md      sources (free and paid) and how to rebuild from looking
  references/     32 live references by element, quality and context (generated)
  checks.md       the owner's craft rules
  mobile.md       native first; which Expo skill does what
  techniques/     recipes (45 shaders, galleries, showcase), effects catalog, libraries and licences, assets
  scripts/        verify.mjs: web captures, frame strips, reference recordings
data/             refs.json, qualities.json (the reference atlas)
scripts/          build.mjs (generate), check-structure.mjs (verify)
archive/          the round-7 rule system, kept for history (tag rules-v7)
index.html        a live page of the technique sketches (open over HTTP)
```

## Install

**Claude Code** (user-wide):

```sh
git clone https://github.com/Sevastian-Bahynskyi/taste-atlas.git ~/.taste-atlas
ln -s ~/.taste-atlas/skills/taste-atlas ~/.claude/skills/taste-atlas
```

**Codex:** the same link under `~/.codex/skills/`.

Install the skills it routes to as well: Impeccable, `emil-design-eng`, `apple-design`, the `frontend-design` plugin and the Expo plugin.

**Upgrading from round 7:** remove the `taste-design`, `taste-audit` and `taste-fix` links; their useful parts are in `taste-atlas/SKILL.md` now.

## Editing

```sh
node scripts/build.mjs             # regenerate references and element reference blocks
node scripts/check-structure.mjs   # links, anchors, orphans, size budgets, no images in references
```

## Credits

Element ideas come from the creators credited on each element page (Kevin Kopp / Details, Arshan Adili, Dzianis Kravchu / Textura, Cindy Zhu, Charles Liu, Diego Aranda, Anthony Alexander) and from the live sites they show. The archived rule system cited its sources inline; see `archive/`. Craft guidance comes from [impeccable](https://github.com/pbakaus/impeccable), Emil Kowalski's skills and Expo's skills.

The technique recipes were written for this repository. Several are modelled on ideas from [Paper Shaders](https://shaders.paper.design), [Magic UI](https://magicui.design), [The Book of Shaders](https://thebookofshaders.com) and other sources listed in [`techniques/libraries.md`](skills/taste-atlas/techniques/libraries.md); check licences there before you copy anything.

MIT licence.
