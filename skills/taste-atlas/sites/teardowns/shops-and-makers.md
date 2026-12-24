# Teardowns: shops and makers

How to read these: [README](README.md). **Seen** = captured live on 24 Dec 2026 at 1440×900 (and 390×844 where a phone line exists). **Read** = from the linked write-up, not checked by us. `vh` = one screen of scroll.

## Aardvark Book Club

[aardvarkbookclub.com](https://www.aardvarkbookclub.com/) · distinctive · book subscription · Awwwards SOTD 30 Aug 2026, 7.20 · dev 6.82 · read: [Animorio](https://animorio.com/en/journal/aardvark-book-club-how-its-made/)

- **Idea:** the site is the printed box the books arrive in, and every section is another thing you take out of it.
- **First five seconds (seen):** white, a violet cover with the logo at 1.7 s, then at 3 s a yellow room with three books in mid-fall, a 120 px headline and one magenta button. Offer and mood arrive together.
- **Scroll, 14.1 vh (seen):** falling books 1.2 → this month's titles 1.3 → how it works, four tilted cards 0.9 → **the box opens and the camera goes inside it, 3.0 (pinned, the longest beat)** → genres list 1.5 → stickers 0.9 → FAQ 0.8 → gift 1.1 → offer band 0.4 → winners 1.3 → exclusives 1.3 → footer 0.6. Everything except the box gets about one screen.
- **Type:** Champ 700 at 120 px, line-height 0.80, tracking −0.01 em; body Degular 600 at 15 to 18 px. Ratio 8 : 1. A third, handwritten face only ever appears as short margin notes.
- **Colour:** one flat colour per section (yellow, pink, cyan, magenta), white between them, one constant button colour. Sections are rounded panels, so each reads as a sheet laid on the last.
- **Signature:** 120 pre-rendered frames of the box on a canvas, scrubbed. The lid opens until its inside fills the screen and becomes the background of the next message ("Think inside the box").
- **Motion vocabulary (read):** one spring, `elastic.out(1, .75)`, 0.85 to 1.05 s, 72 to 88 ms stagger, used for nearly everything.
- **Quiet:** book covers sit on plain cards; body copy stays under 35 characters a line.
- **Phone (seen):** 11.9 vh. The box keeps its full 3.0 vh; the fan of cards becomes a swipe row; headline drops to 50 px but the button stays above the fold.
- **Stack:** Webflow, GSAP, Lenis, Barba; no 3D library.
- **Steal:** let the inside of the hero object become the next section's background. The transition is the object.
- **Wrong:** we counted 50.8 MB on desktop and 12.6 MB on the phone, nearly all frame sequence; no reduced-motion rule found.

## Floema

[floema.com](https://floema.com/) · distinctive · outdoor furniture maker · Awwwards Site of the Month, May 2026, 7.65 · dev 7.67 · read: [Animorio](https://animorio.com/en/journal/floema-how-its-made/)

- **Idea:** benches are judged where they stand, so the catalogue is five places you walk through, not a grid of products.
- **First five seconds (seen):** ivory; one centred sentence at 57 px by 1.7 s; then small product photos drift outward past it. (A consent panel covers the middle third until dismissed, which kills the opening on a first visit.)
- **Scroll, 15.7 vh (seen):** sentence and drifting photos 1 → **five full-screen places, 9.0 in one sticky stage, about 1.5 each** → news 1 → statement 0.7 → products 0.9 → collections as a list with counts 1.2 → the director speaks, dark green 0.7 → process 1 → yellow footer 1.1.
- **Type:** a single family (Zimula), three display sizes only (57, 51, 44 px) at line-height 1.05 and −0.04 em; interface 12 to 18 px.
- **Colour:** ivory and stone brown; each collection owns one colour that shows only as a small badge; one flour yellow is reserved for what can be touched, then floods the footer.
- **Signature:** the next photo covers the last from below like a blind (`clip-path: inset()` driven by scroll) while text stays in the same spot and swaps. The eye never has to search for the caption.
- **Timing (read):** old copy out 0.25 s, title in 0.8 s `expo.out` with 20 ms word stagger, button 0.4 s, badge 0.3 s then stretches 0.4 s.
- **Quiet:** products on plain grounds with no motion; line drawings of the benches in the footer.
- **Phone (seen):** 18.6 vh, same nine-screen stage, same fixed caption position. Display drops to 32 px.
- **Stack:** Nuxt, GSAP, Lenis, three.js in workers.
- **Steal:** hold the caption still and move the world behind it. One layout, five places.
- **Wrong:** 14.7 MB arrives as audio-type requests on a home page that is silent until touched (we saw it in the network log; the write-up names four tracks). Meaningless 01 to 05 numerals.

## Crav

[cravburgers.shop](https://www.cravburgers.shop/) · distinctive · burger restaurant · Awwwards SOTD 13 June 2026, 7.25 (read) · dev 7.15 (read) · read: [Animorio](https://animorio.com/en/journal/crav-how-its-made/)

- **Idea:** the burger is a cartoon character who gets eaten in front of you.
- **First five seconds (seen):** solid red; a drawn burger stacks up layer by layer over kitchen messages; then "THE BURGER" edge to edge with a photographed burger, googly eyes added, standing in front of it.
- **Scroll, about 12 vh (seen):** hero 1 → claim and three tilted photos 1.5 → red room, burger grows hands 1.4 → **full-bleed photo of hands holding one 1.6** → ingredients thrown around a sentence 0.9 → yellow room, a plane flies a dashed route past customers 2.6 → order 1.3 → footer with a 504 px wordmark and juggled ingredients 0.9.
- **Type:** Mouse Memoirs at **432 px, 216 px, then 26 px**; Modak only for the name. Line-height 0.75 to 0.80. A free Google font at this size has all the character it needs.
- **Colour:** baking-paper beige, tomato red, mustard. Each room is one of the three.
- **Hinges:** every ground change is the same wavy edge, like sauce running down. One transition shape for the whole site.
- **Quiet:** two small columns of text at the bottom corners of each screen, never in the middle.
- **Weight (seen):** 5.9 MB, 68 requests, no canvas at all.
- **Phone (seen):** 9.2 vh. "THE BURGER" shrinks to one line above the burger, and the winding flight path becomes a straight dashed line with one city per screen, 3.8 vh: longer than on desktop. The cookie card hides the lowest fifth of every screen until answered.
- **Steal:** draw one edge that belongs to the subject and use it for every section change.
- **Wrong:** the four-second loader plays on every visit; text cannot be selected (read); the rope and juggling are absent on phones (read).

## Lightweight

[lightweight.info](https://lightweight.info/en) · distinctive · carbon bicycle wheels · Awwwards SOTD 15 Feb 2026, 7.24 (usability 6.99) · dev 7.17 · read: [Animorio](https://animorio.com/en/journal/lightweight-how-its-made/)

- **Idea:** the wheel is inspected like a part on a bench: crosshairs, one light, no scenery.
- **First seconds (seen):** a hairline progress bar on black, spokes assembling in the dark, then the lights come up and the page turns silver.
- **Scroll, 18.4 vh (seen):** black assembly → five chapters of exactly 1 vh each over a wheel that turns, narrows to its edge, splits open and closes again (6 in all) → film 1 → riders' photos 0.9 → statement 1 → newsletter 0.8 → range 1.
- **Type:** ABC Repro 300 and 400 only: 48 and 36 px capitals, 14 and 12 px copy. Display is small for a showpiece because the object is large.
- **Colour:** black, silver #C6C7CF, grey. The first colour photograph appears after ten screens and lands hard.
- **Signature (read):** the camera path was animated in a 3D tool; scroll only moves the playhead.
- **Steal:** hold back all colour until the people appear.
- **Wrong:** the consent box covered a quarter of the stage for the whole visit; 12 px light grey copy on silver; no shortcut to the product range.
- **Phone (seen):** 13.9 vh; the wheel section is 7.5 vh and stays one continuous scene with 33 px headings.

## Teenage Engineering (December home page)

[teenage.engineering](https://teenage.engineering/) · quiet to distinctive · audio hardware shop · widely held up for product design, no award claimed here

- **Idea:** the shop window is an advent calendar moulded from one sheet of plastic; the last door is the biggest.
- **First second (seen):** complete at 0.7 s. Black header with line-drawn icons, then rows of white relief shapes, numbered 1 to 25. No headline, no banner, no motion.
- **Scroll, 4.9 vh (seen):** calendar 2.8 → black, one sentence with the shop address 0.5 → a pile of wrapped boxes photographed on a mirror 1.5 → one-line footer.
- **Type:** their own light sans at 16, 19 and 26 px. That is the whole range. The objects are the display type.
- **Colour:** white plastic, black, and nothing else, in the loudest shopping month of the year.
- **Signature:** relief lit from one side. Shapes repeat (nut, umbrella, hand, triangle), so it reads as a system rather than 25 pictures.
- **Quiet:** all of it. 2.6 MB, no canvas, reduced-motion rule present.
- **Steal:** one material and one light for every tile makes a grid feel like an object.
- **Wrong:** 9 px header captions; you must know the shop to find a product.

