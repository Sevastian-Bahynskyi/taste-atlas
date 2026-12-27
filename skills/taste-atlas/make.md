# Make a page

Check the [Playwright MCP](SKILL.md#before-a-web-job-the-playwright-mcp) first. Work in order. Keep short notes so you can test the result against the request.

## 1. Know the thing

Find details a competitor couldn't claim. Look for materials, numbers, places, words insiders use and what happens at a particular hour. Use the project, the existing site and real sources. Mark missing facts. Invent customers, reviews or numbers only for a fictional business.

Who comes here? Write down their tasks, from finding the price to placing an order. [Page types](sites/page-types.md) gives the questions each kind of page has to answer.

List the pictures the subject offers, including the inside of the thing, its ingredients, its setting and the hands using it.

## 2. Find the picture that makes people want it

What does a stranger see in the first two seconds? Food should look good enough to eat. A place should make you want to stand there.

Sketch three openings that differ in what they show and how you would build them. For each, say what fills the screen, what moves, what happens on scroll and how it ends. Choose in this order.

1. Do I want the thing?
2. What would I write to a friend when I sent them this page?
3. Put a competitor's name on it. Does it still work?
4. How will I make every picture look good?
5. Does the idea reach the rest of the page?

**Your first idea is everybody's first idea.** Three agents separately designed a kite shop. All chose a wind slider on a beach, giant cloth letters, one screen per kite, a comparison at scale, an order written as a letter and an ending at dusk. The winner took that idea further in every picture.

Keep the strongest ideas that help each other. Find the style in the subject's material, light, printed things and colours. Watch for [familiar defaults](slop.md).

## 3. Get the pictures

Plan for good pictures all the way down. Crop existing material with intent and grade it to one light. Make what is missing.

- [Model and light the object](techniques/scenes.md) in three.js or photograph it in the [Blender studio](techniques/assets.md#a-model-of-your-own). Bake the light if you can.
- [Draw it in SVG](techniques/svg.md) if that suits it. An image tool can help. Keep one consistent world. Check [sizes and licences](techniques/assets.md).
- Study the main object at full size. Check its proportions, edges, seams, label and wear. Give it company for scale. If you wouldn't buy it, keep working.

## 4. Lay out the whole page

Write one line per section covering its purpose, what draws the eye, the layout and what moves.

- What would someone miss if this section were gone? Could two neighbours swap places unnoticed?
- Give the collection a display worth exploring. [Find a running piece](special.md). When an item gets a screen of its own, see what its own light, setting and scale can do.
- Let people try the claim. Put a plant in the room, sew up the tear or set the wind.
- Plan a surprise in the middle and a last screen worth reaching. Keep prices, hours, ordering and contact easy to find.
- Compose the phone version. Decide what stays and how it works under a thumb.

## 5. Build the strongest part first

Build the main moment alone at full size. Use it in the MCP browser. Adjust the material, speed, light and response to the hand until you like it. Adapt a running piece with `take.mjs`, combine several or write your own.

Bring the rest up to that level. Use the project's stack and conventions. In an empty folder start with HTML, CSS and modules or `scripts/start.mjs`.

## 6. The second pass, close up

At full size, go section by section. Follow the eye through the type, spacing and light. Look for awkward last words and groups that read as separate things. Try the controls while busy, empty, wrong and done. Give [movement](techniques/choreography.md) weight and a response to the pointer or thumb. Look for small pleasures in the menu, empty basket, selection and footer.

## 7. Compare and fix

Use [the bar](bar.md) for three rounds or more. Fix the biggest difference each time.

## 8. Make sure it works

Do the tasks from step 1 on a phone and with the keyboard alone. Try empty and wrong values. Read the console. Check the share picture, icon and [phone memory](mobile/mobile-web.md#memory-the-page-ios-closes).

Run the [gate](scripts/README.md#browser-verification). Look at the pictures and resolve the findings. Check the report is still fresh before you say finished. Give the address, what you made, anything invented or missing and what you could and couldn't check.
