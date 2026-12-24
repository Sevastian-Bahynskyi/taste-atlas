# Choreography: how the pieces move together

One page is one performance. This is how to plan it, time it and check it. What happens on each screen comes from the [storyboard](../sites/storyboard.md); small controls are in the [kit](../kit/README.md) and [checks](../checks.md#motion-10-tips-dzianis-kravchu-emils-skill-says-the-same-in-depth); things to move are in [SVG](svg.md), [scenes](scenes.md) and [the library](../library/README.md).

**See it:** [`recipes/personalities.html`](recipes/personalities.html) plays the same first screen seven ways with its timing sheet. The numbers live in [`recipes/personalities.js`](recipes/personalities.js) and nowhere else.

## 1. Choose one personality for the whole site

| | Says | s / m / l ms | Curve | Stagger | Overlap | Comes from | At rest |
|---|---|---|---|---|---|---|---|
| **Exact** | nothing is wasted | 160 / 240 / 420 | `cubic-bezier(.2, 0, 0, 1)` | 24 | 60 % | 2.5 % away, fade | still |
| **Weighty** | built to last | 520 / 820 / 1400 | `cubic-bezier(.62, -.04, .1, 1)` | 95 | 42 % | 14 %, out of a slot, no fade | still |
| **Springy** | go on, touch it | 420 / 640 / 900 | spring, 9 % over (`SPRING`) | 48 | 62 % | 10 %, scale 0.55, turned 9° | a nod every 2.6 s |
| **Drifting** | there is time | 1100 / 1700 / 2800 | `cubic-bezier(.33, 0, .2, 1)` | 190 | 74 % | 5 %, slow fade | drifts, 11 s |
| **Staccato** | now, now, now | 80 / 140 / 260 | `cubic-bezier(.1, .9, .2, 1)` | 85, then hold 110 | 0 | a cut, scale 1.42 to 1 | still |
| **Filmic** | look at this, only this | 900 / 1500 / 2600 | `cubic-bezier(.6, .02, .18, 1)` | 130 | 30 % | focus pull, scale 1.12 | creeps in, 9 s |
| **Handmade** | somebody made this | 420 / 580 / 1000 | 12 pictures a second, each 0.5 to 2° off | 83 | 40 % | 12 %, no fade | boils, 750 ms |

s = a line or an icon, m = a card or a word, l = something that crosses the screen. The same score takes 0.9 s in Exact, 2 s in Springy and Staccato, 4 s in Weighty and 8.6 s in Filmic, so Filmic is for one chapter, not for a shop. Products people use daily: Exact. Mixing two is allowed once: the signature may be Weighty while the interface stays Exact.

## 2. The six rules

1. **One soloist.** At any moment one thing moves far; everything else moves under a third of that or waits. If two compete, delay one until the other is 60 % done.
2. **Overlap, don't queue.** The next beat starts inside the last one. Zero overlap reads as a slide show; everything at once reads as a page load.
3. **Duration follows distance and mass.** `ms = 180 + 28 · √px`, times the personality's m / 240. A 16 px nudge is about 290, a 600 px crossing about 870. Big things start slower, small things follow them.
4. **Leave faster than you arrive:** exits take 40 to 80 % of the entrance (`exit`), accelerate, and go the way the next thing comes from.
5. **Offset by meaning.** Stagger in reading order or outward from the touched thing. Cap the whole group at 400 ms: `stagger = min(m.stagger, 400 / count)`.
6. **Move `transform`, `opacity`, `clip-path`.** Animated blur only on one still element, under 1 s.

Curves by job: arriving = ease-out, leaving = ease-in, moving from A to B on screen = ease-in-out, tied to a finger or the scroll = **linear, always** (ease the picture inside the scene, not the link to the scroll), endless = linear or sine. Arcs beat straight lines: give x and y different curves or lift the middle by 10 % of the distance.

## 3. One clock or many?

| | One master timeline | Local triggers |
|---|---|---|
| Use for | the opening, a pinned chapter, a page transition | reveals, hovers, ordinary sections |
| Because | order and overlap are the content | each must work alone, in any order |
| Built with | GSAP timeline, or a `seek(p)` recipe | CSS `view()`, IntersectionObserver, `:hover` |
| Fails when | one trigger can arrive late | they drift apart and all fire together after a fast scroll |

A pinned chapter has one number, `p` from 0 to 1. Cut it into overlapping windows with `span(p, a, b)`; leave 8 to 10 % still at both ends, so the state is readable when a flick stops there. Allow 60 to 100vh a state. Never let time and scroll drive the same property.

```js
// GSAP 3.13: pinned chapter. Scene and copy read the same p, so they can't drift apart.
const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".chapter", start: "top top", end: "+=300%", pin: true, scrub: 0.4 } });
tl.to({}, { duration: 1, onUpdate() { scene.seek(this.progress(), { now: true }); } }, 0)
  .fromTo(".line-1", { yPercent: 110 }, { yPercent: 0, duration: 0.12, ease: "power3.out" }, 0.08)
  .to(".line-1", { yPercent: -110, duration: 0.08, ease: "power2.in" }, 0.36)
  .fromTo(".line-2", { yPercent: 110 }, { yPercent: 0, duration: 0.12, ease: "power3.out" }, 0.4);   // leaves room: never two lines at once
```

```css
/* No script: a local reveal that ends early and never hides text where it is unsupported */
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .rise { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% entry 70%; }
  @keyframes rise { from { transform: translateY(8vh); clip-path: inset(0 0 100% 0); } }
} }
```

```js
// Web Animations: a score you can scrub, pause and photograph
const anims = score(m, beats).rows.flatMap((r) => r.els.map((el, i) => el.animate(m.enter("up", i, r.each), { duration: r.each, delay: r.start + i * m.stagger, easing: m.fps ? "linear" : m.ease, fill: "both" })));
const seek = (ms) => anims.forEach((a) => { a.pause(); a.currentTime = ms; });
```

## 4. Hand things over

The best transitions have **no cut, because something stays**. Pick the object that survives (the dot, the photo, the ticket, the camera) and let it arrive in the next scene as something else. In the score above the sun becomes the ticket's stamp.

- **Load to hero:** the loader is the first pose of the hero, not a curtain. Under 1 s real loading: show none. The mark draws ([mark-assembly](recipes/svg/mark-assembly.js)), flies to the header in 500 to 700 ms, and the hero starts when the flight is 40 % done. Show once a session. The headline is in the HTML and visible if the script fails.
- **Scene to scene on scroll:** the last 15 % of A and the first 15 % of B share the object's position, size and colour. Check by putting those two frames side by side.
- **Page to page:** `view-transition-name` on the one thing that travels, the rest cross-fades in 200 ms. Total under 600 ms; it must be interruptible, and Back must play it in reverse. The kit has it ([transitions.js](../kit/js/transitions.js)).
- **Any A to B:** measure both boxes at rest, before any animation holds a first frame, then animate `translate` and `scale` between them.

```js
const a = sun.getBoundingClientRect(), b = slot.getBoundingClientRect(), dx = b.x + b.width / 2 - a.x - a.width / 2, dy = b.y + b.height / 2 - a.y - a.height / 2, k = b.width / a.width;
sun.animate([{ translate: "0 0", scale: 1 }, { translate: `${dx * .5}px ${dy * .42 - a.height * .12}px`, scale: 1 + (k - 1) * .45, offset: .5 }, { translate: `${dx}px ${dy}px`, scale: k }], { duration: m.dur.l, easing: m.ease, fill: "forwards" });
```

## 5. Velocity, idle life, sound

- **Velocity is the reader's own energy.** Map scroll speed to one property, clamp it, and let it settle when they stop: `v = clamp(px per ms / 3)`, skew up to 4°, stretch up to 6 %, spacing up to 12 %; follow with a 90 ms time constant, release over 300 to 500 ms. A released drag keeps its speed: distance = speed × 325 ms, then snaps.
- **Idle life** starts only when the story has ended, on one or two things, at under 2 % of their size, with periods that don't divide each other (7.3 s and 11 s). Off screen it stops. It never sits next to text being read, never blinks, and is never a status dot.
- **Sound** is off until asked ([sound.js](../kit/js/sound.js)). It lands on the *contact*, not the start: the stamp touching, the lid closing. 20 to 80 ms, quiet, at most one per action. Exact ticks, Weighty thuds, Springy pops, Handmade rustles, Drifting has none.
- **Reduced motion:** play the last frame of each beat, keep colour and opacity changes under 200 ms, keep every control. Design it as a still, don't just switch things off.

## 6. Write the sheet before the code

| Beat | Actor | From → to | Start | ms | Curve | Hands over to |
|---|---|---|---|---|---|---|
| 1 | sun | below → top right | 0 | 1400 | weighty | becomes the stamp (5) |
| 2 | headline, 2 words | slot → place | 812 | 820 + 95 | weighty | stays |
| 5 | sun | top right → ticket | 2330 | 1400 | weighty | the end pose |

If a row has no reason in the last column or no job in the storyboard, delete it. A first screen needs 4 to 7 rows. The page needs one row in ten that anybody would tell a friend about.

## 7. Review with frame strips

```sh
node scripts/verify.mjs strip page.html --sel .hero --do play --times 0,120,240,400,600,900,1400
node scripts/verify.mjs strip page.html --sel .chapter --do scroll
node scripts/verify.mjs story page.html          # the whole scroll as one sheet
```

Read a strip like a comic:

1. **Every frame a picture.** Is any frame half-empty, overlapping or unreadable for more than 200 ms? That is what a slow reader sees.
2. **Follow the soloist** with a finger. Does it stop, jump, or hand over?
3. **Spacing:** are the steps uneven (eased) or equal (dead)? Is there a hold?
4. **Neighbours:** two frames that look alike in a pinned chapter mean it is too long. Two that share nothing mean a cut: was it meant?
5. **Backwards:** scroll up through it. Everything reverses or was never tied to the scroll.
6. **Interrupt it:** click, resize and scroll halfway. It must end in a right state.
7. **Rest:** a second after the last beat, animation frames are 0 unless the idle row says otherwise (`verify.mjs perf`).

Then watch it at full speed twice, once at 0.25× in the Animations panel, and cut the slowest thing by a third.
