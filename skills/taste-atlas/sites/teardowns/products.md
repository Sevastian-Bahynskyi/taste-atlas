# Teardowns: product and SaaS sites

How to read these: [README](README.md). **Seen** = captured live on 24 Dec 2026 at 1440×900 (and 390×844 where a phone line exists). **Read** = from the linked write-up, not checked by us. `vh` = one screen of scroll.

## Linear

[linear.app](https://linear.app/) · quiet · project tool · held up as the reference for product sites, no award claimed here

- **Idea:** the page behaves like the app: dark, dense, exact, and the real interface is the only illustration.
- **First five seconds (seen):** near-black at 0.7 s; headline words fade up by 1.7 s; a working project screen fades in under it by 3 s and a second window slides over its corner. No loader, no scroll needed to know what it is.
- **Scroll, 9.8 vh (seen):** hero 1.6 → logos 0.3 → four near-identical chapters (heading pair, then two or three framed UI details) of 1.2 to 1.5 each → customer quotes on **white, pale blue and acid yellow cards, 0.6 each, twice** → three links 0.5 → a centred 72 px close 0.9 → footer.
- **Type:** Inter Variable at in-between weights (510, 590). Hero is only 44 px, chapters 32 px, UI 13 to 15 px, close 72 px. The biggest type is the last line, not the first.
- **Colour:** #08090A ground, white at four opacities. The only saturated colour on the page belongs to customers.
- **Pattern worth naming:** every chapter heading is two sentences in one size: claim in white, consequence in grey. Eight words each. It replaces eyebrow + title + paragraph.
- **Interaction:** 88 elements share one 0.15 s ease; nothing in the scroll is scrubbed or pinned.
- **Quiet:** almost all of it. UI crops fade into the ground at their edges, so there are no card stacks.
- **Phone (seen):** 11.3 vh. The headline keeps two lines, the UI is cropped rather than shrunk, quote cards become a swipe row with the next one peeking. 2.8 MB.
- **Steal:** real UI, cropped to the one part being discussed, edges dissolved into the page.
- **Wrong:** from chapter two on, the silhouettes repeat; without the quote cards the middle six screens would blur together.

## Moto

[moto-card.com](https://www.moto-card.com/) · distinctive · credit card and membership · Awwwards SOTD 24 Sep 2026, 7.3 (read) · read: [Animorio](https://animorio.com/en/journal/moto-finance-how-its-made/)

- **Idea:** make a thing you only see on a screen feel heavy: light passing over one piece of metal.
- **First five seconds (seen):** logo on black, then a black card on a stone plinth, nothing else but a three-word promise and one button. The light moves; the camera does not.
- **Scroll, 13.3 vh (seen):** card on plinth 1 → Earth at night with trip labels 1.1 → **card turns inside a slow ring of photographs, 2.5, pinned** → page flips to pale silver, currencies arc past, 1.5 → concierge film 1.5 → benefits stack 1 → clocks 1.1 → white benefits list 1 → access 1 → FAQ 1.4 → footer. Black, silver, black, white: the ground flips three times.
- **Type:** Neue Montreal 500 only; 64, 52 and 42 px in capitals, tracking near zero, body 16 px.
- **Colour:** #080808, cool greys, one silver gradient fixed to the window so figures brighten as they pass through it.
- **Signature:** the turning card. Read: tube rows spin at 0.65 to 1.55 relative speed, alternating direction, blurred behind a sharp card.
- **Quiet:** the lists. Benefits and FAQ are bare text on white with hairlines.
- **Phone (seen):** same 13.3 vh and same scenes, but headlines are clipped by the right edge ("INFRASTRUCTURI", "HOW YOU MOV") and an award tab covers list text.
- **Stack:** Webflow, GSAP, Lenis, two three.js scenes. 8.6 MB.
- **Steal:** fix the light to the window and let content move through it; cheap in CSS (`background-attachment` or a masked overlay), and it reads as material.
- **Wrong:** the phone clipping above; reduced motion reaches only the FAQ (read); a typo in the first notification, visible in our capture.

## Plnty

[plnty.app](https://plnty.app/) · quiet to distinctive · creative tool on a shared canvas · Awwwards SOTD (read) · read: [Animorio](https://animorio.com/en/journal/plnty-how-its-made/)

- **Idea:** the home page is already the canvas, and you are already a cursor on it with a name tag.
- **First five seconds (seen):** headline, buttons and logos are complete at 0.7 s with no loader. Only then does an image get dropped, edited and multiplied below, as if a colleague were working while you read.
- **Scroll, 8.1 vh (seen):** headline and live demo 0.7 → images accumulate around "Request access" 1 → tools carousel 0.9 → case study assembled on a board 0.9 → quote with two numbers 1 → a black star map of models 0.7 → customer mosaic 1 → "claim your handle" field 1 → black footer 0.9.
- **Type:** KMR Apparat 500, 105 px hero at −0.04 em, line-height 1.0; 34 px quotes; interface text 11 to 12 px.
- **Colour:** #F8F8F8 and black; every saturated colour comes from work made in the tool, plus dashed selection borders.
- **Signature:** prompt labels ("Lets move to the face", "Maybe a lake in this one?") sit on arrows between variations, so the demo explains the workflow with no feature list.
- **Quiet:** 0.4 to 0.9 vh of empty tiled floor between chapters.
- **Phone (seen):** 5.1 vh, a third shorter: the star map and mosaic are removed, not squeezed. The call to action moves into the header.
- **Stack:** Astro, GSAP with ScrollSmoother; scenes are transparent video. 53.6 MB counted on a full desktop scroll.
- **Steal:** answer first, performance second. The demo is allowed to be slow because the page is already usable.
- **Wrong:** the phone downloads almost the same 50 MB for a much smaller page; 9 to 11 px labels.

## Seasats

[seasats.com](https://www.seasats.com/) · distinctive to showpiece · uncrewed boats · Awwwards SOTD 8 Sep 2026, 7.44 · dev 7.22 (animation 8.0, accessibility 6.6) · read: [Animorio](https://animorio.com/en/journal/seasats-how-its-made/)

- **Idea:** every boat has its own hour of the day. Dawn, sunset and deep water are the product navigation.
- **First five seconds (seen):** logo on a mint-to-peach sky, then a silent film of boats on still water with a 124 px headline that says what it does in four words. Down the right edge, coloured blocks form the menu; on scroll they narrow to a thin rail that shows your position.
- **Scroll, 37.9 vh (seen):** film 1 → **fly out along the deck while the list of things it can find lights up line by line, 4** → claim 2.4 → three verbs, tiles open to full screen 4 → missions 1.3 → lineup 1.3 → **boat one 7.1, boat two 7.1 (orange), boat three 6.5 (green)** → team, press, contact 3 → footer. Each boat repeats one score: name, drift-in, orbit, facts, exploded kit with a spec table.
- **Type:** Season Mix (between serif and sans) at 124, 80, 64 and 48 px; Season Sans 16 to 19 px; mono capitals 12 to 14 px for data only.
- **Colour:** one gradient per product from horizon to water. You know which boat you are on from the ground alone.
- **Signature (read):** scroll writes one 0 to 1 number to a CSS variable; the CSS decides clip, scale and opacity from it. Tiles are full-size pictures being unclipped, never scaled up.
- **Quiet:** spec tables, press and jobs are plain.
- **Steal:** give each product the same score in a different light. Repetition teaches the reader the pattern, so chapter three needs no explaining.
- **Wrong:** 1,589 requests and 61.9 MB on a full scroll; no reduced motion; a buyer who wants boat three passes 20 screens (a fixed switch at the bottom partly solves it).

## Stripe

[stripe.com](https://stripe.com/) · quiet · payments · held up as a reference for product sites, no award claimed here

- **Idea:** the product is invisible, so scale is the product: live figures, live interfaces, one flowing ribbon of colour.
- **First second (seen):** everything is there at 0.7 s: headline, two buttons, client logos and a counter of world output running through the system. The coloured ribbon moves; nothing waits for it.
- **Scroll, 16.7 vh (seen):** hero 0.8 → product tiles of different sizes, each showing a working screen 2.4 → event 0.6 → four figures over a drawn sphere of lines 1.1 → **one repeated pattern for three audiences (enterprise, startup, platform) 5.1** → dark developer chapter 2.6 → news 2 → sign-up 0.4 → footer 1.4.
- **Type:** Söhne Variable at weight **300**, 48 px hero, 56 px maximum, −0.02 em; body 16 px. Lightness is the signature.
- **Colour:** white, navy text, violet for actions; full colour appears only inside media and the ribbon. (The violet is theirs. On anyone else it reads as an imitation.)
- **Pattern worth naming:** heading and explanation are one paragraph in one size, first sentence dark, the rest grey-blue. Linear does the same with white and grey.
- **Hinge:** a single dark chapter at 11 of 17 screens, for the one audience that expects a dark screen.
- **Quiet:** hairline columns run the whole page and align everything; transitions are 0.3 s.
- **Phone (seen):** 24.5 vh, half as long again: everything is stacked and nothing is cut. The first screen is excellent (two full-width buttons, six-word headline at 0.7 s); the middle is work. The one page in the sample that needed editing for the phone, not layout.
- **Steal:** say it in one breath: claim, then consequence, same size, two tones.
- **Wrong:** dense; the middle five screens are for scanning, not for reading, and a chat button and sales notice arrive on top of the hero after 7 s.

## Family

[family.co](https://family.co/) · quiet with character · crypto wallet · held up for its craft, no award claimed here

- **Idea:** money software drawn as a friendly place: a blue square with legs who worries on your behalf.
- **First three seconds (seen):** headline words fade in at 2 s, then the character and a scatter of small drawings arrive on both sides. Text centre, play at the edges.
- **Scroll, 12.6 vh (seen):** hero 1 → six tiles, each a **tiny working piece of the interface** 0.5 → three phones 0.8 → a page of plain text features 0.9 → four alternating phone and text rows of 0.8 each → onboarding 0.8 → news 0.9 → "details that matter", fixed title with miniature components passing 2.2 → quotes 1 → questions 0.6 → character among flowers 0.4.
- **Type:** own display face at 68 and 44 px, weight 500, −0.02 to −0.03 em; Inter 17 px at 1.53 for everything else.
- **Colour:** white with one pale sand band; each feature owns a bright colour used only for its label and ticks.
- **Interaction:** 120 elements share one 0.2 s ease-out. Phones play short recordings of the real app.
- **Quiet:** every section after the hero has the same skeleton. The character returns only where trust is the topic, and at the end.
- **Steal:** show components at real size in a tile (a button, a fee row) in place of icons.
- **Wrong:** a small coloured label over every heading, which is now a cliché; 16.7 MB, mostly recordings.

## Butter

[butter.video](https://www.butter.video/) · distinctive · video editor in the browser · Awwwards SOTD 28 Sep 2026 (read) · read: [Animorio](https://animorio.com/en/journal/butter-how-its-made/)

- **Idea:** blocks of design are things you can pick up, so the sentence that explains them is made of them.
- **First five seconds (seen):** grey gradient with one small line of text at 1.7 s, then a bunch of real-looking 3D charms hangs from the top edge over a 108 px headline. Three words, one line, one button.
- **Scroll, 16 vh (seen):** hero 1 → logos 0.3 → **a sentence with tiny tiles set between its words; the tiles fall out and land in an editor timeline 2.0** → library panel beside a coloured sentence 1.5 → customise 1.3 → workspace slides in sideways 2 → features 1.1 → three ways 1.1 → templates 1.3 → three short feature pairs 3.2 → footer with the script logo stretched into colour 1.
- **Type:** DieGrotesk at 108, 60 and 45 px, line-height 0.97, positive tracking (rare); ABC Diatype 13 px; mono labels.
- **Colour:** greys only. The product's output is the colour.
- **Signature (read):** a tile is one element living in the timeline, transformed into the sentence by measuring both places. Down sends it to work, up brings it home; 1.5 s, 0.1 s apart, up to 15° of tilt.
- **Quiet:** wide white gaps of 0.4 to 0.6 vh, and panels that hold a single control.
- **Steal:** put the objects inside the sentence that names them, then let them leave for the place where they are used.
- **Wrong:** 22.8 MB; pale headings that colour in word by word are unreadable for the first second; accessibility scored 6.6 (read).
