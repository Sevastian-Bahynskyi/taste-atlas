"""python3 make/pack.py <baked folder> <font folder>: pictures to webp, lamp maps to lossless webp, Bodoni Moda (OFL) to a Latin woff2. Needs Pillow, fonttools, brotli."""
import glob, os, subprocess, sys
from PIL import Image
src, fonts = sys.argv[1:3]; here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in sorted(glob.glob(f"{src}/*.png")):
    n = os.path.basename(f)[:-4]; a = Image.open(f)
    if n in ("cupshade-lamp", "cupbare-lamp"):  # the bare cup mirrors the lamp as the cup on the table does
        continue
    if n.endswith("-lamp"): a.convert("RGB").save(f"{here}/img/{n}.webp", lossless=True, method=4, quality=100)
    else: a.save(f"{here}/img/{n}.webp", quality=84, method=4, alpha_quality=90)
U = "U+0020-007E,U+00A0,U+00A3,U+00B7,U+00D7,U+00E9,U+2013,U+2018-201D,U+2026,U+20AC,U+2212"
for f, o in (("BodoniModa%5Bopsz,wght%5D", "bodoni"), ("BodoniModa-Italic%5Bopsz,wght%5D", "bodoni-italic")):
    subprocess.run(["pyftsubset", f"{fonts}/{f}.ttf", f"--unicodes={U}", "--flavor=woff2", "--layout-features=kern,liga", f"--output-file={here}/fonts/{o}.woff2"], check=True)
