# Havelod: an app and its one-page site

New, not judged by the owner. Site: `index.html`. App source: [native/apps/havelod](../../native/apps/havelod/README.md).

**Brief.** The app a shared allotment garden uses to decide who waters, what is ripe and what is free to take. A neighbour of 71 and a father of two use it standing in wet grass with one hand. The site must make one member send the link to the others.

**The idea in one sentence.** The page is the same garden as the app that runs in it: what you water here gets wet on Aase's phone, the evening goes on as you walk south, and at the gate your message already says what you did.

**The four questions of the catalogue.** It waters, picks, takes and lights. With another subject the soil, the turns and the table mean nothing. The first press pours. The last screen lights a lantern for every neighbour you name.

**Ideas dropped.** Seed packets as cards (a list with pictures, no place). A chat with the garden (typing with wet hands). Scrolling waters the page (the visitor does nothing). Flat vector plants, as in the first version (stamped copies, a can nobody recognised). Hanging an evening by dragging the can (hard to find, hard with a keyboard).

**Looked for before building.** Templates with a "care lab" where one plant is watered, a cactus that reacts, a zen garden app. No page found where the garden on the page and the garden in the running app are the same data.

## Storyboard: one walk, north to south, 19:20 to 22:00

1. **First screen, 19:20.** Low sun. Glasshouse, courgettes, carrots, tap, blue barrel, boots. The headline "Who waters tonight?" lies on the lawn with dahlias growing over it. The soil is pale and cracked, the leaves hang. After a second the red can pours once on the courgettes: soaked patches spread, the leaves come up. Then it is set down on the grass.
2. **First touch.** Press a bed, or drag the can. The top bar counts the dry beds down.
3. **Quiet part, 20:00.** The shed wall. Seven evenings, seven hooks, a can on each that is taken. Press a can and the evening is free, press an empty hook and it is yours. Saturday is the blue can: rain does it.
4. **Big moment, 20:25.** The other beds between two running phones. Water on the ground and both phones turn wet; water on Emre's phone and the ground turns wet.
5. **Ripe, 20:50.** Tonight's harvest on a pink cloth, counted from the same beds. Four days to choose from: come too late and the courgettes are marrows.
6. **Table, 21:20.** The three things that lie on the table in the app, same numbers, same last day. Take one, and it is gone from the phones too.
7. **Practical part, dusk.** What the others will ask, with whole phone screens.
8. **Last screen, 22:00.** The gate. Name your neighbours and a jam jar lights for each. The message is written and says what you did. Send, copy, e-mail, or a sheet for the shed door. "See you at the tap."

**On a phone.** The same walk with its own upright pictures: hedge, words, one bed and the can fit the first screen. The wall hangs in three rows. Only Emre's phone runs; a strip above it says what Aase sees.

## Files

- `index.html` the words; everything can be read without scripts. `css/site.css` type, the walk, can and beds; `css/places.css` one block per place; `css/paper.css` the sheet for the shed door.
- `js/garden.js` the garden's state. The page is a third phone in the room: same events, same rules (`js/model.js` is the app's own `model.ts` and `seed.ts`, bundled), swapped over a `BroadcastChannel`. So the numbers cannot disagree.
- `js/soil.js` the stain in the soil, `js/can.js` the can and its water, `js/first.js` the two places with beds, then one module per place: `wall`, `phones`, `cloth`, `table`, `gate`. `js/walk.js` starts them and keeps the hour. `js/qr.js` draws the code.
- `app/` is written by `native/apps/havelod/export-web.mjs`, and so is `js/model.js`. `pictures/` is written by `making/cut.py`.

## How the pictures are made

The garden is modelled in Python (`making/`, needs `pip install bpy pillow scipy`) and rendered with Blender's Cycles from one camera, 38 degrees off straight above, so page and app are the same place. `clay.py` holds the mesh kit and materials, `plants.py` and `things.py` grow every plant and object from numbers with their own chance, so no two leaves are the same. `scenes.py` puts them in a place at an hour.

1. `python scenes.py <place> <state> <width> <samples> <folder>`, for example `glass dry 1640 13 out`. One picture takes one to four minutes on four cores. Beds have the states `dry`, `w0` (wet soil, plants still thirsty) and `w1` to `w3` (they come up).
2. `python sprites.py things|can <pixels> <samples> <folder>` for food, faces and the can in nine steps from standing to pouring.
3. `python cut.py <folder> site` and `python cut.py <folder> app` write the webp files.
4. `python paper.py <folder>` cuts the can and the harvest as a woodcut for the shed door. `making/share.mjs` takes the share picture from the page itself, while the can pours.

A map unit is a centimetre in every file: `--x --y` on a thing in the page are its place in the garden, and `.plot` turns them into percentages of the picture.

To make another walk like this: write down the hours first, give each place one thing to do that changes the same state, render each place with lawn on all sides, and let every place start before the one above it ends (`--blend`).
