# What award-level sites have in common

Evidence behind [the workflow](../sites.md). Two samples, both ours and both small: **25 sites measured live** ([teardowns](teardowns/README.md): 21 award winners, 4 widely admired product sites) and **16 Awwwards score sheets** from February 2025 to October 2026. They were chosen for being good, so this describes winners; it does not prove cause.

## How the prizes are judged

| Award | Who decides | Weights or rule | Bar |
|---|---|---|---|
| [Awwwards](https://www.awwwards.com/about-evaluation/) | at least 18 jurors, the 3 furthest from the average dropped | design 40, usability 30, creativity 20, content 10 | 6.5 honourable mention; best of the day wins; 8 best of the month go to a second vote |
| [Awwwards Developer](https://docs.google.com/document/d/1Gvmg6Z60UQ-4BOM3XyUcBKvq2shd4J-l_MoXT26JFEg/edit) | code jury, daily winners only | performance 20, responsive 20, semantics and SEO 20, markup 15, animation 15, accessibility 10 (guideline v0.7, being revised) | above 7 |
| [CSS Design Awards](https://www.cssdesignawards.com/about) | judging panel | UI, UX, innovation; no weights published | about 8.1 for Website of the Day, 6 for a commendation |
| [The FWA](https://thefwa.com/about) | jury votes yes or no after a machine critique that has no vote | one question, no weights | 80 % yes from at least 10 judges in 21 days |
| [Webby](https://www.webbyawards.com/judging-criteria/) | academy | content, structure and navigation, visual design, functionality, interactivity, innovation, overall experience; no weights published | category winner |

Design and usability together are 70 % of an Awwwards score. Animation is 15 % of the developer score, the same as clean markup.

## What the score sheets show (16 sites)

| | Lowest | Median | Highest |
|---|---|---|---|
| Design | 7.13 | 7.79 | 8.12 |
| **Usability** | 6.99 | **7.43** | 7.90 |
| Creativity | 7.30 | 7.90 | 8.71 |
| Dev: animation | 7.2 | **8.2** | 9.4 |
| Dev: performance | 6.6 | 7.6 | 8.6 |
| Dev: responsive | 6.8 | 7.5 | 8.6 |
| Dev: markup / semantics | 6.6 / 6.8 | 7.4 / 7.3 | 8.0 / 8.2 |
| **Dev: accessibility** | 6.4 | **7.0** | 7.4 |

- Usability was the lowest of the three main marks on **15 of 16**; accessibility was the lowest developer mark, or tied, on **12 of 16**; animation the highest, or tied, on **14 of 16**.
- So the cheap points are where nobody competes: navigation, readable copy, focus, contrast, reduced motion, weight.
- A jury average of 9 does not exist here. The [2025 Site of the Year](https://www.awwwards.com/sites/lando-norris) has 8.18. Individual jurors give 7 to 10 to the same page.
- The three best developer averages are [Son Daven](https://www.awwwards.com/sites/son-daven) 8.09, [Renaissance Edition](https://www.awwwards.com/sites/the-renaissance-edition) 8.05 and [Maxima](https://www.awwwards.com/sites/maxima-therapy) 7.98: engraved lines, painted 3D and flat illustration. Technique does not decide it.

## What the 25 sites share

| Trait | Count or range |
|---|---|
| One idea you can retell in a sentence | 22 of 25 by our reading; Linear, Stripe and Family are carried by craft |
| One typeface family, or two | 22 of 25 (nine use one); the other three add a hand or data face |
| Largest type to body text | **4 : 1 to 11 : 1** on 15 pages with display type over 60 px; extremes 16 : 1 (Crav) and 30 : 1 (The Watch) |
| Display line-height and tracking | 0.75 to 1.1; 0 to −0.064 em, mostly −0.02 to −0.04 |
| Body text | 14 to 20 px, usually 16 to 18; lines of roughly 30 to 70 characters |
| Few sizes | usually two display sizes, one body, one label. Gil Huybrecht's home page has exactly one |
| Colours in the interface | two to four, or none; saturated colour given to content, or to one ground per section |
| Page length, home page | 23 vertical pages: 3 to 46 screens, median 15. Quiet sites 3 to 17; showpieces 15 to 46 |
| Longest beat | 2.5 to 5 screens for most; starts in the first 30 % of the page on 9 of 12 |
| Ground changes | at least two hard changes on almost every page over 10 screens |
| Signature you can name | one, on 22 of 25 by our reading. The rest of each page is lists, tables and plain text |
| Opening | headline readable by 1.7 s on Linear, Stripe, Plnty and Teenage Engineering; 19 of 25 open with a loader, logo or curtain |
| Weight after a full scroll | 1.4 to 152 MB, **median 22 MB**. This is their worst habit, not something to copy |
| Reduced motion found in the CSS | 10 of 25 |

## What separates a 7 from a 9

Nobody averages 9, but single jurors and good art directors do give it. The gap is rarely an extra effect.

| 7: correct | 9: inevitable |
|---|---|
| The style suits the sector | The idea could belong to nobody else |
| Animations are smooth | Motion has a character: the wheel is heavy, the paper is stiff |
| A strong hero, then sections | The last screen answers the first |
| Images are good | All images obey one drawing rule |
| Hierarchy is clear | Something is startlingly large, something is bravely empty |
| Mobile works | Mobile was composed, and the peak is still the peak |
| Copy explains | Copy has a speaker; one line gets quoted |
| Effects on several elements | One mechanism, met again in the menu, the table and the 404 |
| Loader shows progress | There is no loader, or it is already the first scene |

## Why impressive sites lose points

What jurors say, and what we saw:

- **Slow or unclear despite the craft.** Juror Hon Tran puts most points in [design and usability](https://www.hontran.dev/blog/how-to-win-an-awwwards-site-of-the-day), and names aimless effects, dropped frames and a collapsed phone layout as the usual losses.
- **An average, not a peak.** One brilliant moment cannot carry a weak column ([AwardOrFree on rubrics](https://awardorfree.com/journal/the-rubric-reverse-engineered/)).
- **Sameness.** A juror who reviewed over a hundred entries describes most as [flawless and interchangeable](https://medium.com/design-bootcamp/i-judged-100-websites-for-awwwards-ai-is-winning-the-wrong-race-38efd7f3e3cc) now that polish is cheap to generate.
- **A gate.** Two of our sample show nothing until you press "Enter"; several more count for five seconds or longer on a slow machine.
- **The consent box in the hero.** Floema, Lightweight and Dropbox all let it cover their best frame. Design it into the layout, small, at an edge.
- **Labels nobody can read.** 8 to 11 px text on at least 9 of 25.
- **Phone as an afterthought.** Moto clips its headlines at 390 px and an award badge covers the text.
- **Scroll taken away.** Locked sequences, half-speed wheels, chapters that play themselves.
- **Preloading everything.** Gil Huybrecht and Squarespace fetch 100 MB before or while you look at one screen.
- **Repeating the same reveal** on every heading, so nothing is an event.

## Use it

Before finishing, score the page yourself in four columns (design, usability, creativity, content), honestly, with one sentence of evidence each. Raise the **lowest** one. If creativity is lowest, go back to [concept](concept.md); if usability, to [finish](finish.md) and [mobile web](../mobile/mobile-web.md).
