# Audit protocol

How to audit a whole site or app for slop and report findings by severity. An audit finds faults; it can't set a direction ([`taste.md`](taste.md) § 1). When the question is "how should it look?", bring references and let the owner judge.

Works for one agent alone or a lead with a few helpers. With helpers, only the lead spawns; helpers never spawn and never touch a device another helper holds.

## Phase 0: inventory (no rendering yet)

1. **Read the users first, when they exist.** Reviews, support messages and feedback that mention "looks fake", "AI", "generic", "confusing" set the priorities. Map each to a page or screen. Never copy names or emails into the report.
2. **Read the project's own rules:** brand guide, design tokens, taste or exemptions files. They override this skill.
3. **Static pass.** Run `node <skill>/scripts/scan.mjs <src> --json > audit/scan.json`. Save it.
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

Read the captures and the scan, then walk [`tells.md`](tells.md) family by family. Order inside each unit:
1. **Look first.** Judge the screenshots against the screenshot tells and write findings.
2. **Then locate code** (`file:line`) for each finding.
3. **Then read the copy** (all visible strings, meta titles, alt text, notification text).
4. **Then run the template test** on the unit's hero or main screen.

With helpers, split by family across all units (one helper on colour, gradient, type and layout; one on components, icons, imagery and motion; one on copy, UX patterns and mobile-native) rather than by page: a family seen across the whole product is what finds patterns.

Each finding: `{id, tell, family, severity, unit, where, evidence, why_ai, exemption_checked, suggested_fix_tell}`.

## Phase 3: merge and refute

1. **Merge duplicates** into patterns (one finding, many places).
2. **Refute.** For each S1 and S2, a second reader (or you, in a fresh pass) argues it is *not* slop: is it inside an exemption? is it the content's demand (a centred hero for a single-action page)? is it the brand's documented choice? Findings that survive stay; the rest move to "Not slop (checked)".
3. **Severity.** Apply [`SKILL.md`](SKILL.md) § Severity with its escalators.

## Phase 4: report

`audit/README.md`:
1. **Verdict:** one paragraph. How the product reads now, the three changes that matter most.
2. **Findings by severity** (S1, S2, S3), each with evidence paths.
3. **Patterns:** tells repeated across units, with counts.
4. **Not slop (checked and kept):** what looked like a tell but isn't, and why. This protects good decisions from the next agent.
5. **Needs references:** places where the fix is a direction question, not a tell. These go to the owner with a references-first plan ([`taste.md`](taste.md) § 2), not to `unslop`.
6. `audit/findings.json`: the merged array, for `unslop`.

## Done

Every manifest row captured or blocked with a reason; every family walked for every unit; every S1/S2 refuted once; the report has a verdict, findings with evidence, patterns, kept decisions and direction questions.
