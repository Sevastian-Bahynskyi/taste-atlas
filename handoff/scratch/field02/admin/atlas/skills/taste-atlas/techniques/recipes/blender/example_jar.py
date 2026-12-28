"""Orange marmalade, start to finish: one real object with its company. Look at it, then make yours.
   uv run --python 3.13 --with bpy --with pillow example_jar.py out [--quick] [--model]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1] if len(sys.argv) > 1 else "out"
quick = "--quick" in sys.argv
os.makedirs(out, exist_ok=True)

# The label is a picture: design it like print, at twice the size you will see it.
paper = Image.new("RGB", (2000, 900), "#fff3d6")
d = ImageDraw.Draw(paper)
font = lambda px: ImageFont.truetype(os.environ.get("LABEL_FONT", "DejaVuSerif-Bold.ttf"), px)
d.rectangle((0, 0, 2000, 150), fill="#1f4d3a"); d.rectangle((0, 780, 2000, 900), fill="#1f4d3a")
d.text((1000, 78), "SEVILLE ORANGE", font=font(78), fill="#ffd27a", anchor="mm")
d.text((1000, 400), "Marmalade", font=font(188), fill="#c8410b", anchor="mm")
d.text((1000, 640), "thick cut, cooked twice, 340 g", font=font(62), fill="#1f4d3a", anchor="mm")
paper.save(f"{out}/label.png")

start(samples=24 if quick else 160)
glass = material("glass", "#ffffff", rough=.02, glass=1, ior=1.47)
jelly = material("jelly", "#ffa62e", rough=.05, glass=.92, ior=1.36, soft=.2)
peel = material("peel", "#f07a06", rough=.42, soft=.12, bumps=(34, .012), mottle=.18)
pith, flesh = material("pith", "#fff0d0", rough=.6, soft=.4), material("flesh", "#ff8c0c", rough=.2, soft=.2, coat=.4, bumps=(24, .012), mottle=.12)
lid = material("lid", "#1f4d3a", rough=.32, coat=.6)
print_ = material("print", rough=.55, image=f"{out}/label.png")

# The jar: outer wall up, inner wall down, as one closed shape. That is what makes glass look like glass.
wall = rounded([(.001, 0), (.40, 0), (.42, .05), (.42, .78), (.34, .90), (.34, 1.02), (.30, 1.02), (.30, .89), (.385, .76), (.385, .035), (.001, .03)], .05)
jar = [lathe("jar", wall, glass),
       lathe("marmalade", rounded([(.001, .033), (.381, .04), (.381, .74), (.33, .82), (.001, .815)], .04), jelly),
       lathe("lid", rounded([(.36, .90), (.385, .90), (.385, 1.10), (.37, 1.125), (.001, 1.125)], .02), lid, ribs=90, depth=.004),
       label("label", .4215, .17, .64, print_, degrees=205)]
random.seed(4)
for i in range(16):  # strips of peel hanging in the jelly
    a, r = random.random() * math.tau, .1 + .25 * random.random()
    place(box(f"strip{i}", (.16, .022, .03), peel, .008), r * math.cos(a), r * math.sin(a), .12 + .62 * i / 16, random.random() * 360, random.random() * 50)

# Company: what it is made of. A whole orange, a cut half, a slice of peel.
place(ball("orange", .40, peel, squash=.95, dimple=.03), -.92, .38, .38, 20, -24)
half = [lathe("half-peel", [(.001, -.36)] + [(.38 * math.sin(a), -.36 * math.cos(a)) for a in (math.pi / 2 * i / 40 for i in range(1, 41))] + [(.345, .002)], peel),
        lathe("half-pith", [(.379, .0), (.33, .004), (.001, .003)], pith)]
for i in range(10):  # ten segments with pith between them
    a0, a1 = math.tau * i / 10 + .045, math.tau * (i + 1) / 10 - .045
    ring = [(r * math.sin(a), -r * math.cos(a)) for r, a in [(.05, (a0 + a1) / 2)] + [(.318, a0 + (a1 - a0) * k / 12) for k in range(13)]]
    v = [(x, y, .004) for x, y in ring] + [(x * .97, y * .97, .022) for x, y in ring] + [(sum(p[0] for p in ring) / 14, sum(p[1] for p in ring) / 14, .034)]
    n = len(ring)
    half.append(mesh(f"segment{i}", v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)], flesh))
holder = bpy.data.objects.new("half", None)
bpy.context.collection.objects.link(holder)
for o in half: o.parent = holder
place(holder, .78, -.34, .365, 16, 66)

ground("#ffb52e")
lights(key=.9, world=.4)
camera(look_at=(-.06, 0, .5), distance=7.4, up=13, lens=95, blur=5.6)
still(f"{out}/jar.webp", 720 if quick else 2000, 480 if quick else 1333)
if "--model" in sys.argv:
    model(f"{out}/orange.glb", [bpy.data.objects["orange"]])
