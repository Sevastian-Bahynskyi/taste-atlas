# Nordschacht: a showpiece for a concert hall in a salt mine

Home, visit, booking and 404. Plain ES modules, no build. Serve the repository over HTTP and open `index.html`. New, not judged by the owner.

**Brief.** A 480-seat hall in a worked-out salt mine, 312 metres down, reached by the miners' lift. People must understand the place, feel it, choose a concert and book a lift time. **Level:** showpiece.

**Idea.** *The hall has no light of its own: every visitor carries a lamp down, and the wall of salt is as bright as the audience is large.*

One number carries it: 12 lifts of 40 people make 480 seats, so 24 × 20 = 480 blocks of salt. The same wall is hero, availability chart, seat plan, booking control and ending.

**Rejected.** A depth counter you scroll down (every mine and ocean site). A block of salt with the mine as holes in it (beautiful, explains nothing about the evening). The miners' brass tally board (a prop, not the hall). A lift ride you are forced to sit through (hostile). A page that lasts one 11.2 second note (clever, no booking).

## Decisions

| | Value | Why |
|---|---|---|
| Light | one point per lamp, in a 24 × 20 data texture behind baked salt | the picture is data: a booking changes it |
| Salt | milky white, honey, soft coral, thin parallel grey beds, square cleavage | an early version with red branching veins looked like raw meat at thumbnail size |
| Blue | only ever means *you*: your action, your lamp | rare natural blue salt is real, and it makes one rule |
| Type | Alike Angular (curves cut into facets) and Alegreya Sans | letters cleaved like the material |
| Sound | off by default; one note with the hall's own decay, made in Web Audio | the acoustics are why anyone comes |
| Physics | Sabine: 14,756 m³ empty rings 11.2 s; each coat adds 0.442 m²; full is 5.6 s | a half-empty night is an offer: "longest echo first" sorts the season |

## Storyboard as built (1440 × 900, about 18 screens)

| Beat | Screens | Job |
|---|---|---|
| The full wall and the name | 1.0 | what and where |
| Over the heads towards the stage | 1.5 | every light is a person |
| Two blocks, close | 1.3 | "this one could be yours"; after a booking they are, in blue |
| The shutter closes | 1.1 | the rest: nearly black |
| **One note crosses the hall as light** (peak) | 2.1 | you see an echo |
| Strike a block, fill the seats | 1.5 | play with the acoustics |
| Season, six evenings and a button for the rest | 1.7 | plain rows on pale salt: choose and book |
| **The lift**: press *Ride down*, 312 metres of rock pass behind the mesh for ninety seconds, the words light up as you go | 2.5 | you have been down there |
| 30 September 1994: forty miners sing once in the empty chamber | 2 | why there is a hall |
| Before you come | 1.3 | coat, small spaces, wheelchair, last lift |
| The lamps go up lift by lift, one stays | 1.6 | *Glück auf*: come back up |

Booking keeps the wall, its times and the answer in one window. The confirmation is the wall again: it fills, then your lamps come on in blue.

## Parts used

`techniques/recipes/scenes/_stage.js` for the renderer, kit CSS for reset, forms and layout, the storyboard format, the concept tests. New here: [`hall.js`](js/hall.js) and [`salt.glsl.js`](js/salt.glsl.js) (the room), [`season.js`](js/season.js) (dates, prices and the acoustics as plain functions), [`wall.js`](js/wall.js) (the same wall in 2D for lists and booking), [`ride.js`](js/ride.js) (ninety seconds down), [`sound.js`](js/sound.js).

Without WebGL, and with reduced motion, each beat is a rendered still from the same scene.

## Hard, and how it was solved

- **Salt looked like marble, then like meat.** Parallel beds instead of veins, square cleavage, and light that reaches near white in the thinnest places.
- **Words over a bright wall.** Captions leave before the wall fills the frame, or stand on a plate of salt.
- **Spectacle against booking.** The page cuts hard from dark to pale at the season: type, rows and one button. Then it goes dark again, because the first version had nothing to look at after the hall.
- **A perfect grid looked like glass bricks.** Courses of different height, staggered joints, chipped edges, and crystals you can see from close by.
- **A picture and its words.** Captions work with stills first; the live hall loads afterwards, so a failed 3D file costs nothing but movement.

## Honest weaknesses

Seen only in software rendering: smoothness on a real phone is unknown. three.js is a 690 KB file, loaded after the first picture. The hall, performers and prices are invented and the booking is a labelled demonstration.
