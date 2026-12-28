# Product pages

SaaS, developer tool, mobile app, pricing, waitlist. Shared rules and how examples were checked: [page types](../page-types.md).

## SaaS and product landing

**Question:** will this fix my problem without a project to install it? **Action:** start, on your own data.

| # | Section | Job | Proof it must hold |
|---|---|---|---|
| 1 | Hero | Say what changes and for whom; show the product doing it | The real interface, true size, readable at 390 px |
| 2 | One task, start to finish | Replace five feature cards with one story | The same example (same names, same record) carried through every step |
| 3 | The first objection | Moving over, setup time, "we already have X" | What is imported, how long it took one named customer |
| 4 | Someone like me | Trust | A name, a role, a figure they measured, permission |
| 5 | Limits and safety | Let the careful person say yes | Where data lives, export, access, uptime page |
| 6 | Price, or its first line | End the guessing | A number. "Talk to us" only when it is true |
| 7 | Ask again | Act | The same button, plus what happens in the first five minutes |

**Versions**
- **The thread.** One real record travels down the page: arrives, is planned, worked on, shipped. [Linear](https://linear.app/) does this with one slow-app-launch issue that shows up again in intake, planning and review, then closes on a dated changelog.
- **The letter.** Headline, one look at the product, then a signed letter that names the problem. [Basecamp](https://basecamp.com/) puts the founder's address under it, follows with short customer answers to one question, and offers a recorded click-through of a real project.
- **The working day.** Sections are moments of a job, not features: a call ends, the notes file themselves, the forecast is right. [Attio](https://attio.com/) opens on a call transcript and a team chat before it names the category.

**Goes wrong:** three icon cards that say fast, simple, secure · a dashboard tilted in space, unreadable · logos of companies with one trial user · features named by your team's words · a demo form before any screen of the product.
**Phone:** crop the interface to the one panel that matters, never shrink all of it. The steps become tabs or a scroller, not five screens of text.
**Build:** [hero](../../elements/hero.md), [steps](../../elements/steps-how-it-works.md), [numbers](../../elements/numbers-data.md). Kit: `data-tabs`, `.plans`, `.accordion`, `data-form`, `pin` for the thread.

## Developer tool

**Question:** can I have it running in a minute, and is the claim true? **Action:** copy the install line.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | What it is + install | Sentence, command, copy button, other systems one click away | The command works as pasted; version shown |
| 2 | The smallest real example | Show the shape of the code | Runs unchanged; output printed under it |
| 3 | The claim, measured | Speed, size, fewer parts | Versions, machine, method, a link to repeat it |
| 4 | What it replaces, what it keeps | Lower the cost of switching | Names of the tools, compatibility stated with its gaps |
| 5 | The way in for each stack | Let them see themselves | Real guides, not logos |
| 6 | Signs of life | Will it be here next year? | Last release with date, licence, who pays for it |

**Versions**
- **The bench.** Tests carry the page. [Bun](https://bun.sh/) follows the install line with four charts, each with machine, versions, load and a reproduce link, before it lists features by the tool each one replaces.
- **The instrument.** The tool itself is the first screen: an editor, a query box with sample data. [Zed](https://zed.dev/) starts inside a buffer of its own source.
- **The switchboard.** One sentence, then the right install for your language. [DuckDB](https://duckdb.org/) detects the system and lists clients from Python to ODBC, with its formats and protocols grouped by kind.

**Goes wrong:** a chart without a method · code in an image · dark by reflex · "blazing" anything · hiding the licence · an install command that wraps in the middle on a phone.
**Phone:** nobody installs here; they judge and send themselves the link. Shorten the command, let code scroll sideways in its own box, keep the copy button.
**Also for agents:** serve a plain text version. [Resend](https://resend.com/) answers readers that ask for text with a page of when to use it, setup steps, and links for tools and docs.
**Build:** kit `data-copy`, `data-tabs`, `.table-wrap`, `data-roll` only for values that change. Charts: bars from zero, one unit, your tool in the accent.

## Mobile-app landing

**Question:** what will be on my phone tonight? **Action:** the store badge; on a desktop a QR code beside it.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | Hero | The one moment the app is for | A real screen or notification with believable data |
| 2 | That moment, in time | Before, during, after | Each state of the app at that minute |
| 3 | Two or three reasons it is better | One screen each | What others don't tell you, and where the data comes from |
| 4 | Getting in | Import, setup, permissions | How long it takes, which permissions and why |
| 5 | People | Reviews with name and date | Quoted from the store, linked |
| 6 | Money and privacy | Free part, price, what is collected | Plain numbers |

**Versions**
- **The day.** [Flighty](https://flighty.com/) tells a trip through its own alerts, grouped as before, at the airport and after landing.
- **The maker speaks.** [Overcast](https://overcast.fm/) is a handful of short sections, one of them the author explaining how a one-person business pays for itself.
- **The catalogue.** [Not Boring](https://www.notboring.software/) numbers its apps and skins like a collection; [Things](https://culturedcode.com/things/) sells per device, with requirements and price beside each.

**Goes wrong:** a phone frame floating over a gradient · screenshots with text baked in at 9 px · the badge only at the top · awards before the visitor knows what it does.
**Phone:** this *is* the phone version. Badge sticky at the bottom after the hero, hidden while a badge is on screen. Show screens without a frame: they already have one.
**Build:** [onboarding and store page](../../elements/onboarding.md), [notifications](../../elements/notifications.md). Kit: `.carousel` for screens, `media.js` for one short silent clip with a poster.

## Pricing

**Question:** what will I pay, really, and what when I grow? **Action:** choose, then change your mind safely.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | One line on the model | Per person, per use, flat, free part | The rule in a sentence, currency and tax said |
| 2 | Plans, four at most | Help choose, not compare | Each says who it is for; differences only, "everything before, and" |
| 3 | My number | Remove the arithmetic | A slider or field with the total; for usage pricing this comes first |
| 4 | Full table | For the person who must check | Rows grouped by task, a word instead of a lone tick where it needs one |
| 5 | What happens when | Overage, downgrade, cancel, refund, invoice | Exact behaviour, in days and amounts |

**Versions**
- **The ladder.** Three or four plans, then the table. [Linear](https://linear.app/pricing) lists only what each step adds and explains rows in place.
- **The free line.** [PostHog](https://posthog.com/pricing) starts from the share of customers who pay nothing, lists the monthly allowance per product, and states that use stops at the limit instead of billing.
- **The recommendation.** [Basecamp](https://basecamp.com/pricing) starts with the trial, sizes packages by projects and people, and says where to begin if unsure. [Tailscale](https://tailscale.com/pricing) keeps add-ons in their own block after the plans.

**Goes wrong:** "Most popular" on the plan you want to sell · yearly price shown as if monthly · a table of 60 identical ticks · the enterprise column with no idea of scale · price hidden until sign-up.
**Phone:** plans stack, the recommended one first. The table keeps its first column pinned and scrolls, or becomes one plan at a time with a switch that stays on screen.
**Build:** [paywalls](../../elements/paywalls.md) for apps. Kit: `.plans` (rows line up by subgrid), `.compare`, `data-roll` for the total.

## Waitlist and launch

**Question:** what is it, when, and why give you my email? **Action:** one field, or buy.

| # | Section | Job | Proof |
|---|---|---|---|
| 1 | The thing | Sentence + the thing itself | A photo, a working piece, a drawing with sizes. Not a mood |
| 2 | The state of it | Prototype, beta, in stock | A date or a stage, honestly |
| 3 | What you get for joining | First access, price, one mail | How many mails, and when |
| 4 | Who is behind it | Trust | Names, earlier work, a reachable address |
| 5 | After sending | The page people really remember | Your place or date, how to leave, one thing to look at |

**Versions**
- **One screen.** Sentence, object, field. No scroll. Right for almost every waitlist.
- **The essay about an odd object.** [Playdate](https://play.date/) walks through system, design, crank and season, and answers the doubt about the crank head on.
- **The principle.** [Daylight](https://daylightcomputer.com/) states stock and shipping time near the top, then the belief behind it, then the display. [Voyager](https://www.zsa.io/voyager) also gives availability and shipping before the long read.

**Goes wrong:** a countdown to nothing · "revolutionary" with no noun · a fake counter of people waiting · asking for company size · a confirmation that says only "Thanks".
**Phone:** field and button visible with the keyboard open; `inputmode="email"`, `autocomplete="email"`.
**The page nobody plans:** the end. [Arc's farewell](https://arc.net/) gives the date, a timeline and what happens to your data. Write yours with the same care.
**Build:** kit `form.js` with a real success state in place of the form, `og.html` for the shared picture: a launch page is mostly seen as a link preview.
