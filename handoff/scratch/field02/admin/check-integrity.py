"""Verify the frozen sites and reviewer using only the anonymous handoff."""
import base64
import hashlib
import json
from pathlib import Path
admin = Path(__file__).resolve().parent
workspace = admin.parents[2]
sites = workspace/'Side-B-02'
bundle = (sites/'Review.html').read_text()
payload = json.JSONDecoder().raw_decode(bundle.partition('const entries=')[2])[0]
assert list(payload)==list("DEFA")
expected=json.loads((admin/'hashes.json').read_text())
for label in payload:
    raw=(sites/f'{label}.html').read_bytes()
    assert hashlib.sha256(raw).hexdigest()==expected[label]
    assert base64.b64decode(payload[label],validate=True)==raw
    assert b'hello@sideb.example' in raw
    assert b'/workspace/scratch/field02/' not in raw
    print(label,'review and standalone HTML match')
assert (sites/'A.html').read_bytes()==(workspace/'Side-B'/'A.html').read_bytes()
print('A matches the first trial byte for byte')
sources = [hashlib.sha256(f.read_bytes()).hexdigest() for f in admin.parent.glob('*/index.html')]
assert len(sources) == 3 and len(set(expected.values())) == 4
assert set(sources) == {expected[label] for label in 'DEF'}
print('Every final raw build included once')
