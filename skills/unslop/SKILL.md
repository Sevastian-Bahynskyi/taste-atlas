---
name: unslop
description: Fix AI slop in web and mobile UI without swapping one trend for another. Use after a slop-detector report, when someone says "deslopify this", "make it look less AI", "this looks generic, fix it", "polish this", or when asked to "make it cool / premium / fancy" (it replaces cheap effects with crafted ones from effects-atlas and proven references). Each fix follows an accepted recipe per tell, avoids the forbidden ones, and is verified on screen.
---

# Unslop

Fixes the tells that [`slop-detector`](../slop-detector/SKILL.md) finds. Each tell has accepted fixes and forbidden ones in [`fix-protocol.md`](fix-protocol.md). A fix is done only when it is verified on a rendered screen.

## The two rules that matter most

1. **Never swap one trend for another.** Removing a purple gradient doesn't license a cream-and-serif look; removing glass doesn't license neumorphism. A fix uses the project's own tokens and direction. When the project has none, the fix is the plainest correct version, and the look becomes a question for the owner with references ([`taste.md`](../slop-detector/taste.md) § 2, § 5).
2. **Removing slop is not design.** A clean screen can still be generic. When a screen needs a direction rather than a fix, say so and propose a references-first plan instead of inventing an aesthetic.

## How to work

1. **Get findings.** Use the slop-detector report or `findings.json`. Without one, run slop-detector's quick check on the target first. Don't fix what nobody found.
2. **Triage.**
   - *Heavy* (tells across several families, or any S1): show the findings first, then fix them all, in passes.
   - *Light* (a few S2/S3): fix only those; bigger ideas go in the report.
   - *Clean but generic*: fix nothing; propose up to three refinements with references and apply only on approval.
3. **Decide what needs the owner.** Anything that changes identity (palette, type family, illustration style, a new effect, layout of a key screen) is a proposal with variants, not an edit. Accessibility, copy, states, structure, platform conventions and removing obvious slop can go ahead.
4. **Fix in passes,** each across the whole screen or site before the next: structure and layout → spacing → colour and gradients → type → icons and imagery → components → copy → motion → details. Passes stop one fix from undoing another.
5. **Replacing a cheap effect:** when the gradient, glow or animation is the product's one focal moment, don't just delete it. Shortlist 2–4 crafted options from [`effects-atlas`](../effects-atlas/SKILL.md) with a meaning hook, and let the owner choose. When it's decoration on chrome, delete it.
6. **Verify every fix** (below). Then run the slop scan again: no count may rise.
7. **Learn.** If a fresh agent would make the same mistake elsewhere, add a scanner pattern (code-detectable) or sharpen the tell (screenshot-only). Otherwise write nothing.

## Verifying a fix

A fix counts only when all of these hold:
1. **On screen.** Screenshot before and after at phone width and desktop (or both mobile platforms), in both themes, with real content. Look at them.
2. **Pairwise.** Show before and after side by side in random order and ask "which better meets <the tell's acceptance line> without adding a tell?"; swap and ask again. Two agreeing answers for "after" pass; a split goes to the owner. Never score a screen on a scale. Use a fresh reviewer when you made the fix.
3. **No new tell.** `scan.mjs` on the changed files shows no rise; the screenshot tells pass.
4. **Nothing lost.** Every feature, state and piece of content that was there is still there.
5. **Still works.** Tests, type-check and lint pass; contrast holds in both themes; reduced motion still reads.

## Report

Per fix: tell ID, where, what changed, before/after screenshot paths, the pairwise result. Then: tells left on purpose (with the reason), proposals waiting for the owner, rules added.

## Files

- [`fix-protocol.md`](fix-protocol.md): per tell, the accepted fixes, the forbidden fixes, and how to verify.
- [`../slop-detector/taste.md`](../slop-detector/taste.md): how "good" is decided; what premium looks like.
- [`../slop-detector/tells.md`](../slop-detector/tells.md): the tells and their exemptions.
- [`../effects-atlas/`](../effects-atlas/SKILL.md): crafted replacements for cheap gradients, glows and animations.
