# Kit

The floor under every site: reset, tokens, grid, type, components with all their states, and small behaviours. Plain CSS and ES modules, no build, no dependencies (Lenis is optional). It has no look of its own. **See it:** serve this folder over HTTP and open `index.html`: one fictional ferry line, one HTML file, four skins (`?skin=signal`, `regatta`, `nocturne`, or none). Keys 1 to 4 switch, More → Tune edits the tokens live and copies the CSS.

**When not to use it.** The project already has tokens, components or a UI library: its own system wins, always. Then read a file here for a mechanism (`split.js`, `form.js`, `pin.js`) and write it in the project's way. Not for React Native. Not a design: a site that only fills in the kit looks like nobody made it. Decide the idea, the type and one signature first ([page types](../sites/page-types.md), [choosing a direction](../change.md)).

## Start

```sh
node "<skill>/scripts/start.mjs" ./site --type saas|portfolio|shop|editorial|event|docs [--vite] [--all]
```

Copies `starter/` with a skeleton for that type and only the parts it uses (never overwrites). Then: twelve tokens in `site.css`, compose the first screen, fill the TODOs, [finish list](../make.md#8-make-sure-it-works). Skeletons are the jobs of a page in order, not a layout to keep.

## Re-skin: twelve tokens

| Token | Does | Token | Does |
|---|---|---|---|
| `--paper` `--ink` `--accent` | ground, text, the one action; everything else, dark included, is mixed from them | `--radius` | all corners; `--radius-control: 99em` for pills |
| `--font-display` `--font-text` | faces | `--line` | weight of rules and outlines |
| `--display-weight` | heading weight | `--density` | multiplies all space, 0.8 to 1.25 |
| `--scale` | type ratio, 1.15 calm to 1.5 loud | `--lift` | shadows, 0 flat to 2 deep |
| | | `--tempo` | all durations, 0.7 to 1.6 |

Next: `--paper-dark`, `--ink-dark`, `--accent-dark` when dark is designed; `--display-case`, `--display-tracking`, `--display-leading`; `--ease-move: var(--spring)`; `--tint` for the second ground. Then 20 to 40 lines that **recompose the first screen**: that is what makes two sites differ. `skins/*.css` show three. Measured on the specimen: axe finds nothing in all four skins, light and dark.

## CSS

`css/kit.css` imports all parts into one layer, `kit`. Unlayered rules (your `site.css`) win without `!important`. All 15 parts: **11.2 KB gzip** minified.

| Part | Gives |
|---|---|
| `tokens` | the above, roles `--color-bg text muted accent on-accent raised sunken rule outline danger ok`, `--step--2…5`, `--step-hero`, `--space-1…10`, shadows, easings, `--spring` `--spring-soft` `--spring-bounce` |
| | `data-scheme="dark"`, `data-surface="accent"` or `"tint"` on any section re-derive every role inside it |
| `reset` `base` | type, links, tabular digits, selection, focus ring, `.prose`, `.lede`, `.hero-size`, `.bare`, `.skip` (write `class="skip sr-only"`, alone it stays visible), `.sr-only` |
| `layout` | `.page` (children in the content column; `.wide`, `.full`, `.start`, `.end` step out), `.section`, `.stack`, `.cluster`, `.cols` (`--from`, `--span` of 12), `.split`, `.tiles`, `.frame` (`--shape`), `.nest` (inner corner = outer minus gap) |
| `buttons` | `.btn` + `data-variant="outline quiet danger"`, `data-size="s l"`, `data-icon`; `aria-busy`, `data-done`, `aria-disabled`; `.btn-group`, `.go` |
| `forms` | `.field`, `.input`, `.check` (checkbox, radio, `role="switch"`), `.range`, `.stepper`, `.field-error`, `.form-summary` |
| `header` `footer` | `.header`, `.menu-screen` (a full-screen `<dialog>`), `.footer-links`, `.footer-mark`, `.curtain` on `<body>` (page lifts off the footer) |
| `overlays` | `.dialog`, `.drawer` (from below on phones), `.menu`, `.tip`, `.toasts`, `.consent` |
| `disclosure` | `.accordion` (`<details name>`, animated, no JS), `.tablist` |
| `carousel` | `.carousel`, `.marquee` |
| `tables` | `.table`, `.table-wrap`, `.compare`, `.plans`, `.price`, `.ticks` |
| `states` | `.state` (empty, failed), `.skeleton` on the real layout, `.progress`, `.preloader`, `.lost` (404) |
| `motion` | `.enter` + `--i` for the first screen, `.pin`, `.depth` (parallax inside a frame), `.read-bar`, page transitions |
| `print` | black on white, addresses after links |

## JavaScript

`import { start } from "./kit/js/kit.js"; start();` finds the attributes and loads only those files. Each also works alone: `import mount from "./kit/js/split.js"; const part = mount(el, opts); part.destroy()`. All 26: 16.8 KB gzip minified; the six starters load 3 to 8 KB. Snippets: the comment at the top of each file, and "How this section is built" in the specimen.

| Write | Get (KB gzip) |
|---|---|
| `data-header` | hides going down, returns going up, on focus and at the top (0.3) |
| `<button commandfor="id" command="show-modal">` | dialogs without JS; the file adds old browsers, dragging a drawer away, closing on link (0.7) |
| `data-menu popovertarget="id"` | arrow keys, type-ahead (0.7) |
| `data-tip="text"` | one tooltip, mouse and keyboard only (0.6) |
| `data-tabs` | links become tabs, choice kept in the address (0.8) |
| `data-form` + `data-missing`, `data-wrong` | errors after leaving a field, summary, draft in the tab, one send. `mount(form, { send })` for your own request (1.5) |
| `data-stepper` | − 2 + |
| `data-copy="text or #id"` `data-hold="900"` `data-why="…"` | copied, hold to confirm (event `held`), a grey button that explains; `busy(button, promise, { done })` (0.8) |
| `toast("Removed", { action: "Undo", onAction })` | messages for things that happened (0.5) |
| `data-reveal="up fade clip scale"` `data-reveal-group` | once, only for things still below the screen (0.6) |
| `data-split="lines words chars"` | after the font has loaded; then restores the real text (1.1) |
| `data-progress` `="held"` `="page"` | `--progress` 0 to 1 and an event `progress` (0.6) |
| `data-pin-x` | sideways section for a mouse, a swipe track for touch (0.6) |
| `data-carousel` | buttons, count, mouse drag over a native scroller (0.9) |
| `data-marquee` | leans into scroll speed, pause button (0.9) |
| `data-roll`, `roll(el, "€43.50")` | only changed digits move (0.5) |
| `data-fit` | one line sized to exactly fill its box (0.4) |
| `data-video` | poster first, near-screen loading, one at a time (0.5) |
| `data-magnet="0.3"` `data-cursor="Drag"` | mouse only (0.5) |
| `a[data-carry]` → `[data-carried]`, `swap(change, { from, to })` | a picture flies between pages or states (0.5) |
| `data-preloader` | real loading, only after 400 ms, once per visit (0.4) |
| `data-sound-toggle` + `data-sound="tap tick yes no"` | off until asked for (0.6) |
| `data-theme-toggle` `data-motion-toggle` | remembered (0.5) |
| `data-consent="topic"` | equal answers, nothing loads before yes (0.6) |
| `<html data-smooth>` | Lenis, 5 to 6 KB more, mouse only. Runs a frame loop: use it only when scroll drives a scene (0.4) |

**Motion rule:** `env.js` puts `data-motion="full"` or `"reduced"` on `<html>`. In CSS multiply every distance by `--travel` (1 or 0) and use `--dur-*`; in JS ask `motion.reduced`. Nothing else decides. An endless animation uses plain `transform` or `opacity` and pauses off screen (`onView` in `env.js`): on the specimen one bobbing boat cost 170 ms of main thread a second until it did.

## Into a stack

- **Vite:** `--vite`, or copy `kit/` into `src/` and import both files. **Astro:** import `kit.css` in the layout, `start()` in a `<script>`; with its client router call `start()` on `astro:page-load` and `destroy()` on `astro:before-swap`.
- **Next:** import `kit.css` in the root layout. In a `"use client"` component: `useEffect(() => { let kit, off = false; import("./kit/js/kit.js").then((m) => { if (!off) kit = m.start(); }); return () => { off = true; kit?.destroy(); }; }, [pathname])`. Leave out `data-split`, `data-marquee`, `data-roll` where React re-renders the same text; mount those from a ref.
- **Tailwind 4:** first line `@layer theme, base, kit, components, utilities;`, then `@import "tailwindcss"; @import "./kit/kit.css";`. Map with `@theme inline { --color-paper: var(--color-bg); --color-ink: var(--color-text); --color-brand: var(--color-accent); --radius-md: var(--radius-m); }` and use `bg-paper text-ink`.
- **shadcn:** keep its components, take the tokens: `--background: var(--color-bg); --foreground: var(--color-text); --primary: var(--color-accent); --primary-foreground: var(--color-on-accent); --muted: var(--color-sunken); --muted-foreground: var(--color-muted); --border: var(--color-rule); --input: var(--color-outline); --ring: var(--color-focus); --radius: var(--radius-m)`, and `.dark { color-scheme: dark }`.

## Browsers

Needs `light-dark()`, relative colours and nesting (Chrome 125, Safari 18, Firefox 128). Scroll-driven CSS, anchor positioning, `closedby` and customizable selects are used where present; without them things stand still, sit in place or look like the system's.

## Editing the kit

Change tokens before rules, rules before HTML. After a change look at all four skins at 390 and 1440, light and dark. The specimen's artwork, video and texts are original (MIT); `specimen/`, `art.svg` and `window.*` belong to that page and are never copied into a project.
