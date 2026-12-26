"""The crops of Svaleager. Every plant is grown from its own seed, so no two are the same drawing.
`lift` is how it stands: 0 has gone a day without water, 1 has had its evening can."""
import math
import numpy as np
from clay import GOLDEN, TAU, ground, paint

sin, cos, pi = np.sin, np.cos, math.pi


def egg(belly=0.45, tip=1.0):
    """Outline of a leaf: widest at `belly`, `tip` above 1 makes a longer point."""
    k = math.log(0.5) / math.log(belly)
    return lambda u: np.maximum(0.012, sin(pi * np.clip(u, 0, 1) ** k) ** 0.85 * (1 - 0.25 * (tip - 1) * u))


def petal(u): return np.maximum(0.02, np.minimum(1, (u / 0.62) ** 0.8) * np.sqrt(np.maximum(0, 1 - np.maximum(0, (u - 0.6) / 0.4) ** 2.6)))


# ---------------------------------------------------------------- courgette
def courgette(C, p, r, lift, fruit=2, size=1.0, flowers=2, wood=True):
    n = 11; turn = r.random() * TAU
    def rim(q):
        a = np.abs(q); lobes = 0.80 + 0.20 * cos(5 * q) ** 2 * (a < 2.7)
        notch = 1 - 0.62 * np.exp(-((pi - a) / 0.34) ** 2)
        return lobes * notch * (1 + 0.035 * sin(31 * q)) * (1 + 0.12 * cos(q))
    for i in range(n):
        a = turn + i * GOLDEN + r.normal(0, 0.12); inner = i / n
        reach = size * (30 - 17 * inner) * r.uniform(0.88, 1.1); high = size * (16 + 22 * inner) * (0.42 + 0.58 * lift)
        b = p + np.array([cos(a), sin(a), 0]) * 3
        top = p + np.array([cos(a) * reach, sin(a) * reach, high])
        mid = (b + top) / 2 + np.array([0, 0, 7 * size * lift + 2])
        t = np.linspace(0, 1, 7)[:, None]; stalk = (1 - t) ** 2 * b + 2 * t * (1 - t) * mid + t ** 2 * top
        C.tube(stalk, np.linspace(1.35, 0.8, 7) * size, "stalk", 6, r.random())
        rr = size * (22 - 11 * inner) * r.uniform(0.86, 1.08)
        C.lobed(stalk[-1], a + r.normal(0, 0.25), -0.12 + 0.22 * (1 - inner) * -1 * lift - 0.35 * (1 - lift) + r.normal(0, 0.1), rr, "courgette leaf", rim, r.random(), hang=0.62 * (1 - lift) + 0.06, dish=0.16 * lift, ripple=0.045, rings=8, spokes=72, phase=r.random() * 6)
    for i in range(fruit):
        a = -pi / 2 + (i - (fruit - 1) / 2) * 1.05 + r.normal(0, 0.12)
        d = np.array([cos(a), sin(a) * 1.0, 0.10]); q = p + np.array([cos(a) * 24, sin(a) * 24, 4.4]) * size
        zucchini(C, q, d, 25 * size * r.uniform(0.9, 1.12), 4.2 * size, r)
        trumpet(C, q + d * 25 * size, a, 0.35, 6.5 * size, r, 0.45 + 0.3 * lift)
    for i in range(flowers):
        a = turn + 1.1 + i * 2.5; b = p + np.array([cos(a) * 9, sin(a) * 9, 2]); t = p + np.array([cos(a) * 17, sin(a) * 17, (17 + 11 * lift)]) * size
        C.tube(np.linspace(b, t, 5), 0.55, "stalk", 5, r.random()); trumpet(C, t, a, 0.95, 11 * size, r, 0.35 + 0.65 * lift)


def zucchini(C, at, d, long, fat, r):
    u = np.linspace(0, 1, 16); prof = fat * np.minimum(1, (u * 9) ** 0.5) * (0.78 + 0.22 * u) * np.sqrt(np.maximum(0, 1 - np.maximum(0, (u - 0.88) / 0.12) ** 2 * 0.9))
    C.lathe(np.stack([prof + 0.01, u * long], -1), "courgette", at, d, 24, ribs=8, deep=0.07, rnd=r.random(), bend=r.uniform(-0.1, 0.14), seed=int(r.integers(1e6)), yaw=r.random() * 6)
    C.lathe([(0.01, -4.6), (1.5, -4.5), (1.25, -2.4), (1.7, -0.4), (2.6, 0.7)], "stalk", at, d, 10, ribs=5, deep=0.16, rnd=r.random())


def trumpet(C, at, yaw, pitch, size, r, open_=1.0):
    for k in range(6):
        a = k / 6 * TAU + 0.3; lean = 0.95 - 0.75 * open_
        C.leaf(at + np.array([cos(a), sin(a), 0]) * size * 0.08, a, pi / 2 - 0.35 - 0.3 * open_, size, size * 0.34, "trumpet", lambda u: np.maximum(0.03, (0.35 + 0.75 * sin(pi * np.clip(u, 0, 1) ** 0.9)) * (1 - u ** 6)), bend=1.15 * open_ - 0.3, fold=0.35, ripple=0.10, waves=2, rnd=r.random(), nu=11, nv=7, phase=r.random() * 6)
    C.lathe([(0.01, 0), (size * 0.05, 0), (size * 0.07, size * 0.35), (0.02, size * 0.46)], "pollen", at, (0, 0, 1), 8)


# ---------------------------------------------------------------- tomato
def tomato_leaf(C, at, yaw, pitch, long, r, lift, mat="tomato leaf"):
    t = np.linspace(0, 1, 9); p = pitch - (0.7 + 0.9 * (1 - lift)) * t
    d = np.stack([cos(p) * math.cos(yaw), cos(p) * math.sin(yaw), sin(p)], -1); rib = at + np.cumsum(d, 0) * long / 9
    C.tube(rib, np.linspace(0.42, 0.14, 9) * long / 26, "stalk", 5, r.random())
    line = lambda u: np.maximum(0.02, sin(pi * u ** 0.75) ** 0.8 * (1 + 0.20 * np.abs(((u * 4.5) % 1) - 0.5) * 2 - 0.1))
    for k, i in enumerate((2, 4, 6)):
        for s in (-1, 1):
            C.leaf(rib[i], yaw + s * r.uniform(0.95, 1.25), p[i] + 0.15 * lift - 0.5 * (1 - lift), long * (0.34 - 0.03 * k) * r.uniform(0.9, 1.1), long * 0.105, mat, line, bend=0.7 + 0.8 * (1 - lift), fold=0.35 * (0.4 + lift), ripple=0.12, waves=2.5, rnd=r.random(), nu=11, nv=5, phase=r.random() * 6)
    C.leaf(rib[-1], yaw, p[-1], long * 0.42, long * 0.13, mat, line, bend=0.7, fold=0.3, ripple=0.12, waves=2.5, rnd=r.random(), nu=11, nv=5)


def tomato(C, at, r, seed, ripe=1.0, size=5.0, axis=(0.1, -0.2, 1)):
    C.ball(at, size, "tomato", 0.82, 7, 0.05, 28, ripe, seed, 0.03, axis, 0.10)
    w = np.asarray(axis, float); w /= np.linalg.norm(w); top = np.asarray(at) + w * size * 0.70
    for k in range(5):
        C.leaf(top, k / 5 * TAU + seed, 0.35 + r.normal(0, 0.12), size * r.uniform(0.75, 1.0), size * 0.13, "calyx", egg(0.3), bend=0.9 - 1.3 * r.random(), fold=0.2, rnd=r.random(), nu=6, nv=3)
    C.tube([top, top + w * size * 0.3 + np.array([0.4, 0, 0])], size * 0.075, "calyx", 5)


def tomato_plant(C, p, r, lift, ripe=3, green=2, high=62, side=1):
    C.tube([p + [side * 2, 0, -3], p + [side * 2, 1, high + 16]], 0.75, "cane", 6, r.random())
    z = np.linspace(0, high, 12); wob = np.stack([sin(z / 9 + r.random() * 6) * 1.3, cos(z / 11 + r.random() * 6) * 1.3, z], -1); stem = p + wob
    C.tube(stem, np.linspace(1.1, 0.45, 12), "stalk", 7, r.random())
    turn = r.random() * TAU
    for i in range(13):
        a = turn + i * GOLDEN; k = 1 + int(i / 13 * 10.6)
        tomato_leaf(C, stem[k], a, 0.55 * lift + 0.05 + 0.25 * (i / 13), r.uniform(25, 33) * (1 - 0.35 * i / 13), r, lift)
    spots = [(-pi / 2 + r.uniform(-0.9, 0.9), 0.22 + 0.24 * k + r.uniform(-0.04, 0.04)) for k in range(3)]; left, todo = ripe, green
    for k, (a, h) in enumerate(spots):
        b = p + np.array([0, 0, high * h * 1.25 + 8]); out = np.array([cos(a), sin(a), 0]); tip = b + out * 15 + [0, 0, -5]
        t = np.linspace(0, 1, 6)[:, None]; C.tube((1 - t) ** 2 * b + 2 * t * (1 - t) * (b + out * 9 + [0, 0, 3]) + t ** 2 * tip, 0.4, "stalk", 5)
        for j in range(3 if k < 2 else 2):
            if left <= 0 and todo <= 0: break
            red = left > 0
            if red: left -= 1
            else: todo -= 1
            q = b + out * (8 + j * 4.6) + np.array([-out[1], out[0], 0]) * (3.6 if j % 2 else -3.6) + [0, 0, -5 - j * 2.2]
            tomato(C, q, r, int(r.integers(999)), 1.0 if red else r.uniform(0.0, 0.35), r.uniform(4.4, 5.6) * (1 if red else 0.8), (r.normal(0, 0.3), r.normal(-0.25, 0.2), 1))


# ---------------------------------------------------------------- carrot
def carrot_plant(C, p, r, lift, root=True, size=1.0):
    n = 9; turn = r.random() * TAU
    for i in range(n):
        a = turn + i * GOLDEN; long = size * r.uniform(24, 34); pitch = 1.35 - 0.75 * (i / n) - 0.45 * (1 - lift)
        bend = 0.75 + 1.1 * (1 - lift); t = np.linspace(0, 1, 11); q = pitch - bend * t
        d = np.stack([cos(q) * math.cos(a), cos(q) * math.sin(a), sin(q)], -1); rib = p + np.cumsum(d, 0) * long / 11; shade = r.random()
        C.tube(rib, np.linspace(0.38, 0.1, 11), "stalk", 4, shade)
        for k in range(3, 11):
            sz = long * 0.30 * (1.18 - k / 11) * r.uniform(0.85, 1.15)
            for s in (-1, 1):
                y2, base = a + s * 0.95, rib[k]
                for m in range(4):     # the side shoots carry their own small feathers
                    f = (m + 1) / 4; b = base + np.array([math.cos(y2), math.sin(y2), 0.25]) * sz * f * 0.7
                    for s2 in (-1, 0, 1):
                        C.leaf(b, y2 + s2 * 0.8, 0.35 * lift - 0.2 * f, sz * 0.36, sz * 0.045, "carrot leaf", egg(0.5), bend=0.5, fold=0.3, rnd=shade, nu=4, nv=3)
    if root:
        C.lathe([(0.4, 3.2), (1.6, 3.0), (2.5, 2.0), (2.7, 0.3), (2.5, -2.5)], "carrot", p, (0.05, 0, 1), 16, ribs=5, deep=0.05, rnd=r.random())


# ---------------------------------------------------------------- beetroot
def beet_leaf(C, at, a, pitch, long, wide, r, lift, bend=0.9):
    line = lambda u: np.maximum(0.055, np.where(u < 0.34, 0.055, sin(pi * np.clip((u - 0.30) / 0.70, 0, 1) ** 0.72) ** 0.7))
    C.leaf(at, a, pitch, long, wide, "beet leaf", line, bend=bend + 0.9 * (1 - lift), fold=0.18, ripple=0.16, waves=3, twist=r.normal(0, 0.25), rnd=r.random(), nu=20, nv=9, phase=r.random() * 6, hang=0.45 * (1 - lift))


def beet_plant(C, p, r, lift, root=True, size=1.0):
    n = 9; turn = r.random() * TAU
    for i in range(n):
        beet_leaf(C, p + [0, 0, 5 * root], turn + i * GOLDEN, 1.32 - 0.62 * (i / n) - 0.5 * (1 - lift), size * r.uniform(25, 34), size * r.uniform(5.2, 7), r, lift)
    if root:
        C.ball(p + [0, 0, 1.6], 5.6 * size * r.uniform(0.9, 1.1), "beet", 0.9, 0, 0, 24, r.random(), int(r.integers(999)), 0.04)


# ---------------------------------------------------------------- red cabbage
def cabbage_plant(C, p, r, lift, size=1.0):
    rings = [(7, 27, 0.12, 13.5), (6, 23, 0.42, 12.5), (5, 18, 0.78, 11), (4, 14, 1.12, 9)]; turn = r.random() * TAU
    line = lambda u: np.maximum(0.10, sin(pi * np.clip(u, 0, 1) ** 1.35 * 0.86 + 0.10) ** 0.75)
    for k, (n, long, pitch, wide) in enumerate(rings):
        for i in range(n):
            a = turn + k * 0.7 + i / n * TAU + r.normal(0, 0.1)
            C.leaf(p + np.array([cos(a), sin(a), 0]) * 2 + [0, 0, 2 + k * 1.6], a, pitch + 0.12 * lift, size * long * r.uniform(0.92, 1.08), size * wide, "cabbage leaf", line, bend=0.55 - 0.42 * k + 0.5 * (1 - lift) * (k < 2), fold=0.18, cup=0.22 + 0.1 * k, ripple=0.10 - 0.015 * k, waves=2.6, rnd=r.random(), nu=16, nv=13, phase=r.random() * 6)
    C.ball(p + [0, 0, 10 * size], 8.6 * size, "cabbage heart", 0.92, 0, 0, 30, r.random(), 3, 0.03)
    for i in range(3):
        a = turn + 0.4 + i * 2.2
        C.leaf(p + [cos(a) * 7.4 * size, sin(a) * 7.4 * size, 7 * size], a + pi, 1.75, 15 * size, 9 * size, "cabbage leaf", line, bend=1.15, cup=-0.32, fold=0, ripple=0.03, rnd=r.random(), nu=14, nv=11)


# ---------------------------------------------------------------- climbing beans
def bean_leaf(C, at, a, pitch, size, r, lift):
    for s in (-1, 0, 1):
        b = at + np.array([cos(a), sin(a), 0]) * (size * 0.35 if s == 0 else size * 0.05)
        C.leaf(b, a + s * 1.25, pitch - 0.7 * (1 - lift), size * 0.95, size * 0.44, "bean leaf", egg(0.36, 1.5), bend=0.8, fold=0.14, ripple=0.07, waves=2, rnd=r.random(), nu=10, nv=7, hang=0.4 * (1 - lift))


def pod(C, at, r, long=17, wide=0.95, mat="pod", d=(0.05, 0, -1)):
    u = np.linspace(0, 1, 12); lumps = 1 + 0.13 * sin(u * TAU * 5.5); pr = wide * np.minimum(1, u * 8) ** 0.6 * np.minimum(1, (1 - u) * 6) ** 0.8 * lumps
    C.lathe(np.stack([pr + 0.03, u * long], -1), mat, at, d, 10, rnd=r.random(), squash=0.55, bend=r.uniform(-0.22, 0.22), yaw=r.random() * 6)


def bean_poles(C, x0, x1, y, r, lift, pods=18, high=104, step=33):
    n = int((x1 - x0) / step) + 1; tops = []
    for i in range(n):
        x = x0 + i * (x1 - x0) / (n - 1); top = ground(x + r.normal(0, 1.5), y, high)
        for s in (-1, 1):
            foot = ground(x + r.normal(0, 2), y + s * 24, -3); over = top + (top - foot) * 0.10
            C.tube([foot, (foot + top) / 2 + r.normal(0, 0.8, 3), over], [1.25, 1.05, 0.8], "cane", 7, r.random())
            t = np.linspace(0.02, 0.98, 60); wind = foot + (top - foot) * t[:, None]; q = t * 30 + r.random() * 6
            C.tube(wind + np.stack([cos(q), sin(q), 0 * q], -1) * 1.9, 0.33, "stalk", 4, r.random(), caps=False)
            for k in range(26):
                f = r.uniform(0.04, 1.0) ** 0.8; b = foot + (top - foot) * f; a = r.random() * TAU
                if s < 0 and sin(a) > 0.5: a = -a
                bean_leaf(C, b + np.array([cos(a), sin(a), 0.4]) * r.uniform(2, 7), a, r.uniform(0.0, 0.6), r.uniform(11, 17) * (1.1 - 0.35 * f), r, lift)
        C.tube([top + [-2.4, 0, -3], top + [2.4, 0, 1]], 1.7, "twine", 8); tops.append(top)
    C.tube([tops[0] - [14, 0, -1], *[t + [0, 0, 1.5] for t in tops], tops[-1] + [14, 0, 1]], 1.05, "cane", 7)
    for i in range(pods):       # in handfuls on the side you see
        x = x0 + (i + 0.5 + r.uniform(-0.2, 0.2)) / pods * (x1 - x0); f = r.uniform(0.32, 0.8); b = ground(x, y + 24 * (1 - f) + 5, high * f)
        for k in range(3): pod(C, b + r.normal(0, 1.6, 3), r, r.uniform(14, 20))
    for i in range(int((x1 - x0) / 13)):
        f = r.uniform(0.45, 1.02); b = ground(r.uniform(x0, x1), y + 26 * (1 - f) + 4, high * f)
        for k in range(6): C.ball(b + r.normal(0, 1.8, 3) + [0, 0, k * 0.9], r.uniform(0.9, 1.35), "bean flower", 0.8, sides=8, rnd=r.random(), seed=k)


# ---------------------------------------------------------------- dahlia
KINDS = ["dahlia pink", "dahlia sun", "dahlia red", "dahlia white"]


def dahlia_flower(C, at, size, mat, r, axis=(0, 0, 1), n=96, open_=1.0):
    w = np.asarray(axis, float); w /= np.linalg.norm(w); a0 = np.cross([0, 1, 0], w); a0 /= np.linalg.norm(a0); b0 = np.cross(w, a0)
    R = np.stack([a0, b0, w], 1); start = len(C.v)
    for i in range(n):
        f = i / n; a = i * GOLDEN           # from the heart outwards
        pitch = 1.50 - 1.62 * f ** 0.75 * open_; long = size * (0.30 + 0.72 * f ** 0.8)
        C.leaf(np.array([cos(a), sin(a), 0]) * size * 0.06 + [0, 0, size * (0.20 - 0.20 * f)], a, pitch, long, long * 0.215, mat, petal, bend=-0.55 + 0.75 * f, fold=0.62 - 0.32 * f, cup=0.25, rnd=min(1, max(0, f + r.normal(0, 0.07))), nu=9, nv=5)
    for k in range(start, len(C.v)): C.v[k] = C.v[k] @ R.T + np.asarray(at)


def dahlia_plant(C, p, r, lift, blooms, size=1.0):
    turn = r.random() * TAU; high = 26 + 13 * lift
    for i in range(20):
        a = turn + i * GOLDEN; k = i / 20; b = p + np.array([cos(a), sin(a), 0]) * 5 * k + [0, 0, 4 + high * 0.72 * (1 - k)]; long = size * r.uniform(15, 23)
        C.tube([b, b + np.array([cos(a), sin(a), 0.3]) * long * 0.4], 0.5, "stalk", 5)
        for s in (-1, 0, 1):
            C.leaf(b + np.array([cos(a), sin(a), 0.25]) * long * (0.40 if s == 0 else 0.18), a + s * 0.95, 0.4 * lift - 0.35 * (1 - lift), long * (0.72 if s == 0 else 0.52), long * 0.2, "dahlia leaf", lambda u: egg(0.42)(u) * (1 + 0.10 * np.abs(((u * 6) % 1) - 0.5) * 2), bend=0.75, fold=0.22, ripple=0.06, waves=3, rnd=r.random(), nu=12, nv=5, hang=0.35 * (1 - lift))
    for i, mat in enumerate(blooms):
        a = turn + 0.6 + i * 2.3; far = (5 + 7 * (i % 3)) if len(blooms) > 1 else 3; q = p + np.array([cos(a) * far, sin(a) * far * 0.8 - 4, high * r.uniform(0.95, 1.2) + 5])
        C.tube([p + [0, 0, 8], (p + q) / 2 + [cos(a) * 3, 0, 2], q], 0.6, "stalk", 6)
        dahlia_flower(C, q, size * r.uniform(8.6, 10.6), mat, r, (r.normal(0, 0.16) - 0.1, -0.42 - 0.3 * (1 - lift) + r.normal(0, 0.1), 1))
    for i in range(2):
        a = turn + 3 + i * 2; q = p + np.array([cos(a) * 12, sin(a) * 9, high + 7]); C.tube([p + [0, 0, 10], q], 0.42, "stalk", 5); C.ball(q, 2.0, "bud", 0.8, 8, 0.12, 14, r.random(), i)


# ---------------------------------------------------------------- lettuce, apple, jar
def lettuce_head(C, p, r, lift=1.0, size=1.0):
    line = lambda u: np.maximum(0.16, sin(pi * np.clip(u, 0, 1) ** 1.6 * 0.80 + 0.08) ** 0.7); turn = r.random() * TAU; n = 26
    for i in range(n):
        f = i / n; a = turn + i * GOLDEN; long = size * (9 + 12.5 * f)
        C.leaf(p + [0, 0, 2.6 - 1.4 * f], a, 1.42 - 1.12 * f ** 0.8, long, long * 0.50, "lettuce", line, bend=-0.35 + 0.85 * f, fold=0.14, cup=0.25, ripple=0.20, waves=4.5, rnd=float(np.clip(f + r.normal(0, 0.08), 0, 1)), nu=18, nv=13, phase=r.random() * 6)


def apple(C, at, r, size=4.2, axis=(0, 0, 1)):
    t = np.linspace(0, 1, 18); a = t * pi; R = size * (sin(a) ** 0.88 * (1 + 0.13 * cos(a) * -1)); z = -cos(a) * size * 0.90
    z = z - np.where(t > 0.5, 1, -1) * size * 0.30 * np.exp(-(R / (size * 0.36)) ** 2)
    C.lathe(np.stack([R + 0.01, z], -1), "apple", at, axis, 30, 5, 0.025, r.random(), wob=0.03, seed=int(r.integers(999)))
    w = np.asarray(axis, float); w /= np.linalg.norm(w); b = np.asarray(at) + w * size * 0.58
    C.tube([b, b + w * size * 0.35, b + w * size * 0.62 + np.array([size * 0.12, 0, 0])], size * 0.05, "twig", 5)


def jar(C, at, r, high=13.5, wide=4.3, full="jelly", cloth=True, lit=False):
    at = np.asarray(at, float)
    C.lathe([(0.01, 0.0), (wide * 0.86, 0), (wide, 0.9), (wide, high * 0.72), (wide * 0.80, high * 0.86), (wide * 0.80, high)], "glass", at, (0, 0, 1), 40)
    if full: C.lathe([(0.01, 0.35), (wide * 0.84, 0.4), (wide * 0.95, 1.1), (wide * 0.95, high * 0.66), (0.01, high * 0.67)], full, at, (0, 0, 1), 36)
    if cloth:                                  # a round of oilcloth, a rubber band, a label
        q = np.linspace(0, TAU, 60, endpoint=False); rr = np.array([0.0, 0.45, 0.80, 0.88, 0.98, 1.12, 1.20]) * wide; zz = np.array([high + 1.0, high + 0.95, high + 0.6, high - 0.7, high - 1.3, high - 2.2, high - 2.7])
        w = np.array([0, 0, 0.0, 0.01, 0.03, 0.10, 0.15]); ph = r.random() * 6
        R = rr[:, None] * (1 + w[:, None] * cos(9 * q + ph)[None] + 0.4 * w[:, None] * cos(16 * q)[None])
        pts = np.stack([R * cos(q)[None], R * sin(q)[None], np.repeat(zz[:, None], 60, 1) + 0.5 * w[:, None] * 6 * sin(9 * q + ph)[None]], -1) + at
        uv = np.stack([pts[..., 0] - at[0], pts[..., 1] - at[1]], -1) / (wide * 3.2) + 0.5
        C.grid(pts, "gingham", r.random(), uv, wrap=True); C.tube(np.stack([wide * 0.93 * cos(q), wide * 0.93 * sin(q), 0 * q + high - 1.3], -1) + at, 0.26, "twine", 6, caps=False)
        t = np.linspace(-0.62, 0.62, 9) - pi / 2; lab = np.stack([np.stack([wide * 1.012 * cos(t), wide * 1.012 * sin(t), 0 * t + zq], -1) for zq in (high * 0.20, high * 0.58)]) + at
        C.grid(lab, "label", r.random())


# ---------------------------------------------------------------- their materials
def leaf_paint(dark, pale, vein, light, veins=9.0, slant=0.7, strong=0.6, bright=0.30, rough=0.48, tip=None, edge=None):
    """Midrib, side veins, a little unevenness, a different green for every leaf."""
    def make(n):
        u, v = n.uv(); a = n.math("ABSOLUTE", n.math("SUBTRACT", n.math("MULTIPLY", v, 2), 1))
        mid = n.span(a, 0.035, 0.11, 1, 0); q = n.math("SUBTRACT", n.math("MULTIPLY", u, veins), n.math("MULTIPLY", a, slant * veins * 0.42)); s = n.math("ABSOLUTE", n.math("SUBTRACT", n.math("FRACT", q), 0.5))
        side = n.math("MULTIPLY", n.span(s, 0.03, 0.13, 1, 0), n.span(a, 0.45, 1.0, 1, 0)); lines = n.math("MAXIMUM", mid, n.math("MULTIPLY", side, 0.75))
        spots = n.noise(1, 4, n.uv3(5, 3)); rnd = n.attr("rnd")
        base = n.mix(n.span(spots, 0.32, 0.72), dark, pale); base = n.mix(n.math("MULTIPLY", rnd, 0.55), base, pale)
        if tip: base = n.mix(n.math("MULTIPLY", n.span(u, 0.55, 1.0), 0.6), base, tip)
        if edge: base = n.mix(n.span(a, 0.82, 1.0), base, edge)
        base = n.shift(base, n.math("ADD", 0.485, n.math("MULTIPLY", rnd, 0.03)), 1.0, n.math("ADD", 0.84, n.math("MULTIPLY", rnd, 0.32)))
        col = n.mix(n.math("MULTIPLY", lines, strong), base, vein)
        n.leafy(col, n.mix(n.math("MULTIPLY", lines, 0.5), light, vein), bright, rough, n.bump(n.math("SUBTRACT", n.math("MULTIPLY", spots, 0.5), lines), 0.0016, 0.8))
    return make


THIRST = {"on": 0.0}   # 0 watered, 1 dusty: the beds that wait are a shade paler


def thirsty(make):
    def go(n):
        real = n.leafy
        def leafy(colour, light, *a, **k):
            t = THIRST["on"]
            if t: colour = n.mix(0.34 * t, n.shift(colour, 0.485, 1 - 0.22 * t, 1.04), "#b9a05c"); light = n.mix(0.4 * t, light, "#c9a94e")
            real(colour, light, *a, **k)
        n.leafy = leafy; make(n)
    return go


for name, make in {
    "tomato leaf": leaf_paint("#17702a", "#3f9a34", "#a9d46a", "#9ddc2e", 6, 0.9, 0.35),
    "carrot leaf": leaf_paint("#2a8a2e", "#6cc040", "#b9e06a", "#b9f03a", 2, 0.5, 0.1, 0.38),
    "beet leaf": leaf_paint("#125a26", "#2c8a34", "#e0246e", "#8fd02c", 8, 0.8, 0.95, 0.28, 0.32),
    "cabbage leaf": leaf_paint("#4a1f74", "#8a55a8", "#f3a6d8", "#c455c9", 5, 1.3, 0.75, 0.18, 0.42, edge="#6a7fb0"),
    "bean leaf": leaf_paint("#1c7a2c", "#4aa838", "#a4d860", "#a6e62e", 6, 1.0, 0.4, 0.36),
    "dahlia leaf": leaf_paint("#10602c", "#2b8c3c", "#7cc85a", "#7fd23a", 7, 0.8, 0.35, 0.28),
}.items(): paint(name)(thirsty(make))


@paint("courgette leaf")
@thirsty
def _(n):
    u, v = n.uv(); q = n.math("MULTIPLY", n.math("SUBTRACT", v, 0.5), 2 * pi)     # u from the stalk outwards, v round the leaf
    ray = n.math("ABSOLUTE", n.math("SINE", n.math("MULTIPLY", q, 2.5)))           # five main veins
    main = n.span(n.math("MULTIPLY", ray, n.math("ADD", u, 0.08)), 0.02, 0.10, 1, 0)
    fine = n.math("ABSOLUTE", n.math("SUBTRACT", n.math("FRACT", n.math("ADD", n.math("MULTIPLY", u, 7), n.math("MULTIPLY", ray, -2.2))), 0.5)); lines = n.math("MAXIMUM", main, n.math("MULTIPLY", n.span(fine, 0.02, 0.12, 1, 0), 0.45))
    rnd = n.attr("rnd"); blot = n.noise(1, 3, n.uv3(6, 16)); silver = n.math("MULTIPLY", n.span(blot, 0.56, 0.66), n.span(ray, 0.1, 0.5))
    base = n.mix(n.span(n.noise(60, 4), 0.35, 0.7), "#14702a", "#349638"); base = n.shift(base, n.math("ADD", 0.485, n.math("MULTIPLY", rnd, 0.03)), 1.0, n.math("ADD", 0.82, n.math("MULTIPLY", rnd, 0.4)))
    col = n.mix(n.math("MULTIPLY", silver, 0.5), base, "#9cc99a"); col = n.mix(n.math("MULTIPLY", lines, 0.62), col, "#a8d977")
    n.leafy(col, n.mix(n.math("MULTIPLY", lines, 0.5), "#8fdc2c", "#d8f08a"), 0.30, 0.55, n.bump(n.math("SUBTRACT", n.noise(130, 2), lines), 0.003, 0.9))


@paint("lettuce")
@thirsty
def _(n):
    u, v = n.uv(); rnd = n.attr("rnd"); a = n.math("ABSOLUTE", n.math("SUBTRACT", n.math("MULTIPLY", v, 2), 1))
    base = n.mix(n.span(u, 0.1, 0.95), "#eef7c0", "#7cc62f"); base = n.mix(n.math("MULTIPLY", rnd, 0.55), base, "#4aa52c"); base = n.mix(n.math("MULTIPLY", n.span(u, 0.80, 1.0), 0.55), base, "#b23b3b")
    rib = n.math("MULTIPLY", n.span(a, 0.05, 0.22, 1, 0), n.span(u, 0.5, 0.95, 1, 0)); n.leafy(n.mix(rib, base, "#f6fbe0"), "#c8f04a", 0.36, 0.38, n.bump(n.noise(1, 3, n.uv3(9, 9)), 0.004, 0.9))


@paint("stalk")
def _(n): n.solid(n.mix(n.attr("rnd"), "#5da23a", "#9cc65a"), 0.5, sss=0.1)
@paint("calyx")
def _(n): n.solid(n.mix(n.attr("rnd"), "#1f7a2c", "#4f9f34"), 0.6)
@paint("twig")
def _(n): n.solid("#5b3a22", 0.8)
@paint("cane")
def _(n):
    u, v = n.uv(); n.solid(n.mix(n.noise(1, 3, n.uv3(30, 3)), "#c79a5a", "#f0d49a"), 0.7, n.bump(n.noise(1, 2, n.uv3(60, 4)), 0.002))
@paint("twine")
def _(n): n.solid(n.mix(n.noise(300, 2), "#b98a4c", "#f1dcab"), 0.9, n.bump(n.noise(500, 2), 0.002))
@paint("trumpet")
def _(n):
    u, v = n.uv(); n.leafy(n.mix(n.span(u, 0.0, 0.75), "#ff9a00", "#ffc91a"), "#ffb000", 0.4, 0.5, n.bump(n.math("SINE", n.math("MULTIPLY", v, 30)), 0.001))
@paint("pollen")
def _(n): n.solid("#ffd84a", 0.8)
@paint("courgette")
def _(n):
    u, v = n.uv(); stripe = n.math("SINE", n.math("MULTIPLY", v, 8 * 2 * pi)); wob = n.noise(1, 3, n.uv3(14, 9)); fleck = n.span(n.noise(700, 2), 0.60, 0.68)
    col = n.mix(n.span(n.math("ADD", stripe, n.math("MULTIPLY", wob, 1.4)), 1.05, 1.6), "#0f4d1e", "#4f9a38"); n.solid(n.mix(n.math("MULTIPLY", fleck, 0.7), col, "#a6d684"), 0.26, spec=0.5, coat=0.3)
@paint("tomato")
def _(n):
    u, v = n.uv(); k = n.attr("rnd"); ripe = n.math("ADD", k, n.math("MULTIPLY", n.math("SUBTRACT", n.noise(25, 2), 0.5), 0.35)); green = n.mix(n.span(ripe, 0.0, 0.45), "#7fae2e", "#f08a1a")
    col = n.mix(n.span(ripe, 0.35, 0.8), green, "#de1408"); col = n.mix(n.math("MULTIPLY", n.span(u, 0.86, 1.0), 0.5), col, "#f0641a"); n.solid(col, 0.17, spec=0.55, coat=0.5, sss=0.12)
@paint("carrot")
def _(n): u, v = n.uv(); n.solid(n.mix(n.span(n.noise(1, 3, n.uv3(26, 2)), 0.3, 0.75), "#f2690a", "#ff9a2a"), 0.42, n.bump(n.noise(1, 3, n.uv3(40, 2)), 0.002), sss=0.1)
@paint("beet")
def _(n): n.solid(n.mix(n.span(n.noise(45, 5), 0.42, 0.75), "#7a0f3f", "#a8325c"), 0.42, n.bump(n.noise(160, 3), 0.0012), sss=0.06)
@paint("cabbage heart")
def _(n):
    u, v = n.uv(); w = n.span(n.math("ABSOLUTE", n.math("SUBTRACT", n.noise(9, 2, warp=1.4), 0.5)), 0.0, 0.035, 1, 0); n.solid(n.mix(n.math("MULTIPLY", w, 0.8), n.mix(n.noise(30, 3), "#5c2586", "#9a5cb4"), "#f3b4de"), 0.36, n.bump(w, 0.002, -0.8))
@paint("pod")
def _(n): n.solid(n.mix(n.attr("rnd"), "#6fae2c", "#b9dc5a"), 0.4, n.bump(n.noise(200, 2), 0.0008), sss=0.1)
@paint("bean flower")
def _(n): n.solid(n.mix(n.attr("rnd"), "#ff3d1f", "#ff7a4a"), 0.5, sss=0.2)
@paint("bud")
def _(n): n.solid(n.mix(n.attr("rnd"), "#7fae3a", "#d94a6a"), 0.5)
@paint("apple")
def _(n):
    u, v = n.uv(); streak = n.noise(1, 4, n.uv3(2.2, 34)); blush = n.math("ADD", n.math("MULTIPLY", streak, 0.75), n.math("MULTIPLY", n.noise(14, 2), 0.7)); col = n.mix(n.span(blush, 0.56, 0.82), "#c9d23a", "#d4181c")
    col = n.mix(n.math("MULTIPLY", n.span(n.noise(800, 1), 0.70, 0.74), 0.6), col, "#f6e8a0"); n.solid(n.mix(n.span(u, 0.93, 1.0), col, "#8a8a2e"), 0.24, spec=0.5, coat=0.4, sss=0.05)
@paint("jelly")
def _(n): n.solid("#d00a22", 0.1, sss=0.6, glow=("#ff1030", 0.12))
@paint("glass")
def _(n):
    g = n.new("BsdfGlossy"); n.put(g.inputs["Color"], "#ffffff"); g.inputs["Roughness"].default_value = 0.03; t = n.new("BsdfTransparent"); n.put(t.inputs[0], "#eef8f4")
    f = n.new("LayerWeight"); f.inputs["Blend"].default_value = 0.32; m = n.new("MixShader"); n.put(m.inputs[0], n.math("MULTIPLY", f.outputs["Facing"], 0.75)); n.t.links.new(t.outputs[0], m.inputs[1]); n.t.links.new(g.outputs[0], m.inputs[2]); n.t.links.new(m.outputs[0], n.out.inputs[0])
@paint("label")
def _(n):
    u, v = n.uv(); w = n.math("MULTIPLY", n.span(n.noise(1, 2, n.uv3(26, 5)), 0.52, 0.56), n.math("MULTIPLY", n.span(v, 0.12, 0.2), n.span(v, 0.8, 0.88, 1, 0))); row = n.math("ABSOLUTE", n.math("SUBTRACT", n.math("FRACT", n.math("MULTIPLY", u, 3)), 0.5)); n.solid(n.mix(n.math("MULTIPLY", w, n.span(row, 0.14, 0.2, 1, 0)), "#fff6e8", "#24406a"), 0.7)
@paint("gingham")
def _(n):
    u, v = n.uv(); a = n.math("GREATER_THAN", n.math("FRACT", n.math("MULTIPLY", u, 9)), 0.5); b = n.math("GREATER_THAN", n.math("FRACT", n.math("MULTIPLY", v, 9)), 0.5); k = n.math("MULTIPLY", n.math("ADD", a, b), 0.5); n.solid(n.mix(k, "#fff4ee", "#d3151c"), 0.8, n.bump(n.noise(900, 1), 0.0006))
def bloom(inner, outer, light, tip):
    def make(n):
        u, v = n.uv(); k = n.attr("rnd"); col = n.mix(k, inner, outer); col = n.mix(n.math("MULTIPLY", n.span(u, 0.25, 0.0), 0.7), col, inner); col = n.mix(n.math("MULTIPLY", n.span(u, 0.72, 1.0), 0.6), col, tip); n.leafy(col, light, 0.34, 0.55, n.bump(n.math("SINE", n.math("MULTIPLY", v, 24)), 0.0006))
    return make
paint("dahlia pink")(bloom("#d81b60", "#ff7fae", "#ff6f9c", "#ffd3e0"))
paint("dahlia sun")(bloom("#f07800", "#ffb81f", "#ffb000", "#ffe07a"))
paint("dahlia red")(bloom("#8a0a1c", "#e0201f", "#ff2a1a", "#ff5a3a"))
paint("dahlia white")(bloom("#f2c94a", "#fff4ea", "#ffe9d0", "#ffffff"))
for kind, a, b in (("pink", "#8a4a4a", "#d99a94"), ("sun", "#8a5a1c", "#d9a552"), ("red", "#4a1418", "#8f3428"), ("white", "#a8854a", "#e6d2b0")): paint(f"dahlia {kind} old")(bloom(a, b, b, "#b98a5a"))
