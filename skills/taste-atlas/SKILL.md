---
name: taste-atlas
description: Design, improve or audit website and mobile UI, screens and components. Find visual references, choose a style, fix awkward layouts and remove AI slop. Дизайн сайта или приложения, редизайн, референсы, аудит интерфейса, убрать AI-слоп. Skip purely backend work.
---

# Taste Atlas

Start with the user's task, real content, existing brand, components and platform. Keep project conventions and working states. Atlas preferences are defaults. Work independently of other skills.

**Before proposing and before finishing**, reject decorative status dots, pulsing rings beside labels and coloured side stripes on cards, quotes, callouts or rows. Show state in words and emphasis. Group with spacing, headings or a whole surface. Keep meaningful chart, map, diagram and swatch marks. Keep “owner” and internal review language out of page copy.

## Pick the requested scope

- **Fix** — Make the smallest local repair directly. Preserve the rest. Skip inspiration and variants.
- **Audit** — Inspect the actual UI and code with [checks](checks.md). Report prioritised evidence, user impact and concrete fixes. No edits.
- **Improve** — Diagnose the weakest part of the task first. Preserve the brand and behaviour. Fix local issues directly. For a new direction follow [design](design.md).
- **Create** — Reuse established patterns for a component. For new screens or direction use [design](design.md). Propose in plain text and wait for a choice before changing direction unless already decided or delegated.
- **Explore** — Show distinct options with sources, fit and tradeoffs. Recommend one. Stop before building.

**App work** (Expo, React Native): start at [mobile](mobile.md). Choose the [primary object](mobile/structure.md), keep navigation native and give one moment to the product. Check [mobile details](mobile/details.md) before shipping.

## Retrieve only what helps

Resolve paths from this SKILL.md. For inspiration run `node "<skill>/scripts/find.mjs" cards-galleries` or replace the argument with an English term, alias or ID. Translate queries as needed. Use up to three results. Skip rejected ideas. Preview and confirm uncertain verdicts. If needed read one [element](elements/README.md) or [problem](problems.md). Without Node, grep [the index](library/INDEX.md) by alias. Never load whole indexes or browse demo code. Open only the chosen demo. See [library](library/README.md) for playback and verdicts. Keep personal decisions in the project.

## Verify changes

Review changed code and rendered states. During audits scan relevant files too. Run `node "<skill>/scripts/review.mjs" <changed UI files>`. Treat hints as leads. For web run `node "<skill>/scripts/verify.mjs" shoot <page> --out <private-temp-dir>` and **inspect** 390×844 and 1440×900 screenshots. See [tools](scripts/README.md) for setup. For apps use [native checks](mobile.md). If tools are missing use available browser/device or inspect source and flag gaps. Check focus, long labels, overflow, reduced motion and the main action. Apply [checks](checks.md) for screen work. On edits, correct regressions within scope and recheck. For audits report only. State what was actually tested.
