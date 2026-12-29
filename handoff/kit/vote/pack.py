"""python3 vote/pack.py   letters are drawn once per pair and kept in key.json; writes vote/out/"""
import json,re,secrets,hashlib,shutil,pathlib,sys
v=pathlib.Path(__file__).parent; n=v.parent; out=v/'out'; (out/'s').mkdir(parents=True,exist_ok=True)
kf=v/'key.json'; key=json.loads(kf.read_text()) if kf.exists() else {}
pairs=[]
for p in json.loads((v/'pairs.json').read_text()):
    if sys.argv[1:] and p['key'] not in sys.argv[1:]: continue
    runs=[p['key']+'-1',p['key']+'-2']
    if not all((n/'runs'/r/'site/index.html').exists() for r in runs): print('not ready',p['key']); continue
    if p['key'] not in key: secrets.SystemRandom().shuffle(runs); key[p['key']]=dict(zip('AB',runs))
    e={k:p[k] for k in('key','name','kind')}
    src=p['prompt']; e['message']=re.search(rf'^{src[6:]}: "(.*)"$',(n/'prompts/short.md').read_text(),re.M).group(1) if src.startswith('short:') else (n/src).read_text().strip()
    for l,r in key[p['key']].items():
        b=(n/'runs'/r/'site/index.html').read_bytes(); name=f"s/{p['key']}-{l.lower()}.txt"; (out/name).write_bytes(b); e[l]=name; print(p['key'],l,round(len(b)/1e6,1),'MB',hashlib.sha256(b).hexdigest()[:12])
    pairs.append(e)
kf.write_text(json.dumps(key,indent=1))
(out/'index.html').write_text((v/'page.html').read_text().replace('/*PAIRS*/',json.dumps(pairs)))
print(len(pairs),'pairs')
