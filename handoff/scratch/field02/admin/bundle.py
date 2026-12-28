"""Bundle the original draw, or rebuild it from the frozen anonymous pages."""
from pathlib import Path
import base64
import hashlib
import json
import sys

root = Path(__file__).resolve().parent
workspace = root.parents[2]
out = workspace / 'Side-B-02'
kit = workspace / 'Side-B'
test = '--test' in sys.argv
template = (root / 'review.html').read_text()
key = root / 'key.json'
if test:
    files = {k: f'<h1>Test {k}</h1>'.encode() for k in 'DEFA'}
else:
    if key.exists():
        mapping = json.loads(key.read_text())
        assert set(mapping) == set('DEF') and len(set(mapping.values())) == 3
        files = {k: (root.parent / mapping[k] / 'index.html').read_bytes() for k in 'DEF'}
        texts = {(kit / 'Font licenses.txt').read_text()}
        for name in mapping.values():
            for glob in ['licenses/**/*', 'node_modules/@fontsource*/*/LICENSE*']:
                for file in (root.parent / name).glob(glob):
                    if file.is_file():
                        texts.add(file.read_text())
        licenses = '\n\n'.join(sorted(texts))
    else:
        files = {k: (out / (k + '.html')).read_bytes() for k in 'DEF'}
        licenses = (out / 'Licenses.txt').read_text()
    files['A'] = (kit / 'A.html').read_bytes()
    assert len(set(files.values())) == 4
    hashes = {k:hashlib.sha256(data).hexdigest() for k,data in files.items()}
    if not key.exists():
        assert hashes == json.loads((root / 'hashes.json').read_text())
    for k,data in files.items():
        assert len(data) > 2000 and b'</html>' in data.lower()
        (out / (k + '.html')).write_bytes(data)
    (root / 'hashes.json').write_text(json.dumps(hashes))
    (out / 'Licenses.txt').write_text(licenses)
data = {k:base64.b64encode(v).decode() for k,v in files.items()}
dest = root / 'test.html' if test else out / 'Review.html'
page = template.replace('/*ENTRIES*/',json.dumps(data))
if not test:
    page += '\n<script type="application/json" id="licenses">'+json.dumps(licenses).replace('<',r'\u003c')+'</script>\n'
dest.write_text(page)
print('Bundle size', dest.stat().st_size)
