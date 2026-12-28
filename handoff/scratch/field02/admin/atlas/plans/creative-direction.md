# From one sentence to a site worth choosing, 28 December 2026

The goal: a vague, ordinary request should get what an expert would have got with a long, deliberate brief.

## What changed

| Before | Now | Why |
|---|---|---|
| Three openings in words, the agent picks one, then builds it | The agent looks past its first idea, writes the brief an art director would have sent for two or three, builds one deciding moment of each and stops for one answer ([make.md](../skills/taste-atlas/make.md#let-them-choose-by-trying)) | People can point at something that moves. They can't point at a design term |
| "Decide, say it in a line" for everything | One decision belongs to the person when they left the look open. A request that already gives the direction is built. "You choose" is respected | Tried on three kinds of request, below |
| Nothing kept the decision | `choose.mjs` shows one direction at a time, keeps the person's words, earlier choices and a frozen copy of the sample. The gate fails on an open or changed direction | A fresh session can go on, and the build has its starting code and its target |
| Missing Playwright tools stopped the job until a restart | `browser.mjs` drives the same server from the shell | This happened on the day. The whole pilot ran that way |
| Three compare rounds by the agent that made the page | Then a fresh critic, a full pass, and a second one who compares blind ([bar.md](../skills/taste-atlas/bar.md#a-fresh-critic)) | See what it found, below |

The four pages every web job can load have 2,895 words, against 2,894 before.

## The pilot

Request: "Make me a website for my café." Nothing else. The café, Edda's, is made up. Three directions: wipe a steamed-up window, lean in to half-heard tables, pull plates down a long red table. The owner of this repository had delegated the pick for this pilot in writing, and the record says so. The steamed window won.

How the idea reaches the rest: ticking a dish draws the tick through a small steamed pane, and unticking steams it over. The menu shows each dish through its own wiped glass. The window remembers what you always have and asks "the usual?" next time. You can write on the window with a finger and send it as a link; the friend finds it written there. The last window looks out from inside, so the name reads backwards.

Checked: three distinct rounds before the critic and two after, the full gate, freshness, a visit with the wheel, keys and pointer at 1440 and 390, notes opened as the person who gets them, 200 % zoom, no WebGL, and no frames drawn at rest.

**The first critic** (fresh, no notes) found eight things the maker had stopped seeing. The tart sank through its stand, cup handles stopped short of the cup, "Find us" showed no address, typing erased a drawing. All eight were fixed.

**The second critic** compared before and after without knowing which was which. It kept the new one, 94 % sure, and named four more weak spots. Those were fixed afterwards and have not been judged by anyone else.

## What testing caught in the tools

- A press made through the Playwright MCP was saved as the person's approval, because that browser hides that it is automated. Agents now get a `/?test` address that never saves.
- The one-file version failed in a real host that blocks scripts from data addresses. Modules are now joined into the page's own script, and a test runs it under that rule.

## Two more requests, decision stage only

- "I need a website for our choir." gave stepping into a row of singers, holding a note that the others carry on, and turning a pencilled score. No first gesture came back from the café. One of them used handwriting again, which is a habit to watch.
- A detailed request for a piano tuner ("no animation at all", like a well set invoice) got no picker and no added effects.

Both were written by the agent that wrote the text. A stranger's agent has not been tried.

## Time and usage

Read from the session's own log. One session did the tool, the text, the tests and the pilot, so the shares are estimates. Weighted like the public prices: output 5, new input 1.25, cached input 0.1.

| Step | Minutes | Output tokens |
|---|---|---|
| From the request to three working choices | 11.6 | 64,000 |
| Trying the choice flow, faults included | 1.6 | 8,000 |
| Planning and building the site from the winner | 9.7 | 50,000 |
| Three rounds, first gate and its fixes | 11.2 | 21,000 |
| Two critics | 5.6 and 7.3 | 19,000 |
| Full pass after the first critic | 13.9 | 24,000 |
| Last four fixes, final gate, publishing | about 7 | 14,000 |

- **The choice fits the budget.** Two samples were thrown away, about 6 % of the work up to the first gate. The winner's code, the modelled food and the room all went into the site.
- **The critic does not.** The two critics alone cost about 28 % on top of the work up to the first gate, and roughly 60 % with the fixes they led to. They also made the largest visible jump. Worth it for a page that matters. For a small job, one critic and one pass is the cheaper half.
- There is no matched build from an expert brief to compare with, so "10 to 15 % extra" is neither met nor missed as a whole.

## What this does not show

One pilot on one subject, by the agent that wrote the instructions. It does not show parity with an expert brief, and nobody outside has judged it. The next step would be a matched blind test: the same model and tools, one session with a vague sentence and this skill, one with a brief written by a working art director, on two subjects neither has seen, judged by people who don't know which is which. Not started.
