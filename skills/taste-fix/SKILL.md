---
name: taste-fix
description: Fix AI slop, UX faults and accessibility gaps found by taste-audit, using only each rule's accepted fix, one family at a time, and verify every fix on screen. Use after an audit, or when someone says "deslopify this", "make it look less AI", "this looks generic, fix it", "polish this", "fix the UX". It never swaps one trend for another; changes of identity become proposals for the owner.
---

# Taste: fix

Fixes what [taste-audit](../taste-audit/SKILL.md) found. Each rule's accepted fix is in its quick entry (linked from its line in [`RULES.md`](../taste-atlas/RULES.md)); forbidden fixes and the verify step are in its full entry (linked from the quick entry).

## The two rules that matter most

1. **Never swap one trend for another (A12).** Removing a purple gradient does not license cream and serif; removing glass does not license neumorphism. A fix uses the project's own tokens and direction. With no direction, the fix is the plainest correct version, and the look becomes a question for the owner with references.
2. **Removing slop is not design.** A clean screen can still be generic (A2). When a screen needs a direction rather than a fix, say so and hand it to [taste-design](../taste-design/SKILL.md).

## How to work

1. **Get the findings:** the audit report or `audit/findings.json`. Without one, run the quick audit first. Don't fix what nobody found.
2. **Triage.**
   - *Heavy* (fails across several families, or any S1): show the findings first, then fix all of them, in passes.
   - *Light* (a few S2 or S3): fix only those.
   - *Clean but generic:* fix nothing; propose up to three refinements with references.
   - *Ask the owner* rows: leave them; list them in the report.
3. **What needs the owner:** anything that changes identity (palette, type family, illustration style, a new effect, the layout of a key screen) is a proposal with variants on the real screen, never a silent edit. Accessibility, copy, states, structure, platform conventions and removing obvious slop go ahead.
4. **One pass per family,** each across the whole screen or site before the next, so one fix cannot undo another: layout (L) → spacing and taste (A) → colour (C) → gradients (G) → type (T) → icons (I) → imagery (P) → components (K) → copy (W, D) → UX (H, U, N, B) → motion and effects (M, E) → code (X).
5. **Use the accepted fix only.** Read the forbidden fix before you start. Fix the cause, not the symptom: one change in the shared `Button` beats thirty local overrides. Delete before you add; one focal moment per screen; keep what the owner liked.
6. **Replacing a focal effect:** when the gradient, glow or animation is the screen's one focal moment, don't just delete it. Bring 2–4 options from the references and techniques with a meaning hook (E1) and let the owner choose. On chrome, delete it.
7. **Verify every fix** (below), then scan again: no count may rise.

## Verifying a fix

A fix counts only when all of these hold:
1. **On screen:** before and after at phone width and desktop (or both mobile platforms), both themes, real content. Look at them.
2. **Pairwise:** before and after side by side in random order, "which better meets <the rule's line> without adding a fail?", then swapped. Two agreeing answers for "after" pass; a split goes to the owner. Use a fresh reviewer when you made the fix. Never score on a scale.
3. **The rule's verify step** from its full entry passes.
4. **Nothing new fails:** the scanner shows no rise; the screenshot rules still pass; no trend swap (A12).
5. **Nothing lost, still works:** every feature, state and piece of content is still there; tests, type-check and lint pass; contrast holds in both themes (B1); reduced motion still reads (M6).

## Report

Per fix: ID, where, what changed, before and after screenshot paths, the pairwise result. Then: fails left on purpose (with the reason), proposals waiting for the owner, and rules added.

## Learn

After an accepted fix, ask: would a fresh agent make the same mistake elsewhere? If code can detect it, add a pattern to `../taste-atlas/scripts/scan.mjs` under the rule's ID. If only a screenshot shows it, sharpen the rule in `data/rules.json` at the repository root and rebuild. Otherwise write nothing. Add a new rule only after the same failure shows up in two or more products or sessions.
