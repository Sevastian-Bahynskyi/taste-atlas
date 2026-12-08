# Fix protocol

For each tell in [`tells.md`](../slop-detector/tells.md): the **accepted** fixes, the **forbidden** ones (usually a trend swap or a patch that hides the tell), and how to **verify** it on screen. Every fix also passes the general checks in [`SKILL.md`](SKILL.md) § Verifying a fix.

"Tokens" means the project's own design tokens or theme. When a fix needs a colour, type face, shadow or effect the project doesn't have, it's a **proposal** for the owner with 2–3 variants, never a silent edit.

## General rules

- **Fix the cause, not the symptom.** A gradient button fixed once in the shared `Button` beats thirty local overrides.
- **Delete before you add.** Most slop is excess; the first fix is removal. Add something only where a focal moment is now empty.
- **One focal moment per screen.** After fixing, one element carries the richness; everything else is quiet.
- **Keep what works.** Never remove a feature, a state, or a look the owner liked while fixing a tell next to it.
- **Never swap trends** ([`taste.md`](../slop-detector/taste.md) § 5). Forbidden everywhere: cream + serif by reflex, neumorphism, a different glass, a new mascot, a fresh "AI" gradient in other hues, grain slapped on everything.

## Colour

**C1 Default AI palette.** Accepted: the brand's own primary from tokens; if none exists, a neutral system (near-black, near-white, 2–3 greys) plus **one** accent chosen by a rule (the product's meaning, the logo, a photo in the product) and proposed to the owner. Forbidden: swapping indigo for teal or orange "to look different"; adding a second accent. Verify: the accent appears only on the primary action, focus and selection; screenshot both themes.

**C2 Raw colours.** Accepted: replace literals with token roles; a missing role becomes a token proposal. Forbidden: a local palette object in a feature file. Verify: scan shows no new literals; theme flip keeps every colour.

**C3 Neon on black.** Accepted: lift the base to a deep tinted neutral, drop neon to one accent at reduced chroma, remove glow. Forbidden: inverting to a light theme only. Verify: text 4.5:1, no glow halo in screenshot.

**C4 Rainbow accents.** Accepted: one accent; differentiate items by content, icon shape or label, not hue. Colour for category only when it carries meaning that is explained (a legend, a status). Forbidden: pastel versions of the same rainbow. Verify: count distinct hues on the screen (≤ 2 besides neutrals and status).

**C5 Low contrast.** Accepted: the "ink" role of the surface; on colour, a darker tone of that hue, never grey. Forbidden: text shadows to rescue contrast. Verify: WCAG 4.5:1 (3:1 large) or APCA Lc 75 body / 60 labels, worst frame.

**C6 Theme break.** Accepted: every colour from a role that both themes define; drawings checked in both. Verify: screenshot both themes side by side.

## Gradients

**G1 Default AI gradient.** Accepted: remove it from chrome; a solid surface. If it was the page's focal moment, replace it with a crafted effect chosen with the owner from [`effects-atlas`](../effects-atlas/catalog.md) (light with a shape and a reason, grain, print, a real photo). Forbidden: the same gradient in new hues; a static CSS blob mesh. Verify: screenshot; the focal moment still exists and means something.

**G2 Gradient text.** Accepted: solid text in the ink colour; emphasis by size, weight or position. One allowed exception: text filled by a *living* effect for one rare moment (a reveal), chosen with the owner. Forbidden: a "subtle" two-stop gradient. Verify: scan G2 = 0 outside an exemption.

**G3 Gradient on a control.** Accepted: solid fill from the primary token with its on-colour text; progress as a solid fill. Forbidden: a gradient border instead; a glow instead. Verify: the primary action is the only filled control.

**G4 Blob, orb or mesh background.** Accepted: remove. If the area needs life, use the product's own content (photo, data, drawing) or one crafted living effect from effects-atlas with a meaning hook, slow, with grain, chosen by the owner. Forbidden: more blur, a noise overlay on the same blobs, an aurora. Verify: screenshot without it reads as intended, not empty; or the effect passes effects-atlas's checklist.

**G5 Coloured glow.** Accepted: neutral shadow levels or a surface step; a hairline at most. Forbidden: a softer coloured glow. Verify: no coloured halo around cards, buttons or avatars.

**G6 Banding or muddy gradient.** Accepted: interpolate in OKLCH, keep hues close, add a mid stop, add 2–4 % grain. Verify: zoomed screenshot shows no steps or grey middle.

## Type

**T1 One default face.** Accepted: keep a clean body face, pair it with a display face chosen for the product (proposal to the owner with 2–3 specimens on the real hero), or give the existing face character through size contrast and spacing. Forbidden: swapping Inter for another neutral grotesk and calling it done; an italic serif accent word by reflex (T5). Verify: the template test on the hero.

**T2 Heavy display.** Accepted: display at 600–700, hierarchy from size steps; tracking no tighter than about −0.03em. Verify: three distinct size steps on the screen.

**T3 Uppercase tracked eyebrows.** Accepted: delete the eyebrow, or make it a sentence-case section title. Uppercase stays only for real grouped-list headers and short functional labels. Verify: scan T3 near zero; titles still orient.

**T4 Flat hierarchy.** Accepted: a type scale with roles (display, title, body, caption), line heights set, nothing under 12 px / 12 pt. Verify: squint test on the screenshot shows one clear first read.

**T5 Serif-italic accent word.** Accepted: one typographic voice for the headline; emphasis by word choice. Forbidden: replacing it with gradient or highlight-marker text. Verify: headline reads as one sentence.

**T6 Centred paragraphs, long lines.** Accepted: left-align text longer than two lines; measure 45–75 characters. Verify: screenshot at 1280 px.

## Layout

**L1 The landing template.** Accepted: start from what this product must prove, in its order: show the product working (real screenshot, video, live demo) early; cut sections that only exist because templates have them (logo cloud without real logos, testimonials without real people, FAQ nobody asked). This is direction work: references first, then the owner. Forbidden: re-skinning the same sequence. Verify: the template test; each section answers a question a real visitor has.

**L2 Three-card icon grid.** Accepted: fewer, specific claims shown with the product itself (a screenshot crop per claim); or a plain list; or one lead feature and smaller supporting ones. Forbidden: four cards, or bento boxes with the same content. Verify: each claim has proof next to it.

**L3 Cards in cards.** Accepted: one container level; group with spacing and hairlines; lists as grouped lists. Verify: no bordered box inside a bordered box.

**L4 No spacing rhythm.** Accepted: a spacing scale; tight within groups, generous between them; vary section padding by content. Verify: proximity alone shows grouping in the screenshot.

**L5 Stat triplet / hero metric.** Accepted: the one figure that matters with its reference ("+3 vs last week"), or none. Real numbers only. Forbidden: three invented stats. Verify: each number has a source.

**L6 Bento by reflex.** Accepted: a layout that follows the content's real sizes and order. Bento stays when items genuinely differ in importance and size. Verify: cell sizes map to importance.

**L7 Everything centred.** Accepted: top-aligned, left-aligned data screens; centre only empty, auth and interstitial screens or a single-action hero. Verify: screenshot of a data screen at both widths.

## Components

**K1 Untouched kit defaults.** Accepted: keep the kit (it's good engineering) but set its tokens: radius by role, the brand's type, its own neutrals, density. Forbidden: switching kits. Verify: side by side with the kit's demo page, the product no longer matches it.

**K2 Glass on content.** Accepted: a plain raised surface. Blur stays only over imagery, media, or the navigation layer when content scrolls under it. Forbidden: frosted borders instead. Verify: text on it passes contrast in both themes; `prefers-reduced-transparency` honoured.

**K3 Pill everything.** Accepted: radius by role (cards ~16–24, fields and rows ~10–14, pills only for buttons, chips, avatars). Verify: three radius values at most on a screen, each with a role.

**K4 Border + shadow + glow.** Accepted: one material cue per element: a surface step, or a hairline, or one soft neutral shadow. Verify: zoomed screenshot.

**K5 Side stripe.** Accepted: tint the surface or add an icon; selection is fill plus a check. Verify: no thick coloured left border on rounded cards.

**K6 Equal-weight CTAs.** Accepted: one solid primary per screen; secondary as outline or text; destructive as a text action or the platform's alert. Verify: one filled button per view.

**K7 Badge confetti.** Accepted: at most one quiet badge per row, only for real state; delete "New", "Beta", "Popular" unless true and useful. Verify: count badges.

**K8 Animated gradient border.** Accepted: remove, or keep one beam on the single focal element for a real state (live, recording, AI working), chosen with the owner (effects-atlas "Border beam" was liked as a *rare* accent). Forbidden: moving it to every card. Verify: ≤ 1 per screen, tied to a state.

## Icons

**I1 Emoji as UI.** Accepted: the project's icon set, one size per context, tinted like the neighbouring text; user-typed emoji stays. Forbidden: replacing emoji with a different icon family than the rest. Verify: scan I1 only in user content.

**I2 Sparkle, robot, brain for AI.** Accepted: name the outcome ("Summary", "Suggested replies"); keep one consistent AI marker only where honesty needs it (consent, AI-written text). Verify: ≤ 1 marker per screen.

**I3 Icon chips and mixed families.** Accepted: one family, one stroke; naked icons at a fixed column width; drop icons that add nothing. Verify: no tinted circle behind every icon; one family in the screenshot.

**I4 Icons that don't read.** Accepted: a clearer glyph, or a label; one icon per meaning. Verify: ask a fresh reviewer to name each icon without labels.

## Imagery

**P1 Generated imagery.** Accepted: real photos of the product and its people, real screenshots, or illustration drawn in one consistent hand (commissioned or drawn in code). An image model may help explore, never ship. Forbidden: a "better" generated image. Verify: the owner sees the replacement on screen.

**P2 Placeholder-shape art.** Accepted: the product's own content, a typographic tile, or nothing. Verify: empty states still offer one next action.

**P3 Placeholder people and images.** Accepted: real people with consent, or remove the section. Verify: scan P3 = 0.

**P4 Invented product mockup.** Accepted: a real screenshot or a live embed of the product with realistic data. Verify: every number in the mockup is plausible and consistent.

## Motion

**M1 Same fade-up everywhere.** Accepted: content visible at once; keep an entrance only for first-time or rare moments, choreographed to the content (a list settles, a number counts); never replays on every visit. Forbidden: swapping fade-up for slide-in or blur-in. Verify: leave and re-enter; nothing re-animates.

**M2 Loop on something not live.** Accepted: the static end state; loops only on live indicators or owner-approved idle life, paused off-screen. Verify: video of 10 s idle shows motion only where something is live.

**M3 Bounce and hover-scale.** Accepted: ease-out 150–350 ms; springs only where a finger moved something; hover changes colour or elevation subtly, not scale on every card. Verify: frame-step a video.

**M4 Content gated by animation.** Accepted: render the end state by default; animate from it; with reduced motion or a skipped animation, content is there. Verify: load with reduced motion and with JS slow; nothing invisible.

**M5 Gimmick interaction.** Accepted: remove; if the page needs interaction, use one that demonstrates the product, or a crafted pointer effect from effects-atlas with a touch story (owner choice). Forbidden: a different gimmick. Verify: touch device and reduced motion both work.

**M6 Ignores reduced motion.** Accepted: honour `prefers-reduced-motion` / Reduce Motion with a still or a cross-fade, never nothing. Verify: toggle the setting, screenshot.

## Copy

**W1 Hype vocabulary.** Accepted: say what happens, in the product's nouns: "Send invoices from your phone", not "Supercharge your invoicing". Forbidden: synonyms of the hype word. Verify: scan W1 = 0; read the hero aloud.

**W2 Template headline.** Accepted: a headline only this product could use (passes the template test), concrete, specific. Verify: swap the product name: it no longer fits.

**W3 Em dashes and AI rhythm.** Accepted: periods, commas, colons; vary sentence length; cut "not just X, it's Y" and lists of three adjectives. Verify: scan W3 in UI strings = 0.

**W4 Fake proof and stand-ins.** Accepted: real testimonials with consent and full attribution, real customer logos with permission, real numbers with sources, or delete the section. Never invent. Verify: every quote, logo and number traces to a source.

**W5 Emoji and exclamation copy.** Accepted: one `!` only for a real celebration; no emoji in app-written copy. Verify: read every string on the screen.

**W6 Meta lines and helper bloat.** Accepted: delete lines that only say what a thing is, sub-lines that restate titles, repeated labels. Verify: nothing on the screen repeats.

**W7 Vague errors and empty states.** Accepted: name what failed and the next step, inline; an empty state names what will appear and offers one action. Verify: force each state and screenshot.

**W8 Leading with AI.** Accepted: lead with the outcome; mention AI plainly where honesty needs it. Verify: the hero headline has no "AI".

## UX patterns

**U1 Missing or lying states.** Accepted: four states per view (loading, empty, error, content); keep stale content while refetching; skeletons shaped like the content. Verify: force each state.

**U2 Generic nav and pages that don't exist.** Accepted: nav lists only real destinations, named by the product's nouns. Verify: click every nav item.

**U3 Dead links and no-op controls.** Accepted: wire it or remove it. Verify: scan U3 = 0; click every control.

**U4 Filler sections.** Accepted: delete invented FAQ, 3-tier pricing with made-up plans, "how it works in 3 steps" that says nothing. Keep sections that answer real questions. Verify: each section's question is real.

**U5 Alert as UI.** Accepted: success updates the UI; validation inline; undo for reversible actions; a dialog only for rare irreversible ones. Verify: run the flows.

**U6 Dashboard template.** Accepted: start from the user's top task; one primary figure; tables and charts only where they answer a question. Direction work with references. Verify: the first screen answers the user's first question.

## Mobile-native

**N1 Web idioms in an app.** Accepted: the platform's navigation (tab bar, stack, sheets), no hover, no hamburger as primary nav. Verify: run on device.

**N2 Floating pill tab bar.** Accepted: the platform's docked tab bar (or its current native style), equal slots, no raised centre orb. Verify: content never scrolls under it unreadably.

**N3 Hand-rolled header or modal.** Accepted: the navigator's header (swipe back works), native sheets with grab handle and swipe-to-dismiss. Verify: edge-swipe back; sheet swipe.

**N4 Cross-platform costume.** Accepted: each platform's own controls, feedback (ripple on Android) and Back behaviour. Verify: both platforms side by side.

**N5 Press feedback and targets.** Accepted: feedback by role (rows highlight, buttons dim or scale slightly), targets 44 pt / 48 dp. Verify: tap every control on device; accessibility snapshot.

**N6 Content under chrome or keyboard.** Accepted: safe-area insets, keyboard-aware scrolling that keeps the submit button visible. Verify: screenshot with keyboard open and at scroll end.

**N7 Onboarding carousel.** Accepted: value first; let people use the app before asking for an account; teach by doing. Verify: a fresh install reaches something useful in one or two taps.

**N8 Text scaling broken.** Accepted: no caps on body text; layouts that wrap and stack at large sizes. Verify: screenshot at the largest accessibility size.

## Data and content

**D1 Invented data.** Accepted: real or realistic, internally consistent data; numbers with sources. Verify: totals add up, dates are plausible.

**D2 Raw formats.** Accepted: locale formatting for dates and numbers, plural rules, tabular figures for live numbers. Verify: screenshot with 0, 1 and many.

**D3 Uniform grid of real things.** Accepted: sizes and shapes that follow the content (photos in their own aspect ratios). Verify: the grid reads as a collection, not a template.

## Learn

After an accepted fix, ask: would a fresh agent make the same mistake on another screen?
- Code can detect it → add a pattern to `slop-detector/scripts/scan.mjs`.
- Only a screenshot shows it → sharpen the tell in `tells.md`.
- Otherwise → write nothing.
