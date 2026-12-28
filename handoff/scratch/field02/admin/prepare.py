from pathlib import Path
src=Path('../field01/admin')
raw=(src/'review.html').read_text().replace('Blind review 01','Motion review 02').replace('Side B · 01','Side B · 02')
raw=raw.replace('data-id="A">A','data-id="D">D').replace('data-id="B">B','data-id="E">E').replace('data-id="C">C','data-id="A" title="Previous baseline">A')
raw=raw.replace('value="A">A','value="D">D').replace('value="B">B','value="E">E').replace('value="C">C','value="A">A')
raw=raw.replace('Switch between A, B and C. Each opens from the beginning.', 'D and E are new. A is the original benchmark. Select the same letter again to replay the opening.').replace("Choose a favorite and decide separately whether any site is exceptional.", "Explore the prints on each site. Was there an interaction you wanted to repeat?").replace('What decided it for you?', 'Which moment, if any, did you want to replay?').replace('A moment you remember, a detail you distrust, or something you wanted to do but couldn’t…', 'What felt special? Where did it lose you?').replace('Which, if any, felt exceptional?', 'Which felt exceptional while using it?').replace('Which would you keep?', 'Which site would you keep?')
raw=raw.replace('allow-scripts allow-modals','allow-scripts allow-modals allow-forms').replace('id="judge">Vote','id="judge">Vote')
raw=raw.replace("go('A');","go(['D','E','A'].includes(location.hash.slice(1)) ? location.hash.slice(1):'D');")
raw=raw.replace('<nav aria-label="Choose a site">','<nav aria-label="Choose a site or replay the current one">')
raw=raw.replace('>A</button></nav>', '>A</button></nav>').replace('data-id="D"', 'data-id="D" title="View D from the start"').replace('data-id="E"', 'data-id="E" title="View E from the start"')
raw=raw.replace('grid-template-columns:1fr auto 1fr','grid-template-columns:1fr auto 1fr').replace('flex:1;background:#272729','flex:1;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr);background:#272729')
raw=raw.replace("<div class=\"tools\">",'''<div class="tools"><button id="restart" title="Replay current site" aria-label="Replay current site"><svg viewBox="0 0 20 20"><path d="M3 9a7 7 0 1 1 1.8 5.7M3 3v6h6"/></svg></button>''').replace('@media(max-width:360px){header','@media(max-width:420px){#restart{display:none}}@media(max-width:360px){header')
raw=raw.replace("by('phone').onclick", """by('restart').onclick=()=>go(document.querySelector('[data-id][aria-pressed=true]').dataset.id);
by('phone').onclick""")
raw=raw.replace('max-width:800px','max-width:920px')
Path('admin/review.html').write_text(raw)
test=(src/'test.cjs').read_text().replace('/Side-B/','/Side-B-02/').replace("'ABC'","'DEA'").replace("id!=='A'","id!=='D'").replace('[value=B]', '[value=E]').replace('Side B · 01','Side B · 02').replace('Keep — B','Keep — E')
Path('admin/test.cjs').write_text(test)
raw=raw.replace('data-id="A"','data-id="F" title="View F from the start">F</button><button aria-pressed="false" data-id="A"').replace('D and E are new.', 'D, E and F are new.').replace("['D','E','A']", "['D','E','F','A']")
for kind, name in [('radio','keep'),('checkbox','great')]:
    one=f'<label class="pick"><input type="{kind}" name="{name}" value="A">A</label>'
    raw=raw.replace(one,one.replace('A','F')+one)
raw=raw.replace('Still to see — ', 'New sites left — ').replace('Object.keys(entries).filter(k=>!visit.has(k))', "Object.keys(entries).filter(k=>k!=='A'&&!visit.has(k))").replace('You’ve opened all three sites.', 'You’ve opened all three new sites. A is the original.')
raw=raw.replace('</style>', """
nav button[data-id="A"]{border:1px solid #67676b;margin-left:4px;position:relative}
nav button[data-id="A"]::before{content:"";position:absolute;background:#4f4f50;left:-6px;width:1px;height:20px}
@media(max-width:730px){#restart{display:none}}
@media(max-width:385px){nav button{min-width:31px;padding:0 6px}#brief{padding:0 3px}header{gap:4px}}
@media(max-width:350px){.tools{gap:0}header{padding:7px 4px}#judge{padding:0 6px}}
</style>""")
Path('admin/review.html').write_text(raw)
test=test.replace("'DEA'","'DEFA'").replace("410,601,780,801,920,1280","410,601,650,731,780,801,920,921,1280")
Path('admin/test.cjs').write_text(test)
