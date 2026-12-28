# Low Water

An inn on a tidal island. The sea comes in over the page, and you can only book the hours when the road is dry. Open `index.html` over HTTP. No build step, no outside scripts, about 390 KB in all. `?hour=2026-12-26T14:20` opens at that hour, `?flat` draws without WebGL, `?plain` starts with the water off.

## Brief

A website for an inn that can be reached for a few hours twice a day. A guest has to understand that at once, see which crossings exist, and book a way over, a way back and a room. The water has to be the best on any web page, and nobody may be kept from the words by it.

Low Water, Varrow, the prices, the people and the sizes of the tide are invented. The page says so at its end and in the form. The one outside fact is that 30 cm of moving water can float a car, from [gov.uk](https://www.gov.uk/government/news/driving-complacency-74-of-drivers-would-risk-life-in-flood-water), linked where it is used.

## The idea

The page is the ground, seen from above. Mainland at the top, a pale road down through the flats, the island at the end. Every block of words lies at a height in metres, and the sea level is one number that depends on the hour. So the page has a real tide of its own.

That gives each section something only this place could say:

- **The way over.** "If you can read this, the road is dry" lies as high as the lowest stone. Both go under at the same minute.
- **If you are late.** The words are painted on the roof of the refuge hut, which never floods. Choose how late you are and watch the car beside you.
- **The kitchen.** Each dish lies as high as it grows, and the day's low water decides the menu.
- **Rooms.** The sea stands against the wall of the plan. Each room gives its distance from tonight's high water.
- **Booking.** You choose two crossings from a picture of four weeks of sea. The dates follow from that.
- **The telephone** is on the roof, the highest thing on the island.

## Pages that come near it

A search in December 2026 found three tidal inns with tide-aware booking: Saltstair (a stair seen from the side, the tide pulled up and down it), Withyreach (a React example with a tide model) and Marée (a concept). There is also a ready-made component that draws a tide in ASCII. In all of them the tide is a picture or a panel beside the page. None puts the page itself under water, and that is the part kept here.

## Dropped

- **A tide clock with a page under it.** Clear, and any harbour office could have it.
- **A side view with a rising line.** The line crosses all words at the same height and becomes a straight wipe.
- **Dark blue sea and white serif letters.** Every hotel by the sea. The ground is pinkish wet sand, the water bottle green, the hut and the buttons red lead paint.
- **Seaweed on the flats.** Three versions, each looked like a dead branch. The weed now grows only on the stones of the road.

## Storyboard

1. **First screen.** The sea is in and covers the name. It runs out by itself. LOW WATER is left dug into rippled sand, the letters still full.
2. **First touch.** You pull the strip of tide at the foot of the screen. The channels fill first, then the ripples, then the letters, and foam stays behind in a net.
3. **Going down.** The road crosses the flats beside the words. At the lowest stone stands the sentence that disappears with it.
4. **The big moment.** Two hours late. The road is gone, the yellow car turns and floats, and only the red roof with its words is left in a green sea.
5. **The quiet part.** Grass. The inn with its roof off, five rooms, a stove, a yard, water at one wall.
6. **The practical part.** Four weeks of sea in one picture. Pale strips are the crossings. Two taps and the price stands there.
7. **The confirmation.** The sea comes over the whole page, takes the inn's name out of the sand and leaves yours, with your car on the road at the hour you chose. One button closes the road behind you.
8. **Last screen.** The slate roof, two gulls, the number in white paint, and the note that all of this is invented.
9. **Phone.** The road runs down the right edge, changes sides at the hut and leads down the left. The strip of tide sits under the thumb.

## How the water works

`js/ground.js` measures the page and shapes a height map from it: a bank under each block, a road, gullies, creeks. `js/print.js` writes the page's own words into textures. The scene then works out, for every pixel, how deep the water is.

1. Waves are a small repeating patch, laid three times at different sizes and angles.
2. The light on the bottom is computed, not painted. A net of light rays is bent by the waves and drawn where it lands, once each for red, green and blue.
3. A finger or a mouse makes rings, with the wave equation on a small grid.
4. Foam is born where the edge moves, is carried along, and opens into a net as it ages.
5. The last pass bends the sand and the words, lets red light die first in deep water, and remembers for how many hours each height has been dry, so wet sand and pools dry in the right order.

The real words stay in the page as text you can select, search and hear. While the scene runs they are only see-through.

The tide (`js/tide.js`) is a sum of six real tidal waves with the real positions of moon and sun, so springs follow a full or new moon by a day or two. The sizes are made up. `node tide.test.mjs` checks what the copy promises: every day has at least one crossing, nine days in ten have two, the sea stays below the rooms.

## When the water would be in the way

- One button always says when the words on screen come dry, and goes there.
- Tabbing or jumping to something under water lets the sea out first.
- "No water" shows the same ground, dry, and is remembered.
- Without WebGL the ground is drawn dot by dot in 2D and words fade where it is deep.
- With reduced motion nothing moves by itself and the hour changes in one step.
- Without scripts every word, room and price is there. The table of crossings is not, and the page gives the number.
- With forced colours there is no picture at all.
- The scene lowers its own resolution when it is slow, draws nothing when no water is in view, and lets go of the graphics memory 20 seconds after the page is hidden.

## Mistakes worth knowing

- **Foam as a carpet.** It was born wherever water was shallow, so flat sand turned white. It now depends on the distance to the edge in pixels.
- **A road that opened too rarely.** With the lowest stone at 1.7 m the road stayed shut for four days at some neaps. The test found it, and the stone went up to 2 m.
- **Words lost on grass at night.** Contrast was 3.5 to 1. The grass is now cut short where words lie, and it is 5 to 1 or better.
- **Letters as pictures of water.** Drawn letters looked like stickers. Dug letters fill and drain because they are lower than the sand.
- **Two tides of the same day charged as fewer nights.** Leaving at four in the morning is still a night slept.

## Parts

`index.html` words and heights (`data-high`, `data-sand`, `data-road`). `css/low-water.css` layout. `js/main.js` ties it together. `tape.js` the hour, `booking.js` the form, `rooms.js` rooms and prices, `objects.js` hut, shells, inn and roof, `light.js` the sun, `water.js` and `shaders.js` the scene, `flat.js` the 2D version, `words.js` dates and times. `img/` holds two computed tiles, sand ripples and foam. Type: National Park, SIL Open Font License, in `fonts/`.

## Still weak

- It was built and tested on a machine without a graphics card, so the frame rate on real phones is not measured.
- The razor clams are the weakest drawing.
- At 200% text on a phone the strip of tide takes two fifths of the screen.
