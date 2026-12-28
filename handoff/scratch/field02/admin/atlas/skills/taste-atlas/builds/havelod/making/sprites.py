"""Single things on nothing: what you hold, what lies on a plate, and the can in its steps from standing to pouring.
    python sprites.py things|can <pixels per cell> <samples> <folder>
Each lands in a cell of one sheet (cut by `cut.py`), with its own soft shadow beside it."""
import json
import sys
from math import pi
import bpy
import numpy as np
from clay import Clay, S, ground, light, paint, shoot, stage
from plants import *
from things import *

seed = np.random.default_rng
CELL = 40.0


def shadows(w, h):
    C = Clay(); a, b, c, d = ground(-80, -80), ground(w + 80, -80), ground(-80, h + 80), ground(w + 80, h + 80); C.grid(np.array([[a, b], [c, d]]), "paper"); C.bake("floor").is_shadow_catcher = True


def one(make, i, cols, scale, up=0.0):
    """Puts a thing in the middle of cell `i`, `scale` times its size."""
    C = Clay(); make(C); ob = C.bake("thing"); x, y = (i % cols + 0.5) * CELL, (i // cols + 0.5) * CELL
    ob.scale = (scale,) * 3; ob.location = ground(x, y + up) * S


@paint("dim")
def _(n): n.solid("#4a4a34", 1)


Z = np.zeros(3)
def bunch(C, r):
    for k in range(9): pod(C, np.array([-9 + r.normal(0, 1.2), (k - 4) * 1.25, 0.9 + 0.9 * (k % 3)]), r, r.uniform(16, 20), 0.95, "pod", (1, 0.2 + r.normal(0, 0.12), 0))
    C.tube([[0, -6.6, 0.2], [0.5, -6, 4], [0.8, 0, 5.4], [0.5, 6, 4], [0, 6.6, 0.2]], 0.55, "twine", 6)
def beetroot(C, r):
    q = np.array([0, -5, 5.0]); C.ball(q, 6.4, "beet", 0.94, sides=30, rnd=r.random(), seed=3, axis=(0.1, 1, 0.25)); C.tube([q + [0, -5.6, -1], q + [0.8, -9.5, -3], q + [2.4, -13.5, -4.4]], [1.2, 0.45, 0.1], "beet", 8)
    for k in range(6): beet_leaf(C, q + [0, 5.2, 1.4], pi / 2 + (k - 2.5) * 0.24, 0.2, 21 * r.uniform(0.85, 1.1), 4.4, r, 1, bend=0.2)
def carrots(C, r):
    for k, x in enumerate((-5.4, 0.4, 6)):
        d = np.array([0.06 * (k - 1), -1, 0.0]); u = np.linspace(0, 1, 14); C.lathe(np.stack([2.7 * np.minimum(1, u * 14) ** 0.5 * (1 - 0.86 * u ** 1.15) + 0.02, u * 21], -1), "carrot", [x, 4 + r.normal(0, 1), 2.8], d, 18, ribs=0, wob=0.03, seed=k, rnd=r.random())
        carrot_top(C, np.array([x, 4.5, 2.8]), r)
def carrot_top(C, p, r):
    for i in range(6):
        a = pi / 2 + (i - 2.5) * 0.17; rib = p + np.array([np.cos(a), np.sin(a), 0.05]) * np.linspace(0, 19, 9)[:, None]; C.tube(rib, 0.35, "stalk", 4, r.random())
        for k in range(3, 9):
            for s in (-1, 0, 1): C.leaf(rib[k], a + s * 0.9, 0.2, 5.5 * (1.3 - k / 12), 0.8, "carrot leaf", egg(0.5), bend=0.5, rnd=r.random(), nu=5, nv=3)
def zucchinis(C, r):
    zucchini(C, np.array([-5, 13.5, 3.8]), np.array([0.16, -1, 0]), 27, 4.1, r); zucchini(C, np.array([5, 12, 3.6]), np.array([-0.05, -1, 0]), 24, 3.9, r)
def flower(kind, k):
    def make(C):
        r = seed(k); C.tube([[0, 0, 3], [2, -7, 1.4], [6, -17, 0.8]], 0.6, "stalk", 7); C.leaf([3, -9, 1.4], -0.2, 0.2, 9, 2.4, "dahlia leaf", egg(0.45), bend=0.4); C.leaf([3.6, -11, 1.4], -2.6, 0.2, 8, 2.2, "dahlia leaf", egg(0.45), bend=0.4); dahlia_flower(C, [0, 3, 7], 10, kind, r, (0.05, -0.4, 1))
    return make
def face(kind, k):   # a household's own flower, seen straight on
    def make(C): dahlia_flower(C, [0, 0, 5], 10, kind, seed(k), (0, -0.78, 1), n=110)
    return make
def crate(C):
    r = seed(8)
    for z in (1.5, 6.5, 11.5):
        for y0 in (-9, 9): C.box((-13, y0 - 0.5, z - 1.8), (13, y0 + 0.5, z + 1.8), "cane", r.random())
        for x0 in (-13, 13): C.box((x0 - 0.5, -9, z - 1.8), (x0 + 0.5, 9, z + 1.8), "cane", r.random())
    for x0 in (-12, 12):
        for y0 in (-8, 8): C.box((x0 - 1, y0 - 1, 0), (x0 + 1, y0 + 1, 15), "old wood", r.random())
    for k in range(5): C.box((-12, -8 + k * 3.6, 0.4), (12, -5 + k * 3.6, 1.2), "cane", r.random())

THINGS = [(f"apple-{i}", (lambda C, i=i: apple(C, np.array([0, 0, 3.9]), seed(20 + i), 4.4, (seed(i).normal(0, 0.4), -0.45, 1))), 2.9, 3) for i in range(4)] + [
    ("jar-0", lambda C: jar(C, Z, seed(1)), 2.1, 8), ("jar-1", lambda C: jar(C, Z, seed(5)), 2.1, 8),
    ("lettuce-0", lambda C: lettuce_head(C, Z, seed(2)), 0.86, 2), ("lettuce-1", lambda C: lettuce_head(C, Z, seed(7)), 0.86, 2),
    ("tomato-0", lambda C: tomato(C, np.array([0, 0, 4.2]), seed(3), 3, 1.0, 5.0, (0.15, -0.5, 1)), 2.6, 3), ("tomato-1", lambda C: tomato(C, np.array([0, 0, 4.2]), seed(4), 8, 1.0, 5.0, (-0.3, -0.35, 1)), 2.6, 3),
    ("courgette-0", lambda C: zucchinis(C, seed(5)), 0.92, 2), ("beetroot-0", lambda C: beetroot(C, seed(6)), 0.86, 3), ("bean-0", lambda C: bunch(C, seed(7)), 1.45, 1), ("carrot-0", lambda C: carrots(C, seed(8)), 0.74, 0), ("cabbage-0", lambda C: cabbage_plant(C, Z, seed(9), 1), 0.55, 3), ("box-0", crate, 1.0, 5),
    ("dahlia-0", flower("dahlia pink", 1), 1.0, 0), ("dahlia-1", flower("dahlia sun", 2), 1.0, 0), ("dahlia-2", flower("dahlia red", 3), 1.0, 0), ("dahlia-3", flower("dahlia white", 4), 1.0, 0),
    ("aase", face("dahlia pink", 5), 1.45, 3), ("oksana", face("dahlia sun", 6), 1.45, 3), ("thilde", face("dahlia white", 7), 1.45, 3), ("tomatoes", lambda C: [tomato(C, np.array([x, y, 4.2]), seed(int(9 + x)), int(x) + 9, k, 5.0, (0.1 * x / 5, -0.45, 1)) for x, y, k in ((-6, 1, 1.0), (5.2, 3, 1.0), (0.5, -6.5, 1.0))], 1.6, 3)]
STEPS = 9

if __name__ == "__main__":
    what, px, samples, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    stage(); light(sun="#ffdcae", power=6.6, height=38 if what == "can" else 56, west=112 if what == "can" else 70, sky="#a9ccff", fill=0.7)
    if what == "things":
        cols = 6; rows = -(-len(THINGS) // cols); shadows(cols * CELL, rows * CELL)
        for i, (name, make, scale, up) in enumerate(THINGS): one(make, i, cols, scale, up)
        shoot(f"{out}/things.png", 0, 0, cols * CELL, rows * CELL, cols * px, samples, True, 0.38, contrast="AgX - High Contrast"); json.dump(dict(cols=cols, names=[t[0] for t in THINGS]), open(f"{out}/things.json", "w"))
    if what == "can":
        cols, w, h, tips = 3, 100.0, 92.0, []; C = Clay()
        for i in range(STEPS):
            t = i / (STEPS - 1); x, y = (i % cols + 0.60) * w, (i // cols + 0.72) * h; o = ground(x, y); tilt = 0.86 * t; lift = np.array([-11 * np.sin(tilt) * -1, 0, 11 * np.sin(tilt)])
            q = can(C, o + lift, pi + 0.34, tilt); tips.append([round((q[0] - (i % cols) * w) / w, 4), round((-(q[1]) * 0.788 - q[2] * 0.6157 - (i // cols) * h) / h, 4)])
        C.bake("cans"); lawn = Clay(); lawn.grid(np.array([[ground(-900, -900), ground(1200, -900)], [ground(-900, 1200), ground(1200, 1200)]]) - [0, 0, 30], "dim"); lawn.bake("lawn").visible_camera = False    # so that it mirrors grass
        shoot(f"{out}/can.png", 0, 0, cols * w, h * 3, cols * px, samples, True, 0.45, contrast="AgX - High Contrast"); json.dump(dict(cols=cols, steps=STEPS, cell=[w, h], tips=tips), open(f"{out}/can.json", "w"))
