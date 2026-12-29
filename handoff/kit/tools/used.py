"""python3 used.py <agent output jsonl> : guide files touched, in order, and the calls of verify.mjs"""
import json,sys,re
seen=[];ver=[]
for line in open(sys.argv[1]):
    try: d=json.loads(line)
    except Exception: continue
    c=(d.get('message') or {}).get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')!='tool_use': continue
        s=json.dumps(b['input'])
        for m in re.findall(r'guide/([\w./-]+\.(?:md|mjs|js|py|json))',s):
            if m not in seen: seen.append(m)
        ver+=re.findall(r'verify\.mjs\\?"? (\w+)',s)
from collections import Counter
print('\n'.join(seen)); print(Counter(ver))
