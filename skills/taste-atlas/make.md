# Make a page

From "make me a website" to something you would show. Check first that you have the [Playwright MCP](SKILL.md#before-a-web-job-the-playwright-mcp). Work through the steps in order; write down the few lines each one asks for, so you can check yourself against them later.

## 1. Know the thing

- **What is it, really?** Collect ten true things a competitor couldn't say: what it is made of, how it is made, numbers, places, words insiders use, the hour it is used. Look at the project, the existing site, the files, the web.
- **Who comes, and what must they be able to do?** One sentence and one to three tasks: see the price, pick a size, book, write to someone. [Page types](sites/page-types.md) lists the question each kind of page has to answer.
- **What can be shown?** List every picture this subject could give: the object, its ingredients, the place, the people's hands, the process, the thing in use, the inside, the smallest part. This list matters more than the copy.

Missing facts: for an invented brand, invent them with care. For a real one, never make up customers, reviews or numbers; use what is true and leave a clear mark where the owner must fill in.

## 2. Find the picture that makes people want it

Ask: **what does a stranger see in the first two seconds that makes them want this thing?** Food must look like you could eat it. A tool must look like it works. A place must make you want to stand there.

Sketch three first screens, a few lines each, that differ in *what they show and how it is built*, not in colour. For each: what fills the screen, what moves, what happens when you scroll, what the last screen is. Then choose with these questions, in this order:

1. **Do I want it?** The thing itself looks rich, desirable, alive. If the first screen is mainly text, a mood or a metaphor, it fails.
2. **Would someone send this to a friend?** Say the sentence they would write.
3. **Could only this subject have it?** Put a competitor's name on it. If it still works, push it further.
4. **Can I make it look great?** Name how every picture gets made. An ambitious thing you can really build beats both a safe one and one you will fake.
5. **Does the idea reach the rest of the page**, or does it end after the first screen?

**Your first idea is everybody's first idea.** Three agents got the same request for a kite shop, separately. All three came back with a wind slider on a beach, the name in giant cloth letters, one screen for each kite, all of them laid out to scale, an order written as a letter and an ending at dusk. So write your first idea down and then do one of two things: leave it, or take it further than anyone else would bother to. The kite page that won had the same idea as the others and more in every picture.

Take the strongest, not the safest. Two ideas that help each other may both go in. Style comes from the subject: its materials, its light, its printed things, its colours at full strength. If you catch yourself at a cream page with a serif, or near-black with one bright accent, look at the subject again ([more of these](slop.md)).

## 3. Get the pictures

Pages fail here more often than anywhere else. Plan for **many good pictures of the real thing**, not one hero and then text.

- They exist: use them, large, cropped with intent, graded to one light.
- They don't: make them. [Model and light the thing](techniques/scenes.md) in three.js, or photograph it in [the Blender studio](techniques/assets.md#a-model-of-your-own), which runs from a script, and ship pictures, sequences or a model with baked light. Baked light is what makes 3D look expensive. Draw it in [SVG](techniques/svg.md) if a drawing suits it better. An image tool, if you have one, in one consistent world. [How, with sizes and licences](techniques/assets.md).
- Spend real effort on the main object: true proportions, rounded edges, the seam, the label, wear, something next to it for scale. Look at it alone at full size. If you wouldn't buy it, keep modelling.
- Give it company: what it is made of, what it is used with, where it lives. A thing alone on a plain ground looks like a placeholder.

## 4. Lay out the whole page

Write one line per section: *what it is for · what you look at · how it is laid out · what moves*. Then read the list:

- Every section has something to look at. "Text on a colour" twice in a row means a picture is missing.
- Neighbours differ in layout, scale and ground. If two could swap places unnoticed, change one.
- **The collection gets a real display.** Products, projects, dishes, people: this is where the content is strongest and where most pages give up and use three cards. Choose from [special.md](special.md).
- **When each thing gets a screen of its own, give it its own world too:** its own light and ground colour, its name as wide as the screen, the thing large enough to cross it. The same small thing beside the same column of text, six times on one background, is a list with a lot of scrolling. Let at least one of them break the pattern.
- **Let people do something** in the middle of the page that shows what the words say: put a plant in the room, sew up the tear, set the wind.
- More than one strong moment is fine, even good: a strong opening, a surprise in the middle, a last screen worth reaching.
- Price, order, hours, contact are findable in seconds and work fully: a basket that counts, a form that answers.
- The phone version is composed, not squeezed: which moments stay, how they work with a thumb, what can go.

## 5. Build the strongest part first

Build the main moment alone, at full size, before anything around it, until you like looking at it. It sets the level. Use it in the MCP browser with the mouse, the wheel and the keys: a screenshot doesn't tell you how it answers.

Start from a running piece when one fits (`take.mjs`), then change it until it belongs here: its material, speed, light, the way it answers the hand. Combine pieces. Or write your own; the pieces are a floor, not a menu you must order from.

Then build the rest **to the same level**. In an existing project use its stack and conventions. In an empty folder plain HTML, CSS and modules are fine, or `scripts/start.mjs`.

## 6. The second pass, close up

Go through the page at 100 % zoom, section by section, and add what a person who cares would add:

- **Type:** a face with character that suits the subject, a real jump between largest and body, tight large lines, numbers that align, no lonely last word.
- **Space:** one scale; close things that belong together, open space where the eye should stop. Optical alignment, not just equal numbers.
- **Colour and light:** shadows in the colour of the ground, one light direction, pictures that share a world with the page.
- **Every control:** hover, press, focus, busy, done, empty, wrong. The button that adds to the basket should feel good to press.
- **Motion with weight:** things start and stop like what they are made of, parts overlap instead of queueing, something answers the pointer or thumb. [How to score it](techniques/choreography.md).
- **Small surprises:** the menu, the empty basket, the 404, the footer, the text selection, the page title.

## 7. Compare and fix, at least three rounds

Follow [bar.md](bar.md): whole scroll on one sheet, next to the best of its kind, name the biggest gap, fix that one, look again. Don't stop at "nothing is broken". Stop when you can't find a gap a stranger would notice.

## 8. Make sure it works

- `verify.mjs audit` has no "broken" lines, and every "generic" line is fixed or deliberate.
- `verify.mjs shoot`: phone, phone on its side, desktop, 320 px, zoom, dark, reduced motion. Nothing overflows, nothing is unreadable.
- Do each task from step 1 yourself in the MCP browser, start to end: at 390 × 844 (`browser_resize`), then once with the keyboard alone. Send the form empty and with a wrong value too. Then read `browser_console_messages`.
- It is quick: pictures compressed, heavy scenes start after the first paint and stop off screen; a phone gets a lighter page. iPhones close pages that use too much memory ([limits](mobile/mobile-web.md#memory-the-page-ios-closes)).
- Title, description, share picture, icon.

Then tell them what you made, how to open it, what is invented or missing, what you checked, and anything you could not check.
