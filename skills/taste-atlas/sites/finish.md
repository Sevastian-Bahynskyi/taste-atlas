# Finish list

What separates good from finished. Run it once before you call a site done. Each line has a check you can carry out; report what you checked and what you could not. For a small fix use only the lines it touches. UI faults: [checks](../checks.md).

First: `grep -rn "TODO\|lorem\|example.com" .` is empty, and `node "<skill>/scripts/verify.mjs" shoot <page>` plus `audit <page>` have been run **and the pictures looked at**.

## Head and sharing

| Do | Check |
|---|---|
| Title: what it is, for whom, then the name; under 60 characters, different per page | List all titles; no two alike |
| Description 120 to 155 characters that answers the page's question | Read it alone: would you click? |
| `canonical`, `lang`, one `h1`, headings without gaps | `document.querySelectorAll("h1").length === 1` |
| `og:title`, `og:description`, `og:url`, `og:image` absolute, 1200 × 630, with width, height, alt | Request the image address from outside; under 300 KB |
| The picture is made from the site: `og.html` in the starter uses the same fonts and tokens. One line, one object, nothing in the outer 60 px | Screenshot it, shrink to 300 px wide: still readable? |
| Structured data for the real type (`Product`, `Event`, `Restaurant`, `Article`, `JobPosting`), only facts visible on the page | Parse it with `JSON.parse`, compare with the page |
| `robots.txt`, `sitemap.xml`; `noindex` on 404, previews, `og.html` | Open each address |
| `theme-color` equals the real background, light and dark | Compare the pixel under the status bar |

**Icons:** `icon.svg` with `prefers-color-scheme` inside, `favicon.ico` 32 px for old clients, `apple-touch-icon.png` 180 px with its own ground and no transparency, 512 px in the manifest. A simplified mark, not the shrunk logo. Check at 16 px, on a dark tab strip and on a home screen.

## Fonts

- Two families at most, variable where it saves files, **woff2 from your own origin**, subset to the scripts you use: `pyftsubset F.ttf --unicodes="U+0020-007E,U+00A0-00FF,U+2010-2026,U+20AC" --layout-features='*' --flavor=woff2`. Budget: 100 KB in total. Check the name of every person and place on the page renders in the font (ø, ł, ї, ğ).
- Preload one file: the one the first heading uses. `font-display: swap` for text.
- Stop the jump: set `--text-aspect` and `--display-aspect` to x-height ÷ em, so `font-size-adjust` gives the fallback the same x-height. Read it in the browser: `c.font = "1000px MyFont"; c.measureText("x").actualBoundingBoxAscent / 1000`. If line ends still move, add a fallback `@font-face` with `src: local("Arial")`, `size-adjust` and `ascent-override`.
- Check: block the font files, reload, overlay both screenshots. The page height should differ by less than 2 %.

## Pictures and video

| Do | Check |
|---|---|
| AVIF with a WebP or JPEG fallback, quality set by eye per picture | Sum of images above the fold under 250 KB on a phone |
| `srcset` with real `sizes`; `<picture>` with another **crop** for the phone, not the same frame smaller | At 390 px the subject fills the frame; downloaded width ≤ 2 × shown width |
| `width` and `height` on every one | Layout shift stays at 0 while they load |
| First picture `fetchpriority="high"` and not lazy; the rest `loading="lazy" decoding="async"` | Network panel: it starts before the scripts |
| Video: poster, no sound, no autoplay under reduced motion, loaded when near ([media.js](../kit/README.md#javascript)) | Throttle to 4G: the page is complete before the clip |
| Alt text says what matters here, empty for decoration | Read the page with pictures off |

## Speed budgets

The public bar, at the 75th percentile of visits ([web.dev](https://web.dev/articles/vitals)): LCP 2.5 s, INP 200 ms, CLS 0.1. Aim under it. Levels are the ones in [sites](../sites.md#1-pick-the-level-first), which also caps the whole page. Numbers for a mid-range phone on 4G:

| Level | JS (gzip) | Total before scroll | LCP | At rest |
|---|---|---|---|---|
| Quiet | 30 KB | 300 KB | 1.5 s | 0 frames |
| Distinctive | 100 KB | 900 KB | 2.0 s | 0 frames |
| Showpiece with a scene | 350 KB, the scene loaded after first paint | 2 MB, then stream | 2.5 s for the **still** version | paused off screen, 0 frames when nothing moves |

Check: `verify.mjs perf <page>`; then a real phone, warm hand, battery saver on. A showpiece is allowed to be heavy, never to be blank: the poster, headline and action are there first.

## Access

- **Keyboard only:** unplug the mouse. Skip link, visible ring on every stop, order as read, Esc closes, focus returns to what opened it, nothing traps, pinned and sideways sections scroll to the focused thing.
- **200 % text and 400 % zoom** (320 px wide): nothing cut, nothing sideways except tables and code in their own box.
- **Contrast:** 4.5 : 1 text, 3 : 1 large text, fields and icons; measured over the *worst* frame of a moving background, in both schemes. Run axe-core on each.
- **Reduced motion:** a designed still, not a missing section. **JS off:** every word readable, forms submit, menus reachable.
- **Screen reader, five minutes:** landmarks, names of buttons, split headings read as a sentence, status messages spoken once.
- Targets 44 × 44 px on touch, 8 px apart.

## Forms and errors

Submit empty, wrong, twice, offline, and after the session ended. Each time: what happened in words, next to the field, how to fix it, nothing typed is lost. Autofill works in Safari and Chrome. The success page says what comes next and by when. Mail arrives, is readable in plain text, and has a reply address someone reads.

## States

| State | Finished means | Force it |
|---|---|---|
| 404 | Says what was asked for, one way home, three likely places; status code 404 | Open a wrong address, two levels deep |
| Empty, first day | Why, and the button that fills it | New account, filter with no hits |
| Slow | Real layout as skeleton after 400 ms, no spinner page | Throttle to slow 4G |
| Failed, offline | What is safe, try again, old content stays | Block the API, switch to offline |
| Long content | 60-character names, 9-digit prices, no picture | Swap in the worst real record |

## Other languages

- German and Ukrainian run about a third longer. Replace the hero and buttons with `Geschwindigkeitsbegrenzung aufheben` and `Перевірити розклад перевезень` at 320 px: they wrap, never clip. `lang` set, `hyphens: auto` for long text.
- `dir="rtl"` on `<html>`: layout mirrors because you used `inline-start` and `inline-end`. Mirror arrows and progress, not logos, clocks, photos, numbers or code. The kit's parts pass; check your own.
- Dates, money and plurals through `Intl`, never by gluing strings.

## Dark, designed

Derived colours are a start, not a design. Then: near-black with the brand's hue, not `#000`; text around 92 % light, not white; saturation down, lightness up on the accent; raised things lighter instead of shadowed; pictures dimmed or swapped; thin type one step heavier. Decide whether light and dark are two moods of one place (day and night) and show it. Check side by side, with OLED brightness low, and the flash on load: the theme line in the starter's head prevents it. One designed scheme is better than two half ones: then set `color-scheme` to it and leave the switch out.

## Print, analytics, privacy

- **Print:** Ctrl+P on articles, menus, tickets, receipts, pricing. No header, black on white, link addresses shown, no cut rows. [`print.css`](../kit/css/print.css) does the base.
- **Analytics without a banner:** count without cookies or personal data, and there is nothing to ask. If you must ask: nothing loads first, yes and no weigh the same, the choice can be changed from the footer, the browser's privacy signal counts as no ([consent.js](../kit/js/consent.js)). Not legal advice; ask about your country.
- Third-party scripts: list them, say what each is for, delete those without an owner.

## Small things worth having

| Delight | Why it earns its place |
|---|---|
| Copy confirms on the button itself | Answers "did it work?" where you look |
| The title changes when something finished in a background tab ("Done: export") | Useful news only |
| Selection, caret, scrollbar and focus ring in the brand's colours | Costs nothing, felt everywhere |
| Print style, plain-text version, a real 404 | People remember who bothered |
| A note in the page source for the curious, with a job link if you hire | One comment, no ASCII wall |
| Keys for frequent actions, listed under `?` | For tools used daily |
| Links fetched ahead on hover or press | The next page is simply there |

**Clichés, leave them out:** "Come back!" in the title on blur · confetti for a newsletter · a custom cursor that replaces the real one · snow in December · a chat bubble that opens itself · "Made with love" · sound on load · scroll-jacked text · a loading screen with a fake percentage.

## The last hour

Open the site on a phone you don't own, from a link sent in a chat, on mobile data, in the sun. Ask one person what it is and what they would do next; say nothing. Fix the first thing they stumble on, not the thing you wanted to polish. Then check the live address, not the preview: redirects from `www` and `http`, certificate, 404 code, forms, sharing picture, icons, and that `noindex` is gone.
