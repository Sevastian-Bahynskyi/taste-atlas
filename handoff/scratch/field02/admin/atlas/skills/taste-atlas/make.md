# Make a page

Check the [Playwright MCP](SKILL.md#before-a-web-job-the-playwright-mcp) first. Work in order.

## 1. Know the thing

Find details a competitor couldn't claim: materials, numbers, places, insiders' words, what happens at a particular hour. Use the project and real sources. Mark missing facts. Invent customers, reviews or numbers only for a fictional business.

Who comes here? Write down their tasks, from finding the price to placing an order, and the questions [this type of page](sites/page-types.md) has to answer.

## 2. Find the picture that makes people want it

Sketch the answer another agent would give. Name the likely picture, layout, motifs and first action. Keep it as a rival to beat.

For an open brief, try two or three ways of seeing the subject. Start one from a detail in the work itself. Look outside its industry for another. What could a visitor discover here that a still picture could never show?

Write a short brief for each. What part of this business shapes the type, colour and pictures? Describe the opening composition, what someone does, what changes as they do it and the moment it lands. Which part needs the most convincing art? Try that part early. Change medium if it looks cheap.

Compare the ideas side by side before polishing. Cover the names. If two tell the same story in the same pictures, keep the stronger. If both resemble your predicted answer, change what the visitor explores and how they see it, then sketch again. Changing the palette or swapping a click for a drag barely changes the experience.

Try the strongest moment at real size on a phone. Can a newcomer discover it without coaching? Would they want to do it again? A quiet site can surprise through what it reveals. Respect requests for stillness. Check [familiar defaults](slop.md) and find [working pieces](special.md) when useful.

### Let them choose by trying

| The request | Do this |
|---|---|
| leaves the look open | Show two or three directions. Stop for one answer. |
| says how it should look or work | Build that and invent where it leaves room. Record their words with `--directed`. |
| hands you the decision | Pick, record their words with `--delegated`, go on. |

Build one deciding moment of each at the quality you mean to deliver, for desktop and phone: real type, a finished picture, one action with a visible result. Make it smaller before you make it rougher. Each has its own composition. Share code and assets where they leave the directions distinct.

Show them with [`choose.mjs`](scripts/README.md#directions-to-choose-from). Say which you would take and why, then stop. A press or a reply is an answer. Silence is not. They may take one, join two or ask for others. Keep what they liked and what they ruled out. Ask again only if the answer changes something they saw. The rest is yours.

## 3. Get the pictures

Every section needs a good one. Crop existing material with intent and grade it to one light. Make what is missing.

- [Model and light the object](techniques/scenes.md) in three.js or photograph it in the [Blender studio](techniques/assets.md#a-model-of-your-own). Bake the light if you can.
- [Draw it in SVG](techniques/svg.md) if that suits it. Keep one consistent world. Check [sizes and licences](techniques/assets.md).
- Study the main object at full size. Give it company for scale. If you wouldn't buy it, keep working.

## 4. Lay out the whole page

Write one line per section: its purpose, what draws the eye and what changes from the previous view.

- What would someone miss if this section were gone?
- Give the collection a display worth exploring. [Find a running piece](special.md) or let each item have its own light and setting.
- Let people try the claim: put the plant in the room, sew up the tear.
- Plan a surprise in the middle and a last screen worth reaching. Keep prices, hours, ordering and contact easy to find.
- Compose the phone version for a thumb.

## 5. Build the strongest part first

Start from the chosen sample's code; `choose.mjs` keeps a copy in `chosen/`. Without one, build the main moment alone at full size. Use it in the browser and adjust material, speed, light and response until you like it.

Bring the rest up to that level. Test one everyday control through action, feedback, undo and failure. Use the project's stack. In an empty folder start with HTML, CSS and modules or `scripts/start.mjs`.

## 6. The second pass, close up

Go section by section at full size through type, spacing and light. Look for awkward last words and loose groups. Try the controls while busy, empty, wrong and done. Give [movement](techniques/choreography.md) weight.

## 7. Compare and fix

Use [the bar](bar.md) for three rounds or more, with the chosen sample as one of the references. Fix the biggest difference each time.

## 8. Make sure it works

Do the tasks from step 1 on a phone and with the keyboard alone. Try empty and wrong values. Open what you send as the person who gets it. Read the console. Check the share picture, icon and [phone memory](mobile/mobile-web.md#memory-the-page-ios-closes).

Run the [gate](scripts/README.md#browser-verification). Look at the pictures, resolve the findings and check the report is still fresh. Give the address, what you made, anything invented or missing, what is still weak and what you could and couldn't check.
