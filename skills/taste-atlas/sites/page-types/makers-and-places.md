# Makers and places

Portfolio, restaurant or hotel, event, about and careers. Shared rules and how examples were checked: [page types](../page-types.md).

## Portfolio and studio

**Question:** have you made something like what I need? **Action:** write to a person.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | First line | Who, what, where | Concrete nouns. "Identity and packaging for food, Porto" beats "digital experiences" |
| 2 | Work, 4 to 8 | Show range and taste by choice and order | Large, real, in use; one sentence of what it is for |
| 3 | One project told whole | Show how you think | Problem, a wrong turn, the result, your exact part |
| 4 | How it is to work with you | Lower the risk | Team size, length, what you don't do, a starting price or range |
| 5 | Contact | Act | A name, an address, when you are free |

**Versions**
- **The index.** The list of work is the page and the navigation; pictures appear on demand. [Rauno Freiberg](https://rauno.me/) keeps to a sentence, projects and years. [Pentagram](https://www.pentagram.com/) gives each project one descriptive line, then sorts everything by discipline and sector.
- **The space.** Work lives in one world you move through; words almost vanish. [6G Studio](https://6g-studio.com/) carries two lines of text and lets the scene do the rest. Needs a plain list one click away.
- **The selected few.** Five projects at full size, then "all work". [Locomotive](https://locomotive.ca/en) does this and follows with articles; [basement.studio](https://basement.studio/) says under each project what the studio did for that client, before listing services.

**Goes wrong:** a grid of equal squares · mockups on grey instead of work in use · a preloader before a name · a cursor that hides the links · 40 projects · services in abstract nouns.
**Phone:** no hover, so the picture and the line show together. One project per screen height, swipe or scroll, title always readable.
**Build:** [lists](../../elements/lists-sections.md), [galleries](../../elements/cards-galleries.md), [transitions](../../elements/transitions.md). Kit: `a[data-carry]` flies the picture to its page, `pointer.js` for a cursor label, `data-fit` for the name.

## Restaurant, hotel, place

**Question:** is it open, where is it, what is it like, can I book? Most visitors stand on a street. **Action:** book, call or walk there.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | Now | Open or closed today, address, book, call | Hours for this day in words, a link that opens the map |
| 2 | The feeling | One picture or sound of the place | This place, not a stock table |
| 3 | What you get | Menu or rooms | Text, prices, allergens; for rooms bed, size, view, what differs |
| 4 | Getting there | Station, parking, step-free way | Minutes, not adjectives |
| 5 | The people and why | A short story | Names, years, one odd true detail |
| 6 | House rules | Children, dogs, cancelling, groups | Plain answers |

**Versions**
- **The door sign.** Facts first. [sketch](https://sketch.london/) puts address and phone at the top, then each room with its own hours and whether you can walk in.
- **The family.** Several places under one voice. [St. JOHN](https://stjohnrestaurant.com/) goes restaurants, bakeries, story, wine, shop, and ends on phone and a booking address.
- **The stay.** [Ace Hotel Kyoto](https://www.acehotel.com/kyoto/) tells rooms apart by what is in them, then lists dated evenings. [Fogo Island Inn](https://www.fogoislandinn.ca/) sells the island and what the price includes, with phone numbers before anything else.

**Goes wrong:** the menu as a PDF · hours only in the footer · a video that delays the address · a booking widget that ignores the design and the back button · "culinary journey".
**Phone:** this is the main version. Call, Directions and Book in a bar at the bottom. The menu is text, large, and works offline in a cellar: keep the page under 300 KB before pictures.
**Build:** `Restaurant` or `Hotel` structured data with `openingHoursSpecification`. Kit: `.table`, `.accordion`, `.depth` for one window-like picture, print style for the menu.

## Event and conference

**Question:** when, where, who, how much? The page is forwarded to someone with ten seconds. **Action:** buy, or convince the boss.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | Name, date, city, price | All four, as the headline | Exact dates with year; price now and when it changes |
| 2 | Who speaks | The reason to come | Name and the talk's point; mark who is confirmed |
| 3 | Programme | Can I go for one day? | Real times, breaks, end time, time zone if streamed |
| 4 | The place | Travel, rooms, access | Station, step-free, quiet room, food |
| 5 | Last time | What it feels like | Photos of people talking; recordings |
| 6 | Tickets | Act | What is included, refund rule, groups, a letter for the boss |

**Versions**
- **The poster.** The headline is the whole first screen: date and city as large as the name. [CSS Day](https://cssday.nl/) writes date and place as a rule block and says openly the line-up is unfinished.
- **The programme.** The schedule is the page; speakers open inside it. Best a month before and on the day, when it should open at "now".
- **The memory.** [beyond tellerrand](https://beyondtellerrand.com/) keeps next date, city and tickets on top and lets past speakers, photos and talks convince. [Config](https://config.figma.com/) shows early and full price together, adds the free remote option, then last year's talks.

**Goes wrong:** no year · "TBA" twenty times · portraits in circles with job titles and no talk · a schedule as a picture · sold out with no list to join.
**Phone:** on the day this is a tool: now and next, room names, offline. Tabs per day, times pinned at the left.
**Build:** `Event` structured data, `.ics` download. Kit: `data-tabs`, `.table`, `.plans`, `data-fit` for the name. [Smashing's workshops](https://smashingconf.com/) list sessions, dates and two time zones, and hand out a template to persuade your manager.

## About and careers

**Question:** who are these people, and would I fit? **Action:** apply, or trust and go back.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | What we do, plainly | One paragraph | What exists today, for how many |
| 2 | How we got here | A short, dated story | Including something that failed |
| 3 | How we work | Say what others would not | Rules someone could disagree with |
| 4 | Pay and terms | Respect | Range or number, place, hours, visa |
| 5 | Open roles | A list, not cards | Title, place, type; filter only beyond 15 |
| 6 | What happens after applying | Remove fear | Steps with days, who reads it |

**Versions**
- **Roles first.** [Oxide](https://oxide.computer/careers) goes from values straight to the list of positions, then states one salary for nearly everyone and the time each hiring step takes.
- **The manifesto.** [37signals](https://37signals.com/) is a numbered set of short beliefs; you know by the tenth if you belong.
- **The letter.** [PostHog](https://posthog.com/about) opens at the founder's desk and tells the launch, the growth and what they refuse to do. [Recurse Center](https://www.recurse.com/) covers who it suits, what a day looks like and why it is free.

**Goes wrong:** values that nobody could oppose · a stock photo of a meeting · perks before pay · a third-party job board that drops the design · a team grid without a way to reach anyone.
**Phone:** roles are the second thing on screen. Applying works from a phone: a link or a file, not a retyped CV.
**Build:** kit `.prose`, `.accordion`, `data-reveal="fade"` on photos only. `JobPosting` structured data with the salary.
