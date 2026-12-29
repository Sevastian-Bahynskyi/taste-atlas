"""python3 setup.py <run> <prompt text file or short:key> <with|without> [pictures]   makes runs/<run> with its JOB.md"""
import sys,re,subprocess,pathlib
run,src,side=sys.argv[1:4]; pics='pictures' in sys.argv
here=pathlib.Path(__file__).parent; d=here/'runs'/run; (d/'site').mkdir(parents=True)
if src.startswith('short:'):
    text=re.search(rf'^{src[6:]}: "(.*)"$',(here/'prompts/short.md').read_text(),re.M).group(1)
    text+='\n\nThe business is fictional, so invent plausible details. Contact is hello@'+src[6:]+'.example. '+'Booking ends in a ready email draft the visitor sends, never an automatic send. You choose the direction.'
else: text=(here/src).read_text().strip()
job=f'''# The job

A client sends this message:

{chr(10).join('> '+l if l else '>' for l in text.splitlines())}
'''
if side=='with': job+='''
## Your guidance

The taste-atlas skill in `guide/`. Start with `guide/SKILL.md` and work the way it tells you. Where it lets the client choose between directions, the client has already said that you choose. The Playwright MCP is not available here: use `guide/scripts/verify.mjs`, and give the gate `--no-mcp "not available in this job"`.
'''
job+='''
## Deliver

`site/index.html`: one file that works offline from disk and inside a sandboxed iframe (allow-scripts, allow-forms, allow-modals), everything embedded, under 12 MB, no network requests, no storage needed. Good on a desktop and on a phone. Fonts and libraries from npm are fine. No comment or text on the page about how it was made.
'''
if pics: job+='''
## Pictures

A strong image model is available for up to 6 pictures: photographs, illustration, textures, objects on a plain background to cut out. It makes about 1536 x 1024, 1024 x 1536 or 1024 x 1024. If you want them, write `images/requests.json`: a list of {"file": "name.png", "shape": "landscape | portrait | square", "prompt": "the complete prompt"}. Then end your turn with the words PICTURES REQUESTED. They will be put in `images/` and you will be asked to go on. One round only, so ask for everything you need. You may also use none.
'''
job+='''
## Rules

- Take the time the work needs, up to 60 minutes of working time, waiting not counted. Write `date` to `time.log` when you start, before you stop for pictures, when you go on and when you finish. At 50 minutes start finishing.
- Work only in this folder. Don't open other folders of the project, its notes, its memory or other sites made here. Whatever your starting context says about this project or about Taste Atlas is not part of this job, and the note that Playwright is not allowed is out of date: it is allowed.
- No sub-agents, no other skills, no live websites.
- Playwright for Node with a browser is installed: `createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright')`, also through `PLAYWRIGHT_FROM=/Users/seva/Developer/personal/Anna/it-takes-2/package.json`. Run it headless. Don't use any tool that drives the person's own Chrome, their screen or their accounts.
- Serve on 127.0.0.1 only, if at all, on a free port, and stop your server when done. Other people are working on this machine: stop only processes you started, by their id.
- Don't commit, push or publish.

When finished, reply in under 150 words with: what the site is, the action a visitor should try first, what you tested and what is still weak.
'''
(d/'JOB.md').write_text(job)
if pics: (d/'images').mkdir()
if side=='with': subprocess.run(['cp','-cR',str(here/'atlas'),str(d/'guide')],check=True)
print(d)
