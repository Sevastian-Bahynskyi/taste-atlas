# Change a page that exists

For "improve this", "redesign it", "remove the AI look", "make it wow". You will look at the page, understand it, decide about every part of it, and leave it clearly better. Removing the bad things is only half: a page with its slop taken out and nothing put in its place is just emptier.

## 0. Keep it safe

Check first that you have the [Playwright MCP](SKILL.md#before-a-web-job-the-playwright-mcp). Work on a branch or a copy. Run the site and see it work. Write down what must survive: addresses and anchors, form targets, analytics, texts that are legally needed, translations, tests, the content editor's fields. Read how the project does tokens and components; you will use its way.

## 1. Look

First as a visitor, in the MCP browser: open it, scroll to the end with the wheel, open the menu, press what can be pressed, read the console. Then measure:

```
node <skill>/scripts/verify.mjs map <page>      every band: what it holds, layout, spacing, pictures; plus a picture of each
node <skill>/scripts/verify.mjs story <page>    the whole scroll on one sheet, desktop and phone
node <skill>/scripts/verify.mjs audit <page>    broken things and slop signs, with places
```

Then **open the pictures**. All of them, both sizes. Keep the `story` sheet: it is your "before". If no browser runs at all, read the source and say that you didn't see it.

## 2. Understand

Write short answers:

- **What is this, and what is good about it?** Read the text for facts the design is hiding: a real number, an odd detail, a strong product. They are usually buried in the fourth paragraph.
- **Who comes, and what for?** Do the main task yourself in the MCP browser at 390 × 844. Where did you hesitate, search, or scroll past something you needed?
- **Does the structure serve them?** Is the first screen about the visitor's question? Is anything missing (price, how it works, who is behind it, where, what happens next)? Said twice? In the wrong order? Which bands could go without anyone noticing? [What each type of page must answer](sites/page-types.md).
- **What does it look like it is?** Say in one sentence what a stranger would think this company does, and how good they would think it is.

## 3. Decide about every part

One line per band and per important element, with the verdict and the reason. Use the band numbers from `map`.

| Verdict | When |
|---|---|
| **keep** | it works and has character. Say so, and don't touch it |
| **restyle** | right content, right layout, weak type, spacing, colour or picture |
| **rebuild** | right content, wrong form: six products in six text boxes, a process as three icons |
| **merge / move / remove** | it repeats, comes at the wrong moment, or has nothing true to say |
| **add** | something the visitor needs or would love isn't there |

Questions that find the verdict:

- **First screen:** Do I see the thing? Do I want it? Could the headline sit on any site?
- **Menu:** Can I get anywhere in two moves, on a phone too? Is the current place clear?
- **Collection:** Is it a pleasure to go through? Are there pictures, prices, a way to compare? Does the display suit how many there are?
- **Features, benefits:** Is each one shown or only claimed? Which one deserves half a screen, which only a line?
- **Proof:** Is it real, with a name? Invented counts and quotes go.
- **Prices, forms, basket:** Clear before pressing? What happens on error, while waiting, after?
- **Text:** Would a person say it out loud? Does the button say what happens?
- **Footer:** Does it help, or is it a pile of links?
- **All of them:** Does it look made for this company? Would it be noticed if it were gone?

## 4. How far to go

| They said | You change |
|---|---|
| "polish", "tidy", "update" | same look, done properly: spacing, type, states, pictures, the weak bands |
| "deslopify", "looks like AI" | every sign removed **and replaced by a decision** from the subject; the form of generic bands; the first screen nearly always |
| "redesign", "make it wow", "better" with no limit | a new look and structure with the same facts and functions: steps 2 to 4 of [make.md](make.md), then come back |

A known brand keeps its name, logo and recognisable colour. "Looks like AI" is not a brand: violet gradients on near-black may go entirely.

When unsure between two levels take the bolder one, on the branch, and say so. Asking for a better page and getting the same page with other corners is the usual disappointment.

## 5. One system under it

`map` prints what the page really uses. Typical findings and what to do:

| It shows | Do |
|---|---|
| 14 or more spacing values, odd ones | one scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128), set as tokens; replace, don't add |
| every band padded the same | let content decide: a dense list close, a big picture to the edges, air before something important |
| gap between cards larger than or equal to the padding inside, headings as far from their own text as from the text above | closer to what they belong to: the gap inside a group is clearly smaller than the gap around it |
| 9 or more font sizes, all between 14 and 40 px | four or five sizes with a real jump; largest at 4 to 10 times the body |
| one grotesque in three weights | a face that suits the subject, at least for headings |
| four or more corner sizes | two, with the inner corner = outer corner minus the gap |
| many left edges | two or three lines the eye can follow down the page |
| a colour that is only on buttons and one word | colour with a job: a ground, a picture, the product. Or fewer colours, used larger |
| grey text on grey boxes | contrast first; then ask whether the boxes are needed |

## 6. Give it something of its own

The best chance is nearly always the strongest content the page already has but hides. Look at it with [special.md](special.md): the products as something you can turn and spin, the process as a scene you scroll through, the place as a place, the main claim shown working. One such thing done well changes how the whole page is judged; add more if the page has the content.

It must have pictures. If the old page had none, make them: step 3 of [make.md](make.md).

## 7. Build

In this order, so that nothing is styled twice: structure and content → system (tokens, type, grid) → every part by its verdict → the special thing (alone first, then in place) → motion and states → the phone. Commit in steps that can be undone. Keep working things working after each.

## 8. Compare, fix, hand over

```
node <skill>/scripts/verify.mjs beside <new page> --with <old page>,<a page you admire>
```

The old page must look clearly weaker at a glance. If the difference needs explaining, you haven't gone far enough. Then the rounds in [bar.md](bar.md) and step 8 of [make.md](make.md), plus the list from step 0: try every form, link and address in the MCP browser.

**An example, start to finish:** [Fernway](builds/fernway/README.md), a plant rental page with every sign in [slop.md](slop.md), before and after.

Tell them: what you changed and why, band by band in short lines; what you kept; what they need to supply (photos, true numbers); what you checked.
