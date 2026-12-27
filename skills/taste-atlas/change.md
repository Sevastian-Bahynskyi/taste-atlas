# Change a page that exists

Keep what earns its place. Where the page feels generic, find something better in the subject.

## 0. Keep it safe

Check the [Playwright MCP](SKILL.md#before-a-web-job-the-playwright-mcp). Use a branch or copy. Run the site. Note what must survive, including addresses, anchors, forms, analytics, required text, translations, tests and editor fields. Find the project's tokens and components.

## 1. Look

Use the page as a visitor. Scroll to the end, try the menu and controls, and read the console. Keep the same URL and private output folder from the first measurement to the last.

```sh
node <skill>/scripts/verify.mjs map <url> --out <folder>
node <skill>/scripts/verify.mjs story <url> --out <folder>
node <skill>/scripts/verify.mjs audit <url> --out <folder>
```

Open the band pictures and both story sheets. Save copies of the sheets for comparison before the next run replaces them.

## 2. Understand

- What is this and what is good about it? Find a fact or product the design hides.
- Who visits and what for? Try the main task at 390 × 844. Where did you hesitate?
- Does the first screen answer their question? Find missing, repeated and misplaced information. Check [what this page needs](sites/page-types.md).
- What would a stranger think the company does, and how well?

## 3. Decide about every part

Use the band numbers from `map`. Give each important part a verdict and a reason.

| Verdict | When |
|---|---|
| Keep | It works and has character. Leave it alone. |
| Restyle | The form suits the content. The type, spacing, colour or pictures let it down. |
| Rebuild | The content deserves a different form. |
| Merge, move or remove | It repeats, comes at the wrong moment or has nothing true to say. |
| Add | A visitor needs it or would love it. |

Can you see and want the thing? Find your way from the menu? Enjoy comparing the collection? See the claims demonstrated? Trust the proof? Understand a price, button or error before acting? Does the footer help? Would anyone miss this part?

## 4. How far to go

| Request | Scope |
|---|---|
| Polish, tidy, update | Keep the look. Improve weak sections, pictures, spacing, type and states. |
| Remove the AI look | Replace [generic choices](slop.md) with decisions from the subject. Look hardest at the opening. |
| Redesign, make it wow, improve without limits | Revisit the structure and look with steps 2 to 4 of [make.md](make.md). Keep the facts and functions. |

Preserve a known brand's name, logo and recognisable colour. If two directions fit the brief equally well, try the bolder one on the branch.

## 5. One system under it

Use `map` to see which choices repeat. Reuse tokens where the intent matches. Let the gaps show what belongs together, the type show what matters and the edges guide the eye. Ask what each colour does and which boxes could go.

## 6. Give it something of its own

Look for the strongest content the page hides. Try a [running piece](special.md) that lets someone explore the products, enter the place or see the claim working. [Make the missing pictures](make.md#3-get-the-pictures).

## 7. Build

Work through structure, shared styles, individual verdicts, the main moment, motion, states and the phone. Try the main moment alone before fitting it in. Keep changes reversible and check what must survive after each.

## 8. Compare, fix, hand over

Put the new page beside the original and the best work you can find. Follow [the rounds](bar.md). Revisit the list from step 0 in the MCP browser. Finish with [step 8 of make.md](make.md#8-make-sure-it-works) and `gate <url> --job change`.

Explain the changes band by band. Say what stayed, what you checked and what the person still needs to supply. [Fernway](builds/fernway/README.md) shows the whole path.
