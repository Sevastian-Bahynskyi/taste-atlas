# Make a page

Work in order. Each step leaves something you can look at. Check the [browser](SKILL.md#before-a-web-job-the-playwright-mcp) first.

## 1. Know the thing

Find details a competitor couldn't claim: materials, numbers, places, insiders' words, what happens at a particular hour. Use the project and real sources. Mark missing facts. Invent customers, reviews or numbers only for a fictional business.

Who comes here, in what state of mind, to do what? [This type of page](sites/page-types.md) has questions it must answer.

## 2. Write the brief

Write [the brief](brief.md) before opening examples or an editor.

### Let them choose by trying

| The request | Do this |
|---|---|
| leaves the look open | Two or three briefs, two or three directions. Stop for one answer. |
| says how it should look or work | Build what they described. Record their words with `--directed`. |
| hands you the decision | Pick, record their words with `--delegated`, go on. |

Build the first look and the verb of each at the quality you mean to deliver, for desktop and phone. Make it smaller before you make it rougher. Two directions with the same verb are one direction. Share pictures, models and dull parts.

Show them with [`choose.mjs`](scripts/README.md#directions-to-choose-from). Say which you would take and why, then stop. A press or a reply is an answer. Silence is not. They may take one, join two or ask for others. Keep what they liked and what they ruled out. The rest is yours.

## 3. Get the pictures

The pictures decide most of it. Choose the medium you can do superbly for this subject, not the one that sounds impressive.

| Medium | When | How it gets good |
|---|---|---|
| **Photographs from an image model** | real things, food, rooms, people, animals, and your host can make them | One shoot: same lens, light and ground in every prompt, the ground in the section's exact colour so the thing stands in the page. Ask for the whole list at once. Name the odd true detail a stylist would add |
| **Their own photographs** | they have any | Crop hard, grade to one light, make one of them huge |
| **Flat illustration in SVG** | worlds, creatures, plants, weather, things in motion | Measured outlines, five to seven strong colours, four or more layers in depth, a second and third level of detail, light from one side ([how](techniques/svg.md)). Judge it 1400 px wide |
| **Printed matter** | posters, labels, books, tickets, old trades | Halftone, engraving, overprint and wood type, computed by a script into bitmaps |
| **Type as the picture** | names, words, sound, news | Letters cut, warped, stacked, built from the thing itself. One word, enormous |
| **3D** | the object is the point and turning it tells you something | [Real proportions, real materials, baked light](techniques/scenes.md), or the [Blender studio](techniques/assets.md#a-model-of-your-own). If it looks like a toy, it is out |

Make the main picture first, at full size, and look at it alone. Would somebody want it on their wall, or want the thing in it? If it still looks cheap after two tries, change the medium, not the details. Check [sizes and licences](techniques/assets.md).

## 4. Build the first look and the verb, alone

Build one screen with the real picture, type and action. Check the [three seconds](brief.md#4-three-seconds) on desktop and phone. Then film it.

```sh
node <skill>/scripts/verify.mjs film <url> --press "<css>" --out <folder>     # also --drag "<css>" --by 300,0 · --key ArrowRight · nothing = the arrival
```

- It answers within a tenth of a second, under the pointer or thumb.
- The eye has one place to follow. Let detail gather there. Keep words on quiet ground through the busiest frame, including on the narrower crop.
- The middle frame is as good as the two ends. Movement stops, can be interrupted, repeated and taken back.
- People see that they can: a control with the verb on it, and once, on arrival, a small move that shows it.
- Mouse, thumb and keyboard all do it. With reduced motion the two ends still appear.

Stay here until you would show it to someone. Everything after this only has to live up to it. More on [movement](techniques/choreography.md).

## 5. The rest of the page

Few screens, each one a picture. For every section write one line: what fills it, the one thing to read, what people can do. A section with no answer to the first goes.

- Vary scale and viewpoint. Keep a common edge for names, prices and actions so a visitor can scan even the richest scene.
- Let people try the claim: put the plant in the room, sew up the tear.
- Few words, the way a person who works there talks. Prices, hours and contact as easy to find as on a plain page.
- The surprise further down and the last screen come from the brief, and get the same care as the first.
- The phone is its own composition.

Look for help with making by what it does: `find.mjs hold to clear`, [running pieces](special.md), `scripts/start.mjs` for an empty project. A piece you take has to end up looking as if it grew here.

## 6. The small parts

Go through [the small parts](small-parts.md), one by one, with the list in `brief.md`. This is the step that gets skipped when time runs short, and people notice first. Keep a quarter of the time for it.

## 7. Compare and fix

Use [the bar](bar.md) for three rounds or more. Read `brief.md` again before each round: the page has to keep every promise in it. Fix the biggest gap each time.

## 8. Make sure it works

Tick off every line under Must. Do the tasks on a phone and with the keyboard alone. Try empty and wrong values. Open what you send as the person who gets it. Read the console. Check the share picture, icon and [phone memory](mobile/mobile-web.md#memory-the-page-ios-closes).

Run the [gate](scripts/README.md#browser-verification). Look at the pictures, resolve the findings and check the report is still fresh. Give the address, the line with the verb, anything invented or missing, what is still weak and what you could and couldn't check.
