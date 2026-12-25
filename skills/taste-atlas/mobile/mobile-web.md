# Websites on phones

A phone page is its own composition: one column, one hand, an unreliable screen height and a browser that already owns the edges. Design 390 × 844 first, then widen. Six finished patterns to open, copy and learn from: [web-patterns/](web-patterns/index.html). Support figures: MDN compat data 8.1.14, 17 Dec 2026. iOS = every browser on iPhone.

## What award-level sites do on a phone

Loaded at 390 × 844 with touch and an iPhone user agent on 24 Dec 2026, software GPU, no real device.

| Site | Observed |
|---|---|
| https://landonorris.com | Ordinary 10,000 px document with Lenis. The desktop hover on the portrait becomes "tap to lock" in the bottom right corner. Full-screen canvases at 2×. Shop and menu are the only fixed items |
| https://lusion.co | Scrolling is replaced: `overflow: hidden` and `touch-action: none` on a one-screen document. Canvas at 1.5× on a 2× screen. Headline 78 px, about a fifth of the width. Zoom is blocked |
| https://oryzo.ai | Real scroll, 61 screens long, one object staying centred while the words around it change. Canvases at 1.5×. The changing words are set up to 100 px |
| https://phantom.land | The draggable wall stays a wall: columns run off both edges so it is obvious you can drag. Filter stays at the top; the view and sound switches float at the two edges, two thirds down |
| https://immersive-g.com | Replaced scrolling, 22 MB on first load. Secondary actions live in the two bottom corners |
| https://monopo.london | One fixed shader behind an ordinary scrolling list; the 49 px headline steps in and out per line |
| https://www.apple.com/iphone/ | No canvas. Sideways snap carousels with the next card showing, and one play and pause pill at the bottom. Safe areas used 96 times in its CSS |
| https://linear.app | No canvas. The headline is only 24 to 38 px; the product picture carries the page and is cropped, not shrunk |

**Inferred:** they keep one spectacle and cut its resolution, turn hover into tap or into nothing, move secondary actions to the bottom corners, crop pictures instead of scaling them, and keep one line of type very large. **Do not copy** replaced scrolling or `user-scalable=no`: the first breaks find, back and address-bar hiding, the second breaks zoom.

## Height, bars and safe areas

| Want | Use |
|---|---|
| First screen, covers, pinned sections | `100svh`: always fits, never resizes while scrolling |
| An app-like shell or a menu that must reach the bottom | `position: fixed; inset: 0`, or `100dvh` if nothing inside re-lays out |
| Background that must never show a gap | `100lvh` |
| Never | `100vh`, or `innerHeight` set on every resize: the address bar fires resize while the finger is down |

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, then pad content with `max(16px, env(safe-area-inset-bottom))`. The `env()` values are 0 without `viewport-fit=cover`.
- **iOS 26 and later:** `theme-color` is ignored except in installed apps. Safari tints its bars from `html` and `body` background or from a full-width fixed bar touching the edge, so set a background on `html` always, and per section if the page changes colour (https://1ar.io/updates/safari-26-liquid-glass-web/). `bottom: 0` ends above the floating toolbar by design (https://bugs.webkit.org/show_bug.cgi?id=297779).
- Hide a closed overlay with `display: none`, not opacity: Safari 27 keeps its tint (same test page).
- A resize where only the height changed is the address bar. Compare widths before rebuilding a canvas or a timeline (GSAP: `ScrollTrigger.config({ ignoreMobileResize: true })`).

## Thumb, actions, sheets

- The main action sits in the bottom third; destructive ones do not. Targets 44 px, 8 px apart, and nothing small within 20 px of the left and right edges: that strip belongs to the back swipe.
- One sticky action, shown after the hero's own button has scrolled away. Put a fade of the page colour under it, not a bare pill over text. Bottom tabs only for sites people use like an app.
- Menus: a full screen of large links ([web navigation](../elements/navigation-web.md)) or a sheet. Never a desktop drawer.
- **Sheets:** let the browser drag. A transparent scroller with snap points, whose content is the sheet, gives you throw, catch and scroll hand-over for free: [detent-sheet](web-patterns/detent-sheet/pattern.js). Move focus in and back, close on Escape and on Back, keep a visible close button.

```css
.scroller { position:absolute; inset:0; overflow-y:scroll; scroll-snap-type:y mandatory; overscroll-behavior:contain; pointer-events:none }
.stop     { position:absolute; width:1px; height:1px; scroll-snap-align:start }   /* one per detent, at its height; needs a size */
.sheet    { pointer-events:auto; scroll-snap-align:start; min-height:100cqh }
```

## Scroll and gestures

- Use the browser's scroll. Smooth-scroll libraries should leave touch alone (Lenis does by default: `syncTouch: false`).
- **Pinned sections:** `position: sticky` in a tall parent, stage height `100svh`, at most two or three screens of travel, progress from `getBoundingClientRect()`. Sticky survives the address bar; `position: fixed` swaps jump. On phones shorten desktop scenes by a third or turn them into a snap row.
- CSS scroll timelines run on iOS 26, Chrome 115 and Firefox 159. Write the finished state first and add motion inside `@supports`:

```css
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .rise { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% cover 35% } } }
@keyframes rise { from { opacity:0; translate:0 40px } }
```

- **Snap:** `x mandatory` for a row with the next card showing 24 to 40 px; `y proximity` for pages, never `y mandatory` over text longer than the screen. `scrollend` needs iOS 26.2; back it with a 150 ms timer.
- Never change scroll position or swap content under a moving finger. Wait for rest: [pull-through](web-patterns/pull-through/pattern.js).
- Own a gesture on one axis and say so: `touch-action: pan-y` on something dragged sideways, `pan-x` for the reverse. Add `overscroll-behavior: contain` so a list's end does not refresh the page (iOS ignores it on boxes that have nothing to scroll). Use pointer events with `setPointerCapture` and handle `pointercancel`: the browser takes gestures away.
- Real URLs and `pushState` for every place, so the back swipe works. On `popstate` skip your transition if `event.hasUAVisualTransition` is true, and set `history.scrollRestoration = "manual"` if you restore the position yourself: [poster-page](web-patterns/poster-page/pattern.js).

## Hover and cursor ideas on touch

| Desktop | Phone |
|---|---|
| Reveal on hover | Show it. If there is too much, reveal the item nearest the middle of the screen |
| Cursor trail, magnetic button, spotlight | Leave out, or let a drag on the object do it. A press state replaces the rest |
| Tilt towards the pointer | Tie it to scroll position. Device tilt needs a permission prompt on iOS; ask only on a tap that wants it |
| Parallax from the mouse | One layer moving at 0.9 on scroll |
| Tooltip | Text under the label, or a sheet |

Put hover styles in `@media (hover: hover) and (pointer: fine)`, or they stick after a tap. Give everything pressable an `:active` state within 100 ms.

## Type at 390 px

- Big stays big: `font-size: clamp(52px, 16vw, 132px)`, line height 0.84 to 0.92, and a condensed face so words of ten letters fit. Look at the longest word at 320 px. `text-wrap: balance` on headings.
- Set lines on purpose: three short lines filling the width beat one line shrunk to fit. Body 17 to 20 px, line height 1.4 to 1.5, side margins 16 to 24 px.
- `-webkit-text-size-adjust: 100%`, sizes for text in `rem` or `clamp` with a `rem` part, and check at 200% text.

## Forms and the keyboard

- Input text 16 px or larger, or iOS zooms in on focus. Right keyboard: `type="email"`, `inputmode="decimal"`, `autocomplete="one-time-code"`, `enterkeyhint="search"`, and correct `autocomplete` names for address and card.
- Call `focus()` inside the tap handler itself. After a timeout or `await`, iOS moves the caret and shows no keyboard.
- `interactive-widget` works in Chrome 108 and in iOS 27.3. For older iOS lift fixed bars yourself, and expect a bar left 24 px out of place after the keyboard closes on iOS 26.0 (fixed for most in 26.1):

```js
const vv = visualViewport, lift = () => bar.style.setProperty("--kb", `${vv.scale === 1 ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0}px`);
vv.addEventListener("resize", lift); vv.addEventListener("scroll", lift);   // bar: translate: 0 calc(var(--kb) * -1)
```

- Results nearest the thumb come first: [thumb-search](web-patterns/thumb-search/pattern.js).

## Weight, 3D, haptics, install

- Cap canvas DPR at 1.5 (2 only for a small object), one WebGL context, textures up to 1024 px, no full-screen blur passes, 30 fps for slow fields. Stop at rest, off screen and when hidden. Show a drawn still first and load the scene after it. Handle `webglcontextlost`: iOS drops contexts in background tabs.
- First screen under 1 MB, below 2.5 s on 4G. Preload one font file. Video: `muted playsinline`, a poster, and a plan for Low Power Mode, which refuses autoplay.
- **Haptics:** `navigator.vibrate(8)` works on Android only. The hidden-switch trick for iPhone stopped in iOS 26.5 (https://unpkg.com/ios-haptics@3.1.1/README.md). A real `<input type="checkbox" switch>` still gives the system's own tick. Let snap and movement carry the feel.
- **Install:** manifest, 512 px icon, `display: standalone`, your own back button inside. iOS has no install prompt; explain Share, Add to Home Screen only to people who came back.

## Memory: the page iOS closes

iPhone Safari and Chrome (same engine) end a page that takes too much memory, and all the visitor sees is "Can't open this page". A desktop browser at phone size never shows it. The Atlas's own site failed this way on its first evening.

- **Show less first.** A section a phone never builds costs nothing. The Atlas's site has one list that says what phones get (`site/src/lib/page.js`): 6 of 11 sections, 16 of 81 materials, 6 of 12 ways. The page went from 57,000 px to about 21,000, and what scrolling through it added halved. Leave a section out in code, not with `display: none` on something already built.
- **No filter over a whole page.** One `filter: grayscale(1) contrast(.6)` on a page-tall block cost 100 to 180 MB. Greys and contrast are plain sums on each colour, so work them out once and write the result: same picture, no filter. SVG shadow filters on many moving parts cost as much.
- **Layers.** Each element with `will-change: transform` or a 3D transform is a picture in memory: width × height × 9 (at 3x) × 4 bytes. One 1500 × 1200 px drawing is 65 MB, even scaled down or off screen. Draw it at the size it is seen, crop it to the view, `display: none` when it is out, and keep SVG filter regions just as tight.
- **Shaders.** Compile when first shown and one at a time. Ninety compiled ahead cost over 100 MB before the first scroll.
- **One 3D scene.** Never a second WebGL page in an iframe: show a still and open the page.
- **A way back.** Set a `sessionStorage` flag on load and clear it on `pagehide` and when hidden. Still set at the next load means the page was killed: start without WebGL. `site/index.html` in the Atlas repository does this in ten lines.
- **Measure in WebKit**: `npx playwright install webkit`, an iPhone profile, and watch the web process grow section by section. Compare versions with it, and run a control first (stay at the top, or hide the one part you blame): two runs of the same page differ by 50 to 100 MB, so a smaller gain is not a gain. No Playwright WebKit? Ubuntu's `webkit2gtk-driver` drives the same engine. The real limit only shows on a phone.

## Check on a real phone

Safari on an iPhone and Chrome on a mid-range Android: scroll slowly and hard with the address bar showing and hidden · swipe back from every overlay · focus the last field · rotate · 200% text · Reduce Motion · Low Power Mode · in sunlight · in an app's built-in browser. Emulators miss toolbars, keyboard, throw and heat. Then run [verify](../scripts/README.md#browser-verification).
