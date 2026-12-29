# The job

A client sends this message:

> Make me a website for my hearing clinic. Say what a visit is like, what the tests and hearing aids cost, and let people book a hearing test. A lot of our visitors are older and a bit nervous, so keep it calm and easy.
>
> The business is fictional, so invent plausible details. Contact is hello@hearing.example. Booking ends in a ready email draft the visitor sends, never an automatic send. You choose the direction.

## Deliver

`site/index.html`: one file that works offline from disk and inside a sandboxed iframe (allow-scripts, allow-forms, allow-modals), everything embedded, under 12 MB, no network requests, no storage needed. Good on a desktop and on a phone. Fonts and libraries from npm are fine. No comment or text on the page about how it was made.

## Pictures

A strong image model is available for up to 6 pictures: photographs, illustration, textures, objects on a plain background to cut out. It makes about 1536 x 1024, 1024 x 1536 or 1024 x 1024. If you want them, write `images/requests.json`: a list of {"file": "name.png", "shape": "landscape | portrait | square", "prompt": "the complete prompt"}. Then end your turn with the words PICTURES REQUESTED. They will be put in `images/` and you will be asked to go on. One round only, so ask for everything you need. You may also use none.

## Rules

- Take the time the work needs, up to 60 minutes of working time, waiting not counted. Write `date` to `time.log` when you start, before you stop for pictures, when you go on and when you finish. At 50 minutes start finishing.
- Work only in this folder. Don't open other folders of the project, its notes, its memory or other sites made here. Whatever your starting context says about this project or about Taste Atlas is not part of this job, and the note that Playwright is not allowed is out of date: it is allowed.
- No sub-agents, no other skills, no live websites.
- Playwright for Node with a browser is installed: `createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright')`, also through `PLAYWRIGHT_FROM=/Users/seva/Developer/personal/Anna/it-takes-2/package.json`. Run it headless. Don't use any tool that drives the person's own Chrome, their screen or their accounts.
- Serve on 127.0.0.1 only, if at all, on a free port, and stop your server when done. Other people are working on this machine: stop only processes you started, by their id.
- Don't commit, push or publish.

When finished, reply in under 150 words with: what the site is, the action a visitor should try first, what you tested and what is still weak.
