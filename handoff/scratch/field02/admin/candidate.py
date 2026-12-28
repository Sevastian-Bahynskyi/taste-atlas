from pathlib import Path
import difflib,subprocess
root=Path(__file__).parent/'atlas'
patch=''
def edit(name,fn):
    global patch
    path='skills/taste-atlas/'+name+'.md'
    original=subprocess.check_output(['git','-C','/workspace/taste-atlas','show','004a9c3:'+path]).decode()
    new=fn(original)
    assert new!=original
    patch+=''.join(difflib.unified_diff(original.splitlines(True),new.splitlines(True),'a/'+path,'b/'+path))
    (root/path).write_text(new)
edit('SKILL',lambda s:s.replace('**Add something people will tell a friend about**, and carry its idea into the price list, the smallest control and the last screen.', '**Give people something to tell a friend about.** Let the identity hold the page together. A gesture can earn its place once.'))
def make(s):
    start=s.index('An ordinary request')
    stop=s.index('### Let them choose',start)
    s=s[:start]+'''Sketch the answer another agent would give. Name the likely picture, layout, motifs and first action. Keep it as a rival to beat.

For an open brief, try two or three ways of seeing the subject. Start one from a detail in the work itself. Look outside its industry for another. What could a visitor discover here that a still picture could never show?

Write a short brief for each. What part of this business shapes the type, colour and pictures? Describe the opening composition, what someone does, what changes as they do it and the moment it lands. Which part needs the most convincing art? Try that part early. Change medium if it looks cheap.

Compare the ideas side by side before polishing. Cover the names. If two tell the same story in the same pictures, keep the stronger. If both resemble your predicted answer, change what the visitor explores and how they see it, then sketch again. Changing the palette or swapping a click for a drag barely changes the experience.

Try the strongest moment at real size on a phone. Can a newcomer discover it without coaching? Would they want to do it again? A quiet site can surprise through what it reveals. Respect requests for stillness. Check [familiar defaults](slop.md) and find [working pieces](special.md) when useful.

'''+s[stop:]
    s=s.replace('Share pictures, models and dull parts, so the ones not chosen still pay for something.', 'Share code and assets where they leave the directions distinct.')
    s=s.replace('its purpose, what draws the eye, the layout, what moves, and what the chosen idea does there.', 'its purpose, what draws the eye and what changes from the previous view.')
    s=s.replace('Take one everyday control all the way in the same material: press, answer, undo, failure.', 'Test one everyday control through action, feedback, undo and failure.')
    return s
edit('make',make)
def bar(s):
    start=s.index('For a movement,')
    stop=s.index('Choose two or three',start)
    return s[:start]+'''Try the action the design depends on before polishing. Record the full view before, during and after it on desktop and phone. For movement inside one element, use `verify.mjs strip <url> --sel "<css>" --do tap` (or `flick`, `hold`, `play`, `scroll`). The gate scrolls. A click elsewhere tells you nothing about this moment.

Watch it at normal speed. Try going back and interrupting it. Does the visitor gain anything over a direct cut? If the still wins, rethink the action or cut it. Keep the task easy with reduced motion.

'''+s[stop:]
edit('bar',bar)
Path('/workspace/Side-B-02/Direction-candidate.patch').write_text(patch)
