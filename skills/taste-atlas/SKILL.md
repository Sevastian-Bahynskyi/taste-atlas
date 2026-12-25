---
name: taste-atlas
description: Design, build, improve or audit websites, landing pages, web apps, mobile web and Expo / React Native apps, from a quiet product page to an award-level showpiece with SVG, shaders, 3D and scroll stories. Also single components, visual references, choosing a style, fixing awkward layouts and removing AI slop. Дизайн и создание сайта, лендинга или приложения, анимации, редизайн, референсы, аудит интерфейса, убрать AI-слоп. Skip purely backend work.
---

# Taste Atlas

Start with the user's task, real content, existing brand, components and platform. Keep project conventions and working states. Atlas preferences are defaults. Work independently of other skills.

**Before proposing and before finishing**, reject decorative status dots, pulsing rings beside labels and coloured side stripes on cards, quotes, callouts or rows. Show state in words and emphasis. Group with spacing, headings or a whole surface. Keep meaningful chart, map, diagram and swatch marks. Keep “owner” and internal review language out of page copy.

## Pick the requested scope

- **Fix** — Make the smallest local repair directly. Preserve the rest. Skip inspiration and variants.
- **Audit** — Inspect the actual UI and code with [checks](checks.md). Report prioritised evidence, user impact and concrete fixes. No edits.
- **Improve** — Diagnose the weakest part of the task first. Preserve the brand and behaviour. Fix local issues directly. For a new direction follow [design](design.md).
- **Component** — Reuse the project's patterns. Look up one [element](elements/README.md) and build it with its states.
- **Whole site or page** — Follow [sites](sites.md). See below.
- **App** (Expo, React Native) — Start at [mobile](mobile.md). See below.
- **Explore** — Show distinct options with sources, fit and tradeoffs. Recommend one. Stop before building.

For a new screen or direction, propose in plain text and wait for a choice, unless it is already decided or delegated (“just build it”, “your call”). When delegated, choose, say why in one line and build.

## Whole site

1. **Level.** Quiet product site, distinctive site or showpiece ([sites](sites.md) says what each spends effort on). A shop checkout is not a showpiece. A launch page is not a template.
2. **Idea.** One sentence that could only belong to this subject ([concept](sites/concept.md)). If a competitor's name fits in it, find another. Stuck or drifting to the usual look: `node "<skill>/scripts/directions.mjs" "<subject>"`.
3. **Storyboard.** Beats, rests, one peak, an ending ([storyboard](sites/storyboard.md)). For ordinary pages start from the [page type](sites/page-types.md).
4. **Base.** In an empty project run `node "<skill>/scripts/start.mjs" <dir>` and re-skin the [kit](kit/README.md) until it is unrecognisable. In an existing project use its own system.
5. **Signature first.** Build the one memorable thing alone, at both sizes, until it is excellent. Draw with [SVG](techniques/svg.md), [3D scenes](techniques/scenes.md), [shaders](techniques/README.md) and [gradients](gradients.md). If it stays mediocre, replace it with something simpler done perfectly.
6. **The rest, quieter.** Real copy and working controls, then motion as one [choreography](techniques/choreography.md). Design the [phone version](mobile/mobile-web.md) as its own page.
7. **Look, criticise, fix.** At least three rounds on real screenshots (below), then the [finish list](sites/finish.md).

[Finished builds](builds/README.md) show the whole path from brief to page. Read one build's notes for the method. Never reuse its look.

## App

Choose the [primary object](mobile/structure.md) and the [app type](mobile/app-types.md). Keep navigation native. Compose a multi-step task as a [flow](mobile/flows.md). Give one moment to the product. Start from the [native kit](native/kit/README.md) when the app has no theme or primitives. Check [mobile details](mobile/details.md) before shipping.

## Retrieve only what helps

Resolve paths from this SKILL.md. For inspiration run `node "<skill>/scripts/find.mjs" cards-galleries` or replace the argument with an English term, alias or ID. Translate queries as needed. Use up to three results. Skip rejected ideas. Preview and confirm uncertain verdicts. If needed read one [element](elements/README.md) or [problem](problems.md). Without Node, grep [the index](library/INDEX.md) by alias. Never load whole indexes or browse demo code. Open only the chosen demo. See [library](library/README.md) for playback and verdicts. Keep personal decisions in the project. Other installed skills can help with one specific job: see [optional help](design.md#optional-help).

## Verify changes

Review changed code and rendered states. During audits scan relevant files too. Run `node "<skill>/scripts/review.mjs" <changed UI files>`. Treat hints as leads. For web use `node "<skill>/scripts/verify.mjs"` and **inspect the images it writes**:

- `shoot <page> --out <private-temp-dir>` for 390×844 and 1440×900, dark, reduced motion, 320 px and zoom.
- `audit <page>` for invisible text, contrast, targets and patterns that make a page look generic.
- `story <page> --out <dir>` for the whole scroll on one sheet. Use it to judge pacing on any page over three screens.

See [tools](scripts/README.md) for setup. For apps use [native checks](mobile.md). If tools are missing use available browser/device or inspect source and flag gaps. Check focus, long labels, overflow, reduced motion and the main action. Apply [checks](checks.md) for screen work. On edits, correct regressions within scope and recheck. For audits report only. State what was actually tested.
