from pathlib import Path
import json, hashlib,base64,sys
root=Path(__file__).resolve().parent
out=Path('/workspace/Side-B-02')
kit=Path('/workspace/Side-B')
test='--test' in sys.argv
template=(root/'review.html').read_text()
if test:
    files={k:f'<h1>Test {k}</h1>'.encode() for k in 'DEFA'}
else:
    files={k:(root.parent/v/'index.html').read_bytes() for k,v in json.loads((root/'key.json').read_text()).items()}
    files['A']=(kit/'A.html').read_bytes()
    assert len(set(files.values()))==4
    for k,data in files.items():
        assert len(data)>2000 and b'</html>' in data.lower()
        (out/(k+'.html')).write_bytes(data)
    (root/'hashes.json').write_text(json.dumps({k:hashlib.sha256(v).hexdigest() for k,v in files.items()}))
data={k:base64.b64encode(v).decode() for k,v in files.items()}
dest=root/'test.html' if test else out/'Review.html'
dest.write_text(template.replace('/*ENTRIES*/',json.dumps(data)))
if not test:
    fonts={(kit/'Font licenses.txt').read_text()}
    for folder in ['light','night','free']:
        for glob in ['licenses/**/*','node_modules/@fontsource*/*/LICENSE*']:
            for file in (root.parent/folder).glob(glob):
                if file.is_file(): fonts.add(file.read_text())
    licenses='\n\n'.join(sorted(fonts))
    (out/'Licenses.txt').write_text(licenses)
    with dest.open('a') as fd:
        fd.write('\n<script type="application/json" id="licenses">'+json.dumps(licenses).replace('<',r'\u003c')+'</script>\n')
print('Bundle size',dest.stat().st_size)
