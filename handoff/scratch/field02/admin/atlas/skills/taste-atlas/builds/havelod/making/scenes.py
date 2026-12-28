"""The places of the walk, from the glasshouse in the north to the gate in the south, and the hour at each.
    python scenes.py <place> <state> <pixels wide> <samples> <folder>
Places: glass (first screen), wall (turns), beds (two phones), cloth (ripe), table, gate, app (the whole map), and see `sprites.py`.
Facts (which beds, how many are ripe, what lies where) come from native/apps/havelod/seed.ts."""
import sys
import numpy as np
from bpy import data
from math import pi
from clay import TAU, Clay, ground, light, shoot, stage
from plants import *
from things import *

HOURS = {"19:20": dict(sun="#ffe0b0", power=7.2, height=28, west=64, sky="#a9ccff", fill=0.95), "20:00": dict(sun="#ffd296", power=5.2, height=30, west=122, sky="#a9c6ff", fill=0.85),
         "20:25": dict(sun="#ffc27c", power=6.8, height=21, west=64, sky="#a9c0ff", fill=0.9), "20:50": dict(sun="#ffb06a", power=6.4, height=18, west=66, sky="#c0c4f6", fill=0.8),
         "21:20": dict(sun="#ff9a55", power=3.4, height=14, west=70, sky="#b0b2f2", fill=0.85), "22:00": dict(sun="#a9c0ff", power=2.0, height=42, west=-30, sky="#4a6af0", fill=1.7, soft=6)}
seed = lambda *k: np.random.default_rng([ord(c) if isinstance(c, str) else c for q in k for c in (q if isinstance(q, str) else [q])])


def plant_bed(crop, x, y, w, h, lift=1.0, wet=True, ripe=None, thirst=None, small=1.0, alone=False):
    """One bed, planted. The same call gives the same plants, whatever the weather was."""
    r = seed(crop, int(w)); had = set(data.objects); top = bed(x, y, w, h, r, soil="wet soil" if wet else "dry soil"); C = Clay()
    if alone:                                   # the plants without their bed, for the layer that lies over the wet patches
        for o in set(data.objects) - had: data.objects.remove(o)
    rs = lambda i: seed(crop, i, int(w))
    n = lambda step: max(1, round(w / step)); at = lambda i, k, row: top(x + (i + 0.5) / k * w + r.normal(0, 2), y + row * h)
    if crop == "courgette":
        k = n(78); give = np.bincount(np.arange(5 if ripe is None else ripe) % k, minlength=k)
        for i in range(k): courgette(C, at(i, k, 0.56 if i % 2 else 0.44), rs(i), lift, int(give[i]), 1.28 * small)
    if crop == "tomato":
        k = n(31); give = np.bincount(np.arange(14 if ripe is None else ripe) % k, minlength=k)
        for i in range(k): tomato_plant(C, at(i, k, 0.62), rs(i), lift, int(give[i]), 1, 62 * small)
    if crop == "carrot":
        k = n(19)
        for j, row in enumerate((0.20, 0.50, 0.80)):
            for i in range(k): carrot_plant(C, at(i, k, row) - [0, 0, 1], rs(i + 40 * j), lift, True, 0.86 * small)
    if crop == "beetroot":
        k = n(29); left = 8 if ripe is None else ripe
        for j, row in enumerate((0.26, 0.76)):
            for i in range(k): beet_plant(C, at(i, k, row), rs(i + 40 * j), lift, left > 0, 1.12 * small); left -= 1
    if crop == "cabbage":
        k = n(62)
        for j, row in enumerate((0.27, 0.77)):
            for i in range(k - j): cabbage_plant(C, at(i + 0.5 * j, k, row), rs(i + 40 * j), lift, 1.16 * small)
    if crop == "bean": bean_poles(C, x + 18, x + w - 18, y + h * 0.66, r, lift, 6 if ripe is None else ripe, 92 * small)
    if crop == "dahlia":
        k = n(34); left = 9 if ripe is None else ripe; mix = ["dahlia pink", "dahlia sun", "dahlia red", "dahlia white", "dahlia sun", "dahlia pink", "dahlia white", "dahlia red", "dahlia pink"]; per = max(1, round(9 / (2 * k) + 0.2))
        for j, row in enumerate((0.36, 0.88)):
            for i in range(k):
                m = min(1 + (i == 1 and j == 0) if 2 * k >= 8 else per, left); dahlia_plant(C, at(i, k, row), rs(i + 40 * j), lift, [mix.pop() for _ in range(m)], 1.12 * small); left -= m
    if crop == "seedling":
        k = n(21)
        for row in (0.2, 0.5, 0.8):
            for i in range(k):
                p = at(i, k, row); q = r.random() * TAU
                for a in (q, q + pi, q + 1.6): C.leaf(p + [0, 0, 1], a, 0.8, 7 + 3 * r.random(), 1.9, "dahlia leaf", egg(0.6), bend=0.8, rnd=r.random())
    if C.v: C.bake(crop)


def weather(state):
    """dry, w0 (soil wet, plants not yet), w1, w2, w3 (up again)"""
    if state == "dry": THIRST["on"] = 1.0; return 0.0, False
    lift = {"w0": 0.0, "w1": 0.42, "w2": 0.80, "w3": 1.0}.get(state, 1.0); THIRST["on"] = 1.0 - min(1, 0.45 + 0.6 * lift); return lift, True


def glass(state):
    light(**HOURS["19:20"]); r = seed("glass"); lift, wet = weather(state)
    lawn(0, 0, 740, 500, r, flowers=1.6, holes=[(452, 112, 706, 216), (392, 262, 640, 392), (664, 262, 800, 392)])
    plant_bed("tomato", 458, 126, 242, 88, lift, wet); C = Clay(); glasshouse(C, 452, 118, 254, 100, r)
    plant_bed("courgette", 392, 264, 248, 128, lift, wet); plant_bed("carrot", 666, 264, 128, 128, lift, wet)
    hedge(C, -10, 760, 34, r, 66, 40); tap(C, ground(412, 208), r); butt(C, ground(386, 226), r, 1.0)
    stones(C, [(336 + 44 * i + r.normal(0, 3), 440 + 12 * np.sin(i * 1.1), 13 + 2.5 * r.random()) for i in range(10)], r)
    boots(C, ground(428, 238), r, "yellow rubber", 0.95, -1.0); boots(C, ground(456, 240), r, "red rubber", 0.6, -1.7)
    tufts(C, [(r.uniform(388, 790), y) for y in (398, 400, 222, 224) for _ in range(12)] + [(r.uniform(376, 420), r.uniform(214, 222)) for _ in range(8)] + [(r.uniform(0, 740), r.uniform(36, 42)) for _ in range(50)], r)
    # tall flowers in front, so that the headline stands in the garden and not on it
    front(C); C.bake("props", smooth=True)


def glass_tall(state):
    """The first screen of a telephone: sky side the hedge, then the words, then the courgettes."""
    light(**HOURS["19:20"]); r = seed("glass-tall"); lift, wet = weather(state); lawn(0, 0, 280, 600, r, flowers=1.5, holes=[(16, 332, 264, 470)])
    plant_bed("courgette", 16, 336, 248, 130, lift, wet); C = Clay(); hedge(C, -10, 290, 34, r, 66, 40); butt(C, ground(250, 300), r, 0.95); tap(C, ground(272, 286), r)
    boots(C, ground(206, 314), r, "yellow rubber", 0.9, -1.0); boots(C, ground(228, 316), r, "red rubber", 0.6, -1.7)
    stones(C, [(20 + 42 * i + r.normal(0, 3), 512 + 10 * np.sin(i * 1.3), 13 + 2.5 * r.random()) for i in range(7)], r)
    tufts(C, [(r.uniform(14, 266), y) for y in (332, 334, 472, 474) for _ in range(9)] + [(r.uniform(0, 280), r.uniform(36, 42)) for _ in range(24)], r)
    C.bake("props", smooth=True)


def grass(state):
    """A piece of lawn at an hour, to go on where a picture ends. cut.py makes it repeat."""
    light(**HOURS[state]); weather("w3"); lawn(0, 0, 160, 160, seed("grass", state), flowers=0.8)


def lane(state):
    """Only grass, at the hour between the table and the gate: the questions stand on it."""
    light(**DUSK); r = seed("lane"); weather("w3"); lawn(0, 0, 460, 460, r, flowers=0.9)


DUSK = dict(sun="#c08cff", power=1.6, height=24, west=60, sky="#7f86ff", fill=1.15, soft=5)


def front(C):
    r = seed("front")
    for i, (x, y, m) in enumerate([(76, 440, ["dahlia pink", "dahlia white"]), (112, 468, ["dahlia sun", "dahlia pink"]), (150, 482, ["dahlia red", "dahlia sun"]), (192, 494, ["dahlia white", "dahlia pink"]), (62, 478, ["dahlia red", "dahlia sun"]), (232, 502, ["dahlia sun"])]):
        dahlia_plant(C, ground(x, y), seed("front", i), 1.0, m, 1.5)


HOOKS = dict(wide=[(77 + 94.3 * i, 146) for i in range(7)], tall=[(90, 338), (212, 338), (60, 214), (182, 214), (304, 214), (90, 90), (212, 90)])     # x, height on the wall


def wall(state, tall=False):
    """The paper tags under the cans are text, so the page hangs those."""
    light(**HOURS["20:00"]); r = seed("wall"); weather("w3"); W = 390 if tall else 720; x0, x1 = (12, 378) if tall else (30, 690); base = 430 if tall else 246; high = 372 if tall else 176
    lawn(0, 0, W, 760 if tall else 470, r, flowers=1.4, holes=[(x0, base - 190, x1, base - 6)]); C = Clay(); shed(C, x0, base, x1 - x0, high, 104 if tall else 74, r, door=False, window=False)
    y = -base / 0.788
    for i in range(7):
        X, Z = HOOKS["tall" if tall else "wide"][i]
        C.box((X - 9, y - 2.4, Z - 4), (X + 9, y - 0.2, Z + 5), "white paint", r.random()); C.tube([[X, y - 2, Z], [X, y - 9, Z - 0.5], [X, y - 11.5, Z + 2.5]], 0.9, "brass", 8)
        hook = np.array([X, y - 9.5, Z]); taken = i != 6 if state == "full" else state == "all"
        if taken: can(C, hook + [0 if i % 2 else 3, 0, -38.0 * 1.12 - 0.6], -0.62 + 0.1 * r.normal(), 0.05 * r.normal(), 1.12, "blue enamel" if i == 2 else "red enamel")
    if not tall:
        for i, (m, s) in enumerate([("green rubber", 1), ("yellow rubber", 0.95), ("red rubber", 0.6), ("blue enamel", 0.62), ("red rubber", 0.95), ("dark rubber", 1.05), ("green rubber", 0.86), ("yellow rubber", 0.9)]): boots(C, ground(486 + i * 23 + r.normal(0, 1.5), base + 12 + r.normal(0, 1.5)), r, m, s, -1.45 + r.normal(0, 0.14))
        butt(C, ground(18, base + 10), r, 1.05)
    else:
        for i, (m, s) in enumerate([("green rubber", 1), ("yellow rubber", 0.95), ("red rubber", 0.6), ("blue enamel", 0.62), ("red rubber", 0.95), ("dark rubber", 1.05)]): boots(C, ground(212 + i * 25, base + 14 + r.normal(0, 1.5)), r, m, s, -1.45 + r.normal(0, 0.14))
    tufts(C, [(r.uniform(x0, x1), base + r.uniform(1, 6)) for _ in range(40)], r); C.bake("props")


def beds(state):
    light(**HOURS["20:25"]); r = seed("beds"); lift, wet = weather(state)
    lawn(0, 0, 720, 500, r, flowers=1.5, holes=[(192, 92, 342, 212), (358, 92, 530, 212), (192, 296, 388, 420), (404, 296, 530, 420)])
    plant_bed("beetroot", 198, 98, 140, 110, lift, wet); plant_bed("bean", 198, 300, 188, 116, lift, wet); THIRST["on"] = 0.0
    for m in [m for m in data.materials if m.name == "dahlia leaf"]: data.materials.remove(m)
    plant_bed("cabbage", 364, 98, 160, 110, 1, True); plant_bed("dahlia", 410, 300, 116, 116, 1, True); C = Clay()
    stones(C, [(350 + r.normal(0, 3) + 44 * (i - 2) * 1.0, 250 + 6 * np.sin(i * 1.7), 12 + 2 * r.random()) for i in range(-1, 6)] + [(398 + 5 * np.sin(i * 2), 452 + 36 * i, 12 + 2 * r.random()) for i in range(2)], r)
    basket(C, ground(545, 262), r, 21, 14, 11); can(C, ground(180, 262), 2.6, 0, 0.55, "yellow enamel")
    tufts(C, [(r.uniform(194, 528), y) for y in (214, 216, 424, 426) for _ in range(11)], r); C.bake("props")


def cloth(state, tall=False):
    """Tonight's harvest: 14 tomatoes, 9 dahlias, 8 beetroots, 6 handfuls of beans, 5 courgettes. `state` is how many days too late you come."""
    light(**HOURS["20:50"]); r = seed("cloth"); weather("w3"); late = int(state[-1]) if state[-1].isdigit() else 0; some = lambda n: range(0 if state == "bare" else n); C = Clay()
    W, H = (150, 330) if tall else (300, 190); X0, Y0, X1, Y1 = (9, 62, 141, 316) if tall else (20, 40, 280, 160)
    lawn(0, 0, W, H, r, flowers=1.0, holes=[(X0, Y0, X1, Y1)]); nx, ny = 150, 110; gx, gy = np.meshgrid(np.linspace(X0, X1, nx), np.linspace(Y0, Y1, ny), indexing="ij")
    crease = 0.5 * np.exp(-((gx - (X0 + X1) / 2) / 1.2) ** 2) + 0.5 * np.exp(-((gy - (Y0 + Y1) / 2) / 1.2) ** 2); e = np.minimum.reduce([gx - X0, X1 - gx, gy - Y0, Y1 - gy])
    z = 6.2 + 0.5 * wavy(gx, gy, 5, 0.06) + crease + 0.9 * wavy(gx, gy, 9, 0.16) * np.exp(-e / 9) - 1.5 * np.exp(-e / 1.5); hem = 0.9 * np.sin(gx * 0.5) * np.exp(-(gy - Y0) / 3) - 0.9 * np.sin(gx * 0.5) * np.exp(-(Y1 - gy) / 3)
    C.grid(np.stack([gx, -(gy + hem) / 0.788, z], -1)[:, ::-1], "pink cloth", 0.5, np.stack([(gx - X0) / 9, (gy - Y0) / 0.788 / 9], -1)[:, ::-1])
    P = lambda x, y, up=6.6: ground(x, y, up); g = 1 + 0.42 * late
    spot = dict(tomato=(24, 84), dahlia=(24, 158), beet=(28, 282), bean=(90, 96), courgette=(84, 190)) if tall else dict(courgette=(40, 72), tomato=(122, 66), beet=(206, 66), bean=(44, 128), dahlia=(150, 128))
    x, y = spot["courgette"]
    for i in some(5): zucchini(C, P(x - 6 + i * (13.5 if not tall else 11.5) * (1 + 0.04 * late) - 4 * late, y + 17, 6.6 + 3 * g), np.array([0.10 + r.normal(0, 0.05), 1, 0.02]), 25 * r.uniform(0.92, 1.1) * (1 + 0.34 * late), 3.5 * (1 + 0.40 * late), r)
    x, y = spot["tomato"]; cols = 4 if tall else 5
    for i in some(14): tomato(C, P(x + (i % cols) * 12.4 + r.normal(0, 0.8) + (i // cols % 2) * 4, y + (i // cols) * 11.5 + r.normal(0, 0.7), 6.6 + 4.2), r, i, 1.0 + 0.3 * late, 5.0 * r.uniform(0.9, 1.12) * (1 + 0.04 * late), (r.normal(0, 0.35), r.normal(-0.35, 0.25), 1))
    x, y = spot["beet"]; cols = 8 if tall else 4
    for i in some(8):
        s = r.uniform(0.92, 1.08) * (1 + 0.17 * late); q = P(x + (i % cols) * (12.8 if tall else 16.5), y - 8 + (i // cols) * (0 if tall else 25), 6.6 + 4.6 * s); C.ball(q, 5.0 * s, "beet", 0.94, sides=26, rnd=r.random(), seed=i, axis=(0.1, 1, 0.25)); C.tube([q + [0, -4.6 * s, -1], q + [0.4, -8.5 * s, -2.6], q + [1.2, -12 * s, -3.8]], [1.1 * s, 0.4, 0.1], "beet", 8)
        for k in range(5): beet_leaf(C, q + [0, 4.4 * s, 1.4], pi / 2 + (k - 2) * 0.20 + r.normal(0, 0.05), 0.12, 19 * r.uniform(0.85, 1.1), 3.4, r, 1 - 0.3 * late, bend=0.12)
    x, y = spot["bean"]; cols = 2 if tall else 3
    for i in some(6):
        q = P(x + 4 + (i % cols) * (25 if tall else 31), y - 6 + (i // cols) * (30 if tall else 17), 7.4); turn = r.normal(0.15, 0.1)
        for k in range(9 - late): pod(C, q + [-9 + r.normal(0, 1.2), (k - 4) * 1.25, 0.9 * (k % 3)], r, r.uniform(16, 20) * (1 + 0.10 * late), 0.92 * (1 + 0.28 * late), "pod" if late < 2 else "old pod", (1, turn + r.normal(0, 0.12), 0.0))
        C.tube([q + [0, -6.6, -0.6], q + [0.5, -6, 3.2], q + [0.8, 0, 4.4], q + [0.5, 6, 3.2], q + [0, 6.6, -0.6]], 0.55, "twine", 6)
    x, y = spot["dahlia"]; kinds = ["dahlia pink", "dahlia sun", "dahlia red", "dahlia white", "dahlia pink", "dahlia sun", "dahlia white", "dahlia red", "dahlia pink"]; cols = 2 if tall else 5
    for i in some(9):
        q = P(x + 2 + (i % cols) * (23 if tall else 24) + (0 if i < 5 or tall else 11), y - 9 + (i // cols) * (19 if tall else 22), 6.6 + 7); d = np.array([0.25 + r.normal(0, 0.1), -0.9, 0]); C.tube([q - [0, 0, 1], q + d * 9 - [0, 0, 5], q + d * 21 - [0, 0, 6.4]], 0.55, "stalk", 7); C.leaf(q + d * 13 - [0, 0, 5.5], -0.3, 0.15, 9, 2.2, "dahlia leaf", egg(0.45), bend=0.3)
        dahlia_flower(C, q, 9.4 * r.uniform(0.92, 1.08), kinds[i] if late < 2 else kinds[i] + " old", r, (r.normal(0, 0.2), -0.45, 1), n=96 - 24 * late, open_=1 + 0.22 * late)
        for k in range(late * 5): C.leaf(q + [*r.normal(0, 12, 2), 0] - [0, 0, 6.4], r.random() * TAU, 0.05, 7, 1.7, kinds[i] + (" old" if late > 1 else ""), petal, bend=0.1, fold=0.3, rnd=r.random(), nu=7, nv=5)
    C.bake("props")


def table(state, tall=False):
    light(**HOURS["21:20"]); r = seed("table"); weather("w3"); C = Clay(); W, H = (170, 390) if tall else (360, 230); lawn(0, 0, W, H, r, flowers=0.8)
    if tall: at = cloth_table(C, 17, 338, 136, 278, r, 60, 20, 17); spots = [(48, 98, 27), (121, 112, 27), (50, 194, 27), (121, 208, 24), (58, 288, 24)]
    else: at = cloth_table(C, 40, 172, 280, 116, r, 60, 20, 17); spots = [(90, 88, 28), (180, 84, 28), (270, 90, 28), (132, 142, 20), (228, 142, 20)]
    for x, y, q in spots: plate(C, at(x, y), q)
    if not tall:
        basket(C, ground(342, 196), r, 17, 12, 10); boots(C, ground(16, 200), r, "yellow rubber", 0.95, -1.1)
    C.bake("props")


GATE = dict(wide=[(76, 102), (136, 122), (196, 132), (260, 132), (320, 122), (380, 102)], tall=[(20, 112), (51, 134), (82, 142), (112, 142), (143, 134), (174, 112)])


def gate(state, tall=False):
    """Ten at night. `night` is the blue picture, `jar0` to `jar5` the light of one jar alone."""
    alone = state.startswith("jar"); r = seed("gate"); weather("w3"); C = Clay(); W, H = (194, 420) if tall else (456, 300); low = 232 if tall else 210
    light(**{**HOURS["22:00"], **(dict(power=0, fill=0) if alone else {})}); lawn(0, 0, W, H, r, flowers=1.6)
    a, b = (62, 132) if tall else (188, 268); hedge(C, -14, a - 9, low, r, 62, 36); hedge(C, b + 9, W + 14, low, r, 62, 36)
    y = -low / 0.788
    for x in (a - 5, b + 5): C.box((x - 4, y - 3, -2), (x + 4, y + 5, 84), "white paint", r.random()); C.ball([x, y + 1, 87], 4.6, "white paint", sides=20)
    pickets(C, a + 2, b - 2, low, r, 54, 7, 3.4, arch=9); stones(C, [((a + b) / 2 + 7 * np.sin(i * 1.9), 40 + i * 38, 12 + 3 * r.random()) for i in range(int(H / 38) + 1) if abs(40 + i * 38 - low) > 20], r)
    pts = GATE["tall" if tall else "wide"]; Z = 96
    for x in ((-2, W + 2) if tall else (24, W - 24)): C.tube([ground(x, low + 6, -2), ground(x, low + 6, Z + 34)], 1.9, "cane", 10, r.random())
    ends = [(-2, 92)] + pts + [(W + 2, 92)] if tall else [(24, 76)] + pts + [(W - 24, 76)]; world = lambda p, z=0: np.array([p[0], -(low + 6) / 0.788, (low + 6 - p[1]) / 0.6157 + z])
    line = np.array([world(p) for p in ends]); k = np.linspace(0, len(line) - 1, 80); C.tube(np.stack([np.interp(k, range(len(line)), line[:, i]) for i in range(3)], -1), 0.42, "twine", 6)
    import bpy
    for i, p in enumerate(pts):
        q = world(p); hang = q - [0, 0, 28]; C.tube([q, hang + [0, 0, 18]], 0.3, "twine", 5); jar(C, hang, r, 17, 7.4, None, False); C.lathe([(5.9, 16.4), (6.6, 16.4), (6.6, 18.6), (5.9, 18.6)], "zinc", hang, (0, 0, 1), 30)
        C.lathe([(0.01, 0.6), (3.0, 0.6), (3.0, 4.2), (0.01, 4.4)], "wax", hang, (0, 0, 1), 20)
        if alone and int(state[3]) == i:
            C.lathe([(0.01, 4.5), (0.75, 5.6), (0.55, 7.2), (0.02, 9.2)], "flame", hang, (0, 0, 1), 12); l = bpy.data.lights.new("flame", "POINT"); l.energy = 120; l.color = (1, 0.50, 0.16); l.shadow_soft_size = 0.02; o = bpy.data.objects.new("flame", l); o.location = (hang + [0, 0, 7]) * 0.01; bpy.context.scene.collection.objects.link(o)
    for i, (x, dy) in enumerate([(20, 6), (150, 8), (300, 6), (372, 10)] if not tall else [(20, 8), (166, 6)]): dahlia_plant(C, ground(x, low + 14 + dy), seed("gate", i), 1, [["dahlia white", "dahlia pink"], ["dahlia white"], ["dahlia sun", "dahlia white"], ["dahlia pink", "dahlia white"]][i], 1.0)
    C.bake("props")


def app(state):
    """The map of the app: 390 x 548 with every bed where seed.ts puts it, and enough lawn above and below for the words and the buttons."""
    bare = state.endswith("-bare"); state = state.replace("-bare", ""); light(**{**HOURS["19:20"], "height": 34}); r = seed("app"); lift, wet = weather(state); q = 0 if bare else None
    if state == "plants":                       # only what grows in the dry beds, on nothing
        THIRST["on"] = 1.0
        for crop, x, y, w, h, waits in BEDS: waits and plant_bed(crop, x, y, w, h, 0.0, False, q, alone=True)
        return
    lawn(0, -160, 390, 650, r, 4.5, flowers=0.9, holes=[(x, y, x + w, y + h) for _, x, y, w, h, _ in BEDS])
    for crop, x, y, w, h, waits in BEDS:
        if state in ("dry",) and not waits: continue
        if state.startswith("seedling"): plant_bed("seedling", x, y, w, h, 1, state == "seedling")
        elif state == "empty": plant_bed("", x, y, w, h, 1, True)
        else: plant_bed(crop, x, y, w, h, lift, wet, q)
    if state == "dry":
        THIRST["on"] = 0.0
        for m in [m for m in data.materials if m.name == "dahlia leaf"]: data.materials.remove(m)
        for crop, x, y, w, h, waits in BEDS:
            if not waits: plant_bed(crop, x, y, w, h, 1, True, q)
    C = Clay(); shed(C, 214, 208, 150, 62, 46, r); stones(C, [(262 + i * 25 + r.normal(0, 2), 505 + 7 * np.sin(i * 1.4), 10 + 2 * r.random()) for i in range(6)], r)
    at = cloth_table(C, 22, 526, 200, 58, r, 34, 11, 10)
    for i in range(3): plate(C, at(56 + i * 65, 496), 23)
    C.bake("props")


BEDS = [("tomato", 16, 30, 214, 70, 1), ("carrot", 248, 8, 126, 92, 1), ("courgette", 16, 118, 172, 96, 1), ("beetroot", 16, 232, 140, 98, 1), ("cabbage", 172, 232, 202, 98, 0), ("bean", 16, 372, 200, 72, 1), ("dahlia", 232, 350, 142, 94, 0)]
FRAMES = {"glass": (64, 0, 720, 470), "wall": (10, 14, 710, 440), "wall-tall": (0, 40, 390, 580), "beds": (0, -20, 720, 500), "cloth": (0, 0, 300, 190), "cloth-tall": (0, 0, 150, 330), "table": (0, 0, 360, 230), "table-tall": (0, 0, 170, 390), "gate": (0, 0, 456, 300), "gate-tall": (0, 0, 194, 420), "app": (0, -150, 390, 640),
          # what the can changes: the bed, what grows out of it and its shadow
          "tomato": ("glass", 440, 46, 720, 238), "courgette": ("glass", 350, 200, 680, 418), "carrot": ("glass", 648, 226, 720, 418), "beetroot": ("beds", 178, 58, 366, 232), "bean": ("beds", 178, 222, 424, 444), "front": ("glass", 64, 370, 324, 470), "glass-tall": (0, 0, 280, 560), "courgette-tall": ("glass-tall", 0, 288, 280, 486), "lane": (0, 0, 460, 460), "grass": (0, 0, 160, 160)}

if __name__ == "__main__":
    place, state, width, samples, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    frame = FRAMES[place]; scene = place
    if isinstance(frame[0], str): scene, *frame = frame
    stage(); tall = scene.endswith("-tall"); make = {"glass": glass, "glass-tall": glass_tall, "lane": lane, "grass": grass, "wall": wall, "beds": beds, "cloth": cloth, "table": table, "gate": gate, "app": app}[scene if scene == "glass-tall" else scene.replace("-tall", "")]
    if place == "front": light(**HOURS["19:20"]); weather("w3"); C = Clay(); front(C); C.bake("front")
    else: make(state, True) if tall and scene != "glass-tall" else make(state)
    shoot(f"{out}/{place}-{state}.png", *frame, width, samples, clear=place == "front" or state.startswith("plants"), contrast="AgX - High Contrast", exposure=dict(table=0.95, gate=0.5).get({"21:20": "table", "22:00": "gate"}.get(state, scene.replace("-tall", "")), 0.72))
