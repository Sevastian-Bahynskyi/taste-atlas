# Taste Atlas

Agent skills for **Claude Code** and **Codex** that choose good design references, audit web and app UI for AI slop and UX faults, and fix them. One structured knowledge base, read in layers, so an agent can tick rules off instead of guessing.

## Where to go

| Job | Go to |
|---|---|
| Choose a direction and build it | [`skills/taste-design`](skills/taste-design/SKILL.md) |
| Audit a screen, a site or an app | [`skills/taste-audit`](skills/taste-audit/SKILL.md) |
| Fix what the audit found | [`skills/taste-fix`](skills/taste-fix/SKILL.md) |
| Every rule on one page | [`RULES.md`](skills/taste-atlas/RULES.md) |
| Real references by quality | [`references/`](skills/taste-atlas/references/README.md) |
| How to build an effect | [`techniques/`](skills/taste-atlas/techniques/README.md) (sketches, not references) |
| The index the agent reads first | [`skills/taste-atlas`](skills/taste-atlas/SKILL.md) |

## What's inside

```
skills/
  taste-atlas/        the knowledge base (and its index, SKILL.md)
    RULES.md          L0: every rule as an ID and one checkable line
    quick/            L1: one page per family: rule, why, check, exception, accepted fix
    full/             L2: everything per ID: evidence and sources, examples, calibration, forbidden fixes
    references/       curated real sites, apps and OS features, organised by quality, then context
    techniques/       technique sketches: recipes, catalog, votes log, libraries and licences
    scripts/scan.mjs  dependency-free scanner for code-detectable tells
  taste-design/       choose qualities and references, propose directions, build, verify side by side
  taste-audit/        scan, walk RULES.md, report every ID as fail / ask / pass / n/a
  taste-fix/          one family per pass, accepted fixes only, verified on screen
data/                 the source of the generated pages: rules.json (and refs.json, qualities.json)
scripts/              build.mjs (generate), check-structure.mjs (verify)
index.html            a live page of the technique sketches (open over HTTP)
```

The rules: 12 taste (A), 14 UX laws (H) from Laws of UX, Nielsen Norman Group and the platform guidelines, 5 platform-floor checks (B) from WCAG 2.2, 98 sourced AI-slop tells (C G T L K I P M W U N D X) and 10 motion and effects rules (E). Each carries a severity and a confidence from the owner's blind before/after votes.

Run the scanner on any project: `node skills/taste-atlas/scripts/scan.mjs src/`.

## Install

The skills read each other's files, so install all four side by side.

**Claude Code** (user-wide):

```sh
git clone https://github.com/Sevastian-Bahynskyi/taste-atlas.git ~/.taste-atlas
for s in taste-atlas taste-design taste-audit taste-fix; do ln -s ~/.taste-atlas/skills/$s ~/.claude/skills/$s; done
```

**Codex:**

```sh
git clone https://github.com/Sevastian-Bahynskyi/taste-atlas.git ~/.taste-atlas
mkdir -p ~/.codex/skills && for s in taste-atlas taste-design taste-audit taste-fix; do ln -s ~/.taste-atlas/skills/$s ~/.codex/skills/$s; done
```

**One project only:** copy the four folders under `skills/` into the project's `.claude/skills/` or `.agents/skills/` folder.

Or use the skills CLI: `npx skills add Sevastian-Bahynskyi/taste-atlas`.

**Upgrading from effects-atlas:** remove the old `effects-atlas`, `slop-detector` and `unslop` links and install the four above. Tell IDs (C1 to X3) are unchanged.

## Editing

Rules live in `data/rules.json`; the pages under `RULES.md`, `quick/`, `full/` and `references/` are generated. Edit the data, then:

```sh
node scripts/build.mjs             # regenerate
node scripts/check-structure.mjs   # every ID in all layers, links, anchors, orphans, size budgets
```

## Credits

The tells cite their sources inline; quotes are short paraphrases. The tell format and several mobile tells build on Expo's `native-slop` notes (MIT), Draftbit's mobile taste skill (MIT), the `unslop` signs by Damir Sokolovsky (CC BY 4.0), Emil Kowalski's animation skills (MIT) and [impeccable](https://github.com/pbakaus/impeccable). The UX laws follow [Laws of UX](https://lawsofux.com) and [Nielsen Norman Group](https://www.nngroup.com); the platform floor follows [WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), the [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) and [Material 3](https://m3.material.io). The method was learned on a 2026 app redesign where an audit-only pass failed and a references-first pass worked.

The technique recipes were written for this repository. Several are modelled on ideas from [Paper Shaders](https://shaders.paper.design), [Magic UI](https://magicui.design), [The Book of Shaders](https://thebookofshaders.com) and other sources listed in [`techniques/libraries.md`](skills/taste-atlas/techniques/libraries.md); check licences there before you copy anything.

MIT licence.
