---
name: taste-audit
description: Audit web or mobile UI for AI slop, UX faults and accessibility gaps against the taste-atlas rules, and report every rule ID as fail, ask, pass or n/a with evidence. Use when someone asks "does this look AI-made?", "why does this feel generic?", "audit the design", "review the UX", "is this accessible?", "is this premium?", before shipping UI an agent built, and after any "make it cool" request. It runs the scanner, walks RULES.md and writes a short, strict report. Fixing is the taste-fix skill.
---

# Taste: audit

Finds faults and reports them with evidence. It does not fix anything ([taste-fix](../taste-fix/SKILL.md)) and it does not set a direction (A1; [taste-design](../taste-design/SKILL.md)).

## Quick audit (one screen, page or component)

1. **Scan the code.** `node ../taste-atlas/scripts/scan.mjs <paths>` (path relative to this skill) lists candidate tells by ID with `file:line`. A hit is a lead, not a fail.
2. **Capture.** Screenshots at 390 px and 1280 px (or both mobile platforms), light and dark; the largest text size; reduced motion; a slow-network or empty state where data loads. Record a short video for motion.
3. **Walk the [`RULES.md`](../taste-atlas/RULES.md) First pass** on the captures and mark each ID with evidence. Then walk the families the screen actually uses (effects → E1–E16 with frame strips: hold-then-release, idle 5 s, grab mid-flight; copy → W; and so on). Open a rule's quick entry only when you need its check or its "Not a fail" line.
4. **Refute** each S1 and S2 fail once: inside the exception? the content's demand? the brand's documented choice? a native platform convention (H3)? If so, it is a pass.
5. **Report** in the format below.

For a whole site or app, follow [`protocol.md`](protocol.md): inventory, one capture pass, analysis by family, merge and refute, report.

## Marks

- **fail:** confirmed on the rendered screen (or by code alone when the check is code), exception checked, evidence attached.
- **ask:** a *contested* rule that would fail, or a direction question. Goes to the owner; never a blocker.
- **pass:** checked and fine. **n/a:** cannot apply here (say why once per group, e.g. "N1–N12: web only").

Severity comes from the rule; escalate one step on the first screen people see or when it also fails accessibility. Count a pattern once, with every place.

## Report format

```
# Audit: <product or screen>, <date>
Scope: <screens, viewports, themes, platforms>. Scanner: <n> candidates.
Verdict: <one line: how it reads now, and the one change that matters most>.

## Fail
| ID | Sev | Where | Evidence | Note |
|---|---|---|---|---|
| G1 | S1 | hero, app/page.tsx:42 | hero-390.png | purple-blue wash behind the H1; not a brand gradient |

## Ask the owner
| ID | Where | Question |
|---|---|---|

## Pass
A1 A3 … (IDs only)

## n/a
N1–N12: web only. …

## Not walked
U, H: no flows on this page. …
```

Rules for the report: every First-pass ID and every ID in the families you walked appears exactly once (fail, ask, pass or n/a); list the families you did not walk under "Not walked" with the reason, never as pass; every fail has a place and evidence (`file:line`, a screenshot path or a quoted string); order fails by severity, then by how much they change the screen; no prose beyond the verdict and one note per row.

## Rules

- **A clean list is not a good screen.** If everything passes but the screen is generic, fail A2 (the template test) and say so in the verdict.
- **Never mark your own work clean.** When you built the UI, hand the screenshots, RULES.md and the project's taste file to a fresh reviewer.
- **The project's rules win.** An exemption file or a brand guide moves a fail to pass within its scope.
