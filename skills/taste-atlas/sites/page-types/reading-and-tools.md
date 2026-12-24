# Reading and tools

Long read, docs, dashboard. Shared rules and how examples were checked: [page types](../page-types.md).

## Editorial and long read

**Question:** is this worth ten minutes? **Action:** keep reading, then read one more.

| # | Part | Job | Proof |
|---|---|---|---|
| 1 | Title and the question | A promise in two lines | Author, date, honest reading time |
| 2 | First paragraph | Start in the middle of something | Visible without scrolling on a laptop |
| 3 | The body | Rhythm: a change every 2 to 4 screens | Figures that carry an argument, captions that say what to see |
| 4 | The turn | The one place the layout breaks | Earned by the text, not by scroll position |
| 5 | Sources, notes, corrections | Trust | Links, method, date of change |
| 6 | One next thing | Chosen by a person | A reason why this one |

**Versions**
- **The page.** Text and silence: one column of 60 to 70 characters, strong type, nothing else. [Craig Mod's essays](https://craigmod.com/essays/) are filed by month with a one-line summary each.
- **The explainer.** Every idea is something you can turn. [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) shows the finished movement first, then rebuilds it part by part with small draggable models, and lets readers switch the animation off.
- **The investigation.** Data leads, text annotates. [The Pudding](https://pudding.cool/) lists its pieces by two or three plain words and the question behind them.
- **The front page** (for a magazine): one lead, then lists by kind. [Quanta](https://www.quantamagazine.org/) runs latest pieces with a sentence each beside a weekly dispatch; [Works in Progress](https://worksinprogress.co/issue/) is organised by issue.

**Goes wrong:** a full-screen title that delays the first word · every paragraph fading in · scrollytelling where the text is trapped in boxes · pull quotes that repeat the line beside them · a share bar that follows you.
**Phone:** 17 to 19 px, line height about 1.5, margins 18 to 22 px. Wide figures bleed or rotate their data, never shrink to a stamp. Footnotes open in place.
**Build:** kit `.prose`, `.page` with `.wide` and `.full`, `.read-bar`, `data-reveal="fade"` on figures only, print style. [Type in motion](../../elements/type-motion.md) for the title at most.

## Docs

**Question:** how do I do this one thing? People land in the middle, from a search. **Action:** copy, run, leave.

| # | Part | Job | Proof |
|---|---|---|---|
| 1 | Where am I | Path, version, on this page | The search box answers with the exact page |
| 2 | What you will have at the end | One sentence | A picture or output of the result |
| 3 | Code first, words after | Copyable, complete | Runs as pasted; the file name on it |
| 4 | When it fails | The three real errors | Their exact text, so search finds them |
| 5 | Next | One step | Not twelve cards |

**Versions**
- **The path.** Numbered steps, each with a command and its result. [Tailwind](https://tailwindcss.com/docs/installation/using-vite) asks first how you build (Vite, PostCSS, CLI, CDN) and then gives only that route.
- **The switchboard.** The front page sorts by job. [Stripe](https://stripe.com/docs) groups by what you want to do with money and has a test card number in view; [Supabase](https://supabase.com/docs) starts with a ready prompt for a coding agent, then a list of frameworks.
- **The reference.** Three columns: contents, text, code that follows. For APIs looked up daily. [Svelte's overview](https://svelte.dev/docs/svelte/overview) shows a complete component before explaining it, and sends beginners to the tutorial.

**Goes wrong:** a marketing hero on the docs home · code with a hidden import · tabs that forget your language on the next page · low-contrast syntax colours · no date or version · a sidebar with 200 open links.
**Phone:** contents behind one button that shows the current place; code scrolls in its own box; copy button always visible, not on hover.
**Build:** kit `data-tabs` (the choice lives in the address), `data-copy`, `.accordion` for the contents, `.table-wrap`. Also offer each page as plain text for agents.

## Dashboard and app shell

**Question:** is anything wrong, and what do I do about it? **Action:** the one thing that needs a decision today.

| # | Part | Job | Rule |
|---|---|---|---|
| 1 | Shell | Where am I, switch, search | At most 7 places; the rest under one door; command search |
| 2 | The answer | One sentence or figure that says how things are | Compared with something: last week, the plan |
| 3 | What needs you | A short list with the action on the row | Sorted by cost of waiting, empties out |
| 4 | The picture | One main chart, readable axis | Clicking a figure changes the chart |
| 5 | Breakdown | Tables that filter everything | Every row is a way to narrow down |
| 6 | Quiet states | First day, nothing today, failed, stale | Say when the data is from |

**Versions**
- **The instrument panel.** One screen, few controls. [Plausible's public demo](https://plausible.io/plausible.io) (looked at, 1440 and 500 px): six figures in a row choose what the chart shows; below it identical panels with tabs in the panel's own header; every source and page is a link that filters the whole screen; only a filter and a date range on top. On a narrow screen the figures become two columns and the chart keeps its full width.
- **The inbox.** The work list is the home; charts live one level down. For support, moderation, approvals.
- **The object.** The home is the thing itself: a map, a floor plan, a timeline, a board. Numbers sit on it.

**Goes wrong:** four stat cards with arrows and no meaning · red and green without context · a sidebar of 20 icons · charts that animate on every visit · a spinner for the whole page instead of each panel · the empty first day designed last.
**Phone:** not the same dashboard. The answer, what needs you, and one chart. Tables become rows with two facts and a chevron. Bottom bar with 3 to 5 places ([tab bar](../../elements/tab-bar.md)).
**Build:** [numbers and data](../../elements/numbers-data.md), [states](../../elements/states-empty-404-loaders.md). An app almost always has its own system: use that, and take only `.skeleton`, `.state`, `toast`, `menu` from the kit if they are missing. State in words, never a coloured dot ([rule](../../checks.md)).
