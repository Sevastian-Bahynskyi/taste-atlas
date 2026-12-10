# Audit protocol

How to audit a whole site or app against [`RULES.md`](../taste-atlas/RULES.md) and report in the format of [`SKILL.md`](SKILL.md). An audit finds faults; it can't set a direction ([A1](../taste-atlas/quick/taste.md#a1-direction-from-references)). When the question is "how should it look?", bring references ([`references/`](../taste-atlas/references/README.md)) and let the owner judge.

Works for one agent alone or a lead with a few helpers. With helpers, only the lead spawns; helpers never spawn and never touch a device another helper holds.

## Phase 0: inventory (no rendering yet)

1. **Read the users first, when they exist.** Reviews, support messages and feedback that mention "looks fake", "AI", "generic", "confusing" set the priorities. Map each to a page or screen. Never copy names or emails into the report.
2. **Read the project's own rules:** brand guide, design tokens, taste or exemptions files. They override this skill.
3. **Static pass.** Run `node ../taste-atlas/scripts/scan.mjs <src> --json > audit/scan.json` (path relative to this skill). Save it.
4. **List the units.**
   - Web: every route and template (home, pricing, docs, blog post, auth, dashboard, empty and error pages, 404), plus the email templates if any.
   - Mobile: every screen and its states (first run, empty, loading, error, offline, content), sheets and dialogs, notifications, widgets, store screenshots.
5. **Write `audit/manifest.json`:** one row per unit × state × viewport (web: 390 and 1280; mobile: iOS and Android if both ship) × theme. Each row: `id`, `unit`, `state`, `viewport/platform`, `theme`, `setup` (how to reach it), `capture` (`png`, `video`), `status`.
   Budget: everything at default size in the default theme; the other theme and the largest text size for the top pages or screens; video only for first load, transitions, scroll effects and gestures.

## Phase 1: capture (one pass, one agent)

- Web: headless browser at 390 × 844 and 1280 × 900, full-page screenshots plus the first viewport; a 4–8 s video of the first load and of any scroll-driven section; record console errors and horizontal overflow (`scrollWidth > innerWidth`).
- Mobile: the simulator or device the project uses, clean screenshots (no debug overlays), a video for transitions and sheets, both themes, the largest text size. Reset every setting you changed.
- Save to `audit/capture/<platform>/<unit>/<row-id>.png` (+ `.mp4`). Done when every manifest row is `done` or `blocked: <reason>`.

## Phase 2: analyse by family (offline)

Read the captures and the scan, then walk [`RULES.md`](../taste-atlas/RULES.md) section by section, opening a family's quick page when a rule needs its check or exception. Order inside each unit:
1. **Look first.** Judge the screenshots against the taste rules (A), then the screenshot tells, and write findings.
2. **Then locate code** (`file:line`) for each finding.
3. **Then read the copy** (all visible strings, meta titles, alt text, notification text).
4. **Then run the running-app checks:** UX laws (H), the platform floor (B), and the template test (A2) on the unit's hero or main screen.

With helpers, split by family across all units (one on taste, colour, gradients, type and layout; one on components, icons, imagery, motion and effects; one on copy, UX laws, UX patterns, platform floor and mobile-native) rather than by page: a family seen across the whole product is what finds patterns.

Each finding: `{id, name, family, severity, confidence, unit, where, evidence, why, exception_checked}`.

## Phase 3: merge and refute

1. **Merge duplicates** into patterns (one finding, many places).
2. **Refute.** For each S1 and S2, a second reader (or you, in a fresh pass) argues it is *not* a fail: is it inside the rule's exception? is it the content's demand (a centred hero for a single-action page)? is it the brand's documented choice or a native platform convention (H3)? Findings that survive stay; the rest become passes with a note. Contested rules go to "Ask the owner", never to S1.
3. **Severity.** Apply the severity and escalation rules at the top of [`RULES.md`](../taste-atlas/RULES.md).

## Phase 4: report

`audit/README.md`, in the report format of [`SKILL.md`](SKILL.md), plus:
1. **Patterns:** rules failed across units, with counts and places.
2. **Kept on purpose:** what looked like a fail but isn't, and why. This protects good decisions from the next agent.
3. **Needs references:** places where the fix is a direction question, not a rule. These go to the owner with a references-first plan ([method](../taste-atlas/full/taste.md#method-how-good-is-decided)), not to the fix skill.
4. `audit/findings.json`: the merged array, for the [fix skill](../taste-fix/SKILL.md).

## Done

Every manifest row captured or blocked with a reason; the First pass marked for every unit, and every family the unit uses walked (fail, ask, pass or n/a), the rest listed as not walked; every S1/S2 refuted once; the report has a verdict, findings with evidence, patterns, kept decisions and direction questions.
