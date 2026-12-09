---
name: taste-atlas
description: The shared knowledge base behind taste-design, taste-audit and taste-fix. A one-page checklist of sourced rules (taste, certified UX laws such as Fitts, Hick and Jakob, accessibility and platform floor, 98 AI-slop tells, motion and effects), short and full entries per rule, a curated atlas of real references organised by quality, and technique sketches. Use it directly to answer "which UX law applies here?", "is this AI slop?", "what does good look like for X?", "which reference shows this quality?", or to look up a rule by its ID (C1, H3, N2...).
---

# Taste Atlas

Where to go for which job:

| Job | Go to |
|---|---|
| Choose a direction, then build it | [`../taste-design/SKILL.md`](../taste-design/SKILL.md) |
| Audit a screen, a site or an app | [`../taste-audit/SKILL.md`](../taste-audit/SKILL.md) |
| Fix what an audit found | [`../taste-fix/SKILL.md`](../taste-fix/SKILL.md) |
| Tick every rule, one line each | [`RULES.md`](RULES.md) |
| One rule's check, exception and fix | `quick/<family>.md` (linked from each line in RULES.md) |
| One rule's evidence, examples, forbidden fixes | `full/<family>.md` (linked from each quick entry) |
| What good looks like, with real examples | [`references/README.md`](references/README.md) |
| How to build an effect (sketches, not references) | [`techniques/README.md`](techniques/README.md) |
| Where real images, 3D and video come from | [`techniques/assets.md`](techniques/assets.md) |
| Scan code for tells (leads only; what it can't see) | `node scripts/scan.mjs <paths>`, see [`scripts/README.md`](scripts/README.md) |
| How "good" is decided (method) | [`full/taste.md`](full/taste.md#method-how-good-is-decided) |

## How the layers work

1. **RULES.md** is the checklist: every rule is a stable ID and one pass/fail line. Start with its **First pass** (about 25 rules); walk the other sections the change touches.
2. **quick/** has one page per family. Open it only when a rule needs its check, its exception ("Not a fail") or its accepted fix.
3. **full/** has the long material per ID: evidence with sources, examples, calibration, forbidden fixes. Open it only when quick is not enough. Every source is also listed in [`full/sources.md`](full/sources.md).

Families: taste (A), UX laws (H), platform floor (B), colour (C), gradients (G), type (T), layout (L), components (K), icons (I), imagery (P), motion (M), copy (W), UX patterns (U), mobile-native (N), data (D), code (X), motion and effects (E).

## Rules about the rules

- **Precedence:** the project's own rules and the owner's marks, then platform conventions (Apple HIG, Material), then these rules. A native pattern (iOS 26 floating Liquid Glass tab bar, system materials) is not slop because its shape matches a tell.
- **Confidence:** each rule is *confirmed* (the owner agreed), *contested* (the owner once preferred the flagged version: ask, never block) or uncalibrated.
- **IDs are stable.** Never renumber. Rules live in `data/rules.json` at the repository root; the pages here are generated from it.
