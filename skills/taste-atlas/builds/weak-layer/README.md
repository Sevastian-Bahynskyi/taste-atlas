# Weak Layer

The website of an invented avalanche school. The page is a cut through two metres of snow. You read your way down, and one line in it does not hold.

Open `index.html` over HTTP. There is no build step and no library.

## Brief
A school that sells courses, dates and a booking. Nobody buried, no thrill, no score. Facts only from named avalanche services. The page says plainly that a web page teaches nobody to judge a slope.

## Idea
Every section is a real layer of one winter, about life size. Scrolling puts you on top of it. Then the camera steps back, the level page turns out to be a slope of 34 degrees, and everything you read slides away on 3 mm of frost. The page asks: did you see it? You scroll back, and it is there, with its label, where it always was.

The second half has its own question: how do you find out before? You do the column test with your own taps, in three pits on one slope, and get three different answers.

## Near pages found
- "Snow Fall" (New York Times, 2012) and "How Snow Becomes Deadly" (New York Times, 2025): snow layers explained beside the text.
- Interactive models of a snow slab, such as the one on glassbox.how.
- None where the page itself is the snowpack, and lets go.

## Ideas dropped
- Blocks that fall towards the visitor: a threat, and so a thrill.
- A page that is tilted all the time: the layers could not be read.
- A camera that moves by itself: the scroll belongs to the visitor.
- A score for the test: a real test has no winner.

## Storyboard
1. First screen: the whole pit in one look, on its true slope, the name carved into the slab. The grey line is in plain sight.
2. Dive to the surface. The slope turns level and stars of new snow grow to life size.
3. Down through new snow, wind slab, a crust from one day of rain, settled snow. On a wide screen you pass the first letter of the name, cut 15 cm deep, at life size.
4. The frost, 3 mm, labelled like everything else. Most people read past it.
5. The camera steps back and turns. "Now you are standing on it."
6. A crack runs, half a second of nothing, the slab breaks into blocks that travel and turn under a clear sky. Then the powder comes, hangs and settles. Quiet.
7. "Did you see it?" It stands for about one screen of scrolling. Scroll back and the slab returns. The label now says "Here it is".
8. Cloud, then the pit: a column, a shovel, up to thirty taps, three pits.
9. Old snow carries the courses, drawn as a snow profile. The booking slip lies beside it.
10. Depth hoar: what this page cannot do, and the sources. Then grass.
11. Out again to the first picture. Put your finger on the line.

## How it is made
- `js/winter.js` holds the winter in centimetres. The drawing, the ruler, the test and the last screen read the same numbers.
- `make/grain.py` computes the grain of every layer. `make/slide.mjs` is a small solver for falling blocks; it runs once and writes the paths to `img/slide.bin`. The page plays them, so the slide can run backwards.
- `js/shaders.js`: one material for all snow. Each point knows its depth, so a block that breaks off shows the right layers on every side.
- `js/shapes.js` cuts the blocks, `js/slope.js` gives the picture for any second of the slide, `js/snow.js` draws with plain WebGL 2.
- `js/column.js` is the test, `js/camera.js` the way between two views, `js/booking.js` the slip.
- `js/main.js` asks the page where it is and points the camera there. It never holds the scroll. The slide starts at a point of the page and runs in its own time; if you scroll faster, it keeps up, so nobody passes it unseen.
- The letter at life size is an outline with side walls worked out for each dot in the shader (`inside`). The powder is two banks of noise at half size (`cloudFrag`).
- If the words need more room, one centimetre gets longer. The layers keep their proportions.

## Mistakes on the way
- The first blocks slid like a train. Finer cuts, less friction further down and small jumps on the bed made it snow.
- The breaks showed before the crack ran. Now a whole skin covers the slab and is taken away behind the crack.
- The first crust looked like ball bearings. Real grains melt into each other.
- The menu lay over the words. Now it comes only when you scroll up.
- The slide ran on time alone. At a normal scroll people were past it before the question came. Now the scroll pulls it along.
- The letter cuts lay under the words on wide screens. Now words left, letter right.
- The last screen covered the line you are asked to touch. Less text, higher picture.

## When things are missing
- Reduced motion: the slide is a cut between two states, with the same words.
- No WebGL or no scripts: every layer has its grain as a background, two still pictures show the slope, and the test is told in words.
- Very large text: words on the pictures get a dark ground.
- Nothing is drawn while nothing moves. A hidden page gives its graphics memory back after 20 seconds. A slow machine gets fewer dots.

## What to take
- The product's own structure as the page's structure, at true scale.
- Bake a simulation and play it by time: it looks physical, costs little and can be rewound.
- Tell the truth in plain sight, let the visitor miss it, then let them go back.

## Still weak
- It was tried in a software browser only. Speed and touch on a real phone are not measured.
- On iPhone the snow may trail the words by a frame while scrolling fast.
- Just below 900 px wide there is no letter beside the words, only the wall.
- After the question the powder fills the whole picture for about a third of a screen.
- There is no hand on the shovel.

Font: Encode Sans, cut to the letters needed and renamed, under the licence in `fonts/OFL.txt`. Sources for the facts are on the page.
