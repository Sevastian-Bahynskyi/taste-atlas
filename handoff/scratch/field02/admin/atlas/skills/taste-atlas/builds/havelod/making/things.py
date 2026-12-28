"""Everything in the garden that people made or carried there, and the ground it stands on."""
import math
import bpy
import numpy as np
from clay import CT, S, TAU, Clay, ground, paint
from plants import egg

sin, cos, pi = np.sin, np.cos, math.pi


def wavy(x, y, seed, scale):
    """Cheap smooth noise from a few turned sine waves."""
    r = np.random.default_rng(seed); z = 0
    for k in range(7):
        a, f, q = r.random() * TAU, scale * 1.7 ** (k * 0.55), r.random() * TAU; z = z + sin((x * cos(a) + y * sin(a)) * f + q) / 1.35 ** k
    return z / 3


# ---------------------------------------------------------------- ground
def lawn(x0, y0, x1, y1, r, tall=5.0, flowers=0.0, density=1.0, holes=()):
    """Blades in tiles of 40 cm that are laid at random turns. `holes` are map boxes without grass."""
    C = Clay(); a, b, c, d = ground(x0 - 60, y0 - 60), ground(x1 + 60, y0 - 60), ground(x0 - 60, y1 + 60), ground(x1 + 60, y1 + 60)
    C.grid(np.array([[a, b], [c, d]]), "turf"); C.bake("turf")
    kinds = bpy.data.collections.new("tiles")
    for k in range(5):
        T = Clay(); n = int(2000 * density); P = r.uniform(-24, 24, (n, 2)); yaw = r.random(n) * TAU; h = tall * r.uniform(0.55, 1.15, n); lean = r.uniform(0.15, 0.9, n); w = r.uniform(0.20, 0.36, n)
        t = np.array([0, 0.5, 1.0]); out = (lean * h)[:, None] * t ** 1.8; X = P[:, :1] + np.cos(yaw)[:, None] * out; Y = P[:, 1:] + np.sin(yaw)[:, None] * out; Z = h[:, None] * t * (1 - 0.25 * lean[:, None] * t)
        ww = w[:, None] * np.array([1, 0.75, 0.05]); sx, sy = -np.sin(yaw)[:, None] * ww, np.cos(yaw)[:, None] * ww
        L = np.stack([X - sx, Y - sy, Z], -1); R = np.stack([X + sx, Y + sy, Z], -1); pts = np.stack([L, R], 2)                     # blade, step, side
        idx = np.arange(n * 6).reshape(n, 3, 2); q = np.stack([idx[:, :-1, 0], idx[:, :-1, 1], idx[:, 1:, 1], idx[:, 1:, 0]], -1).reshape(-1, 4)
        T.v.append(pts.reshape(-1, 3)); T.f.append(q); T.uv.append(np.stack([np.tile(np.repeat(t, 2), n), np.tile([0, 1.0], n * 3)], -1)); T.m.append(np.full(len(q), T.mat("grass"))); T.r.append(np.repeat(r.random(n), 6)); T.n += n * 6
        if flowers:
            for i in range(r.poisson(flowers)): daisy(T, np.array([*r.uniform(-19, 19, 2), tall * r.uniform(0.9, 1.25)]), r)
            for i in range(r.poisson(flowers * 2.5)): clover(T, np.array([*r.uniform(-19, 19, 2), tall * 0.72]), r)
        ob = T.bake(f"tile{k}"); bpy.context.scene.collection.objects.unlink(ob); kinds.objects.link(ob)
    obs = list(kinds.objects); P0, P1 = ground(x0 - 20, y1 + 20), ground(x1 + 20, y0 - 60)
    for X in np.arange(P0[0], P1[0] + 38, 38):
        for Y in np.arange(P0[1], P1[1] + 38, 38):
            my = -Y * CT
            if any(hx0 + 24 < X < hx1 - 24 and hy0 + 20 < my < hy1 - 20 for hx0, hy0, hx1, hy1 in holes): continue
            o = bpy.data.objects.new("t", obs[r.integers(len(obs))].data); o.location = ((X + r.uniform(-3, 3)) * S, (Y + r.uniform(-3, 3)) * S, 0); o.rotation_euler = (0, 0, r.random() * TAU); s = r.uniform(0.92, 1.12); o.scale = (s, s, s * r.uniform(0.85, 1.2)); bpy.context.scene.collection.objects.link(o)


def daisy(C, at, r):
    C.tube([at * [1, 1, 0], at], 0.12, "stalk", 4)
    for k in range(13): C.leaf(at, k / 13 * TAU, 0.25, 1.35, 0.24, "white petal", egg(0.6), bend=0.4, fold=0, nu=4, nv=3, rnd=r.random())
    C.ball(at + [0, 0, 0.15], 0.5, "pollen", 0.6, sides=8)


def clover(C, at, r):
    for k in range(3): C.leaf(at, k * TAU / 3 + r.random(), 0.2, 1.7, 0.85, "clover", egg(0.6), bend=0.3, fold=0.2, nu=5, nv=5, rnd=r.random())


def tufts(C, spots, r, tall=11):
    """Longer grass where no mower goes."""
    for x, y in spots:
        p = ground(x, y)
        for k in range(int(r.integers(10, 20))):
            C.leaf(p + [*r.normal(0, 2.2, 2), 0], r.random() * TAU, r.uniform(0.9, 1.5), tall * r.uniform(0.5, 1.2), 0.28, "grass", lambda u: 1 - 0.9 * u, bend=r.uniform(0.3, 1.2), fold=0.3, nu=6, nv=3, rnd=r.random())


def bed(x, y, w, h, r, high=9.0, boards=True, soil="soil", crumbs=1.0):
    """Four boards and a barrow of soil. Boards are old: none is quite straight."""
    C = Clay(); nx, ny = int(w / 1.5), int(h / CT / 1.5); gx, gy = np.meshgrid(np.linspace(1, w - 1, nx), np.linspace(1, h - 1, ny), indexing="ij")
    edge = np.minimum.reduce([gx, w - gx, (gy) / CT, (h - gy) / CT]); X, Y = x + gx, -(y + gy) / CT
    z = high - 2.4 + 2.6 * np.minimum(1, edge / 12) + 1.1 * wavy(X, Y, 3, 0.16) + 0.55 * wavy(X, Y, 5, 0.55) + 0.35 * wavy(X, Y, 8, 1.3)
    C.grid(np.stack([X, Y, z], -1)[:, ::-1], soil)
    for i in range(int(w * h / 38 * crumbs)):
        i0, i1 = int(r.integers(nx)), int(r.integers(ny)); size = min(2.6, 0.45 + r.exponential(0.42)); C.ball([X[i0, i1], Y[i0, i1], z[i0, i1] + size * 0.25], size, soil, r.uniform(0.6, 0.9), 5, 0.12, 8, r.random(), int(r.integers(9999)), 0.16)
    C.bake("soil")
    if boards:
        B = Clay(); a, d = -(y + h) / CT, -y / CT; k = lambda: r.normal(0, 0.5)
        for lo, hi in [((x - 3, a - 3.4, -2), (x + w + 3, a, high + 1.4 + k())), ((x - 3, d, -2), (x + w + 3, d + 3.4, high + 1.4 + k())), ((x - 3.4, a, -2), (x, d, high + 0.8 + k())), ((x + w, a, -2), (x + w + 3.4, d, high + 0.8 + k()))]:
            B.box(lo, hi, "old wood", r.random(), turn=r.normal(0, 0.004), wob=0.12, rng=r)
        for cx in (x - 1.5, x + w + 1.5):
            for cy in (a - 1.5, d + 1.5): B.box((cx - 2.6, cy - 2.6, -2), (cx + 2.6, cy + 2.6, high + 4 + k()), "old wood", r.random(), turn=r.normal(0, 0.06))
        B.bake("boards", smooth=False)
    return lambda px, py: np.array([px, -py / CT, high + 0.5])


def stones(C, spots, r):
    for x, y, s in spots:
        q = np.linspace(0, TAU, 40, endpoint=False); a = r.random(6) * TAU; k = 1 + 0.13 * sin(2 * q + a[0]) + 0.10 * sin(3 * q + a[1]) + 0.05 * sin(5 * q + a[2]) + 0.02 * sin(11 * q + a[3])
        prof = [(1.0, -2), (1.0, 2.6), (0.965, 3.5), (0.86, 3.9), (0.5, 4.0), (0.02, 4.05)]; p = ground(x, y)
        C.grid(np.stack([np.stack([p[0] + cos(q) * k * s * f, p[1] + sin(q) * k * s * f * 0.92, 0 * q + z + 0.2 * sin(q * 2 + a[4])], -1) for f, z in prof]), "slate", r.random(), wrap=True)


# ---------------------------------------------------------------- the can
def can(C, at=(0, 0, 0), yaw=0.0, tilt=0.0, size=1.0, mat="red enamel", rose=True, tag=None):
    """A long-spouted can. It is built with the spout along +x, tipped forward by `tilt`, turned by `yaw`, and set down at `at`."""
    first = len(C.v); s = size
    body = [(0.01, 0), (10.6, 0), (11.4, 0.5), (11.5, 1.2), (11.1, 1.7), (11.1, 20.2), (11.5, 20.8), (11.2, 21.6), (10.4, 22.0), (9.9, 21.4), (9.9, 8.0), (0.01, 7.9)]
    C.lathe(np.array(body) * s, mat, (0, 0, 0), (0, 0, 1), 56, squash=0.80)
    C.lathe(np.array([(0.01, 15.0), (9.9, 15.0)]) * s, "water", (0, 0, 0), (0, 0, 1), 40, squash=0.80)
    t = np.linspace(-pi / 2, pi / 2, 24); hood = np.stack([np.stack([k * 11.1 * s * cos(t) + 0.2, k * 11.1 * 0.80 * s * sin(t), 0 * t + (21.3 + 1.9 * math.sqrt(1 - k * k)) * s], -1) for k in np.linspace(1, 0.02, 9)]); C.grid(hood, mat)
    C.tube([[0.4 * s, -8.8 * s, 21.6 * s], [0.4 * s, 0, 23.0 * s], [0.4 * s, 8.8 * s, 21.6 * s]], 0.45 * s, mat, 8)
    u = np.linspace(0, 1, 18)[:, None]; a, b, c = np.array([9.5, 0, 3.6]) * s, np.array([24, 0, 9.0]) * s, np.array([45, 0, 30.5]) * s
    spout = (1 - u) ** 2 * a + 2 * u * (1 - u) * b + u ** 2 * c; C.tube(spout, np.linspace(2.5, 1.15, 18) * s, mat, 18)
    C.lathe(np.array([(2.5, 0), (3.1, 0.2), (3.1, 0.9), (2.4, 1.2)]) * s, mat, a + np.array([0.6, 0, 0.1]) * s, (0.95, 0, 0.3), 24)
    C.tube([[9.6 * s, 0, 21.4 * s], [20 * s, 0, 23.0 * s], spout[12]], 0.55 * s, "brass", 8)                                 # the stay between body and spout
    d = c - spout[-3]; d = d / np.linalg.norm(d)
    if rose:
        w = np.array([d[0] * 0.80 + 0.1, 0, d[2] * 0.8 + 0.55]); w /= np.linalg.norm(w)
        C.lathe(np.array([(1.2, -0.6), (1.5, 0.3), (1.7, 1.6), (4.6, 4.8), (4.9, 5.3), (4.7, 5.7), (0.01, 6.5)]) * s, "brass rose", c, w, 40)
    hoop = np.array([[10.0, 0, 21.6], [9.0, 0, 30], [2, 0, 37.4], [-9, 0, 37.6], [-18.6, 0, 31], [-20.6, 0, 20], [-17, 0, 10.5], [-11.0, 0, 7.4]]) * s
    k = np.linspace(0, len(hoop) - 1, 46); j = np.minimum(k.astype(int), len(hoop) - 2); f = (k - j)[:, None]; pad = np.concatenate([hoop[:1] * 2 - hoop[1:2], hoop, hoop[-1:] * 2 - hoop[-2:-1]])
    p0, p1, p2, p3 = pad[j], pad[j + 1], pad[j + 2], pad[j + 3]; path = 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
    C.tube(path, 0.98 * s, mat, 12); C.tube(path[13:27], 1.55 * s, "cane", 12)                                                 # wound with cane where the hand goes
    if tag is not None:
        o = np.array([-3 * s, -9.6 * s, 13 * s]); C.grid(np.array([[o + [-5.2 * s, 0, 4.2 * s], o + [5.2 * s, 0, 4.2 * s]], [o + [-5.2 * s, -0.4, -4.2 * s], o + [5.2 * s, -0.4, -4.2 * s]]]), "label", tag)
    ct, st, cy, sy = math.cos(tilt), math.sin(tilt), math.cos(yaw), math.sin(yaw); R = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]]) @ np.array([[ct, 0, st], [0, 1, 0], [-st, 0, ct]])
    for i in range(first, len(C.v)): C.v[i] = C.v[i] @ R.T + np.asarray(at, float)
    return (R @ (c + d * 6 * s)) + np.asarray(at, float)       # where the water leaves it


# ---------------------------------------------------------------- shed, glass, table, fence
def planks(C, x0, x1, z0, z1, y, r, mat="plum paint", wide=11.5, deep=1.8, face=-1):
    """A wall of upright boards that looks towards the visitor."""
    x = x0; k = 0
    while x < x1 - 1:
        w = min(wide * r.uniform(0.85, 1.15), x1 - x); C.box((x + 0.18, y, z0 + r.normal(0, 0.4)), (x + w - 0.18, y + deep, z1 + r.normal(0, 0.3)), mat, r.random(), soft=0.3); x += w; k += 1


def shed(C, x, base, w, wall, roof, r, door=True, window=True, trim="white paint", deep=None):
    """`base` is the map line the front wall stands on; the roof climbs away from you over `roof` centimetres of map."""
    y = -base / CT; planks(C, x, x + w, 0, wall, y, r)
    for cx in (x - 1.5, x + w - 2.5): C.box((cx, y - 1.4, -1), (cx + 4, y + 2.4, wall + 1), trim, r.random())
    if door:
        dx = x + w * 0.60; dw = min(46, w * 0.3); C.box((dx - 3, y - 1.4, 0), (dx, y + 0.5, wall - 7), trim, 0.2); C.box((dx + dw, y - 1.4, 0), (dx + dw + 3, y + 0.5, wall - 7), trim, 0.3); C.box((dx - 5, y - 1.8, wall - 10), (dx + dw + 5, y + 0.5, wall - 6), trim, 0.5)
        planks(C, dx, dx + dw, 2, wall - 10, y - 0.8, r, "sun paint", 7.5, 1.4); C.ball([dx + 4.5, y - 2.2, wall * 0.42], 1.3, "brass", sides=14)
    if window:
        wx, ww, wz, wh = x + w * 0.13, w * 0.25, wall * 0.36, wall * 0.36; C.box((wx, y - 1.0, wz), (wx + ww, y - 0.2, wz + wh), "window", 0.5)
        for lo, hi in [((wx - 2, wz - 2), (wx + ww + 2, wz)), ((wx - 2, wz + wh), (wx + ww + 2, wz + wh + 2)), ((wx - 2, wz), (wx, wz + wh)), ((wx + ww, wz), (wx + ww + 2, wz + wh)), ((wx + ww / 2 - 0.7, wz), (wx + ww / 2 + 0.7, wz + wh)), ((wx, wz + wh / 2 - 0.7), (wx + ww, wz + wh / 2 + 0.7))]: C.box((lo[0], y - 2.2, lo[1]), (hi[0], y - 0.4, hi[1]), trim, r.random())
    rise = roof * 0.42; n = max(4, int(roof / CT / 13)); x0, x1 = x - 7, x + w + 7     # roofing felt in strips, one over the other
    for i in range(n):
        a, b = i / n, (i + 1) / n; ya, yb = y - 8 + a * (roof / CT + 8), y - 8 + b * (roof / CT + 8); za, zb = wall + 1.5 + a * rise, wall + 1.5 + b * rise; xs = np.linspace(x0, x1, 40); sag = 0.35 * sin(xs / 17 + i)
        C.grid(np.stack([np.stack([xs, 0 * xs + yy, zz + sag], -1) for yy, zz in [(ya, za - 0.9), (ya, za + 0.7), (yb + 2, zb + 0.35)]]), "felt", r.random())
    C.box((x0, y - 9.6, wall - 3.2), (x1, y - 8, wall + 2.4), trim, 0.4)


def glasshouse(C, x, y, w, h, r, high=56, bays=5):
    """White laths and a little glass. The roof lights stand open, or nobody could water."""
    a, d = -(y + h) / CT, -y / CT; g = 2.0
    def bar(p, q, t=g): C.tube([p, q], t * 0.62, "white paint", 4, r.random())
    ridge = high + 26; m = (a + d) / 2
    for i in range(bays + 1):
        X = x + w * i / bays
        for Y in (a, d): bar([X, Y, 0], [X, Y, high])
        bar([X, a, high], [X, m, ridge], 1.7); bar([X, m, ridge], [X, d, high], 1.7)
    for Y, Z in ((a, high), (d, high), (m, ridge), (a, high * 0.5), (d, high * 0.5)): bar([x, Y, Z], [x + w, Y, Z], 2.4 if Z >= high else 1.5)
    for X in (x, x + w):
        for Z in (high, high * 0.5): bar([X, a, Z], [X, d, Z])
        C.grid(np.array([[[X, a, 9], [X, d, 9]], [[X, a, high], [X, d, high]]], float), "pane"); bar([X, m, 0], [X, m, ridge], 1.5)
    for i in range(bays):
        X0, X1 = x + w * i / bays + 1, x + w * (i + 1) / bays - 1; up = 24 if i % 2 else 0      # every second roof light stands open
        C.grid(np.array([[[X0, a, high + up], [X1, a, high + up]], [[X0, m, ridge], [X1, m, ridge]]], float), "roof pane")
        for q0, q1 in [((X0, a, high + up), (X1, a, high + up)), ((X0, a, high + up), (X0, m, ridge)), ((X1, a, high + up), (X1, m, ridge))]: bar(q0, q1, 1.5)
        C.grid(np.array([[[X0, d, 9], [X1, d, 9]], [[X0, d, high], [X1, d, high]]], float), "pane")
        C.grid(np.array([[[X0, a, 9], [X1, a, 9]], [[X0, a, high * 0.5], [X1, a, high * 0.5]]], float), "pane")


def cloth_table(C, x, base, w, h, r, high=60, drop=22, check=13):
    """The table by the gate: oilcloth, yellow squares, a scalloped hem. `base` is the map line of its front edge on the table top."""
    lift = high * math.sin(math.radians(38)) ; y1 = -(base + lift) / CT; y0 = y1 + h / CT; D = y0 - y1; q = lambda a, lo, hi: np.clip(a, lo, hi)
    nx, ny = int((w + 2 * drop) / 1.6), int((D + 2 * drop) / 1.6); gx, gy = np.meshgrid(np.linspace(-drop, w + drop, nx), np.linspace(-drop, D + drop, ny), indexing="ij")
    ox, oy = np.maximum(0, np.maximum(-gx, gx - w)), np.maximum(0, np.maximum(-gy, gy - D)); over = np.maximum(ox, oy); hem = 1 + 0.10 * np.abs(sin((gx + gy) * pi / 13)); fall = over * hem
    fold = 1.7 * sin(gx * 0.30 + 0.6 * sin(gy * 0.1)) * (oy > 0) * np.minimum(1, over / 10) + 1.7 * sin(gy * 0.34) * (ox > 0) * np.minimum(1, over / 10)
    X = x + q(gx, 0, w) + np.sign(gx - w / 2) * (ox > 0) * (1.2 * (1 - np.exp(-ox / 2)) + 0.12 * ox + fold); Y = y1 + q(gy, 0, D) + np.sign(gy - D / 2) * (oy > 0) * (1.2 * (1 - np.exp(-oy / 2)) + 0.12 * oy + fold)
    Z = high - fall + 0.8 * np.exp(-over / 1.2) - 0.8 + 0.10 * wavy(gx, gy, 4, 0.11) * (over == 0)
    uv = np.stack([gx / check / 2, gy / check / 2], -1); C.grid(np.stack([X, Y, Z], -1)[:, ::-1], "oilcloth", 0.5, uv[:, ::-1])
    for lx in (x + 7, x + w - 7):
        for ly in (y1 + 7, y0 - 7): C.box((lx - 3, ly - 3, -1), (lx + 3, ly + 3, high - 1), "old wood", r.random())
    return lambda mx, my, z=0: np.array([mx, -(my + lift) / CT, high + z])                                                # map place of the picture -> place on the cloth


def plate(C, at, r=24.0, mat="china"):
    C.lathe(np.array([(0.01, 0.6), (0.58, 0.6), (0.66, 1.0), (0.80, 2.2), (0.985, 3.0), (1.0, 2.8), (0.80, 1.6), (0.62, 0.1), (0.01, 0.1)]) * np.array([r, 1]), mat, at, (0, 0, 1), 72)


def pickets(C, x0, x1, base, r, high=58, wide=7.5, gap=4.0, mat="white paint", arch=0.0):
    y = -base / CT; x = x0; mid = (x0 + x1) / 2
    for z in (high * 0.26, high * 0.72): C.box((x0 - 2, y + 0.8, z - 3), (x1 + 2, y + 3, z + 3), mat, r.random(), wob=0.1, rng=r)
    while x + wide <= x1 + 0.5:
        top = high + arch * (1 - ((x + wide / 2 - mid) / ((x1 - x0) / 2)) ** 2) + r.normal(0, 0.5); t = r.normal(0, 0.012); k = r.random()
        q = np.array([[-1, 0], [-1, top - wide * 0.55], [0, top], [1, top - wide * 0.55], [1, 0]]); front = np.array([[x + wide / 2 + a * wide / 2 + (b * t), y - 1.4, b] for a, b in q]); back = front + [0, 1.9, 0]
        fr = np.array([[front[0], front[4]], [front[1], front[3]], [front[2], front[2]]]); C.grid(fr, mat, k, np.array([[[0, 0], [0, 1]], [[0.85, 0], [0.85, 1]], [[1, 0.5], [1, 0.5]]], float))
        C.grid(np.stack([front, back]), mat, k); x += wide + gap * r.uniform(0.85, 1.15)


def hedge(C, x0, x1, base, r, high=70, deep=34, n=None, mat="hedge leaf"):
    y = -base / CT; n = n or int((x1 - x0) * (high + deep) * 0.16); C.box((x0 + 5, y + 5, 0), (x1 - 5, y + deep - 5, high - 6), "dark inside")
    for i in range(n):
        x = r.uniform(x0, x1); top = r.random() < deep / (deep + high); lump = 2.5 * math.sin(x / 13) + 2 * math.sin(x / 5.3)
        p = [x, y + r.uniform(0, deep), high + lump + r.normal(0, 1.4)] if top else [x, y + lump * 0.5 + r.normal(0, 1.4), r.uniform(1, high + lump)]
        C.leaf(p, (r.random() * TAU) if top else (-pi / 2 + r.normal(0, 0.9)), r.uniform(0.0, 1.1), r.uniform(5, 8), r.uniform(1.7, 2.4), mat, egg(0.45), bend=0.4, fold=0.3, rnd=r.random(), nu=5, nv=3)


def boots(C, at, r, mat="yellow rubber", size=1.0, yaw=-1.2):
    for k in (-1, 1):
        o = np.asarray(at) + np.array([cos(yaw + pi / 2), sin(yaw + pi / 2), 0]) * k * 5.4 * size; f = np.array([cos(yaw + 0.10 * k), sin(yaw + 0.10 * k), 0]); s = size
        path = [o + [0, 0, 25 * s], o + [0, 0, 16 * s], o + [0, 0, 8 * s], o + f * 2.5 * s + [0, 0, 4.2 * s], o + f * 8 * s + [0, 0, 3.6 * s], o + f * 14.5 * s + [0, 0, 3.3 * s], o + f * 17 * s + [0, 0, 3.0 * s]]
        C.tube(path, np.array([4.7, 4.3, 4.3, 4.6, 4.0, 3.9, 2.4]) * s, mat, 20, caps=False); C.lathe(np.array([(4.7, 0), (5.1, 0.3), (5.1, 1.5), (4.7, 1.8), (4.2, 1.6), (4.1, -6)]) * s, mat, o + [0, 0, 24.2 * s], (0, 0, 1), 24)
        q = np.linspace(0, 1, 9)[:, None]; C.tube(o - f * 3.6 * s + q * f * 21 * s + [0, 0, 0.8 * s], np.array([2.6, 4.2, 4.3, 4.0, 3.7, 4.0, 4.4, 4.2, 2.6]) * s * 0.98, "dark rubber", 12); C.ball(path[-1], 2.45 * s, mat, 1, sides=16)


def basket(C, at, r, w=26, h=16, high=13):
    a = np.asarray(at, float); q = np.linspace(0, TAU, 121)
    for i in range(11):
        z = i / 10; k = 0.80 + 0.20 * z ** 0.7; wob = 0.7 * cos(q * 20 + (i % 2) * pi); C.tube(np.stack([(w * k + wob) * cos(q), (h * k + wob) * sin(q), 0 * q + 0.8 + z * high], -1) + a, 0.75, "wicker", 6, r.random(), caps=False)
    C.tube(np.stack([w * 1.02 * cos(q), h * 1.02 * sin(q), 0 * q + high + 1.4], -1) + a, 1.25, "wicker", 8, 0.8, caps=False)
    t = np.linspace(0, pi, 30); C.tube(np.stack([0 * t, h * cos(t), high + 19 * sin(t)], -1) + a, 1.05, "wicker", 8, 0.6); C.lathe([(0.01, 0.6), (w * 0.8, 0.6)], "wicker", a, (0, 0, 1), 30, squash=h / w)


def tap(C, at, r):
    a = np.asarray(at, float); C.box(a + [-3.4, 0, -2], a + [3.4, 6, 64], "old wood", r.random()); C.tube([a + [0, -1.6, 0], a + [0, -1.6, 50], a + [0, -2.5, 53], a + [0, -7, 54]], 1.15, "brass", 12)
    C.tube([a + [0, -6, 54], a + [0, -12, 53.6], a + [0, -13.6, 51.5], a + [0, -13.8, 48]], 1.4, "brass", 14); C.tube([a + [0, -8, 54], a + [0, -8, 59]], 0.7, "brass", 8); C.tube([a + [-4.6, -8, 59], a + [4.6, -8, 59]], 0.95, "red enamel", 10)


def butt(C, at, r, size=1.0):
    """The rain barrel."""
    s = size; C.lathe(np.array([(0.01, 0), (15, 0), (17.5, 8), (18.6, 22), (17.8, 36), (15.6, 45), (15.8, 46), (14.4, 46), (14.4, 41)]) * s, "blue paint", at, (0, 0, 1), 48); C.lathe(np.array([(0.01, 41.5), (14.6, 41.5)]) * s, "water", at, (0, 0, 1), 40)
    for z, k in ((9, 17.8), (34, 18.3)): C.lathe(np.array([(k, -1), (k + 0.7, -0.8), (k + 0.7, 0.8), (k, 1)]) * s, "zinc", np.asarray(at) + [0, 0, z * s], (0, 0, 1), 48)


# ---------------------------------------------------------------- materials
@paint("turf")
def _(n): n.solid(n.mix(n.noise(12, 4), "#2c8a24", "#46a032"), 0.95)
@paint("grass")
def _(n):
    u, v = n.uv(); big = n.span(n.noise(0.9, 3), 0.35, 0.68); base = n.mix(big, "#3fa62e", "#74c83f"); base = n.mix(n.math("MULTIPLY", n.attr("rnd"), 0.8), base, "#98d64e"); col = n.mix(n.span(u, 0, 0.75), "#2c8a24", base)
    n.leafy(n.shift(col, 0.5, 1.05, n.math("ADD", 0.85, n.math("MULTIPLY", n.attr("rnd"), 0.3))), "#a8f03a", 0.34, 0.5)
@paint("white petal")
def _(n): n.leafy("#fff6f2", "#ffeef0", 0.3, 0.6)
@paint("clover")
def _(n): u, v = n.uv(); n.leafy(n.mix(n.span(n.math("ABSOLUTE", n.math("SUBTRACT", u, 0.55)), 0.02, 0.10, 1, 0), "#2f8f34", "#a6d890"), "#8fe03a", 0.3)


def earth(dry, dry2, crack, wet, rough):
    def make(n):
        k = n.noise(9, 6); fine = n.noise(75, 6, rough=0.7); col = n.mix(n.span(n.math("ADD", n.math("MULTIPLY", k, 0.6), n.math("MULTIPLY", fine, 0.5)), 0.38, 0.72), dry, dry2); height = n.math("ADD", fine, n.math("MULTIPLY", n.noise(220, 3), 0.5))
        if crack:
            bent = n.new("VectorMath", operation="ADD"); n.put(bent.inputs[0], n.pos()); v = n.new("TexNoise"); v.inputs["Scale"].default_value = 14; w = n.new("VectorMath", operation="SCALE"); n.put(w.inputs[0], v.outputs["Color"]); w.inputs["Scale"].default_value = 0.09; n.put(bent.inputs[1], w.outputs[0]); c = n.span(n.cells(11, bent.outputs[0], "DISTANCE_TO_EDGE"), 0.0, n.math("ADD", 0.012, n.math("MULTIPLY", n.noise(7, 2), 0.05)), 1, 0); c = n.math("MULTIPLY", c, n.span(n.noise(4, 2), 0.46, 0.62)); col = n.mix(n.math("MULTIPLY", c, 0.7), col, crack); height = n.math("SUBTRACT", height, n.math("MULTIPLY", c, 1.6))
        n.solid(col, n.mix(n.span(k, 0.4, 0.6), (rough,) * 3 + (1,), (min(1, rough + 0.25),) * 3 + (1,)), n.bump(height, 0.010, 1.0), spec=0.55 if wet else 0.15)
    return make
paint("dry soil")(earth("#b98556", "#e2b886", "#7a4c2e", False, 0.95))
paint("wet soil")(earth("#2c130d", "#54291a", None, True, 0.36))


def painted(col, wear, under, rough=0.42, coat=0.0):
    def make(n):
        u, v = n.uv(); g = n.noise(1, 4, n.uv3(5, 22)); k = n.shift(col, 0.5, 1.0, n.math("ADD", 0.82, n.math("MULTIPLY", n.attr("rnd"), 0.34))); w = n.math("MULTIPLY", n.span(n.noise(1, 5, n.uv3(26, 7), 0.7), 0.62, 0.70), wear); k = n.mix(n.math("MULTIPLY", n.span(g, 0.55, 0.8), 0.25), k, "#000000"); n.solid(n.mix(w, k, under), rough, n.bump(n.math("SUBTRACT", g, w), 0.0015), coat=coat)
    return make
paint("old wood")(painted("#a98a68", 0.5, "#d9c4a0", 0.8))
paint("plum paint")(painted("#8a2a72", 0.35, "#5a3040", 0.5))
paint("sun paint")(painted("#ffae1a", 0.3, "#b06a2a", 0.45))
paint("white paint")(painted("#fff3ea", 0.35, "#c9ab8c", 0.45))
paint("blue paint")(painted("#1f68d6", 0.25, "#7a4a34", 0.35, 0.2))
paint("wicker")(painted("#c98a44", 0.3, "#8a5626", 0.6))
@paint("felt")
def _(n): n.solid(n.mix(n.noise(400, 2), "#28463c", "#4c7262"), 0.9, n.bump(n.noise(700, 2), 0.002))
@paint("slate")
def _(n): n.solid(n.mix(n.noise(16, 5), n.mix(n.attr("rnd"), "#7f868e", "#a8978c"), "#c4b8ae"), 0.75, n.bump(n.noise(60, 5), 0.004))
@paint("red enamel")
def _(n): n.solid(n.mix(n.math("MULTIPLY", n.span(n.noise(28, 5, rough=0.75), 0.735, 0.76), 0.9), "#e00c12", "#2a1512"), 0.2, spec=0.5, coat=0.4)
@paint("yellow enamel")
def _(n): n.solid("#ffb41a", 0.18, spec=0.6, coat=0.6)
@paint("blue enamel")
def _(n): n.solid("#2a78e6", 0.16, spec=0.6, coat=0.7)
@paint("brass")
def _(n): n.solid(n.mix(n.noise(40, 3), "#c98a2a", "#ffd070"), 0.25, metal=0.9)
@paint("brass rose")
def _(n):
    u, v = n.uv(); d = n.cells(230); n.solid(n.mix(n.math("MULTIPLY", n.span(d, 0.16, 0.26, 1, 0), n.span(u, 0.80, 0.84)), "#f0b84a", "#3a2210"), 0.28, metal=0.8)
@paint("water")
def _(n): n.solid("#0f4a7a", 0.04, n.bump(n.noise(35, 2), 0.004), spec=0.8)
@paint("zinc")
def _(n): n.solid("#9aa6ac", 0.35, metal=0.8)
@paint("window")
def _(n): n.solid(n.mix(n.noise(9, 2), "#17363c", "#3f6f74"), 0.05, spec=0.9)
@paint("lit window")
def _(n): n.solid("#ffc46a", 0.3, glow=("#ff9d3a", 5.0))
@paint("pane")
def _(n):
    g = n.new("BsdfGlossy"); g.inputs["Roughness"].default_value = 0.02; t = n.new("BsdfTransparent"); n.put(t.inputs[0], "#e6f6f0"); m = n.new("MixShader"); m.inputs[0].default_value = 0.10; n.t.links.new(t.outputs[0], m.inputs[1]); n.t.links.new(g.outputs[0], m.inputs[2]); n.t.links.new(m.outputs[0], n.out.inputs[0])
@paint("roof pane")
def _(n):
    g = n.new("BsdfGlossy"); g.inputs["Roughness"].default_value = 0.05; t = n.new("BsdfTransparent"); n.put(t.inputs[0], "#e2f4f2"); m = n.new("MixShader"); m.inputs[0].default_value = 0.06; n.t.links.new(t.outputs[0], m.inputs[1]); n.t.links.new(g.outputs[0], m.inputs[2]); n.t.links.new(m.outputs[0], n.out.inputs[0])
@paint("oilcloth")
def _(n):
    u, v = n.uv(); a = n.math("GREATER_THAN", n.math("FRACT", u), 0.5); b = n.math("GREATER_THAN", n.math("FRACT", v), 0.5); k = n.math("MULTIPLY", n.math("ADD", a, b), 0.5); n.solid(n.mix(k, "#fff3e2", "#ffb000"), 0.22, n.bump(n.noise(14, 3), 0.003), spec=0.5, coat=0.35)
@paint("china")
def _(n): u, v = n.uv(); n.solid(n.mix(n.span(n.math("ABSOLUTE", n.math("SUBTRACT", u, 0.43)), 0.012, 0.02, 1, 0), "#fffaf5", "#e0528a"), 0.12, spec=0.6, coat=0.5)
@paint("hedge leaf")
def _(n): n.leafy(n.mix(n.attr("rnd"), "#0f5a26", "#3a9a34"), "#7fd62a", 0.3, 0.4)
@paint("dark inside")
def _(n): n.solid("#0c2c16", 1)
@paint("yellow rubber")
def _(n): n.solid("#ffb81f", 0.25, spec=0.5, coat=0.3)
@paint("red rubber")
def _(n): n.solid("#d8141a", 0.25, spec=0.5, coat=0.3)
@paint("green rubber")
def _(n): n.solid("#1f6a3a", 0.3, spec=0.5, coat=0.3)
@paint("dark rubber")
def _(n): n.solid("#2a1a16", 0.7)
@paint("paper")
def _(n): n.solid(n.mix(n.noise(30, 4), "#fff4e4", "#fffaf0"), 0.85, n.bump(n.noise(40, 3), 0.002))
@paint("pink cloth")
def _(n):
    u, v = n.uv(); a = n.math("GREATER_THAN", n.math("FRACT", u), 0.84); b = n.math("GREATER_THAN", n.math("FRACT", v), 0.84); k = n.math("MULTIPLY", n.math("ADD", a, b), 0.5); n.solid(n.mix(k, "#ffd9e2", "#f0668f"), 0.8, n.bump(n.noise(1100, 1), 0.0008), spec=0.15)
@paint("old pod")
def _(n): n.solid(n.mix(n.attr("rnd"), "#c9b25a", "#dfd08a"), 0.7, n.bump(n.noise(260, 2), 0.0016))
@paint("wax")
def _(n): n.solid("#fff2dc", 0.5, sss=0.3)
@paint("flame")
def _(n): n.solid("#ffd08a", 0.5, glow=("#ffb050", 38.0))
