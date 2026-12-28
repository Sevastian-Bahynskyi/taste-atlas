# Outlines of T A S E L in the free face each named style uses (Google Fonts: OFL or Apache), as compact SVG paths for
# the hero (src/lib/letters.js). Each glyph is scaled to 1000 high, y down: { face: { letter: [width, path] } }.
# Run by hand when a face is added: pip install fonttools && python3 scripts/letters.py
import json, os, re, subprocess, tempfile
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
HERE = os.path.dirname(os.path.abspath(__file__))
TMP = tempfile.mkdtemp()
F = {  # face key: Google Fonts css2 family query
 "swiss": "Inter+Tight:wght@800", "medieval": "UnifrakturCook:wght@700", "bauhaus": "Jost:wght@800",
 "constructivism": "Anton", "deco": "Limelight", "memphis": "Bungee", "psychedelic": "Shrikhand",
 "y2k": "Michroma", "pixel": "Press+Start+2P", "western": "Rye", "luxury": "Bodoni+Moda:wght@500",
 "seventies": "Caprasimo", "acid": "Unbounded:wght@800", "gothic": "Pirata+One", "riso": "Archivo+Black",
 "halftone": "Bangers", "bubble": "Bagel+Fat+One", "chrome": "Syne:wght@800", "vapor": "Monoton",
 "kinetic": "Anybody:wdth,wght@100,900", "average": "Inter:wght@700", "kawaii": "Mochiy+Pop+One",
}
out = {}
for k, q in F.items():
    p = f"{TMP}/{k}.ttf"
    css = subprocess.run(["curl", "-s", "-A", "Mozilla/4.0", f"https://fonts.googleapis.com/css2?family={q}&text=TASEL"], capture_output=True, text=True).stdout
    m = re.search(r"url\((https:[^)]+)\)", css)
    if not m: raise SystemExit(f"no font for {k}")
    subprocess.run(["curl", "-s", "-o", p, m.group(1)])
    f = TTFont(p); out[k] = glyphs = {}
    gs, cmap = f.getGlyphSet(), f.getBestCmap()
    for ch in "TASEL":
        g = gs[cmap[ord(ch)]]; b = BoundsPen(gs); g.draw(b); x0, y0, x1, y1 = b.bounds
        s = 1000 / (y1 - y0); pen = SVGPathPen(gs, ntos=lambda v: str(int(round(v))))
        g.draw(TransformPen(pen, (s, 0, 0, -s, -x0 * s, y1 * s)))
        glyphs[ch] = [round((x1 - x0) * s), pen.getCommands()]
json.dump(out, open(os.path.join(HERE, "../src/data/letters.json"), "w"), separators=(",", ":"))
