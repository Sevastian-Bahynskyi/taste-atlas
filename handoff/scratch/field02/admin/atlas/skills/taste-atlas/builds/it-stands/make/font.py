"""python3 make/font.py Anybody[wdth,wght].ttf : writes fonts/anybody.woff2 (Latin only) and js/widths.js.

The page sets every line of type to an exact width, so it has to know how wide each letter is at any weight and
width. Reading that from the browser would force a layout per letter; a small table is quicker and always right."""
import json, subprocess, sys
from pathlib import Path
from fontTools.ttLib import TTFont

src, here = sys.argv[1], Path(__file__).parent.parent
chars = "".join(chr(c) for c in range(32, 127)) + "’‘“”–…€×→←°%\u00a0"
subprocess.run(["pyftsubset", src, f"--text={chars}", "--flavor=woff2", "--layout-features=tnum,lnum", f"--output-file={here}/fonts/anybody.woff2"], check=True)
font, wghts, wdths = TTFont(src), list(range(100, 901, 100)), [50, 75, 100, 125, 150]
cmap, upm, out = font.getBestCmap(), font["head"].unitsPerEm, {c: [] for c in chars}
for wg in wghts:
    for wd in wdths:
        glyphs = font.getGlyphSet(location={"wght": wg, "wdth": wd})
        for c in chars:
            out[c].append(round(glyphs[cmap.get(ord(c), cmap[32])].width / upm * 1000))
(here / "js/widths.js").write_text("// Made by make/font.py. For each letter: its width in thousandths of the type size, at weights 100, 200 … 900 by widths 50, 75 … 150.\nexport default " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
o = font["OS/2"]; print("cap", o.sCapHeight / upm, "x", o.sxHeight / upm, "asc", font["hhea"].ascent / upm, "desc", font["hhea"].descent / upm)
