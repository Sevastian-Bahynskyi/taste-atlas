# Fix protocol

For each tell in [`tells.md`](../slop-detector/tells.md): the **accepted** fixes, the **forbidden** ones (usually a trend swap, or a patch that hides the tell), and how to **verify** it. Every fix also passes the general checks in [`SKILL.md`](SKILL.md) § Verifying a fix.

"Tokens" means the project's own design tokens or theme. When a fix needs a colour, face, shadow or effect the project doesn't have, it's a **proposal** for the owner with 2–3 variants on the real screen, never a silent edit.

## General rules

- **Fix the cause, not the symptom.** A gradient button fixed once in the shared `Button` beats thirty local overrides.
- **Delete before you add.** Most slop is excess. Add something only where a focal moment is now empty.
- **One focal moment per screen.** After fixing, one element carries the richness; everything else is quiet.
- **Keep what works.** Never remove a feature, a state or a look the owner liked while fixing a tell beside it.
- **Never swap trends** ([`taste.md`](../slop-detector/taste.md) § 5). Forbidden for every tell: cream + serif + terracotta by reflex (C8), neumorphism or neobrutalism by reflex (C9), a different glass, a new mascot, the same gradient in new hues, grain sprinkled on everything, another "safe" font with nothing else changed (T6).

Format: **Accepted** · **Forbidden** · **Verify**.

## Colour

**C1 Default AI palette.** Accepted: the brand's primary from tokens; with no brand yet, neutrals (near-black, near-white, 2–3 greys) plus one accent chosen by a rule (the product's meaning, the logo, its photography), proposed to the owner. · Forbidden: indigo swapped for teal or orange "to look different"; a second accent. · Verify: the accent appears only on the primary action, focus and selection, in both themes.

**C2 Framework default colours.** Accepted: literals replaced by semantic roles (and system colours on native); a missing role becomes a token proposal; semantic success/error tuned to the palette. · Forbidden: a local palette object in a feature file. · Verify: the scan shows no new literals; the theme flip keeps every colour.

**C3 Near-black with a neon accent.** Accepted: a deep tinted neutral base, the accent at lower chroma and used once, glow removed. · Forbidden: inverting to a light theme only. · Verify: 4.5:1 text, no halo in the screenshot.

**C4 Accent everywhere, colours that don't agree.** Accepted: one accent with a job; items told apart by content, shape or label; category colour only when it carries explained meaning (a legend, a status). · Forbidden: pastel versions of the same rainbow. · Verify: ≤ 2 hues besides neutrals and status on a screen.

**C5 Grey text on colour.** Accepted: the ink of that surface; on colour, a darker tone of the same hue. · Forbidden: a text shadow to rescue contrast. · Verify: WCAG 4.5:1 (3:1 large) or APCA Lc 75 body / 60 labels at the worst frame.

**C6 Dark mode by inversion.** Accepted: a designed dark theme: lifted surfaces instead of shadows, desaturated accents, its own contrast checks; follow the system setting. · Forbidden: an in-app toggle as the fix. · Verify: both themes side by side, every drawing visible in both.

**C7 Always dark, grey body.** Accepted: body text at full ink; offer the light theme the system asks for; dark only when the product's context demands it (media, night use). · Verify: body text contrast; both themes.

**C8 The tasteful default.** Accepted: palette and faces derived from the product's own references (§ 2 of taste.md), not from "warm and editorial". · Forbidden: replacing it with the previous default (purple, Inter). · Verify: template test; the owner picks between variants.

**C9 Neobrutalism by reflex.** Accepted: keep it only if the brand is genuinely brutalist; otherwise one consistent material (surface steps, hairlines). · Verify: no hard offset shadows on routine components.

## Gradients and glow

**G1 Default AI gradient.** Accepted: removed from chrome, a solid surface instead. If it was the page's focal moment, a crafted replacement chosen with the owner from [`effects-atlas`](../effects-atlas/catalog.md): light with a shape and a reason, grain, print, a real photo. · Forbidden: the same gradient in new hues; a static CSS blob mesh. · Verify: the focal moment still exists and means something.

**G2 Gradient text.** Accepted: solid ink; emphasis by size, weight or position. One exception: text filled by a *living* effect for one rare moment, chosen with the owner. · Forbidden: a "subtle" two-stop gradient. · Verify: scan G2 = 0 outside an exemption.

**G3 Gradient on a control.** Accepted: a solid primary fill with its on-colour text; progress as a solid fill. · Forbidden: a gradient border or a glow instead. · Verify: the primary action is the only filled control.

**G4 Blobs, orbs and aurora.** Accepted: remove. If the area needs life, the product's own content (photo, data, drawing) or one crafted living effect from effects-atlas with a meaning hook: slow, with grain, owner's choice. · Forbidden: more blur, noise on the same blobs, an aurora. · Verify: the screen reads as intended without it, or the effect passes effects-atlas's checklist.

**G5 Coloured glow.** Accepted: neutral shadow levels or a surface step; a hairline at most. · Forbidden: a softer coloured glow. · Verify: no coloured halo around cards, buttons or avatars.

**G6 A gradient on everything.** Accepted: solid surfaces; avatars show a photo or initials on a neutral or a meaningful colour; tokens named by role, not by decoration. · Verify: count gradients on the page: zero or one.

**G7 Banding and muddy middles.** Accepted: interpolate in OKLCH, keep hues close, add a middle stop, add 2–4 % grain. · Verify: a 200 % screenshot shows no steps and no grey band.

## Type

**T1 One default face.** Accepted: keep a clean text face; pair a display face chosen for the product (2–3 specimens on the real hero for the owner), or give the face character through size contrast, width or optical size. On native, the system face for chrome. · Forbidden: swapping Inter for another neutral grotesk and calling it done (T6); an italic serif accent word (T5). · Verify: template test on the hero.

**T2 Heavy, untuned display type.** Accepted: display at 600–700, tracking set for the size (about −0.01 to −0.03em), `text-wrap: balance`, 2–3 lines at most. · Verify: three clear size steps; no orphans in the hero.

**T3 Uppercase tracked eyebrows.** Accepted: delete the eyebrow, or make it a sentence-case section title; uppercase only for real grouped-list headers and short functional labels. · Verify: scan T3 near zero; titles still orient.

**T4 Flat hierarchy.** Accepted: a type scale with roles (display, title, body, caption), steps with real jumps, line heights set. · Verify: squint at the screenshot: one clear first read.

**T5 Italic serif accent word.** Accepted: one typographic voice; emphasis from the words themselves. · Forbidden: a highlight marker or gradient on the word instead. · Verify: the headline reads as one sentence.

**T6 The new default faces.** Accepted: a face chosen for a stated reason tied to the product (its history, its material, its readers), shown as variants. · Verify: you can say why this face and not the default in one sentence.

**T7 Numbered sections that aren't steps.** Accepted: remove numbers unless order carries meaning. · Verify: every number on the page is a real sequence.

**T8 Monospace as a tech costume.** Accepted: monospace only for code, data and tabular figures; remove meta strings and arrows that decorate. · Verify: each monospace run is code or data.

**T9 Caps and Title Case everywhere.** Accepted: sentence case for headings and buttons. · Verify: read the screen aloud.

**T10 Micro type.** Accepted: nothing under 12 px / 11 pt; hierarchy by colour and weight instead of tiny size. · Verify: screenshot at phone width.

## Layout

**L1 The landing-page sequence.** Accepted: start from what this product must prove, in its order; show the product working early (real screenshot, video, live demo); cut sections that exist only because templates have them. This is direction work: references first, then the owner. · Forbidden: re-skinning the same sequence. · Verify: template test; each section answers a question a real visitor has.

**L2 Centred hero: pill, H1, two buttons.** Accepted: one primary action; the product visible in the first viewport; a layout that follows the content (split, left-aligned, product-led). · Verify: first viewport shows what the product is without reading the headline.

**L3 Three equal feature cards.** Accepted: fewer, specific claims each shown with the product (a screenshot crop per claim); a plain list; or one lead feature with smaller supporting ones. · Forbidden: four cards, or bento boxes with the same content. · Verify: each claim has proof beside it.

**L4 Cards inside cards.** Accepted: one container level; grouping by spacing and hairlines; lists as grouped lists. · Verify: no bordered box inside a bordered box.

**L5 Same padding and height everywhere.** Accepted: a spacing scale; tight within groups, generous between; section padding that varies with content. · Verify: proximity alone shows grouping.

**L6 Hero metric opener.** Accepted: the one figure that matters with its reference ("+3 vs last week"), or none. · Verify: each number has a source.

**L7 Everything centred and symmetric.** Accepted: left-aligned reading text (measure 45–75 characters); centre only empty, auth and interstitial screens or a single-action hero; asymmetry where content differs in importance. · Verify: screenshots at both widths.

**L8 Four equal footer columns.** Accepted: only the links people use; group by real need. · Verify: every footer link goes somewhere real.

## Components

**K1 Kit defaults untouched.** Accepted: keep the kit (good engineering), set its tokens: radius by role, the brand's type, its own neutrals, density, charts and toasts themed. · Forbidden: switching kits. · Verify: side by side with the kit's demo, the product no longer matches it.

**K2 Glass on everything.** Accepted: plain raised surfaces; blur only over imagery, media, or the navigation layer where content scrolls under it. · Forbidden: frosted borders instead. · Verify: text contrast in both themes; reduced transparency honoured.

**K3 One radius on everything.** Accepted: radius by role (cards ~16–24, fields and rows ~10–14, pills only for buttons, chips, avatars; nested radius = outer minus padding). · Verify: ≤ 3 radius values, each with a role.

**K4 Border, shadow and tint on one card.** Accepted: one material cue per element: a surface step, or a hairline, or one soft neutral shadow. · Verify: a zoomed screenshot.

**K5 Side stripe.** Accepted: tint the surface or add an icon; selection is fill plus a check. · Verify: no thick coloured left border on rounded cards.

**K6 Buttons that don't agree.** Accepted: one button component with variants; one solid primary per view; secondary as outline or text; destructive as text or the platform alert. · Verify: one filled button per view, one shape family.

**K7 Announcement pill.** Accepted: delete it unless the news is real and current; then one plain link line. · Verify: nothing above the H1 that isn't news.

**K8 Rainbow or rotating border.** Accepted: remove; or keep one beam on the single focal element for a real state (live, recording, AI working), owner's choice (effects-atlas "Border beam" is liked as a rare accent). · Forbidden: moving it to every card. · Verify: ≤ 1 per screen, tied to a state.

## Icons

**I1 Emoji as icons.** Accepted: the project's icon set, one size per context, tinted like the neighbouring text; user-typed emoji stays. · Forbidden: a different icon family from the rest. · Verify: scan I1 only in user content.

**I2 Sparkle, wand, robot, brain for AI.** Accepted: name the outcome ("Summary", "Suggested replies"); one consistent AI marker only where honesty needs it (consent, AI-written text). · Verify: ≤ 1 marker per screen.

**I3 Icon tiles and mixed styles.** Accepted: one family and stroke; naked icons at a fixed column width; drop icons that add nothing. · Verify: no tinted tile behind every icon.

**I4 Default icon set, default size.** Accepted: size and stroke matched to the type (icon optical size ≈ cap height of the neighbouring text), a set that fits the brand's shape language, custom glyphs for the product's own nouns. · Verify: icons sit on the text's baseline and weight.

**I5 Icons that don't read.** Accepted: a clearer glyph, or a label; one icon per meaning. · Verify: a fresh reviewer names every icon without labels.

## Imagery

**P1 Generated imagery.** Accepted: real photos of the product and its people, real screenshots, or illustration in one consistent hand (commissioned or drawn in code). An image model may help explore, never ship. · Forbidden: a "better" generated image. · Verify: the owner sees the replacement on screen.

**P2 Stock photos and 3D blobs.** Accepted: the product's own content, real people with consent, a typographic tile, or nothing. · Verify: every image carries information.

**P3 Placeholder people and images.** Accepted: real people with consent, or remove the section. · Verify: scan P3 = 0.

**P4 Fake browser or device mock.** Accepted: a real screenshot or a live embed with realistic data, framed only if the frame adds meaning. · Verify: every value in it is plausible and consistent.

**P5 Decorative full-bleed hero image.** Accepted: an image that shows the product, its result or its people; or none. · Verify: removing the image loses information.

## Motion

**M1 Fade-up on every section.** Accepted: content visible at once; an entrance only for first-time or rare moments, choreographed to the content; never replays on every visit. · Forbidden: swapping fade-up for slide-in or blur-in. · Verify: leave and re-enter: nothing re-animates.

**M2 Motion with no meaning.** Accepted: the static end state; loops only on live indicators or owner-approved idle life, paused off-screen. · Verify: a 10 s idle video moves only where something is live.

**M3 Hover-scale and bounce.** Accepted: ease-out 150–350 ms; springs only where a finger moved something; hover changes colour or elevation subtly. · Verify: frame-step a video.

**M4 Content hidden until it animates.** Accepted: render the end state by default and animate from it; with reduced motion or a skipped animation, content is there. · Verify: load with reduced motion and with slow JS.

**M5 Gimmick motion.** Accepted: remove scroll-jacking, card tilt, chasing buttons, typewriters. If the page needs a moment, one interaction that demonstrates the product, or a crafted effect from effects-atlas with a touch story (owner's choice). Scroll-driven scenes stay only when the story needs them and native scrolling is kept. · Forbidden: a different gimmick. · Verify: touch, keyboard and reduced motion all work.

**M6 Ignores reduced motion.** Accepted: honour `prefers-reduced-motion` / Reduce Motion with a still or a cross-fade, never nothing. · Verify: toggle the setting, screenshot.

**M7 No pressed or focus state.** Accepted: visible focus rings (`:focus-visible`), pressed states by role, hover only as an extra. · Verify: tab through the page; tap on device.

## Copy

**W1 Filler verbs.** Accepted: say what happens, in the product's nouns: "Send invoices from your phone", not "Supercharge your invoicing". · Forbidden: synonyms of the filler word. · Verify: scan W1 = 0; read the hero aloud.

**W2 A headline that fits any product.** Accepted: a headline only this product could use, concrete and falsifiable. · Verify: swap the product name: it no longer fits.

**W3 AI rhythm.** Accepted: periods, commas and colons; varied sentence length; no "not just X, it's Y", no triples of adjectives, no "Short. Short." cadence on every heading. · Verify: scan W3 in UI strings = 0.

**W4 Fake testimonials and logos.** Accepted: real quotes with consent and full attribution, real logos with permission, or delete the section. Never invent. · Verify: every quote and logo traces to a source.

**W5 Generic CTA labels.** Accepted: the button says what happens ("Start a 14-day trial", "See pricing"). · Verify: every button label is a specific verb phrase.

**W6 Throat-clearing welcome copy.** Accepted: the title names the context; greetings removed. · Verify: no "Welcome" line that carries nothing.

**W7 Vague error and empty copy.** Accepted: name what failed and the next step, inline; an empty state says what will appear and offers one action. · Verify: force each state and screenshot.

**W8 Leading with AI.** Accepted: lead with the outcome; mention AI plainly where honesty needs it; no model names in the main flow. · Verify: the hero has no "AI-powered".

**W9 Leftovers.** Accepted: remove lorem, TODOs, default favicon, stale copyright, `#` links. · Verify: scan U3/W4 = 0; click every link.

## UX patterns

**U1 Happy path only.** Accepted: four states per view (loading, empty, error, content); skeletons shaped like the content; stale content kept while refetching. · Verify: force each state.

**U2 Invented navigation.** Accepted: the platform's conventions; nav lists real destinations by the product's nouns. · Verify: click every nav item; first-time users find the main task.

**U3 Controls that do nothing.** Accepted: wire it or remove it. · Verify: scan U3 = 0; click every control.

**U4 Filler sections.** Accepted: delete invented FAQ, made-up plans and "how it works in 3 steps" that says nothing; give visitors something to try instead of a form. · Verify: each section answers a real question.

**U5 Modal by reflex.** Accepted: inline editing, sheets for focused tasks, a dialog only for rare irreversible actions; success updates the UI. · Verify: run the flows.

**U6 Dashboard template.** Accepted: start from the user's top task; one primary figure; charts only where they answer a question; sidebar with the few destinations people use. · Verify: the first screen answers the user's first question.

**U7 State by colour alone.** Accepted: add text, icon or shape to every state and error. · Verify: grayscale screenshot still shows the state.

**U8 Hover-only actions.** Accepted: actions visible or in a clear overflow menu; long-press or swipe on touch. · Verify: every action reachable on a phone.

**U9 Everything visible at once.** Accepted: progressive disclosure; the main action first, details on demand. · Verify: the first read is one thing.

**U10 Generic empty state.** Accepted: name what will appear, offer the one next action, use the product's own visual language. · Verify: template test on the empty state.

**U11 AI features as a ceremony.** Accepted: apply the result directly with undo; the product's real home is not a prompt box. · Verify: the AI action takes one step and can be undone.

## Mobile-native

**N1 A website in a phone.** Accepted: the platform's navigation (tab bar, stack, sheets), no hamburger as primary nav, no marketing hero at launch: open on something useful. · Verify: run on device.

**N2 Tab bar misuse.** Accepted: a docked tab bar of 3–5 destinations (never actions), no raised centre orb; actions go in the screen. · Verify: content never scrolls under it unreadably.

**N3 Hijacked back.** Accepted: the navigator's header and back (edge-swipe and predictive back work); native sheets with grab handle and swipe-to-dismiss. · Verify: edge-swipe back; Android back; sheet swipe.

**N4 Reinvented controls, wrong platform.** Accepted: system switches, pickers, alerts, action sheets; each platform's own feedback (ripple on Android) and idioms; tablet layouts that use the width. · Verify: both platforms side by side.

**N5 Small targets, no press feedback.** Accepted: 44 pt / 48 dp targets, feedback by role (rows highlight, buttons dim or scale slightly). · Verify: tap every control on device; accessibility snapshot.

**N6 Safe areas and keyboard ignored.** Accepted: safe-area insets from the system, keyboard-aware scrolling that keeps the submit button visible. · Verify: screenshot with the keyboard open and at scroll end, on a notched device.

**N7 Onboarding carousel.** Accepted: value first; let people use the app before an account; teach by doing. · Verify: a fresh install reaches something useful in one or two taps.

**N8 Text that can't scale.** Accepted: Dynamic Type / sp, no caps on body text, rows that wrap and stack at large sizes. · Verify: screenshot at the largest accessibility size.

**N9 Web fonts for native chrome.** Accepted: the system face for UI chrome; a brand face only for display moments. · Verify: navigation, lists and controls use the system face.

**N10 White card stack screens.** Accepted: grouped lists, full-bleed content, one lead element; cards only where items are separate objects. · Verify: no screen is just a column of bordered white cards.

**N11 Hand-rolled glass and full-width web buttons.** Accepted: system materials; platform button shapes and widths. · Verify: compare with a native system screen.

**N12 Permission prompts at launch.** Accepted: ask in context, when the feature is used, after explaining why. · Verify: a fresh install shows no system prompt before the first relevant action.

## Data and proof

**D1 Round numbers nobody measured.** Accepted: real numbers with a source and a date, or none. · Verify: every number traces to a source.

**D2 Raw formats.** Accepted: locale formatting for dates and numbers, plural rules, tabular figures for live numbers. · Verify: screenshot with 0, 1 and many.

**D3 No author, no specifics.** Accepted: a named person, a date, a place, a screenshot of the real thing, a way to reach someone. · Verify: a stranger can tell who made this.

**D4 Uniform grid where real things vary.** Accepted: sizes and shapes that follow the content (photos in their own ratios). · Verify: the grid reads as a collection, not a template.

## Code

**X1 Div buttons.** Accepted: `<button>` / `<a>` (or the platform's pressable with a role and label); icon-only buttons get an accessible name. · Verify: keyboard and screen reader reach and name every control.

**X2 transition: all, animated layout.** Accepted: transition named properties; animate `transform` and `opacity`. · Verify: no layout thrash in a performance trace.

**X3 Meta and SEO gaps.** Accepted: title, description, OpenGraph image, favicon, heading order, alt text. · Verify: a link preview shows the real page.

## Learn

After an accepted fix, ask: would a fresh agent make the same mistake on another screen?
- Code can detect it → add a pattern to `slop-detector/scripts/scan.mjs`.
- Only a screenshot shows it → sharpen the tell in `tells.md`.
- Otherwise → write nothing.
