---
name: slop-detector
description: Find AI slop in web and mobile UI, the gradients, layouts, type, colour, icons, imagery, motion, copy and UX patterns that people read as generated, vibe-coded or generic. Use when someone asks "does this look AI-made?", "why does this feel generic?", "audit the design", "is this premium?", before shipping UI that an agent built, and after any "make it cool / fancy / premium" request, to check the result. It reports findings by severity with evidence. Fixing them is the unslop skill.
---

# Slop detector

Finds the tells that make a site or an app read as AI-made, and reports them with evidence and severity. It doesn't fix anything; [`unslop`](../unslop/SKILL.md) does.

**A tell is a lead, not a verdict.** Confirm it on the rendered screen before calling it a finding (unless its check is `grep` and the code alone proves it). Read each tell's *Not slop* line before reporting it. A project's own taste file, brand rules or the owner's marks override this skill.

## Quick check (one screen, one page, one component)

1. **Scan the code.** `node <skill>/scripts/scan.mjs <paths>` lists grep-detectable tells by ID with `file:line`. Treat every hit as a candidate.
2. **Look at it running.** Screenshot at phone width (390 px or a phone) and desktop, in light and dark. Walk the *screenshot* tells in [`tells.md`](tells.md) against the pictures.
3. **Read the copy** against the copy tells.
4. **Run the template test:** swap the product's name for another product's. If the screen still fits, it has no decision in it yet. Report that once, as a pattern.
5. **Report** (format below). Lead with the three findings that most change how the screen reads.

## Full audit (a whole site or app)

Follow [`audit-protocol.md`](audit-protocol.md): inventory every page or screen and state, capture evidence in one pass, analyse offline by family, merge, try to refute each finding, then report by severity.

## Severity

- **S1 Obvious slop.** A first-time visitor or a designer would say "AI made this" within seconds. Hero-level, repeated across the product, or it breaks trust (fake testimonials, fake logos, invented numbers).
- **S2 Generic.** It makes the product look like every other template. Fixing it changes how the product reads.
- **S3 Polish.** A detail a designer notices; cheap to fix; on non-focal surfaces.

Escalate one step when the tell is on the first screen people see (hero, onboarding, store screenshots) or when it also fails accessibility (contrast, targets, motion). A pattern repeated on many screens is reported **once**, with the list of places.

## Report format

```
## <Product> — slop report (<date>)
Verdict: <one line: how it reads now, and the one change that would matter most>

### S1
- [G1 Default AI gradient] hero background, `app/page.tsx:42`. Evidence: screenshot hero-390.png. Why it reads as AI: … Not an exemption because …
### S2 …
### S3 …
### Not slop (checked and kept)
- Inter for body text: paired with a distinctive display face; exemption of T1.
```

Every finding names: tell ID and name, where (`file:line` or page + region), evidence (screenshot path or quoted string), why it reads as AI-made in one line, and why its exemption doesn't apply. No finding without evidence.

## Rules

- **Don't grade by the list alone.** A clean scan doesn't make a screen good ([`taste.md`](taste.md) § 1). Say so when the screen is clean but generic.
- **Never mark your own work clean.** When you built the UI, ask an independent reviewer (a fresh subagent with only the screenshots, `tells.md` and the taste file) to run the check.
- **Respect exemptions.** The project may list allowed patterns (an `exemptions` file, a brand guide). Within its scope and quota, it is not a finding. Outside it, it is.
- **Evidence beats opinion.** Quote the string, show the screenshot, cite the line.
- **Count patterns once.** Thirty gradient buttons are one finding with thirty places.

## Files

- [`tells.md`](tells.md): every tell with its ID, family, how to detect it, why people read it as AI-made (with sources), severity, what is *not* slop, and web and mobile examples.
- [`audit-protocol.md`](audit-protocol.md): the whole-site or whole-app audit.
- [`taste.md`](taste.md): how "good" is decided and what premium looks like (shared with `unslop`).
- [`scripts/scan.mjs`](scripts/scan.mjs): a dependency-free scanner for grep-detectable tells (Node 18+).
- Replacing a cheap effect with a crafted one: [`effects-atlas`](../effects-atlas/SKILL.md).
