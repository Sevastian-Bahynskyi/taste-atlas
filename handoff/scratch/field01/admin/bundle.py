from pathlib import Path
import json,hashlib,base64,sys
root=Path(__file__).resolve().parent
out=Path('/workspace/Side-B')
test='--test' in sys.argv
template=(root/'review.html').read_text()
if test:
    files={k:f'<h1>Test {k}</h1>'.encode() for k in 'ABC'}
else:
    files={k:(root.parent/v/'index.html').read_bytes() for k,v in json.loads((root/'key.json').read_text()).items()}
    assert len(set(files.values()))==3
    for k,data in files.items():
        assert len(data)>2000 and b'</html>' in data.lower()
        (out/(k+'.html')).write_bytes(data)
    (root/'hashes.json').write_text(json.dumps({k:hashlib.sha256(v).hexdigest() for k,v in files.items()}))
data={k:base64.b64encode(v).decode() for k,v in files.items()}
dest=root/'test.html' if test else out/'Review.html'
dest.write_text(template.replace('/*ENTRIES*/',json.dumps(data)))
print('Bundle size',dest.stat().st_size)
if not test:
    fonts={}
    for folder in ['east','north','west']:
        for file in (root.parent/folder/'node_modules').glob('@fontsource*/*/LICENSE*'):
            fonts[file.parent.name]=file.read_text()
    licenses='\n\n'.join(f'{name}\n{fonts[name]}' for name in sorted(fonts))
    (out/'Font licenses.txt').write_text(licenses)
    with dest.open('a') as fd:
        fd.write('\n<!-- Font licenses for the build kit\n'+licenses.replace('--','—')+'\n-->\n')
