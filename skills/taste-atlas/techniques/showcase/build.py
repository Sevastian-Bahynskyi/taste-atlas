#!/usr/bin/env python3
"""Build showcase.html from showcase/shell.html + demos/*.js (+ demos/*.css).
Each demos/<nn>-<id>.js calls DEMOS.push({...}) (see BRIEF.md). "media:<file>" strings are inlined
from showcase/media/ as data URIs. Usage: python3 -I showcase/build.py [--out name] [--only a,b]"""
import base64, json, mimetypes, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
args = sys.argv[1:]
out = "showcase"
only = None
if "--out" in args: out = args[args.index("--out") + 1]
if "--only" in args: only = set(args[args.index("--only") + 1].split(","))
meta = {"title": "Taste Atlas showcase", "sub": "Original demos, rebuilt from real references."}
def media(m):
    f = HERE / "media" / m.group(1)
    mime = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
    return '"data:%s;base64,%s"' % (mime, base64.b64encode(f.read_bytes()).decode())
js, css = [], []
for f in sorted((HERE / "demos").glob("*.js")):
    if only and not any(o in f.stem for o in only): continue
    js.append("// ---- %s\n%s" % (f.name, re.sub(r'"media:([^"]+)"', media, f.read_text())))
    c = f.with_suffix(".css")
    if c.exists(): css.append(c.read_text())
html = (HERE / "shell.html").read_text()
html = (html.replace("<title>__TITLE__</title>", "<title>%s</title>" % meta["title"])
            .replace("/*__META__*/{}", json.dumps(meta))
            .replace("/*__DEMOS__*/", "\n".join(js))
            .replace("/*__DEMO_CSS__*/", "\n".join(css)))
p = HERE / (out + ".html")
p.write_text(html)
n = len(re.findall(r"DEMOS\.push\(", "\n".join(js)))
print(f"{p} demos={n} size={p.stat().st_size/1024:.0f}KB")
if p.stat().st_size > 12 * 1024 * 1024: sys.exit("FAIL: page over 12 MB")
