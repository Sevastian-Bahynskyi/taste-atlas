# Tells

Checkable signs that make a site or an app read as AI-made, vibe-coded or generic. Each tell has a stable ID, its severity, how to detect it, why people read it as AI-made (with sources), what is **not** slop, and a web and a mobile example. Fixes are in [`../unslop/fix-protocol.md`](../unslop/fix-protocol.md).

How to use them:
- **A tell is a lead, not a verdict.** Confirm it on the rendered screen unless the check is `grep` and the code alone proves it. Then read its *Not slop* line.
- **Severity** is the default: S1 obvious slop, S2 generic, S3 polish. [`SKILL.md`](SKILL.md) § Severity has the escalators.
- **Count patterns once.** One tell on thirty screens is one finding with thirty places.
- **check** says what proves it: `grep` (code), `screenshot` (one frame), `reading` (the copy), `running app` (interaction, video, device). `scan X` means `scripts/scan.mjs` reports it under that key.
- **IDs are stable.** Never renumber; retire an ID by marking it retired.

Evidence comes from designer and developer writing, public scans of AI-built sites, platform guidelines and design-skill repositories (sources listed under each tell and in [`sources.md`](sources.md)). Quotes are close paraphrases where the original is long.

## Colour

| ID | Tell | Severity |
|---|---|---|
| [C1](#c1-default-ai-palette) | Default AI palette | S1 |
| [C2](#c2-framework-default-colours) | Framework default colours | S2 |
| [C3](#c3-near-black-with-a-neon-accent) | Near-black with a neon accent | S2 |
| [C4](#c4-accent-everywhere-colours-that-dont-agree) | Accent everywhere, colours that don't agree | S2 |
| [C5](#c5-grey-text-on-colour) | Grey text on colour | S2 |
| [C6](#c6-dark-mode-by-inversion) | Dark mode by inversion | S3 |
| [C7](#c7-always-dark-grey-body) | Always dark, grey body | S2 |
| [C8](#c8-the-tasteful-default-cream-serif-terracotta) | The tasteful default: cream, serif, terracotta | S1 |
| [C9](#c9-neobrutalism-by-reflex) | Neobrutalism by reflex | S3 |

### C1 Default AI palette

**S1** · check: grep + screenshot · scan `C1`

**Tell.** Indigo/violet (Tailwind indigo-500/600, #6366f1) used as the primary button, link and heading accent.

**Detect.** grep -rEn "(bg|text|border|ring|from|to|via)-(indigo|violet|purple)-[4-7]00" --include=*.{tsx,jsx,vue,svelte,html,css} ; grep -rEi "#6366f1|#4f46e5|#8b5cf6|#7c3aed" ; CSS vars: --primary hue 255-280. Screenshot: the main CTA is blue-violet.

**Why people read it as AI-made.** Tailwind UI shipped indigo buttons as demo colour for years; models learned it as the signal for "modern". Tailwind's creator publicly joked he caused every AI UI to be indigo.

- Table of tells: "bg-indigo-500 on buttons", "text-indigo-600" headings, purple CTA; fix = replace default accent with a brand colour you choose. ([dev.to](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p))
- Wathan apologised Aug 2025; output is "the median of every Tailwind CSS tutorial scraped from GitHub between 2019 and 2024... And that median is purple." ([prg.sh](https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website))
- Reddit analysis (3,033 comments): "AI purple" 2.3% of comments; signature `indigo-*`/`violet-*` CTA, #6366f1, --primary hue 255-280. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- "Vibe purple: indigo or violet accents on buttons and links" is one of 14 patterns scored on Show HN sites. ([github.com](https://github.com/AdrianKrebs/design-slop-cop))

**Not slop.** A product whose brand really is violet (Twitch, Linear-era Purple, Stripe-adjacent) chosen with a reason and applied to few surfaces.

**Web:** Landing page with violet CTA, violet heading highlights, violet focus ring.  
**Mobile:** App where the single tint is #6366f1 on every button, tab and toggle.

### C2 Framework default colours

**S2** · check: grep + screenshot · scan `C2`

**Tell.** Raw hex colours in components; no semantic/system colours, no dark mode or Increase Contrast support. Default semantic colours: emerald-500 #10B981 success, red-500 error, amber warning, used untouched. Default iOS blue tint everywhere, or tint used on decoration, with no brand accent chosen.

**Detect.** grep -rEn "#[0-9a-fA-F]{6}" --include=*.tsx outside theme; no useColorScheme / PlatformColor / DynamicColorIOS usage grep -rEin "#10b981|emerald-500|bg-green-500|#22c55e" ; check status colours against brand hue family screenshot: default #007AFF accent on every control; no tint token defined; accent used on non-interactive text

**Why people read it as AI-made.** Hex is what the model writes.

- Apple: define light, dark and increased-contrast variants; prefer system colours; avoid hard-coding. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/color))
- "Semantic system colors... raw hex breaks there." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))
- "Material color roles... raw hex breaks there." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/android.md))
- "Default success green #10B981 (emerald-500). Fix: a success green from the brand's own hue family." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))

**Not slop.** Brand colours supplied as light/dark tokens in one theme file. Standard green is fine when contrast and meaning are right; it is a smell only when nothing else is branded.

**Web:** n/a  
**Mobile:** StyleSheet full of hex values.

### C3 Near-black with a neon accent

**S2** · check: grep + screenshot

**Tell.** Near-black (#0b0b0b/#111) background with one acid-green/vermilion/cyan neon accent and glowing edges.

**Detect.** screenshot: near-black bg + single neon accent; grep -rEi "#(0b0b0b|0a0a0a|111111|0d1117)" with #(a3e635|22c55e|00ffcc|39ff14|ff4d00)

**Why people read it as AI-made.** The "hacker/cyber" counterpart to the cream default; a listed AI cluster.

- "a near-black background with a single bright acid-green or vermilion accent" listed as calibration cluster 2. ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- "near-black with one neon accent and glowing edges" listed among saturated AI looks. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/new-work.md))
- SwiftUI skill bans "Neon-on-dark cyber aesthetic (#0D1117 base)". ([raw.githubusercontent.com](https://raw.githubusercontent.com/wholiver/swiftui-design-skill/main/SKILL.md))

**Not slop.** Developer-tool or game brand with that identity and real contrast.

**Web:** Dark dev-tool landing with lime accent.  
**Mobile:** Fitness app black + neon-lime everything.

### C4 Accent everywhere, colours that don't agree

**S2** · check: grep + screenshot

**Tell.** Brand accent spread over headings, icons, borders, backgrounds and buttons so nothing stands out. Rows of status pills/tags each in a different bright hue ("Skittles status") and a coloured dot beside every label. Bright, unrelated saturated colours chosen by the model that do not harmonise (e.g. red logo + purple accent, dark-blue cards).

**Detect.** count distinct surfaces using the accent (> 3); screenshot squint test: accent shows in every section grep -rEn "bg-(blue|green|red|yellow|purple|pink|orange)-100[^\"]*text-\1-[67]00" counting > 3 distinct hues ; screenshot: rainbow of pills screenshot: more than 3 saturated hues on one screen; no neutral dominance; grep distinct hex count > 8 in components

**Why people read it as AI-made.** Models treat accent as decoration instead of signal.

- "Highlighting everything highlights nothing"; fix is a 60-30-10 split with accent reserved for buttons and key links. ([mindstudio.ai](https://www.mindstudio.ai/blog/ai-website-design-patterns))
- Brand colour overuse: checklist threshold is more than 3 surfaces; limit to logo and primary CTA. ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "Accent color used for primary actions, current selection, and state indicators only, not decoration." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md))
- A4 "Skittles Status": multi-colour pill-badge inflation (smell). ([pypi.org](https://pypi.org/project/ai-design-tells/))

**Not slop.** Brand-first campaign pages where one colour drenches the surface on purpose. Real status taxonomies with a small, consistent key.

**Web:** Violet on H2s, icons, borders, badges and buttons.  
**Mobile:** Tint on every toggle, tab, icon and header.

### C5 Grey text on colour

**S2** · check: grep

**Tell.** Grey/low-opacity text over coloured or gradient backgrounds, looking washed out.

**Detect.** grep -rEn "text-(gray|slate|zinc)-[3-5]00" inside elements with bg-(blue|indigo|purple|green|red|amber)-[5-9]00 ; text-white/60 on saturated bg ; contrast check < 4.5

**Why people read it as AI-made.** Model reuses its neutral text tokens on coloured cards.

- Impeccable anti-patterns include "gray text on colored backgrounds" and "pure black or gray without tinting". ([dev.to](https://dev.to/ji_ai/impeccable-why-every-ai-generated-ui-looks-the-same-and-17-commands-to-fix-it-3e1a))
- Refactoring UI: "Don't use grey text on colored backgrounds"; get hierarchy by moving text colour toward the background hue. ([refactoringui.com](https://www.refactoringui.com/))
- "On colored surfaces, tint secondary text from that hue or foreground; never gray." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))

**Not slop.** None, other than disabled-state text.

**Web:** Grey caption on indigo feature card.  
**Mobile:** Secondary label in #9ca3af on a coloured banner.

### C6 Dark mode by inversion

**S3** · check: grep + screenshot

**Tell.** Dark mode is the light design with colours flipped: same shadows, same accents, no glow/contrast retuning. In-app light/dark switch duplicating the system setting; dark theme not designed (inverted).

**Detect.** diff light/dark screenshots; grep for `dark:` classes only swapping gray-50<->gray-900; shadows unchanged in dark grep -rEn "toggleTheme|ThemeSwitch" ; settings row "Dark mode" ; compare light/dark screenshots

**Why people read it as AI-made.** Models treat dark mode as a token swap.

- "Dark mode by inversion: separate dark design with its own contrast targets, glow instead of shadow, tuned accent intensity." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Agents "usually skip this step and invert light palettes instead" (Dark Mode needs 4.5:1, 7:1 on small text). ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- "Dark Mode is a first-class appearance. Design and test both." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))

**Not slop.** Systems designed with semantic roles that really resolve per theme. Apps with documented reason to override the system.

**Web:** Dark theme with identical drop shadows and #000 cards.  
**Mobile:** Android dark = inverted light.

### C7 Always dark, grey body

**S2** · check: grep + screenshot

**Tell.** Permanently dark theme with mid-grey body text and small uppercase section labels, no light mode.

**Detect.** screenshot: near-black bg (#0a0a0a-#111827), body text zinc-400/gray-400 (~#9ca3af), `uppercase tracking-wider text-xs` labels; grep -rn "text-(gray|zinc|slate)-(400|500)" in dark pages; check contrast < 4.5

**Why people read it as AI-made.** Dark + grey reads as "serious tech" to the model and passes review because it is clean.

- "Perma dark mode with medium-grey body text and all-caps section labels"; "barely passing body-text contrast in dark themes". ([adriankrebs.ch](https://adriankrebs.ch/blog/design-slop/))
- Always-dark theme with gray text and uppercase labels found on 20.3% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Anthropic skill lists "a near-black background with a single bright acid-green or vermilion accent" as an AI cluster. ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))

**Not slop.** Products whose use scene is dark (video editors, trading terminals, night-time apps) with proper contrast and a light option.

**Web:** Dark landing with grey-400 paragraph text.  
**Mobile:** Dark-only app with #9ca3af secondary text.

### C8 The tasteful default: cream, serif, terracotta

**S1** · check: grep + screenshot

**Tell.** The 2026 "tasteful default": warm cream/beige background, high-contrast serif display, terracotta/orange or forest-green accent, italic accent word.

**Detect.** grep -rEin "#f(a|4)(f|1)(8|e)(f|a)?(5|4|6)|#faf8f5|#f4f1ea|bg-stone-50|bg-amber-50|#d97757|terracotta|clay" ; screenshot: cream page + thin serif H1 + one italic orange word + pill buttons

**Why people read it as AI-made.** After people banned purple/Inter, models and design skills converged on a new default; Claude-style cream/orange now reads as AI.

- Anthropic's own skill: "a warm cream background (near #F4F1EA) with a high-contrast serif display and a terracotta or warm-clay accent (often near #D97757... on a user's brief it reads as a tell)". ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- Top-ranked tell in a Reddit corpus: "Tasteful default" (#faf8f5, bg-stone-50, serif heading, forest-green primary). ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- HN thread: "beige/cream colors, orange accents, and serif typefaces" named as AI aesthetics (jjcm, monk_grilla, eddythompson80); others dispute it as pre-AI SaaS rebrand style. ([hn.svelte.dev](https://hn.svelte.dev/item/49117099))
- Impeccable README: without guidance the model builds "the tasteful default: cream page, thin serif, italic accent, pill buttons." ([github.com](https://github.com/pbakaus/impeccable/blob/main/README.md))

**Not slop.** Editorial/bookshop/hospitality brands where cream+serif is the real identity and was chosen with reference.

**Web:** Cream page, thin serif headline with one italic word, terracotta CTA.  
**Mobile:** Journal app in cream with serif titles and rust accent.

### C9 Neobrutalism by reflex

**S3** · check: grep

**Tell.** Flat saturated colour, black outlines and hard offset shadows (4px 4px 0 #000) used outside a neobrutalist brand.

**Detect.** grep -rEn "box-shadow: ?[0-9]+px [0-9]+px 0( [0-9]+px)? ?(#000|black|rgba\(0)|shadow-\[[0-9]+px_[0-9]+px_0"

**Why people read it as AI-made.** Another AI cluster: "flat saturated ink with black boxes, hard offset shadows, heavy condensed display type".

- "Hard offset shadows (box-shadow: 4px 4px 0) outside a genuinely neobrutalist world" are refused. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- Lists "flat saturated ink with black boxes, hard offset shadows, and heavy condensed display type" among saturated AI looks. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/new-work.md))

**Not slop.** Genuinely neobrutalist brands (Gumroad-style) applied consistently.

**Web:** Pricing cards with black border + 6px offset shadow.  
**Mobile:** Sticker-style buttons in a wellness app.

## Gradients and glow

| ID | Tell | Severity |
|---|---|---|
| [G1](#g1-default-ai-gradient) | Default AI gradient | S1 |
| [G2](#g2-gradient-text) | Gradient text | S1 |
| [G3](#g3-gradient-on-a-control) | Gradient on a control | S2 |
| [G4](#g4-blobs-orbs-and-aurora-behind-content) | Blobs, orbs and aurora behind content | S2 |
| [G5](#g5-coloured-glow) | Coloured glow | S1 |
| [G6](#g6-a-gradient-on-everything) | A gradient on everything | S2 |
| [G7](#g7-banding-and-muddy-middles) | Banding and muddy middles | S3 |

### G1 Default AI gradient

**S1** · check: grep + screenshot · scan `G1`

**Tell.** Hero or page background is a blue-to-purple / indigo-to-violet gradient, often with a soft glow, behind a dark hero.

**Detect.** grep -rEn "from-(purple|violet|indigo|blue)-[0-9]+.*(to|via)-(blue|pink|purple|indigo|violet)-[0-9]+" ; grep -rEn "linear-gradient\([^)]*(#667eea|#764ba2|#6366f1|#8b5cf6|#4f46e5)" ; screenshot: hero background is purple-blue wash

**Why people read it as AI-made.** The single most recognised tell; models average every dark SaaS hero from 2019-2024 and the average is blue-purple.

- Names "the indigo-to-purple gradient" and "a blue-to-purple gradient behind the headline" as core fingerprints. ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))
- Banned: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)` and "Purple gradient + Inter + centered hero + three cards" as a meta-fingerprint. ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- Designer: "Blue and purple gradients... on every button, every background, and every section... average them out and you'd end up with a big blue blob." ([youtube.com](https://www.youtube.com/watch?v=DLzzhG1ORm8))
- Y Combinator partners: "All of a sudden all startup websites had purple gradients everywhere"; LLMs trained on linked good examples keep reproducing it. ([youtube.com](https://www.youtube.com/watch?v=DNSXlBmukck))

**Not slop.** A gradient chosen as brand identity (Stripe, Instagram) with matching palette and used once.

**Web:** Dark hero with violet-blue radial glow behind centered H1.  
**Mobile:** Onboarding screen with indigo-to-purple full-bleed gradient background.

### G2 Gradient text

**S1** · check: grep + screenshot · scan `G2`

**Tell.** Headline or key word filled with a gradient (background-clip:text).

**Detect.** grep -rEn "bg-clip-text|text-transparent|-webkit-background-clip: ?text|background-clip: ?text" ; screenshot: coloured gradient word in H1

**Why people read it as AI-made.** Seen on every "AI startup" landing page; used to fake premium feel.

- Impeccable refuse list: "Gradient text (use weight or size)" rule skill-ban-gradient-text. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- Banned: "Rainbow gradient text on headlines". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- Gradients and gradient text 2.0% of Reddit complaints; signature `bg-clip-text text-transparent`. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- Satirical performative-ui ships a GradientText component for a "billion-dollar company feel". ([gigazine.net](https://gigazine.net/gsc_news/en/20260609-performative-ui))

**Not slop.** Logo wordmark or a single brand moment that is the deliberate hero of the page.

**Web:** Hero H1 with "Build faster" in purple-pink gradient.  
**Mobile:** App title "Welcome back" in gradient on home screen.

### G3 Gradient on a control

**S2** · check: grep · scan `G3`

**Tell.** Primary call-to-action button filled with a gradient (often purple/pink or blue/purple) with glow.

**Detect.** grep -rEn "bg-gradient-to-(r|br|b)[^\"]*" near "<Button|<button|btn" ; grep -rEn "button[^{]*\{[^}]*linear-gradient"

**Why people read it as AI-made.** A leftover of 2020 SaaS templates; models add it to "make the button pop".

- "Gradient Get Started button" listed as a fingerprint next to Inter and three cards. ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))
- Fix: "a solid brand color on primary actions"; pink-to-purple CTAs listed as slop pairs. ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Designer: purple gradient appears "every button, or the pricing"; fix is removing purple everywhere. ([youtube.com](https://www.youtube.com/watch?v=i9KdbKpj4lI))

**Not slop.** Gaming or consumer-entertainment brands where gradient buttons are native to the genre.

**Web:** Pill CTA with indigo-to-fuchsia gradient and shadow glow.  
**Mobile:** Full-width gradient "Continue" button on every screen.

### G4 Blobs, orbs and aurora behind content

**S2** · check: grep + screenshot · scan `G4`

**Tell.** Slowly drifting gradient/blur blobs or aurora meshes behind the hero ("soft, orbital, vaguely optimistic").

**Detect.** grep -rEn "blur-(2xl|3xl|\[[0-9]{2,3}px\])|animate-blob|@keyframes (float|blob|drift)" ; screenshot: soft coloured circles behind text

**Why people read it as AI-made.** Decorative filler for sections that have no content image.

- Landing pages: "a gradient blob that is soft, orbital, vaguely optimistic." ([builtin.com](https://builtin.com/articles/ai-design-slop-era))
- "Animated background: a purple or light blue gradient slowly moving behind the page." ([gigazine.net](https://gigazine.net/gsc_news/en/20260609-performative-ui))
- Banned: "Decorative floating shapes around the hero", drifting hero blobs. ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- NOTE data check: mesh/aurora/blob backgrounds scored as a keyword artifact; do not chase on their own. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))

**Not slop.** A real shader or generative visual that is the product (design tool, music app).

**Web:** Hero with two blurred violet and cyan circles.  
**Mobile:** Splash screen with animated gradient orbs.

### G5 Coloured glow

**S1** · check: grep · scan `G5`

**Tell.** Zero-offset coloured glows on buttons, cards or text (box-shadow with large blur and saturated colour; neon text-shadow).

**Detect.** grep -rEn "shadow-\[0_0_[0-9]+px|box-shadow: ?0 0 [0-9]+px[^;]*rgba?\(|text-shadow: ?0 0 [0-9]+px|drop-shadow-\[0_0|shadow-(indigo|purple|violet|blue|cyan)-[0-9]+/[0-9]+

**Why people read it as AI-made.** Models equate dark mode with "cyber glow".

- "Depth: shadows carry an offset and soft blur; zero-offset coloured halos are decoration." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- HN commenter lists "zero-offset dark glows on text" and "1px borders paired with 40px shadow blur" as tells. ([news.ycombinator.com](https://news.ycombinator.com/item?id=49290499))
- "Unprompted neon glow" 0.7% of Reddit complaints; signature `shadow-[0_0_*]`. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- "Colored glow: saturated glowing shadows on buttons and cards" is a scored pattern. ([github.com](https://github.com/AdrianKrebs/design-slop-cop))

**Not slop.** Games/music/crypto brands where glow is the identity; focus rings.

**Web:** Violet glow under CTA and cards on near-black page.  
**Mobile:** Floating action button with coloured halo ring.

### G6 A gradient on everything

**S2** · check: grep + screenshot

**Tell.** Many surfaces (cards, avatars, badges, headers) each get a different gradient, all at the same 135deg angle. User avatar is a gradient circle with initials. Design tokens named by decoration ("gradient-start", "gradient-end", "glow") rather than function.

**Detect.** grep -rEc "gradient" per file > 3 ; grep -rn "135deg" | wc -l ; grep -rEn "bg-gradient-to-br" | wc -l grep -rEn "rounded-full[^\"]*bg-gradient|avatar[^\n]*gradient" ; screenshot: coloured gradient circle with 1-2 letters in sidebar/profile grep -rEn "\-\-(color-)?gradient-(start|end|from|to)|--glow|--gradient" in css/tokens/theme files

**Why people read it as AI-made.** Models sprinkle gradients as a default depth device on every container.

- Banned: "Every gradient at 135deg", "Orange-to-pink stat cards", "cyan-to-blue illustrations". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- "Other gradient pairs: pink-to-purple CTAs, cyan-to-blue illustrations, orange-to-pink stat cards, hero radial blobs." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Designer lists gradients and lights as "the worst" background choice and asks for images instead. ([youtube.com](https://www.youtube.com/watch?v=M4DNgmI7MIM))
- Designer redesigning a vibe-coded app: "AI also loves to make these gradient profile circles with letters in them" and swaps for an account card. ([youtube.com](https://www.youtube.com/watch?v=PDcQJOPby1k))

**Not slop.** One gradient used as a single branded surface. Real apps (Google, Slack) use initials avatars when no photo exists, with consistent flat colours.

**Web:** Stat cards each with a different pastel gradient.  
**Mobile:** Home screen with 4 gradient cards in 4 colour pairs.

### G7 Banding and muddy middles

**S3** · check: screenshot

**Tell.** Two-stop gradients between far-apart hues band into steps or pass through a muddy grey middle.

**Detect.** Screenshot zoomed to 200 %: visible steps, or a grey band where two saturated hues meet. Code: `linear-gradient` between complementary hues with two stops in sRGB.

**Why people read it as AI-made.** It is what an unconsidered default produces; crafted gradients interpolate in OKLCH, keep hues close and add grain.

- Grain hides banding in smooth gradients. ([frontendmasters.com](https://frontendmasters.com/blog/grainy-gradients/))
- Interpolating in OKLCH avoids the grey dead zone of sRGB blends. ([developer.chrome.com](https://developer.chrome.com/docs/css-ui/access-colors-spaces))

**Not slop.** A deliberate hard-stop or posterised gradient, a print look with visible steps.

**Web:** A hero going #ff0080 → #00d4ff with a grey stripe in the middle.  
**Mobile:** A banded wallpaper behind a widget on an 8-bit panel.

## Type

| ID | Tell | Severity |
|---|---|---|
| [T1](#t1-one-default-face) | One default face | S2 |
| [T2](#t2-heavy-untuned-display-type) | Heavy, untuned display type | S3 |
| [T3](#t3-uppercase-tracked-eyebrows) | Uppercase tracked eyebrows | S1 |
| [T4](#t4-flat-hierarchy-default-scale) | Flat hierarchy, default scale | S2 |
| [T5](#t5-italic-serif-accent-word) | Italic serif accent word | S1 |
| [T6](#t6-the-new-default-faces) | The new default faces | S2 |
| [T7](#t7-numbered-sections-that-arent-steps) | Numbered sections that aren't steps | S2 |
| [T8](#t8-monospace-as-a-tech-costume) | Monospace as a tech costume | S2 |
| [T9](#t9-caps-and-title-case-everywhere) | Caps and Title Case everywhere | S2 |
| [T10](#t10-micro-type) | Micro type | S2 |

### T1 One default face

**S2** · check: grep + screenshot · scan `T1`

**Tell.** Inter (or system-ui / Roboto) is the only typeface for headline, button and body, with no typographic decision visible. System faces (Impact, Arial Black, platform sans) used as the "own world" display voice, or heavy serif on every headline / slab as "tech".

**Detect.** grep -rEin "font-family:[^;]*(inter|roboto|system-ui)|fontFamily.*Inter|next/font.*Inter|font-sans" ; computed-style check: h1 and p share one family and the family is Inter/Roboto; screenshot: neutral grotesque headline grep -rEin "font-family:[^;]*(impact|arial black|helvetica|arial)" on headings; computed h1 resolves to a system face

**Why people read it as AI-made.** Inter is the Next.js/Vercel default in the training data; models reach for it first.

- "The Inter typeface" is one of the four core tells; Inter paired with a system fallback and nothing else. ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))
- "Inter paired with a system fallback and nothing else"; change type first. ([world.hey.com](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c))
- "Nine times out of 10, AI is either going to use Inter or a system font... when everything uses the same font, design loses its voice." ([youtube.com](https://www.youtube.com/watch?v=DLzzhG1ORm8))
- Unguided landing pages "almost always conform to Inter fonts, purple gradients on white backgrounds". ([claude.com](https://www.claude.com/blog/improving-frontend-design-through-skills))

**Not slop.** Product UIs/dashboards where one well-tuned sans carries everything (Linear, Vercel, system UI); Inter body with a deliberate display face. Operate-mode UI that correctly uses system fonts.

**Web:** Centered Inter hero over three cards.  
**Mobile:** RN app with Inter everywhere on iOS instead of San Francisco.

### T2 Heavy, untuned display type

**S3** · check: grep · scan `T2`

**Tell.** Large headings with default tracking/line-height, no balanced wrapping, wrapped to 4-6 lines or orphans; body measure > 80ch or semibold body.

**Detect.** grep -rEn "text-(5|6|7|8|9)xl" without tracking-(tight|tighter) ; no `text-wrap: balance` ; measure: p max-width > 80ch ; computed font-weight of body >= 600

**Why people read it as AI-made.** Models stop at the framework default; no optical adjustment.

- Checklist: -0.03em tracking on headlines at 48px+, hero lines 30-45ch, body 60-75ch, body weight 400 not 600. ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- B3 "Untracked": large headings without negative letter-spacing. ([pypi.org](https://pypi.org/project/ai-design-tells/))
- Use `text-wrap: balance` on headings and `pretty` on body; keep prose in 45-75ch. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/typeset.md))
- Craft detail: `text-wrap: balance` for titles and `pretty` for paragraphs. ([jakub.kr](https://jakub.kr/writing/details-that-make-interfaces-feel-better))

**Not slop.** Display faces designed to be set with default tracking; deliberately loose posters.

**Web:** Hero H1 breaks into 5 lines with a one-word last line.  
**Mobile:** Onboarding title wraps awkwardly on small phones.

### T3 Uppercase tracked eyebrows

**S1** · check: grep · scan `T3`

**Tell.** Tiny tracked ALL-CAPS label (eyebrow/kicker) above every section heading.

**Detect.** grep -rEn "uppercase[^\"]*tracking-(wide|wider|widest)|text-xs[^\"]*uppercase|letter-spacing: ?0?\.(1|2)[0-9]*em[^}]*uppercase|textTransform: ?.uppercase" immediately preceding h2; count eyebrows per page > 2

**Why people read it as AI-made.** Template chrome added "because it looks designed".

- "template chrome that appears whatever the subject: a tracked-out ALL-CAPS eyebrow label above every heading". ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- "Kicker or eyebrow above a heading (ban: no brief earns it back; delete the label)." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- "Perma dark mode with ... all-caps section labels". ([adriankrebs.ch](https://adriankrebs.ch/blog/design-slop/))

**Not slop.** A label that actually carries data (category, date, status) in an editorial layout.

**Web:** FEATURES / HOW IT WORKS / PRICING pills above each H2.  
**Mobile:** Section header "YOUR PROGRESS" small caps above every card group.

### T4 Flat hierarchy, default scale

**S2** · check: grep + screenshot

**Tell.** All text the same size and weight; nothing is clearly primary; headings not distinguishable from labels. Untouched Tailwind scale (12/14/16/18/24/30/36/48/60/72) with weak jumps and the same weights everywhere.

**Detect.** screenshot squint test; computed: <= 2 distinct font sizes per screen or heading/body weight equal grep -rEo "text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl)" | sort | uniq -c ; computed: sizes limited to Tailwind steps, weights only 400/500

**Why people read it as AI-made.** No decision about importance.

- Anti-patterns: "No visual hierarchy (everything same size): use at least three type scales." ([raw.githubusercontent.com](https://raw.githubusercontent.com/wholiver/swiftui-design-skill/main/SKILL.md))
- NN/g: roughly three sizes; make the most important element the largest; "If everything is contrasted, then nothing stands out." ([nngroup.com](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/))
- Refactoring UI: "Not all elements are equal"; "De-emphasize to emphasize". ([refactoringui.com](https://www.refactoringui.com/))
- "Default size scale 12/14/16/18/24/30/36/48/60/72. Fix: a modular ratio (1.125, 1.2, 1.25, 1.333)"; uniform weights 400/500 are banned. ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))

**Not slop.** Intentionally flat reference docs. Product UI that purposely uses a compact standard scale.

**Web:** Dashboard card: label, value, delta all 14px.  
**Mobile:** Settings list with identical title/subtitle styling.

### T5 Italic serif accent word

**S1** · check: grep + screenshot

**Tell.** One word in the headline set in italic serif / different colour / bold while the rest is a plain sans or thin serif.

**Detect.** screenshot: H1 with one <em>/<i>/<span> styled differently; grep -rEn "<h1[^>]*>[^<]*<(em|i|span)[^>]*(italic|font-serif|text-(orange|amber|indigo))"

**Why people read it as AI-made.** The post-purple fashion: the model simulates "editorial" with one italic word.

- "Avoid these default typographic treatments... Accenting just a single word or phrase in a headline, like putting one word in italic/bold or a different color." ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- "Serif italic for one accent word in an otherwise-Inter hero" is a listed font tell. ([adriankrebs.ch](https://adriankrebs.ch/blog/design-slop/))
- "Hero font mix: one hero word styled differently from the rest of the headline." ([github.com](https://github.com/AdrianKrebs/design-slop-cop))
- "serif headline again, second half in orange italics, a little pill label on top". ([youtube.com](https://www.youtube.com/watch?v=GsLhERuoG1Y))

**Not slop.** A headline whose single emphasised word carries the meaning, used once in the whole site.

**Web:** H1: "Build software that feels *human*".  
**Mobile:** Onboarding title with one italic serif word.

### T6 The new default faces

**S2** · check: grep

**Tell.** The new default faces: Space Grotesk, Instrument Serif/Sans, Geist, Syne, Fraunces, DM Sans, Plus Jakarta Sans, Outfit, Playfair, Newsreader.

**Detect.** grep -rEin "Space Grotesk|Instrument (Serif|Sans)|Geist|Syne|Fraunces|DM (Sans|Serif)|Plus Jakarta|Outfit|Playfair|Newsreader|Cormorant" in fonts/css/tailwind config

**Why people read it as AI-made.** Once Inter was banned the model drifted to the next most-shown faces from Google Fonts examples.

- Impeccable lists "training-data defaults": Fraunces, Playfair Display, Cormorant, Lora, Crimson, Newsreader, Syne, Space Grotesk, Space Mono, IBM Plex, Inter-as-display, DM Sans, DM Serif, Outfit, Plus Jakarta Sans, Instrument Sans. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/new-work.md))
- Show HN scan flags "font combos such as Space Grotesk, Instrument Serif, and Geist". ([adriankrebs.ch](https://adriankrebs.ch/blog/design-slop/))
- Trendy fonts (Space Grotesk, Instrument Serif, Geist, Syne, Fraunces) on 15.8% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Models "can converge on new defaults such as Space Grotesk", so variation must be deliberate. ([claude.com](https://www.claude.com/blog/improving-frontend-design-through-skills))

**Not slop.** Chosen with a reason no other face satisfies (impeccable demands a stated reason).

**Web:** Hero in Space Grotesk with serif italic accent.  
**Mobile:** Expo app loading Instrument Serif for titles.

### T7 Numbered sections that aren't steps

**S2** · check: grep

**Tell.** Numbered markers 01 / 02 / 03 on sections or steps where order carries no information.

**Detect.** grep -rEn ">0[1-9]<|\b0[1-9] ?/ ?0[1-9]\b|text-6xl[^\"]*>0[1-9]" ; check whether content is truly sequential

**Why people read it as AI-made.** Models use numbers to fake structure and "editorial" feel.

- "Many generic designs use numbered markers (01 / 02 / 03), but that's only appropriate if the content actually is a sequence." ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- "Section numbers (01 / 02 / 03) unless sequence carries needed information." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- Numbered setup steps on the landing page: 9.4% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))

**Not slop.** Real procedures (install steps, timelines, recipes).

**Web:** Three "01 02 03" feature blocks.  
**Mobile:** Onboarding carousel numbered 1/3.

### T8 Monospace as a tech costume

**S2** · check: grep

**Tell.** Small monospace labels, middle-dot meta strings, "WORD — fragment" labels and "→" arrows added to links/buttons as decoration.

**Detect.** grep -rEn "font-mono[^\"]*(text-xs|uppercase)" on non-code; grep -rEn "[A-Za-z] · [A-Za-z]| →<|&rarr;" in marketing strings; spaced em dash labels

**Why people read it as AI-made.** Template chrome appended regardless of subject.

- Lists "meta strings joined with middle dots ("A · B · C"); labels built as "WORD — fragment" with a spaced em dash; ... a monospace face for small data labels; a "→" appended to link and button text". ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- "Monospace as a technical costume rather than for code, data, or measurement." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- HN (whywhywhywhy): "tiny monospaced capitalized text" in dark rounded boxes; (draftsman) "AI separates headers with //". ([hn.svelte.dev](https://hn.svelte.dev/item/49117099))
- Chevron CTAs "Get started ->" style; fix: plain labels. ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))

**Not slop.** Developer tools, code, data tables, real measurement units.

**Web:** Get started → / Docs → / v2.1 · Free · Open source.  
**Mobile:** Chip row "RUNNING · 3 MIN · 240 KCAL" in mono caps.

### T9 Caps and Title Case everywhere

**S2** · check: grep

**Tell.** Headlines/buttons in ALL CAPS or Title Case Everywhere ("Get Started Today For Free").

**Detect.** grep -rEn "uppercase" on h1/h2/button ; regex over strings: ^([A-Z][a-z]+ ){3,}[A-Z][a-z]+$ in headings

**Why people read it as AI-made.** Model mimics marketing-template capitalisation.

- "All-caps headings: headlines are all in capital letters" found on 10.5% of Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Banned: "Title Case for everything, e.g. 'Get Started Today For Free'" and "All-caps body paragraphs". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- Writing guidance: "plain verbs, sentence case, no filler". ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))

**Not slop.** Brand conventions that use caps deliberately (wordmark, nav labels at small scale).

**Web:** GET STARTED FOR FREE headline.  
**Mobile:** Tab labels in all caps on iOS.

### T10 Micro type

**S2** · check: grep

**Tell.** Labels set at 10-11px (or 9-10pt on mobile) to look refined.

**Detect.** grep -rEn "text-\[(9|10|11)px\]|font-?[sS]ize: ?(9|10|11)\b" ; computed font-size < 12 on web, < 11pt iOS

**Why people read it as AI-made.** Model uses tiny uppercase labels as decoration.

- B4 "The 10px Squint": sub-legible micro-type (smell). ([pypi.org](https://pypi.org/project/ai-design-tells/))
- Apple: minimum default size is 11 pt for iOS text; thin custom fonts need larger sizes. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/typography))
- "11 pt floor; Body is 17 pt." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))

**Not slop.** Legal fine print, chart axis ticks.

**Web:** Footer and card meta in 10px grey.  
**Mobile:** Tab-bar caption 9pt.

## Layout

| ID | Tell | Severity |
|---|---|---|
| [L1](#l1-the-landing-page-sequence) | The landing-page sequence | S1 |
| [L2](#l2-centred-hero-pill-huge-h1-two-buttons) | Centred hero: pill, huge H1, two buttons | S1 |
| [L3](#l3-three-equal-feature-cards) | Three equal feature cards | S1 |
| [L4](#l4-cards-inside-cards) | Cards inside cards | S1 |
| [L5](#l5-same-padding-and-height-everywhere) | Same padding and height everywhere | S2 |
| [L6](#l6-hero-metric-opener) | Hero metric opener | S2 |
| [L7](#l7-everything-centred-and-symmetric) | Everything centred and symmetric | S2 |
| [L8](#l8-four-equal-footer-columns) | Four equal footer columns | S3 |

### L1 The landing-page sequence

**S1** · check: screenshot

**Tell.** Page sequence hero -> logos -> features grid -> testimonials -> pricing -> FAQ -> CTA -> footer, every section same height. Very long page with many sections and little concrete content (every section a heading + 3 cards).

**Detect.** list section order in page.tsx / screenshot full page; sections each py-20/py-24 and centered H2 page height > 8 screens with < 150 words of specific content; screenshot full page scroll

**Why people read it as AI-made.** A learned skeleton rather than a decision for this product.

- "Fixed section order: hero, features grid, social proof, pricing, FAQ, footer." ([codemyspec.com](https://codemyspec.com/blog/vibe-coded-websites-look-the-same))
- "A generic landing page is always about a hero section and a feature, testimonial, pricing, a CTA and a footer." ([youtube.com](https://www.youtube.com/watch?v=i9KdbKpj4lI))
- "Centered hero + 3 cards + CTA skeleton" appears in 1.6% of posts. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- HN (yieldcrv): "very long landing pages signal vibe-coded slop"; (podgietaru) "uses 1/3 of the page to display 3 icons". ([hn.svelte.dev](https://hn.svelte.dev/item/45622944))

**Not slop.** Truly generic SaaS where each section earns its place. Long-form storytelling pages with substance.

**Web:** Standard SaaS one-pager.  
**Mobile:** Marketing site for a mobile app with the same order.

### L2 Centred hero: pill, huge H1, two buttons

**S1** · check: grep + screenshot

**Tell.** Centered hero: pill badge, huge H1, one-line subhead, two buttons (primary + ghost "Learn more"), often a dashboard screenshot under it.

**Detect.** screenshot: hero text-align:center, pill/badge above H1, two CTAs; grep -rEn "text-center[^\"]*" near h1 with <Badge|rounded-full[^\"]*border|inline-flex[^\"]*rounded-full> before it

**Why people read it as AI-made.** The default SaaS hero from the training data.

- "A centered hero in Inter with a small pill-shaped badge above the headline." ([codemyspec.com](https://codemyspec.com/blog/vibe-coded-websites-look-the-same))
- "Centered hero set in a generic sans"; "Badge right above the hero H1". ([adriankrebs.ch](https://adriankrebs.ch/blog/design-slop/))
- Centered titles 23.5% and capsule badge above title 4.7% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Banned: "Two hero CTAs of equal visual weight, e.g. Get Started and Learn More". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))

**Not slop.** Content that really needs a single declaration (waitlist, campaign page); the tell is the full kit unchosen.

**Web:** Badge "New: v2 is here", H1, subhead, two buttons, screenshot.  
**Mobile:** Splash/welcome screen with centered logo, H1, two buttons.

### L3 Three equal feature cards

**S1** · check: grep + screenshot

**Tell.** A row of three identical cards, each icon + bold title + two lines of text.

**Detect.** grep -rEn "grid-cols-(1 md:grid-cols-3|3)|md:grid-cols-3|lg:grid-cols-3" followed by three siblings with same classes; screenshot: three equal cards

**Why people read it as AI-made.** The most reproduced layout in landing-page training data.

- "Three rounded cards in a row... rounded corners and soft shadows, evenly spaced." ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))
- "Same-size icon+heading+text card grids as page structure; nested cards are always wrong." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- Templated feature grid of identical icon cards on 20.1% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- "The three cards. An icon in a circle, a bold title, two lines of text times three." ([youtube.com](https://www.youtube.com/watch?v=h0MFIFw-NZc))

**Not slop.** Three genuinely parallel items of equal weight (3 plans, 3 steps) with distinct content.

**Web:** Features section with 3 icon cards.  
**Mobile:** Home screen with three identical stat cards.

### L4 Cards inside cards

**S1** · check: grep + screenshot

**Tell.** Cards inside cards (container with border/shadow containing more bordered panels).

**Detect.** screenshot: 3+ nested boxes; grep for nested `rounded-* border` inside `rounded-* border bg-card` ; Card inside Card JSX

**Why people read it as AI-made.** Model wraps every group in a Card component.

- "nested cards are always wrong". ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- "Cards nested inside cards" listed as an anti-pattern. ([dev.to](https://dev.to/ji_ai/impeccable-why-every-ai-generated-ui-looks-the-same-and-17-commands-to-fix-it-3e1a))
- "Cards inside cards inside cards" listed as a tell. ([github.com](https://github.com/erkamyaman/unslop-anything/))
- E4 "Box-in-a-Box": nested card-in-card chrome. ([pypi.org](https://pypi.org/project/ai-design-tells/))

**Not slop.** None; use a grouped list or section background.

**Web:** Pricing card containing a bordered feature list containing a badge box.  
**Mobile:** Settings screen: card > card > row.

### L5 Same padding and height everywhere

**S2** · check: grep + screenshot

**Tell.** Same padding, gap and card height across the page; uniform vertical rhythm between all sections.

**Detect.** grep -rEo "p-6|py-(16|20|24)" counts dominated by one value; screenshot: all sections equal height

**Why people read it as AI-made.** No hierarchy in spacing.

- "the same 16px border radius and 24px padding"; "Uniform padding and card heights". ([925studios.co](https://www.925studios.co/blog/ai-slop-web-design-guide))
- D1 "24px Everywhere"; D2 "Metronome Sections". ([pypi.org](https://pypi.org/project/ai-design-tells/))
- "Same padding, same radius, same card height across the whole screen." ([world.hey.com](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c))

**Not slop.** Dense data tables where uniformity is the point.

**Web:** Every section py-24.  
**Mobile:** Every list card 16px padding, 12px gap.

### L6 Hero metric opener

**S2** · check: grep + screenshot

**Tell.** Big number, small label, supporting stats and accent as the page/section opener.

**Detect.** screenshot: huge numeral over a label row with 2-3 supporting stats; grep -rEn "text-(6|7|8)xl[^\"]*font-(bold|black)" near label

**Why people read it as AI-made.** The named default treatment for hero sections.

- "a big number with a small label, supporting stats, and a gradient accent is the default treatment, so only use it if that's truly the best option." ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- "Hero-metric template: big number, small label, supporting stats, accent" refused. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))

**Not slop.** A product whose one number is the product (fintech balance, fitness score).

**Web:** Hero showing "$2.4M saved" and three stat chips.  
**Mobile:** Insights card with big number and chips.

### L7 Everything centred and symmetric

**S2** · check: grep + screenshot

**Tell.** Nearly every heading, paragraph and button centered; no left-aligned narrative. Perfect symmetry and equal grid cells; no hierarchy of surface size or off-axis composition anywhere.

**Detect.** grep -rc "text-center" per page vs "text-left"; screenshot: all blocks share the central axis screenshot: all cells same size; grep grid-cols-N with identical children; no col-span variation

**Why people read it as AI-made.** Center alignment is the safe default.

- "Everything centered... Fix: left-align primary narrative content; reserve center for true focal moments." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "Everything centered. Every heading, every paragraph, every button down the middle of the page." ([youtube.com](https://www.youtube.com/watch?v=h0MFIFw-NZc))
- C2 "Dead Center": center-everything composition. ([pypi.org](https://pypi.org/project/ai-design-tells/))
- "Equal grid cells, the same three sections in the same order, and perfect symmetry throughout"; break symmetry once on purpose. ([21st.dev](https://21st.dev/blog/website-not-look-ai-generated))

**Not slop.** Short single-purpose pages, certificates, invitations. Tabular/form layouts that should be regular.

**Web:** Centered paragraph blocks under every H2.  
**Mobile:** Onboarding screens all centered.

### L8 Four equal footer columns

**S3** · check: grep

**Tell.** Footer with four equal link columns (Product / Company / Resources / Legal) plus logo and social icons, regardless of site size.

**Detect.** grep -rEn "grid-cols-(2 md:grid-cols-4|4)|md:grid-cols-4" in footer; placeholder links "#"

**Why people read it as AI-made.** Template footer.

- Banned: "Four equal-width footer columns". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- HN (strogonoff): vibe-coded sites come with "a bunch of broken or misdirected links". ([hn.svelte.dev](https://hn.svelte.dev/item/45622944))

**Not slop.** Large sites that actually have those link groups.

**Web:** Four columns with # links.  
**Mobile:** n/a

## Components

| ID | Tell | Severity |
|---|---|---|
| [K1](#k1-kit-defaults-untouched) | Kit defaults untouched | S1 |
| [K2](#k2-glass-on-everything) | Glass on everything | S2 |
| [K3](#k3-one-radius-on-everything) | One radius on everything | S2 |
| [K4](#k4-border-shadow-and-tint-on-one-card) | Border, shadow and tint on one card | S2 |
| [K5](#k5-side-stripe) | Side stripe | S1 |
| [K6](#k6-buttons-that-dont-agree) | Buttons that don't agree | S2 |
| [K7](#k7-announcement-pill-above-the-headline) | Announcement pill above the headline | S2 |
| [K8](#k8-rainbow-or-rotating-border) | Rainbow or rotating border | S2 |

### K1 Kit defaults untouched

**S1** · check: grep + screenshot

**Tell.** Unmodified shadcn/ui: default slate/zinc theme, default radius, default component styling. The default class stack on cards and sections: rounded-2xl shadow-lg p-6 bg-white/slate-900, text-slate-600, max-w-7xl mx-auto, py-20/24. Default chart colours/styling, default toast position/timing, default modal and spinner left as shipped.

**Detect.** cat components.json (baseColor "slate"/"zinc" unchanged); grep -rn "rounded-lg border bg-card text-card-foreground shadow-sm" ; globals.css --radius: 0.5rem and untouched cssVars grep -rEc "rounded-(2|3)xl[^\"]*shadow-(lg|xl)|shadow-lg[^\"]*rounded-(2|3)xl|p-6" ; bg-slate-900|text-slate-(400|600)|max-w-7xl|py-(20|24) frequency; count per file screenshot: rainbow default chart palette; Recharts/Chart.js default colours; Sonner/react-hot-toast default position bottom-right

**Why people read it as AI-made.** AI builders are trained on and seeded with shadcn defaults.

- Default shadcn/ui with no changes on 23.5% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Untouched shadcn/Tailwind: `components.json` with `baseColor: "slate"` and unedited cssVars; same bg-slate cards. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- (paraphrase of auto-translated captions) Video: default Shadcn "has now become an AI look... the same radius, the same grey, the same font"; change radius, colour and font first. ([youtube.com](https://www.youtube.com/watch?v=zsCGS-Yzjnw))
- Vizzu docs admit their tool "is trained on the default Shadcn components". ([youtube.com](https://www.youtube.com/watch?v=yRKXOtwDgYE))

**Not slop.** shadcn as a base with the theme tokens, radius and type changed to the product. A design system that standardised those tokens deliberately.

**Web:** Default slate cards, buttons and dialogs.  
**Mobile:** n/a (web library); RN equivalent is untouched React Native Paper/Gluestack defaults.

### K2 Glass on everything

**S2** · check: grep · scan `K2`

**Tell.** backdrop-blur translucent panels as default surface for cards, navs, modals, pricing.

**Detect.** grep -rEn "backdrop-blur|backdrop-filter: ?blur|bg-white/(5|10|20)|bg-opacity-(5|10|20)" count > 3

**Why people read it as AI-made.** Looks "modern" in training examples; models use it everywhere.

- "Glass and blur as decoration rather than a specific effect" is refused. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- Glass panels (blurred floating panels) on 17.1% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Banned: "Glassmorphism on every panel". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- "System materials for blur and translucency behind bars and sheets; no hand-rolled glassmorphism." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))

**Not slop.** System materials on bars/sheets (iOS Liquid Glass, native blur) and floating controls.

**Web:** Translucent blurred feature cards on gradient.  
**Mobile:** Hand-built blur cards instead of system materials.

### K3 One radius on everything

**S2** · check: grep · scan `K3`

**Tell.** One large radius (rounded-xl/2xl/3xl, 16-24px) on every card, button, input, modal and image.

**Detect.** grep -rEo "rounded-(xl|2xl|3xl|full)" | sort | uniq -c (dominant single value) ; distinct border-radius values <= 2 across the app

**Why people read it as AI-made.** No radius scale tied to role/nesting.

- "Rounded-2xl everywhere: 16-24px radius on every card, button, input, and modal. Fix: a radius scale by role." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Code signatures: rounded-2xl, rounded-3xl, shadow-lg, p-6 on cards. ([codemyspec.com](https://codemyspec.com/blog/vibe-coded-websites-look-the-same))
- Uniform rounding 0.8% of Reddit complaints; `border-radius: 9999px` on all buttons. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- C3 "One Radius to Rule Them All". ([pypi.org](https://pypi.org/project/ai-design-tells/))

**Not slop.** A system with a clear radius scale where most things share a token.

**Web:** Pill buttons, 24px cards, 16px inputs and 24px modal.  
**Mobile:** Every RN view with borderRadius 16.

### K4 Border, shadow and tint on one card

**S2** · check: grep

**Tell.** Card gets border AND shadow AND tint (rounded-lg border bg-card shadow-sm/shadow-lg). Same soft grey shadow (rgba(0,0,0,.1), shadow-md/lg) under every card and button.

**Detect.** grep -rEn "border[^\"]*shadow-(sm|md|lg|xl)|shadow-[^\"]*border" same element ; computed: border + box-shadow + background differ from parent grep -rEn "shadow-(md|lg|xl)" count; computed: identical box-shadow on > 5 elements

**Why people read it as AI-made.** Defaults stack; nobody picks one.

- "Triple card treatment: shadow, border and background tint combined. Fix: pick one." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Untouched shadcn: the `rounded-lg border bg-card shadow-sm` trio. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- "Declare elevation once: border or shadow (no 1px border under a wide soft shadow)". ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- E1 "shadow-lg, Shipped". ([pypi.org](https://pypi.org/project/ai-design-tells/))

**Not slop.** Layered shadows plus a hairline are valid when designed (Vercel guidance suggests combining borders and shadows). Systematic elevation scale where shadow encodes level.

**Web:** All cards with border + shadow-lg.  
**Mobile:** RN cards with shadow and border and grey background.

### K5 Side stripe

**S1** · check: grep · scan `K5`

**Tell.** Card/alert with a coloured 3-4px bar down the left (or top) edge.

**Detect.** grep -rEn "border-l-(2|4|8)[^\"]*border-(blue|indigo|purple|green|red|amber)-[0-9]+|border-left: ?[2-8]px solid|before:[^\"]*w-1[^\"]*bg-"

**Why people read it as AI-made.** Ubiquitous in Claude/AI dashboards; a style reflex.

- "That coloured bar that's on the left side of every card... I don't know what started this, but AI seems to think it's mandatory." ([youtube.com](https://www.youtube.com/watch?v=DLzzhG1ORm8))
- Designer: coloured left-borders on cards are "almost as reliable a sign of AI-generated design as em-dashes for text". ([robotsonpayroll.substack.com](https://robotsonpayroll.substack.com/p/how-to-avoid-that-vibe-coded-look))
- "A bar down one side of a rounded box (one-sided border, inset shadow, or pseudo-element), any color or state" is banned. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- Accent stripes on cards found on 13% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))

**Not slop.** A status indicator whose colour encodes a real state in a dense list.

**Web:** Alert with blue left bar; metric cards with green left bar.  
**Mobile:** Notification card with coloured edge in RN.

### K6 Buttons that don't agree

**S2** · check: grep + screenshot

**Tell.** Several unrelated button styles (shapes, sizes, radii, animations) on one page.

**Detect.** grep distinct button classlists > 4; screenshot: round, rectangle, star-shaped buttons

**Why people read it as AI-made.** Each section generated independently.

- YC review of a vibe-coded site: "we have a lot of different button styles" (circle, big round rectangle, star button). ([youtube.com](https://www.youtube.com/watch?v=DNSXlBmukck))
- Banned: "Multiple primary button styles"; "Components that look like they come from different design systems". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- "If the save button looks different in two places, one is wrong." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md))

**Not slop.** Intentional primary/secondary/tertiary variants.

**Web:** Hero pill button vs pricing square button vs gradient CTA.  
**Mobile:** Different button shapes per screen.

### K7 Announcement pill above the headline

**S2** · check: grep

**Tell.** Announcement pill ("New", "Introducing X", sparkle) above the hero H1 or section title.

**Detect.** grep -rEn "<Badge|rounded-full[^\"]*(border|bg-)[^\"]*text-(xs|sm)" immediately before <h1; text matches /^(New|Introducing|Now in beta)/

**Why people read it as AI-made.** Used as a visual stack in templates.

- "Badge right above the hero H1". ([adriankrebs.ch](https://adriankrebs.ch/blog/design-slop/))
- Capsule-shaped badge above the title on 4.7% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Video: "a little pill label on top, and a fake browser window drawn underneath". ([youtube.com](https://www.youtube.com/watch?v=GsLhERuoG1Y))

**Not slop.** A genuine launch announcement on release week.

**Web:** Pill "Now with AI" above H1.  
**Mobile:** n/a

### K8 Rainbow or rotating border

**S2** · check: grep · scan `K8`

**Tell.** 1px gradient outline or rotating conic "rainbow" border around cards or buttons to look premium.

**Detect.** grep -rEn "border-image: ?linear-gradient|conic-gradient|animate-spin[^\"]*border|bg-gradient[^\"]*p-\[1px\]|p-px[^\"]*bg-gradient"

**Why people read it as AI-made.** Copied from landing-page component libraries (magic-ui style).

- "Gradient borders: 1px gradient outline for a premium look. Fix: remove." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Banned: "Animated rainbow borders using rotating conic gradients". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))

**Not slop.** Single hero element of a brand-forward product site.

**Web:** Pricing card with animated rainbow border.  
**Mobile:** Rare on mobile; seen on AI promo cards.

## Icons

| ID | Tell | Severity |
|---|---|---|
| [I1](#i1-emoji-as-icons) | Emoji as icons | S1 |
| [I2](#i2-sparkle-wand-robot-brain-for-ai) | Sparkle, wand, robot, brain for AI | S2 |
| [I3](#i3-icon-tile-on-every-item-mixed-icon-styles) | Icon tile on every item, mixed icon styles | S2 |
| [I4](#i4-default-icon-set-default-size) | Default icon set, default size | S3 |
| [I5](#i5-icons-that-dont-read) | Icons that don't read | S2 |

### I1 Emoji as icons

**S1** · check: grep + screenshot · scan `I1`

**Tell.** Emoji (rocket, sparkles, fire, check marks, lightning) used as feature icons, bullets, nav icons or heading decoration.

**Detect.** grep -rnP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" --include=*.tsx --include=*.jsx --include=*.vue --include=*.html in UI chrome; screenshot: emoji in headings/cards/nav

**Why people read it as AI-made.** Cheapest "icon" a model can produce without importing a library.

- "Rockets, sparkles, fire, check marks. AI seems to think emojis are a valid replacement for actual design." ([youtube.com](https://www.youtube.com/watch?v=DLzzhG1ORm8))
- First fix in a vibe-coded redesign: "Get rid of the emojis"; use Phosphor or Lucide. ([youtube.com](https://www.youtube.com/watch?v=PDcQJOPby1k))
- "Emoji as icons" 0.5% of Reddit complaints; emoji in headings or feature-card slots. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- Emojis in navigation/sidebar on 3.8% of Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))

**Not slop.** Apps whose content is emoji (chat, reactions, a children's product) used as content, not chrome.

**Web:** Feature grid headed by rocket/sparkles/fire emoji.  
**Mobile:** Tab bar or list icons made of emoji.

### I2 Sparkle, wand, robot, brain for AI

**S2** · check: grep · scan `I2`

**Tell.** Sparkle/wand/robot/brain icons and "AI-powered" labels attached to features (a sparkle before nouns).

**Detect.** grep -rEn "Sparkles|sparkle|Wand2|BrainCircuit|AI-powered|Powered by AI|Magic" in JSX

**Why people read it as AI-made.** Industry shorthand for "AI feature", now read as marketing glitter.

- H1 "The Sparkle Tax": sparkle, wand, bot, brain icons; H2 "Powered-by Theatre": labels the feature "AI" or names the model. ([pypi.org](https://pypi.org/project/ai-design-tells/))
- Satire: "Adding a sparkle to nouns doubles your release speed." ([gigazine.net](https://gigazine.net/gsc_news/en/20260609-performative-ui))
- HN (ajkjk): sparkle emoji is a red flag, "buttons not to click"; (40four) sparkle now signals AI-enhanced features. ([hn.svelte.dev](https://hn.svelte.dev/item/49117099))

**Not slop.** A genuine AI feature where the label helps users find it.

**Web:** Sparkles on "Generate summary" button.  
**Mobile:** Sparkle FAB in an AI app.

### I3 Icon tile on every item, mixed icon styles

**S2** · check: grep + screenshot

**Tell.** Rounded-square or circle icon tile above every heading/feature title. Line, filled, emoji and illustration icons mixed on the same screen.

**Detect.** grep -rEn "(h|w)-(10|12|14) [^\"]*rounded-(lg|xl|full)[^\"]*bg-(indigo|blue|purple)-(50|100)" followed by <Icon ; screenshot: coloured icon chip top-left of each card grep import diversity of icon libs > 2 (lucide, heroicons, react-icons, @expo/vector-icons) ; screenshot

**Why people read it as AI-made.** Model's way of adding visual interest to text blocks.

- "a rounded-square icon tile above every heading". ([github.com](https://github.com/pbakaus/impeccable/blob/main/README.md))
- "Icon-circle feature cards: colored icon circle top-left of every card." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "thin-line icon at the top of each". ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))
- Banned: "Mixed icon styles (line, filled, emoji, illustration)"; "Mixed illustration systems". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))

**Not slop.** Settings lists with meaningful, differentiated icons. None.

**Web:** Feature card with violet tile + Lucide icon.  
**Mobile:** Home grid of tiles with icon chips.

### I4 Default icon set, default size

**S3** · check: grep

**Tell.** All icons from one library (Lucide/Heroicons) at 24px default stroke, thin-line and interchangeable, one on every card.

**Detect.** grep -rEn "from .lucide-react." count; computed: all svg stroke-width 2, size 24

**Why people read it as AI-made.** Lucide React is the default import in AI builders.

- AI-built sites share "Lucide React icons (always)", Inter, purple/blue/teal gradients. ([saastr.com](https://www.saastr.com/gemini-3-solves-one-of-the-biggest-headaches-with-vibe-coding-now-your-site-doesnt-have-to-look-like-it-was-vibe-coded/))
- "Default icon set: every icon from one library at 24px and default weight. Fix: custom or consistent subset used sparingly." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "Thin, interchangeable line icons". ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))

**Not slop.** Lucide used consistently and sparingly is fine in product UI.

**Web:** Three cards with Zap/Shield/Layers icons.  
**Mobile:** Tab bar of default Feather/Ionicons at default weight.

### I5 Icons that don't read

**S2** · check: reading

**Tell.** An icon that does not read at a glance, or one icon used for two meanings on the same screen.

**Detect.** Reading check: hide the labels and ask a fresh reviewer to name every icon. Two different actions with the same glyph is a finding.

**Why people read it as AI-made.** Models pick the nearest-named glyph from a library; the result is literal and ambiguous (a key for 'privacy', a hand with four fingers).

- Icons should be simple, recognisable and used consistently for one meaning. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/icons))
- Icons without labels are rarely recognised; one icon should mean one thing. ([nngroup.com](https://www.nngroup.com/articles/icon-usability/))

**Not slop.** Universal glyphs (search, close, share, back) without labels.

**Web:** A 'lightning' icon for speed, a 'sparkle' for new and for AI.  
**Mobile:** The same heart glyph for 'favourite' and 'health'.

## Imagery

| ID | Tell | Severity |
|---|---|---|
| [P1](#p1-generated-imagery) | Generated imagery | S2 |
| [P2](#p2-stock-photos-and-3d-blobs) | Stock photos and 3D blobs | S1 |
| [P3](#p3-placeholder-people-and-images) | Placeholder people and images | S1 |
| [P4](#p4-fake-browser-window-or-device-mock) | Fake browser window or device mock | S2 |
| [P5](#p5-decorative-full-bleed-hero-image) | Decorative full-bleed hero image | S2 |

### P1 Generated imagery

**S2** · check: grep + screenshot

**Tell.** AI-generated images with plastic smoothness, perfect symmetry, garbled text or inconsistent letterforms. Model-drawn SVG illustrations, doodle/sketch scenes or clip-art that look uncanny or generic.

**Detect.** inspect image: text artefacts, over-smooth surfaces, symmetrical composition; same glyph (e.g. % sign) rendered differently across stats grep -rEn "feTurbulence|loose-sketch|doodle" ; inline <svg> with dozens of hand-written paths; screenshot: wobbly vector figures

**Why people read it as AI-made.** Generative image artefacts are the classic uncanny valley.

- Stock and AI illustration "slightly too smooth, slightly too symmetrical". ([925studios.co](https://www.925studios.co/blog/ai-slop-web-design-guide))
- Typography uncanny valley: "the same percentage sign appears slightly different across the stats"; heading weights inconsistent. ([venngage.com](https://venngage.com/blog/ai-slop-in-design/))
- HN (Retr0id): the ramen page would not read as AI without its AI-generated hero image. ([hn.svelte.dev](https://hn.svelte.dev/item/49117099))
- Anti-patterns: "AI-drawn SVG illustrations or CSS silhouettes: use a clean labeled placeholder instead". ([raw.githubusercontent.com](https://raw.githubusercontent.com/wholiver/swiftui-design-skill/main/SKILL.md))

**Not slop.** Clearly stylised AI art used deliberately and labelled. Hand-made vector illustration by a designer.

**Web:** Hero photo of a person with odd hands or text.  
**Mobile:** Generated food/avatars in a feed app.

### P2 Stock photos and 3D blobs

**S1** · check: screenshot + reading

**Tell.** Generic stock office photos, floating torsos, abstract 3D shapes/blobs, the "illustration pack that ships with every AI tool".

**Detect.** screenshot / reverse image search: unsplash/pexels office team, handshake, 3D glassy shapes; alt text "team collaborating"

**Why people read it as AI-made.** Used to fill hero slots without real assets.

- "abstract 3D blobs", "slightly too smooth, slightly too symmetrical"; replace with real screenshots, team photos, real content. ([925studios.co](https://www.925studios.co/blog/ai-slop-web-design-guide))
- Heroes: "abstract shapes and the friendly, diverse team of floating torsos"; "the illustration pack that ships with every AI tool". ([builtin.com](https://builtin.com/articles/ai-design-slop-era))
- "A smiling team photo of people who aren't your team". ([21st.dev](https://21st.dev/blog/website-not-look-ai-generated))
- Banned: "Generic stock imagery, e.g. person in coffee shop". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))

**Not slop.** Documentary photography of the real team or place.

**Web:** Hero with 3D glass shapes.  
**Mobile:** Onboarding with 3D abstract art.

### P3 Placeholder people and images

**S1** · check: grep + screenshot · scan `P3`

**Tell.** Avatars and photos from placeholder services (pravatar, randomuser, picsum, Unsplash Source) or the same three stock faces.

**Detect.** grep: `pravatar|randomuser|picsum|unsplash.it|placehold|dummyimage` (scan P3). Screenshot: generic smiling headshots on testimonials or team pages.

**Why people read it as AI-made.** Placeholder services are what code generators reach for to fill an avatar slot; people recognise the faces and the stock smile.

- Generic stock imagery and placeholder people are a top tell of AI-made sites. ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))

**Not slop.** Placeholders in a design file or a demo clearly labelled as one.

**Web:** A testimonial carousel with pravatar faces.  
**Mobile:** A chat list mock with randomuser.me portraits.

### P4 Fake browser window or device mock

**S2** · check: grep + screenshot

**Tell.** Hero image is a drawn fake browser window (three dots) or device mock containing generic UI.

**Detect.** grep -rEn "w-3 h-3 rounded-full bg-(red|yellow|green)-" browser dots; screenshot: faux window chrome

**Why people read it as AI-made.** Placeholder for a real screenshot.

- Video: "a fake browser window drawn underneath, three little dots and everything". ([youtube.com](https://www.youtube.com/watch?v=GsLhERuoG1Y))
- Fix: replace the illustration with a screenshot or short loop of the real interface. ([21st.dev](https://21st.dev/blog/website-not-look-ai-generated))

**Not slop.** A real screenshot framed in a browser/device frame.

**Web:** Hero with faux browser and placeholder bars.  
**Mobile:** Hand-drawn phone frame with generic UI.

### P5 Decorative full-bleed hero image

**S2** · check: screenshot

**Tell.** Full-bleed hero image or video that carries no information (generic, stock, or AI render).

**Detect.** screenshot: background image unrelated to product; alt empty; check if image contains product UI or subject

**Why people read it as AI-made.** No real asset available so the model uses a pretty filler.

- Banned: "Decorative full-bleed hero images that carry no information", "h-screen hero on mobile". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- "A hero photo that no target visitor relates to, like a generic stock handshake." ([mindstudio.ai](https://www.mindstudio.ai/blog/ai-website-design-patterns))

**Not slop.** Photography that is the subject (travel, hospitality, art).

**Web:** Stock office hero.  
**Mobile:** Onboarding illustrations unrelated to the app.

## Motion

| ID | Tell | Severity |
|---|---|---|
| [M1](#m1-fade-up-on-every-section) | Fade-up on every section | S1 |
| [M2](#m2-motion-with-no-meaning) | Motion with no meaning | S2 |
| [M3](#m3-hover-scale-and-bounce) | Hover-scale and bounce | S2 |
| [M4](#m4-content-hidden-until-it-animates) | Content hidden until it animates | S2 |
| [M5](#m5-gimmick-motion-scroll-jacking-tilt-chasing-ui) | Gimmick motion: scroll-jacking, tilt, chasing UI | S2 |
| [M6](#m6-ignores-reduced-motion) | Ignores reduced motion | S2 |
| [M7](#m7-no-pressed-or-focus-state) | No pressed or focus state | S1 |

### M1 Fade-up on every section

**S1** · check: grep · scan `M1`

**Tell.** Every section/card fades and slides up on scroll with the same timing (AOS/whileInView).

**Detect.** grep -rEn "data-aos|whileInView|initial=\{\{ ?opacity: ?0, ?y: ?[0-9]+|animate-fade-in|IntersectionObserver[^\n]*(fade|reveal)|opacity-0 translate-y" count > 5

**Why people read it as AI-made.** Cheap motion applied uniformly.

- "fade-and-slide-up entrances on each section and hover transitions on every card are the generic default and read as AI-generated". ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- "everything fades in with the same timing". ([world.hey.com](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c))
- YC: sections that "fade in fade out" as you scroll are a shared trend; "way more animation these days" because AI tools make it easy. ([youtube.com](https://www.youtube.com/watch?v=DNSXlBmukck))
- "one authored moment, not scattered effects or identical section fades." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))

**Not slop.** One page-load reveal, or reveals that carry meaning (storytelling).

**Web:** Every block animates up on scroll.  
**Mobile:** Screens where every list item fades in on mount.

### M2 Motion with no meaning

**S2** · check: grep · scan `M2`

**Tell.** Pulsing, spinning, bouncing or drifting elements with no state meaning (hero blobs, pulsing cards, shimmer buttons). Always-green pulsing status dot or "All systems operational" badge used as decoration.

**Detect.** grep -rEn "animate-(pulse|bounce|spin|ping)|@keyframes (pulse|float|shimmer|glow)|infinite" on non-loading elements grep -rEn "bg-green-(400|500)[^\"]*animate-(pulse|ping)" near "status|live|online" strings

**Why people read it as AI-made.** Motion as filler.

- Banned: "Continuously animating elements with no state meaning (spinning, pulsing, bouncing)", "Decorative motion". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- "Motion conveys state, not decoration." Banned decorative motion in product UI. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md))
- Satire: buttons with glow, shimmer, wave variants "designed to create an atmosphere". ([gigazine.net](https://gigazine.net/gsc_news/en/20260609-performative-ui))
- Decorative chrome standing in for content is refused. ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))

**Not slop.** Live indicators backed by real data; loading states. Real status backed by data.

**Web:** Floating pulsing badge.  
**Mobile:** Bouncing arrow on every onboarding screen.

### M3 Hover-scale and bounce

**S2** · check: grep · scan `M3`

**Tell.** hover:scale-105 / hover:-translate-y-1 / opacity-80 on every card and button. Bounce/elastic/overshoot easing, or linear/default `ease` with long durations on routine actions (500-800ms).

**Detect.** grep -rEn "hover:(scale|-translate-y|opacity|shadow)-" count > 8 ; whileHover=\{\{ ?scale grep -rEn "bounce|elastic|cubic-bezier\(0?\.[0-9]+, ?-?[0-9.]+, ?0?\.[0-9]+, ?(1\.[3-9]|[2-9])|duration-(500|700|1000)|transition: all [0-9.]+s"

**Why people read it as AI-made.** Uniform hover lift is the default micro-interaction.

- Signature `whileHover={{ scale: 1.05 }}` on every card. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))
- "Uniform hover: hover:opacity-80 or hover:scale-105 on everything. Fix: element-specific hover." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "Hover states that do nothing"; "Buttons that snap instead of easing". ([925studios.co](https://www.925studios.co/blog/ai-slop-web-design-guide))
- "Bounce or elastic easing reads as dated." ([dev.to](https://dev.to/ji_ai/impeccable-why-every-ai-generated-ui-looks-the-same-and-17-commands-to-fix-it-3e1a))

**Not slop.** A single hero card interaction. Playful brands, game feedback.

**Web:** All cards lift on hover.  
**Mobile:** n/a (no hover on touch) - the mobile twin is bounce on every press.

### M4 Content hidden until it animates

**S2** · check: screenshot

**Tell.** Content is invisible until an entrance animation runs; with reduced motion, slow JS or an interrupted navigation it never appears.

**Detect.** Load the page with JS throttled or reduced motion on, screenshot before scrolling: blank sections. Code: `initial={{opacity:0}}` with no visible fallback, `.reveal{opacity:0}` set in CSS.

**Why people read it as AI-made.** Scroll-reveal libraries default to hiding content first; generated pages wrap every section in them.

- Respect reduced motion; animations should enhance, not gate content. ([web.dev](https://web.dev/articles/prefers-reduced-motion))
- Impeccable's anti-patterns include entrance animations that hide content and identical reveals on every section. ([github.com](https://github.com/pbakaus/impeccable))

**Not slop.** A deliberate reveal on one rare moment that renders its end state when skipped.

**Web:** A pricing section that stays blank until scrolled into view.  
**Mobile:** A list that renders empty after a quick back-navigation because the entrance was interrupted.

### M5 Gimmick motion: scroll-jacking, tilt, chasing UI

**S2** · check: grep + screenshot · scan `M5`

**Tell.** Parallax on every section, scroll-hijacking custom scrolling, sticky multi-step scroll theatrics. Buttons that follow the cursor or morph shape/position as you scroll; auto-advance UI with many animated states.

**Detect.** grep -rEn "lenis|locomotive|ScrollSmoother|useScroll\(|parallax|scroll-snap" ; native scroll feels different screenshot/record: floating CTA moves; sticky "create" button changes shape; carousel auto-advances

**Why people read it as AI-made.** Adds "premium" feel in training examples.

- YC reviewers dislike "hijacking the sort of like actual native browser scrolling"; "I'm so distracted by the button that's chasing me around". ([youtube.com](https://www.youtube.com/watch?v=DNSXlBmukck))
- Banned: "Parallax on every section", "Fade-up + parallax + decorative motion together". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- Scrolljacking listed with animation spam. ([claudecodehq.com](https://claudecodehq.com/playbooks/unslop-ui))

**Not slop.** Award-style experience sites where scroll is the product. Sticky CTAs that stay put.

**Web:** Hero parallax with clouds.  
**Mobile:** n/a

### M6 Ignores reduced motion

**S2** · check: grep

**Tell.** Animations without prefers-reduced-motion / Reduce Motion handling.

**Detect.** grep -rEn "prefers-reduced-motion|useReducedMotion|AccessibilityInfo.isReduceMotionEnabled|motion-reduce:" returns nothing while animations exist

**Why people read it as AI-made.** Quality floor ignored.

- "No reduced-motion handling: honour prefers-reduced-motion and disable nonessential motion." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "Provide a reduced-motion variant for every animation." ([vercel.com](https://vercel.com/design/guidelines))
- "Honor Reduce Motion. Crossfade instead of parallax and large slides." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))

**Not slop.** None.

**Web:** Hero parallax with no reduced-motion query.  
**Mobile:** Reanimated transitions that ignore Reduce Motion.

### M7 No pressed or focus state

**S1** · check: grep

**Tell.** Buttons and links with no hover/active/pressed/focus state, or `outline: none` with no replacement.

**Detect.** grep -rEn "outline-none|outline: ?none|focus:outline-none" without focus-visible:ring ; RN Pressable without style function / pressed opacity

**Why people read it as AI-made.** Models stop at default rest state.

- Missing states and focus rings: "`outline: none` with no replacement. Fix: `:focus-visible` with a 2px outline." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- F2 "No Hover, No Care": missing hover, focus, active, disabled, loading states. ([pypi.org](https://pypi.org/project/ai-design-tells/))
- "Every focusable element has a visible focus ring." ([vercel.com](https://vercel.com/design/guidelines))

**Not slop.** Native controls that bring their own states.

**Web:** Button with no active/focus style.  
**Mobile:** TouchableOpacity default flash only.

## Copy

| ID | Tell | Severity |
|---|---|---|
| [W1](#w1-filler-verbs) | Filler verbs | S1 |
| [W2](#w2-a-headline-that-fits-any-product) | A headline that fits any product | S1 |
| [W3](#w3-ai-rhythm-em-dashes-triples-not-just-x) | AI rhythm: em dashes, triples, 'not just X' | S2 |
| [W4](#w4-fake-testimonials-and-logos) | Fake testimonials and logos | S1 |
| [W5](#w5-generic-cta-labels) | Generic CTA labels | S2 |
| [W6](#w6-throat-clearing-welcome-copy) | Throat-clearing welcome copy | S2 |
| [W7](#w7-vague-error-and-empty-copy) | Vague error and empty copy | S2 |
| [W8](#w8-leading-with-ai) | Leading with AI | S2 |
| [W9](#w9-leftovers) | Leftovers | S1 |

### W1 Filler verbs

**S1** · check: grep · scan `W1`

**Tell.** Marketing filler: empower, leverage, unlock, streamline, supercharge, seamlessly, elevate, transform, cutting-edge, best-in-class, "seamless integration".

**Detect.** grep -rEin "\b(empower|leverage|unlock|streamline|supercharge|seamless(ly)?|elevate|transform|cutting-edge|best-in-class|robust|revolutioni[sz]e|game-?chang)" in user-facing strings; count >= 3 per page

**Why people read it as AI-made.** Training-corpus marketing register.

- Filler verbs: "Streamline", "Unlock your potential", "Supercharge", "Empower", "Transform the way you work". ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Banned: "empower, leverage, unlock, enable, transform"; "revolutionize the industry through innovative solutions". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- Generic copy built from "Empower," "Unlock," "Transform," and feature names like "Seamless Integration". ([codemyspec.com](https://codemyspec.com/blog/vibe-coded-websites-look-the-same))
- "Seamless" is not a feature; "Unlock your potential" listed as hype copy. ([github.com](https://github.com/erkamyaman/unslop-anything/))

**Not slop.** Quoted competitor copy or ironic usage.

**Web:** Hero subhead "Seamlessly unlock insights".  
**Mobile:** App Store subtitle "Elevate your routine".

### W2 A headline that fits any product

**S1** · check: grep · scan `W2`

**Tell.** Hero headline that fits any product: "Build the future of work", "Scale without limits", "Your all-in-one platform", "Build faster. Ship smarter." Feature descriptions that are category-level and unfalsifiable ("AI-powered scheduling", "powerful, intuitive tools"). New fonts/colours applied on top of the same generic copy; polished layout with AI-written copy.

**Detect.** read: swap in a competitor name; headline still makes sense? regex: /(build|ship|scale|unlock|transform)[^.]{0,30}(future|faster|smarter|without limits|potential)/i read: cover the logo; could the copy be on a competitor site? count of numbers/names/dates in copy = 0 read: restyle without copy changes; diff shows CSS only

**Why people read it as AI-made.** Average of every headline in training data.

- "a hero section that could belong to any of ten thousand other products"; example "Build faster. Ship smarter." ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))
- Quoted: "Build the future," "Scale without limits.", "Your all-in-one platform." vs Stripe "Financial infrastructure for the internet". ([925studios.co](https://www.925studios.co/blog/ai-slop-web-design-guide))
- Strongest tell: "Transform your workflow with powerful, intuitive tools" fits any product; fix = one claim only you can make, with a real number. ([21st.dev](https://21st.dev/blog/website-not-look-ai-generated))
- G1 "Build the Future of ___". ([pypi.org](https://pypi.org/project/ai-design-tells/))

**Not slop.** None. None.

**Web:** H1 "Build the future of work."  
**Mobile:** Onboarding "Welcome to a smarter way to plan."

### W3 AI rhythm: em dashes, triples, 'not just X'

**S2** · check: grep · scan `W3`

**Tell.** Em dashes through the copy, punchy triples ("Fast. Simple. Secure."), "not just X, but Y" constructions. Headlines built as "Short phrase. Short phrase." in repeated cadence across the whole page.

**Detect.** grep -rEn "—" count per 100 words in marketing strings (> 1 per 150 words); regex: /not just .{3,40}, (it's|but) /i ; regex for "A, B, and C" triples in every bullet regex over h1/h2 text: ^[^.]{3,30}\. [^.]{3,30}\.$ occurring in > 30% of headings

**Why people read it as AI-made.** LLM rhythm now recognised by readers.

- HN (wbnns): "Biggest one for me is em dashes all throughout the content." ([news.ycombinator.com](https://news.ycombinator.com/item?id=49290499))
- HN (lynndotpy): the copy's "punchy threes" give it away. ([hn.svelte.dev](https://hn.svelte.dev/item/49117099))
- Designer: coloured left-border cards are "almost as reliable a sign of AI-generated design as em-dashes for text". ([robotsonpayroll.substack.com](https://robotsonpayroll.substack.com/p/how-to-avoid-that-vibe-coded-look))
- Video: "four websites, four headlines, and every single one is short phrase, period, short phrase, period." ([youtube.com](https://www.youtube.com/watch?v=GsLhERuoG1Y))

**Not slop.** Human writers also use em dashes; judge by density and rhythm, not one occurrence. Brand voice that is deliberately staccato and actually shared across the product.

**Web:** Subhead: "Not just a tool — a teammate."  
**Mobile:** Store description built from triples.

### W4 Fake testimonials and logos

**S1** · check: grep · scan `W4`

**Tell.** Testimonials from "Sarah Johnson, CEO at TechCorp" with stock photos and unspecific praise. "Trusted by X teams" strip with logos that are not customers, a row of grey logos, or no logos at all.

**Detect.** grep -rEin "Sarah Johnson|Michael Chen|Jane Doe|John (Doe|Smith)|Maria Garcia|Acme|Globex|Initech|TechCorp|SaaS Co" ; avatar is pravatar/unsplash grep -rEin "trusted by|used by teams at|loved by" ; check logos are real customers with permission; scrolling logo marquee

**Why people read it as AI-made.** Model supplies plausible placeholder identities.

- Placeholder names ("John Doe", "Sarah Johnson", "Michael Chen", "Maria Garcia") and fake brands ("Acme Inc", "Globex", "TechCorp") listed as slop. ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Generic testimonial "looks very, very fake". ([youtube.com](https://www.youtube.com/watch?v=i9KdbKpj4lI))
- HN (hshdhdhehd): "No business name, human names or contact info though." ([hn.svelte.dev](https://hn.svelte.dev/item/45622944))
- "Logos of companies that aren't customers." ([21st.dev](https://21st.dev/blog/website-not-look-ai-generated))

**Not slop.** Real people with names, roles and specific outcomes. Real, permissioned logos.

**Web:** Three quote cards with stock faces.  
**Mobile:** In-app reviews screen with invented users.

### W5 Generic CTA labels

**S2** · check: grep

**Tell.** CTAs like "Get Started", "Learn More", "Get started ->", "Submit", "Continue".

**Detect.** grep -rEn ">(Get started|Get Started|Learn more|Learn More|Submit|Continue|Click here)<" count; two CTAs with equal weight

**Why people read it as AI-made.** Safe label with no commitment to the outcome.

- "Get Started" gradient button as fingerprint. ([925studios.co](https://www.925studios.co/blog/ai-slop-design-tells))
- G2 "Get Started, Again": only generic CTAs. ([pypi.org](https://pypi.org/project/ai-design-tells/))
- Apple: label buttons with a verb; "just saying Send often works better than Let's do it!"; avoid "Click here". ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/writing))
- "A CTA says exactly what happens when it is used: Save changes, not Submit." ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))

**Not slop.** Where the action really is generic ("Continue" in a wizard).

**Web:** Hero buttons "Get Started" and "Learn More".  
**Mobile:** Onboarding "Continue" everywhere.

### W6 Throat-clearing welcome copy

**S2** · check: grep

**Tell.** "Welcome to our platform", "Welcome back, John! 👋", "Hey there!" greetings and chatty empty-state copy.

**Detect.** grep -rEin "welcome (to|back)|hey there|let's get started|oops" in strings; emoji wave

**Why people read it as AI-made.** Template friendliness.

- Banned: "Throat-clearing introductions, e.g. Welcome to our platform." ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))
- Mobile slop example: "Welcome back, John!" with emoji. ([github.com](https://github.com/draftbit/mobile-taste-skill))
- Anti-pattern: generic "Welcome!" hero section; show actual content immediately. ([raw.githubusercontent.com](https://raw.githubusercontent.com/wholiver/swiftui-design-skill/main/SKILL.md))

**Not slop.** A brand voice that does it with care and variation.

**Web:** Home hero "Welcome to our platform".  
**Mobile:** Home header "Good morning, Alex 👋" above empty cards.

### W7 Vague error and empty copy

**S2** · check: grep · scan `W7`

**Tell.** Generic error/empty copy: "Oops! Something went wrong", "No data available", "Nothing here yet".

**Detect.** grep -rEin "oops|something went wrong|no data|nothing here|an error occurred|try again later"

**Why people read it as AI-made.** Training-data error boilerplate.

- "Oops! Something went wrong" listed; fix: say what failed and offer "Try again". ([github.com](https://github.com/erkamyaman/unslop-anything/))
- Errors "don't apologize, and they are never vague about what happened". ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))
- Errors "clear and polite" but "tell you nothing useful about what actually went wrong". ([builtin.com](https://builtin.com/articles/ai-design-slop-era))

**Not slop.** None.

**Web:** Toast "Oops! Something went wrong".  
**Mobile:** Alert "An error occurred".

### W8 Leading with AI

**S2** · check: grep + screenshot

**Tell.** UI says "AI-powered", "Powered by GPT/Claude", "AI insights" banners and promos in the main flow.

**Detect.** grep -rEin "AI-powered|powered by (ai|gpt|claude|gemini)|ai insights|ask ai" in JSX; screenshot: AI banner above the primary task

**Why people read it as AI-made.** Marketing the technology instead of the outcome.

- H2 "Powered-by Theatre": labels the feature "AI" or names the model. ([pypi.org](https://pypi.org/project/ai-design-tells/))
- Findings include "AI features blocking the thing people came to do", "an AI promo", "AI insights banner". ([github.com](https://github.com/erkamyaman/unslop-anything/))

**Not slop.** Where users need to know it is AI (disclosure, safety).

**Web:** Dashboard top banner "AI Insights".  
**Mobile:** Health app AI promo card in the middle of the home screen.

### W9 Leftovers

**S1** · check: grep · scan `U3`

**Tell.** Lorem ipsum, TODO text, "Your text here", default favicon, 2024 copyright, broken/# links.

**Detect.** grep -rEin "lorem ipsum|your (text|title|name) here|todo|placeholder|href=\"#\"|© 2024|example\.com" in src and built HTML

**Why people read it as AI-made.** Left over scaffolding.

- "Lorem ipsum: any surviving placeholder text. Fix: replace every instance before shipping." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- HN: vibe-coded sites come with "a bunch of broken or misdirected links". ([hn.svelte.dev](https://hn.svelte.dev/item/45622944))
- Banned: "Visible lorem ipsum". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))

**Not slop.** Design files before copy is final.

**Web:** Footer with # links and © 2024.  
**Mobile:** Settings > About with example.com.

## UX patterns

| ID | Tell | Severity |
|---|---|---|
| [U1](#u1-happy-path-only) | Happy path only | S1 |
| [U2](#u2-invented-navigation) | Invented navigation | S2 |
| [U3](#u3-controls-that-do-nothing) | Controls that do nothing | S1 |
| [U4](#u4-filler-sections-faq-pricing-tiers) | Filler sections: FAQ, pricing tiers | S3 |
| [U5](#u5-modal-by-reflex) | Modal by reflex | S3 |
| [U6](#u6-dashboard-template) | Dashboard template | S2 |
| [U7](#u7-state-by-colour-alone) | State by colour alone | S2 |
| [U8](#u8-hover-only-actions) | Hover-only actions | S2 |
| [U9](#u9-everything-visible-at-once) | Everything visible at once | S2 |
| [U10](#u10-generic-empty-state) | Generic empty state | S2 |
| [U11](#u11-ai-features-as-a-ceremony) | AI features as a ceremony | S3 |

### U1 Happy path only

**S1** · check: grep + screenshot

**Tell.** Only the success state exists: no empty, loading, error, offline or zero-data design. Centered spinner while content loads instead of a skeleton matching the final layout.

**Detect.** grep for isLoading/isError/empty handling in each data screen; force network error and empty data in screenshot pass grep -rEn "ActivityIndicator|animate-spin|<Spinner" as the only loading UI on content screens

**Why people read it as AI-made.** "AI nails the happy path every time."

- "AI nails the happy path every time"; design empty, loading, error and invalid-input states. ([world.hey.com](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c))
- "Missing states: design all five. Example empty: Nothing here yet. Create your first record." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "Agents usually build only loading and success"; every surface needs loading (skeleton), empty, error with retry, offline, stale. ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- Layouts "look fine with placeholder data but break with long usernames, error messages, empty states, and truncated text". ([dev.to](https://dev.to/olehvolos/users-can-tell-when-your-ui-was-ai-generated-and-they-dont-like-it-33kn))

**Not slop.** Static marketing pages. Short blocking actions (submit).

**Web:** Table with no empty state.  
**Mobile:** List screen that shows blank on failure.

### U2 Invented navigation

**S2** · check: grep + screenshot

**Tell.** Invented navigation (unusual menus, white-on-white nav, hover-only menus) that makes people work out how to move.

**Detect.** screenshot/usability: can a new user find main sections without hovering? grep for custom Nav with mouseenter

**Why people read it as AI-made.** Models improvise navigation for "uniqueness".

- YC: "using this non-standard navigation is tripping us off a little bit on how to use this website". ([youtube.com](https://www.youtube.com/watch?v=DNSXlBmukck))
- "Reinventing standard affordances for flavor (custom scrollbars, weird form controls, non-standard modals)". ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md))

**Not slop.** Experience sites where navigation is the art.

**Web:** Custom nav with icons only.  
**Mobile:** Custom back buttons.

### U3 Controls that do nothing

**S1** · check: grep · scan `U3`

**Tell.** Decorative cards, buttons or widgets with no action or data ("this card doesn't do anything").

**Detect.** grep for cards/buttons without onClick/href; manual click-through finding inert elements; "Coming soon" placeholders

**Why people read it as AI-made.** Models fill space with plausible chrome.

- "This card doesn't do anything. And that's a pattern you're going to see a lot with AI, so it can go." ([youtube.com](https://www.youtube.com/watch?v=PDcQJOPby1k))
- "Sparklines, progress rings, and soft-shadowed rounded rectangles standing in for content." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- "Controls that moved, vanished, or do nothing" is a checked tell. ([github.com](https://github.com/erkamyaman/unslop-anything/))
- "Anything that looks interactive must be interactive." ([vercel.com](https://vercel.com/design/guidelines))

**Not slop.** None.

**Web:** Upgrade card with dead button.  
**Mobile:** Stat tile that is not tappable but looks tappable.

### U4 Filler sections: FAQ, pricing tiers

**S3** · check: grep + screenshot

**Tell.** A closing FAQ accordion with 3+ generic questions ("Is my data secure?", "Can I cancel anytime?"). Pricing with 3-5 tiers, middle tier highlighted ("Most Popular"), confusing price ordering. Page explains the offer then dumps visitors at a contact form with nothing to try.

**Detect.** grep -rEn "Accordion|<details" in marketing page with >= 3 items; read questions screenshot: 3-5 cards with ring on the middle; "Most Popular" badge; check logical price ordering read: CTA flow ends in a generic form; no tool/demo

**Why people read it as AI-made.** Standard end-of-page section.

- "FAQ accordion: a FAQ section with three or more collapsible questions" is one of 14 patterns scored. ([github.com](https://github.com/AdrianKrebs/design-slop-cop))
- Redesign note: five plans "is really not ideal"; standard cheaper than hobby makes no sense; show real discount and next-plan delta. ([youtube.com](https://www.youtube.com/watch?v=PDcQJOPby1k))
- Satire: "Highlighted pricing: only the middle plan is emphasized." ([gigazine.net](https://gigazine.net/gsc_news/en/20260609-performative-ui))
- "Brochure-style pages that go straight to a form"; add a short interactive tool or estimator. ([mindstudio.ai](https://www.mindstudio.ai/blog/ai-website-design-patterns))

**Not slop.** Pages where real questions from support exist. Products with truly tiered offers.

**Web:** Five-item accordion above the footer.  
**Mobile:** n/a

### U5 Modal by reflex

**S3** · check: reading

**Tell.** Modals/dialogs used for tasks needing no interruption (create item, filters, settings, upsell).

**Detect.** count <Dialog|Modal usages; flows where a page/inline panel/sheet would do

**Why people read it as AI-made.** Modal is the easiest container to generate.

- "Modals for tasks needing neither interruption nor protected focus." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md))
- "Modal as first thought. Modals are usually laziness." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md))

**Not slop.** Destructive confirmations; real interruptions.

**Web:** Create form in modal; upsell modal on load.  
**Mobile:** Full-screen cover where a sheet fits.

### U6 Dashboard template

**S2** · check: grep + screenshot

**Tell.** Dashboard: four KPI cards on top, donut chart top-right, repeated on several screens; sidebar with many links. Sidebar with every section as a link plus user menu links (billing, usage, teams, domains) always expanded.

**Detect.** screenshot: 4 equal stat cards + donut; grep for KPI/StatCard components used on > 2 pages screenshot: sidebar > 8 items visible; settings pages as top-level items

**Why people read it as AI-made.** Training-data dashboard template.

- "These four KPIs at the top show up not once, not twice, but three times in a small app... AI is generally pretty bad at putting together complex layouts and cards." ([youtube.com](https://www.youtube.com/watch?v=PDcQJOPby1k))
- Dashboards: "a clean card layout and the donut chart in the top right." ([builtin.com](https://builtin.com/articles/ai-design-slop-era))

**Not slop.** Operational dashboards where those four numbers are the real job. Admin products with many peer sections.

**Web:** Admin with 4 KPI tiles on three pages.  
**Mobile:** Mobile home with 4 stat tiles.

### U7 State by colour alone

**S2** · check: grep

**Tell.** State, selection, chart series or form errors shown by colour alone.

**Detect.** grep error classes `border-red-500` with no message text; chips that only change colour when selected

**Why people read it as AI-made.** Model signals state with colour tokens.

- "Color-only form errors; color-only charts. Fix: add text messages." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- Apple: "Convey information with more than color alone." ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/accessibility))
- Checklist: chips "show selection by colour only". ([kindatechnical.com](https://kindatechnical.com/mobile-app-fundamentals/where-ai-goes-wrong-on-mobile.html))

**Not slop.** None.

**Web:** Red border input with no message.  
**Mobile:** Selected chip only changes colour.

### U8 Hover-only actions

**S2** · check: grep

**Tell.** Edit/delete/menu actions revealed only on hover, or "reveal on hover" controls ported to touch.

**Detect.** grep -rEn "opacity-0[^\"]*group-hover:opacity-100|hover:(visible|block)|invisible group-hover"

**Why people read it as AI-made.** Web habit that has no touch equivalent.

- "Hover-only actions: keep always visible or move into a More menu." ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- YC reviewer: "there isn't a concept of hover on mobile"; long press never caught on. ([youtube.com](https://www.youtube.com/watch?v=DNSXlBmukck))

**Not slop.** Desktop-only power tools with keyboard alternatives.

**Web:** Table row actions appear on hover.  
**Mobile:** Swipe-to-reveal replaced by always-visible red delete.

### U9 Everything visible at once

**S2** · check: screenshot

**Tell.** Layouts show all options and metadata at once (no progressive disclosure), busy cards with chips, dates and buttons.

**Detect.** screenshot: > 6 actions per card; advanced options expanded by default

**Why people read it as AI-made.** Models include everything specified.

- Layouts that show "everything, all at once" lack progressive disclosure. ([world.hey.com](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c))
- Redesign: collapse buttons into a triple-dot menu, collapse advanced options by default. ([youtube.com](https://www.youtube.com/watch?v=PDcQJOPby1k))
- Android: "Don't overwhelm your user with too many actions per view." ([developer.android.com](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-basics))

**Not slop.** Expert tools with density by design.

**Web:** Link cards with 6 buttons and chips.  
**Mobile:** Detail screen with 8 CTAs.

### U10 Generic empty state

**S2** · check: screenshot + reading

**Tell.** Empty state = friendly illustration + two lines of copy that could belong to any product.

**Detect.** screenshot/read: empty state text/illustration reusable across apps

**Why people read it as AI-made.** Template empty state.

- Empty states: "a friendly illustration and two lines of copy that could belong to any product in your category." ([builtin.com](https://builtin.com/articles/ai-design-slop-era))
- "An empty screen is an invitation to act." ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))

**Not slop.** None.

**Web:** Empty table with cartoon box.  
**Mobile:** Empty list "Nothing here yet".

### U11 AI features as a ceremony

**S3** · check: screenshot + reading

**Tell.** AI features that force generate -> preview -> insert instead of applying with undo. A centered "ask anything" prompt input as the hero/home of a non-chat product.

**Detect.** read the flow: more than 2 steps to apply AI output; no Undo screenshot: wide prompt field with suggestion chips in the middle of the page

**Why people read it as AI-made.** Pattern copied from chat tools.

- H3 "The Insert Dance": generate, preview, insert two-step (smell). ([pypi.org](https://pypi.org/project/ai-design-tells/))
- Satire list: "Centered prompt input: a field in the middle of the screen suggesting you can create anything." ([gigazine.net](https://gigazine.net/gsc_news/en/20260609-performative-ui))

**Not slop.** Destructive edits that really need review. Chat/agent products.

**Web:** AI assistant side panel with Insert button.  
**Mobile:** AI draft sheet with "Use this".

## Mobile-native

| ID | Tell | Severity |
|---|---|---|
| [N1](#n1-a-website-in-a-phone) | A website in a phone | S1 |
| [N2](#n2-tab-bar-misuse-and-floating-centre-button) | Tab bar misuse and floating centre button | S2 |
| [N3](#n3-hijacked-back) | Hijacked back | S1 |
| [N4](#n4-reinvented-system-controls-wrong-platform) | Reinvented system controls, wrong platform | S1 |
| [N5](#n5-small-targets-no-press-feedback) | Small targets, no press feedback | S1 |
| [N6](#n6-safe-areas-and-keyboard-ignored) | Safe areas and keyboard ignored | S1 |
| [N7](#n7-onboarding-carousel) | Onboarding carousel | S2 |
| [N8](#n8-text-that-cant-scale) | Text that can't scale | S1 |
| [N9](#n9-web-fonts-for-native-chrome) | Web fonts for native chrome | S2 |
| [N10](#n10-white-card-stack-screens) | White card stack screens | S1 |
| [N11](#n11-hand-rolled-glass-and-full-width-web-buttons) | Hand-rolled glass and full-width web buttons | S2 |
| [N12](#n12-permission-prompts-at-launch) | Permission prompts at launch | S2 |

### N1 A website in a phone

**S1** · check: grep + screenshot · scan `N1`

**Tell.** Web navigation on mobile: hamburger menu hiding primary destinations, hero sections, fake tab bars made of divs/Views. App opens on a marketing-style hero ("Welcome!" + centered gradient + big button, h-screen) instead of content.

**Detect.** grep -rEn "Hamburger|MenuIcon|DrawerToggle|openDrawer" for primary nav; tab bar built from custom View instead of Tabs/NativeTabs; Expo Router: no (tabs) group screenshot of first launch; Home route renders hero; `height: "100vh"`-style full-screen hero

**Why people read it as AI-made.** Models are trained mostly on web UI, so they port web patterns.

- "Website in a phone: hamburger menus, hero sections, fake tab bars" is a checked tell. ([github.com](https://github.com/erkamyaman/unslop-anything/))
- "The tell is ported from a website: reinvented navigation bars, custom back gestures, web-shaped buttons, hover-dependent affordances." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))
- Models default to web fonts, custom controls and web navigation instead of native iOS equivalents. ([vp0.com](https://vp0.com/blogs/ios-human-interface-guidelines-ai-checker))
- Apple: tab bar for top-level sections; "Don't disable or hide tab bar buttons". ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/tab-bars))

**Not slop.** Hybrid/web-view products that explicitly accept web behaviour. Onboarding with a real value proposition shown once.

**Web:** n/a  
**Mobile:** Drawer menu hides Home/Search/Profile; custom pill tab bar.

### N2 Tab bar misuse and floating centre button

**S2** · check: reading

**Tell.** Five-tab bar with a floating centre FAB; tabs used for actions; hidden/disabled tabs; More overflow.

**Detect.** count tab items > 5; a tab whose press opens a modal/action; tab hidden when empty

**Why people read it as AI-made.** Social-app template.

- Names "five-tab bars with a floating FAB" among mobile tells. ([github.com](https://github.com/draftbit/mobile-taste-skill))
- "The tab bar is for navigation, not actions. Keep it to five or fewer tabs, never hide or disable a tab, and avoid an overflow More tab." ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- Apple: "Avoid overflow tabs"; "Don't disable or hide tab bar buttons"; supply symbol and short text label. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/tab-bars))
- "One FAB, one primary action. Never stack FABs or spend one on a secondary task." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/android.md))

**Not slop.** A real create action as a platform-standard FAB on Android.

**Web:** n/a  
**Mobile:** Centre "+" tab that opens a modal.

### N3 Hijacked back

**S1** · check: grep + running app · scan `N3`

**Tell.** Custom back button/gesture that disables iOS edge-swipe or Android predictive back; headerShown:false with fake header.

**Detect.** grep -rEn "gestureEnabled: ?false|headerShown: ?false|BackHandler|onBackPressed" and check custom headers; manual swipe-from-left test

**Why people read it as AI-made.** Model builds its own header for design control.

- "Edge-swipe back stays alive... never disable or overlay it." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))
- "System Back always works... never trap the user or hijack the gesture." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/android.md))
- Non-standard navigation with back behaviour that departs from the system pattern. ([vp0.com](https://vp0.com/blogs/ios-human-interface-guidelines-ai-checker))

**Not slop.** Immersive full-screen flows with explicit close.

**Web:** n/a  
**Mobile:** Custom chevron header, swipe back disabled.

### N4 Reinvented system controls, wrong platform

**S1** · check: grep + screenshot

**Tell.** Custom switches, sliders, pickers, segmented controls, alerts and action sheets built from Views instead of system controls. iOS controls/dialogs/bottom-only nav on Android, or a phone bottom bar left untouched on tablets/foldables.

**Detect.** grep -rEn "custom(Switch|Toggle|Slider|Picker)|Animated\.View[^\n]*toggle" ; no <Switch>/<Picker>/@expo/ui usage for settings grep -rEn "Platform\.OS ?=== ?.android." absence; Cupertino/iOS-shaped switch on Android; tablet screenshot with stretched phone layout

**Why people read it as AI-made.** Models rebuild controls for flavour.

- "custom switches and sliders that reimplement what iOS already does". ([vp0.com](https://vp0.com/blogs/ios-human-interface-guidelines-ai-checker))
- "Reinventing these for flavor is the most common native slop." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))
- Apple: "Use the switch toggle style only in a list row." ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/toggles))
- "Never port iOS controls or invent equivalents." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/android.md))

**Not slop.** A control that is the product (instrument, game) and tested. Deliberate brand-over-platform products (rare).

**Web:** n/a  
**Mobile:** Home-made toggle animating a pill.

### N5 Small targets, no press feedback

**S1** · check: grep · scan `N5`

**Tell.** Controls smaller than 44x44 pt (iOS) / 48x48 dp (Android) / 44px web mobile; tight spacing between them.

**Detect.** grep -rEn "(h|w)-(6|7|8|9) |size-(6|7|8)|width: ?(2[0-9]|3[0-9]),|height: ?(2[0-9]|3[0-9])," on Pressable/Touchable/button ; no hitSlop ; measure rendered bounds < 44

**Why people read it as AI-made.** Visual size is judged by screenshot not by hit area.

- Interactive elements in AI-generated screens averaged 32px against a 44px guideline. ([hackernoon.com](https://hackernoon.com/where-ai-generated-design-breaks-ux-laws))
- HIG miss: tap targets under 44 points. ([vp0.com](https://vp0.com/blogs/ios-human-interface-guidelines-ai-checker))
- Google: make touch targets at least 48x48dp separated by 8dp. ([support.google.com](https://support.google.com/accessibility/android/answer/7101858))
- Apple accessibility table lists 44x44 pt as the default control size. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/accessibility))

**Not slop.** Dense, desktop pointer-driven tooling where targets are 24-28 px by guideline.

**Web:** Icon buttons 32px, close X 16px.  
**Mobile:** Header icons 24x24 with no hitSlop.

### N6 Safe areas and keyboard ignored

**S1** · check: grep + screenshot + running app

**Tell.** Magic-number paddingTop 44/20, content under notch/home indicator/status bar; built-in SafeAreaView on Android; no edge-to-edge handling. Focused input hidden behind the keyboard; copy-pasted KeyboardAvoidingView with wrong platform behaviour.

**Detect.** grep -rEn "paddingTop: ?(20|44|47|50)|StatusBar\.currentHeight|SafeAreaView.*from .react-native." ; screenshot on notch device and Android 15+ edge-to-edge run on device with keyboard: focus the last field; grep KeyboardAvoidingView behavior/offset per platform

**Why people read it as AI-made.** Dev machine screenshot is the only test.

- "Hardcoded insets: magic numbers like paddingTop: 44"; use react-native-safe-area-context; edge-to-edge on Android 16 draws under system bars. ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- "Lay out inside the safe-area insets." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))
- Android: "Honor device safe areas, which includes display cutouts, edge-to-edge insets, software keyboards, and system bars." ([developer.android.com](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-basics))
- "The keyboard sitting on top of the input" (needs a running app). ([github.com](https://github.com/erkamyaman/unslop-anything/))

**Not slop.** None. None.

**Web:** n/a  
**Mobile:** Header overlapping the Dynamic Island.

### N7 Onboarding carousel

**S2** · check: screenshot

**Tell.** Three-step onboarding: big illustration, large headline, dots along the bottom, "Skip/Next", before any value.

**Detect.** screenshot: 3-4 slides with pagination dots and generic illustrations; permission prompts at launch

**Why people read it as AI-made.** Template onboarding.

- Onboarding: "three steps, large headline, progress dots along the bottom." ([builtin.com](https://builtin.com/articles/ai-design-slop-era))
- Four-screen onboarding carousels: defer explanation to first-use context; permission dialogs on launch should be primed first. ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- Apple: "Keep onboarding content focused on the experience you provide"; make tutorials optional and brief. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/onboarding))

**Not slop.** A short flow that sets real preferences.

**Web:** n/a  
**Mobile:** Welcome carousel with 3 gradient slides.

### N8 Text that can't scale

**S1** · check: grep + screenshot

**Tell.** Fixed font sizes and fixed-height text containers; no Dynamic Type/sp scaling; layout clips at large text.

**Detect.** grep -rEn "fontSize: ?[0-9]+" in RN; allowFontScaling={false}; fixed height on text rows; test iOS AX5 / Android font_scale 1.3 screenshots

**Why people read it as AI-made.** Screenshot-driven build at default size.

- "hardcoded font sizes that ignore the user's text-size setting". ([vp0.com](https://vp0.com/blogs/ios-human-interface-guidelines-ai-checker))
- "Dynamic Type. Use the system text styles... No hard-coded point sizes." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))
- Fixed heights on text containers clip at AX1+; body grows from 17pt to 53pt. ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- Apple: use built-in text styles to get Dynamic Type support. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/typography))

**Not slop.** None.

**Web:** n/a  
**Mobile:** Card with fontSize 14 and height 48.

### N9 Web fonts for native chrome

**S2** · check: grep

**Tell.** Inter/Roboto/web fonts for UI chrome on iOS instead of SF Pro (or Roboto-theming on Android through the type scale).

**Detect.** grep -rEn "fontFamily: ?.(Inter|Roboto|Poppins)" for body/labels on iOS; custom font loaded for every Text

**Why people read it as AI-made.** Web default font stack carried to native.

- Anti-pattern: "Inter/Roboto as display fonts on Apple platforms". ([raw.githubusercontent.com](https://raw.githubusercontent.com/wholiver/swiftui-design-skill/main/SKILL.md))
- "San Francisco carries the UI. Body, labels, and controls stay on SF Pro; a brand face may appear in display moments." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))
- Apple: use system font constants; custom fonts must also implement Dynamic Type. ([developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/typography))

**Not slop.** Brand display face for a few moments with Dynamic Type implemented.

**Web:** n/a  
**Mobile:** All Text set in Poppins.

### N10 White card stack screens

**S1** · check: screenshot

**Tell.** Screens made of stacked white rounded cards with thin grey borders and one blue accent, a coloured dot per label, instead of platform lists.

**Detect.** screenshot: scroll of identical cards; JSX: ScrollView of <Card/> with borderRadius 16 + border 1; no grouped list / SectionList

**Why people read it as AI-made.** Web card kit transplanted to native.

- "screens made of white rounded card stacks". ([github.com](https://github.com/draftbit/mobile-taste-skill))
- "The tasteful default: white cards, thin gray borders, one blue accent, a colored dot beside every label." ([github.com](https://github.com/erkamyaman/unslop-anything/))
- "Grouped/inset lists for settings-shaped content; no bespoke card stacks." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))

**Not slop.** Content that is genuinely card-like (media, products).

**Web:** n/a  
**Mobile:** Settings as card stack; tasks as cards.

### N11 Hand-rolled glass and full-width web buttons

**S2** · check: grep

**Tell.** Hand-rolled blur/glass cards and full-width web CTAs instead of system materials / capsule buttons (iOS 26 Liquid Glass).

**Detect.** grep -rEn "BlurView|backdropFilter" on content cards; "w-full" CTA flush edge to edge; custom gradient scrims at scroll edges

**Why people read it as AI-made.** Model produces iOS-17-era or web chrome.

- Liquid Glass belongs on floating controls and navigation, not content; "The Tailwind default w-full CTA is off-pattern on iOS 26"; do not hand-roll gradient scrims. ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- "System materials for blur and translucency behind bars and sheets; no hand-rolled glassmorphism." ([github.com](https://github.com/pbakaus/impeccable/blob/main/skill/reference/ios.md))

**Not slop.** None.

**Web:** n/a  
**Mobile:** Blur card over gradient and edge-to-edge CTA.

### N12 Permission prompts at launch

**S2** · check: grep

**Tell.** System permission dialogs (notifications, camera, location, tracking) fired at first launch with no context.

**Detect.** grep -rEn "requestPermissionsAsync|requestPermission|requestAuthorization" in app root/_layout/onboarding

**Why people read it as AI-made.** Assistants add permissions out of habit.

- "Permission dialogs on launch. Fix: show your own priming dialog first, and trigger the OS dialog only after a soft yes." ([vmobify.com](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong))
- Checklist: each permission "requested in context"; assistants add permissions out of habit (system photo picker needs none). ([kindatechnical.com](https://kindatechnical.com/mobile-app-fundamentals/where-ai-goes-wrong-on-mobile.html))

**Not slop.** Apps whose core function needs the permission immediately (camera, maps).

**Web:** n/a  
**Mobile:** Notification prompt on splash.

## Data and proof

| ID | Tell | Severity |
|---|---|---|
| [D1](#d1-round-numbers-nobody-measured) | Round numbers nobody measured | S1 |
| [D2](#d2-raw-formats) | Raw formats | S3 |
| [D3](#d3-no-author-no-specifics) | No author, no specifics | S2 |
| [D4](#d4-uniform-grid-where-real-things-vary) | Uniform grid where real things vary | S3 |

### D1 Round numbers nobody measured

**S1** · check: grep · scan `W4`

**Tell.** Row of hero stats ("10,000+ teams", "99.9% uptime", "4.9 rating") nobody measured.

**Detect.** grep -rEn "10,?000\+|99\.9%|4\.9|50k\+|100\+ (companies|teams)|3x|10x" in marketing copy; check provenance

**Why people read it as AI-made.** Models invent plausible metrics.

- Stat banners ("Over 10,000 users · 99.9% uptime · 4.9 stars") on 12.2% of 500 Show HN sites. ([gigazine.net](https://www.gigazine.net/gsc_news/en/20260423-design-slop))
- Round-number stats banned: "Increase efficiency by 47%", "Save 10 hours per week", "99.9% uptime", "10,000+ teams". ([github.com](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design))
- "Stat tiles with numbers nobody measured"; "trusted by 10,000+" unverified social proof. ([github.com](https://github.com/erkamyaman/unslop-anything/))
- Hero default: "a big number with a small label, supporting stats, and a gradient accent is the default treatment". ([github.com](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md))

**Not slop.** Real, sourced numbers with context.

**Web:** Hero metrics strip under CTA.  
**Mobile:** Stats tiles on home screen with fake values.

### D2 Raw formats

**S3** · check: grep + screenshot · scan `D2`

**Tell.** Raw data formats in the interface: ISO dates, '1 days', unformatted numbers, figures that jitter as they change.

**Detect.** grep: `toISOString().slice` in render code (scan D2). Screenshot with 0, 1 and many items.

**Why people read it as AI-made.** Generated code prints the value it has; formatting by locale and plural rules is a step a person adds after looking at real data.

- Intl formats dates, numbers and plurals for the user's locale. ([developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl))

**Not slop.** Developer tools and logs where ISO is the expected format.

**Web:** 'Last updated 2026-12-08T10:22:31Z'.  
**Mobile:** '1 days streak' on a widget.

### D3 No author, no specifics

**S2** · check: screenshot + reading

**Tell.** No named human, dates, numbers or screenshots anywhere; About page with no founder or contact.

**Detect.** read: any real person named? any dated content or product screenshot? mailto: is generic

**Why people read it as AI-made.** Generic generation has nobody to attribute.

- "No author: no named person, note, or sign of who made the page"; "No specificity: no numbers, names, screenshots, or dates". ([21st.dev](https://21st.dev/blog/website-not-look-ai-generated))
- HN: generic About page; (MassiveQuasar) "even your email address is vibe code". ([hn.svelte.dev](https://hn.svelte.dev/item/45622944))

**Not slop.** Anonymous projects by design.

**Web:** About page "We are a passionate team".  
**Mobile:** App store listing without owner info.

### D4 Uniform grid where real things vary

**S3** · check: screenshot + reading

**Tell.** A uniform grid where real things vary: every photo cropped square, every card the same height, a collection that looks like a template.

**Detect.** Screenshot: count distinct aspect ratios in a gallery or board; one ratio for everything is the tell.

**Why people read it as AI-made.** Grids with fixed aspect ratios are the default layout primitive; real collections (photos, pinned notes, products) come in two or three sizes.

- Hierarchy and variety come from real content sizes, not one repeated box. ([refactoringui.com](https://www.refactoringui.com/))

**Not slop.** Product catalogues where equal cells help comparison.

**Web:** A portfolio where every project is the same 4:3 card.  
**Mobile:** A photo wall where every picture is a centred square.

## Code

| ID | Tell | Severity |
|---|---|---|
| [X1](#x1-div-buttons) | Div buttons | S1 |
| [X2](#x2-transition-all-animated-layout) | transition: all, animated layout | S3 |
| [X3](#x3-meta-and-seo-gaps) | Meta and SEO gaps | S3 |

### X1 Div buttons

**S1** · check: grep

**Tell.** Controls built from divs with onClick: no keyboard focus, no roles, icon-only buttons with no label, dialogs without Escape/focus trap.

**Detect.** grep -rEn "<div[^>]*onClick|<span[^>]*onClick" ; <button> with only an <svg> and no aria-label ; dialog without focus trap

**Why people read it as AI-made.** Generators optimise for visual output.

- "divs with click handlers instead of buttons and links"; unnamed icon-only buttons; dropdown menus built from styled divs "none of them work from the keyboard"; Escape does nothing. ([hackernoon.com](https://hackernoon.com/where-ai-generated-design-breaks-ux-laws))
- Critical on sight: "A control with no name or no focus ring." ([github.com](https://github.com/erkamyaman/unslop-anything/))
- "Use native elements before ARIA"; "icon-only buttons get descriptive aria-labels". ([vercel.com](https://vercel.com/design/guidelines))

**Not slop.** None.

**Web:** Clickable div cards and menus.  
**Mobile:** Pressable without accessibilityRole/label.

### X2 transition: all, animated layout

**S3** · check: grep

**Tell.** transition: all / transition-all and animating width/height/top/left instead of transform/opacity.

**Detect.** grep -rEn "transition-all|transition: ?all|animate(Width|Height)|transition-\[(width|height)"

**Why people read it as AI-made.** Lazy CSS default.

- "Never use `transition: all`. List the intended properties"; "Animate GPU-friendly properties (transform, opacity), not layout properties". ([vercel.com](https://vercel.com/design/guidelines))
- Banned: "Animating width or height instead of transform or opacity". ([github.com](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list))

**Not slop.** Prototype stage.

**Web:** Card hover animates box-shadow, width and colour together.  
**Mobile:** LayoutAnimation on everything in RN.

### X3 Meta and SEO gaps

**S3** · check: grep

**Tell.** Missing OpenGraph/meta description, default favicon, heading jumps H1->H4, missing alt text, missing viewport/tap sizing, stale copyright year.

**Detect.** curl page | grep -Ei "og:|meta name=.description|rel=.icon" ; heading level audit ; img without alt ; copyright year

**Why people read it as AI-made.** Nobody ran the finishing checklist.

- 100-site analysis: missing OpenGraph, images without alt, jumping from H1 to H4, default favicons, 2024 copyright dates, missing viewport tags, uncompressed hero images, generic meta descriptions. ([dev.to](https://dev.to/kaplich/i-analyzed-100-vibe-coded-websites-and-found-these-common-mistakes-5275))

**Not slop.** Internal tools.

**Web:** Page with Next.js default favicon.  
**Mobile:** App Store screenshots with placeholder name.

## The template test

Run it after the passes. Swap the product's name for a competitor's. If the screen still fits, it has no decision in it yet. Report it once as a pattern (S2), and treat the fix as direction work: references first ([`taste.md`](taste.md) § 2).

## Growth rule

Add a tell only after the same failure shows up in two or more products or sessions, or after an accepted fix. Prefer a scanner pattern over a new sentence: a check runs every time.

## Credits

Built from the research sources above and from a private design rulebook of an app redesigned in 2026 (generalised: method and tells kept, brand removed). That rulebook in turn credits Expo's `native-slop` notes (MIT), Draftbit's mobile taste skill (MIT), the `unslop` signs by Damir Sokolovsky (CC BY 4.0) and Emil Kowalski's animation skills (MIT).
