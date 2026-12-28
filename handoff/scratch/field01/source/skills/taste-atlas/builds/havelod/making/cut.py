"""Turns the renders into the files the site and the app load.
    python cut.py <folder with renders> site|app
Beds are cut with a soft edge, so that a watered bed can lie over the dry picture without a seam."""
import glob
import json
import os
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, zoom

src, what = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__)); site = os.path.join(here, "../pictures"); app = os.path.join(here, "../../../native/apps/havelod/art/pictures")
out = site if what == "site" else app; os.makedirs(out, exist_ok=True)


# grass between the places, at the hour of each: file, render, piece of it
LAWN = [("grass-19", "glass-dry", 656, (20, 120, 260, 360)), ("grass-20", "wall-none", 700, (20, 250, 180, 410)), ("grass-20b", "beds-dry", 720, (6, 300, 150, 444)), ("grass-21", "grass-20:50", 160, (0, 0, 160, 160)), ("grass-21b", "grass-21:20", 160, (0, 0, 160, 160)), ("grass-21c", "lane-x", 460, (0, 0, 460, 460)), ("grass-22", "grass-22:00", 160, (0, 0, 160, 160))]     # file, render, its width in map units, a piece of lawn in it


def save(im, name, q):
    p = os.path.join(out, name + ".webp"); im.save(p, quality=q, method=6, alpha_quality=80); print(name, im.size, os.path.getsize(p) // 1024, "KB")


def soft(im, edge):
    """Fades the last `edge` pixels on every side."""
    im = im.convert("RGBA"); w, h = im.size; x, y = np.meshgrid(np.arange(w), np.arange(h)); d = np.minimum.reduce([x, w - 1 - x, y, h - 1 - y]) / edge; t = np.clip(d, 0, 1); a = np.asarray(im).copy(); a[..., 3] = (a[..., 3] * (t * t * (3 - 2 * t))).astype("uint8"); return Image.fromarray(a)


def things(px):
    sheet = Image.open(f"{src}/things.png").convert("RGBA"); info = json.load(open(f"{src}/things.json")); c = sheet.width // info["cols"]
    for i, name in enumerate(info["names"]):
        im = sheet.crop((i % info["cols"] * c, i // info["cols"] * c, (i % info["cols"] + 1) * c, (i // info["cols"] + 1) * c)); a = np.asarray(im).astype(float)
        solid = (a[..., 3] > 235) | ((a[..., 3] > 60) & (a[..., :3].max(-1) > 60)); ys, xs = np.where(solid); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); s = max(x1 - x0, y1 - y0) * 1.26; cx, cy = (x0 + x1) / 2 + s * 0.04, (y0 + y1) / 2 + s * 0.03
        # the shadow of the workshop is black; on china in the evening it is a soft violet
        lit = a[..., :3].max(-1); shade = np.clip((52 - lit) / 30, 0, 1) * (a[..., 3] < 251); a[..., 3] *= 1 - 0.55 * shade; a[..., :3] = a[..., :3] * (1 - shade[..., None]) + np.array([38, 22, 66]) * shade[..., None]; im = Image.fromarray(a.astype("uint8"))
        box = tuple(round(v) for v in (cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2)); save(soft(im.crop(box), s * 0.1).resize((px, px), Image.LANCZOS), name, 82)


def can(px):
    sheet = Image.open(f"{src}/can.png").convert("RGBA"); info = json.load(open(f"{src}/can.json")); s = px / (sheet.width / info["cols"]); sheet = sheet.resize((round(sheet.width * s), round(sheet.height * s)), Image.LANCZOS); save(sheet, "can", 84)
    a = np.asarray(sheet)[..., 3] / 255.0; b = gaussian_filter(a, px * 0.022) * 0.42; f = np.zeros((*a.shape, 4), "uint8"); f[..., :3] = (10, 34, 8); f[..., 3] = (b * 255).astype("uint8"); save(Image.fromarray(f).resize((sheet.width // 2, sheet.height // 2)), "can-shadow", 70)


def stains(soil, n, px):
    """Wet soil with a ragged edge: lobes, fingers and a few drops that flew further."""
    r = np.random.default_rng(12); W, H = soil.size
    for k in range(n):
        x, y = np.meshgrid(np.linspace(-1.15, 1.15, px), np.linspace(-1.15, 1.15, px)); a = np.arctan2(y, x); d = np.hypot(x, y)
        rough = sum(zoom(r.normal(0, 1, (m, m)), px / m, order=3)[:px, :px] * f for m, f in ((4, 0.10), (9, 0.055), (22, 0.03)))
        edge = 0.76 + 0.05 * np.sin(3 * a + r.random() * 6) + rough; m = np.clip((edge - d) / 0.07, 0, 1)
        for _ in range(9):
            q = r.random() * 6.28; f = r.uniform(0.86, 1.04); s = r.uniform(0.018, 0.05); m = np.maximum(m, np.clip((s - np.hypot(x - np.cos(q) * f, y - np.sin(q) * f)) / 0.012, 0, 1))
        cx, cy = int(r.integers(0, W - px)), int(r.integers(0, max(1, H - px))); t = np.asarray(soil.crop((cx, cy, cx + px, cy + px)).convert("RGB")); save(Image.fromarray(np.dstack([t, (m * 255).astype("uint8")])), f"soaked-{k}", 76)


def tile(name, picture, wide, box, px):
    """A piece of lawn that repeats: its edges are mixed with the piece on the other side."""
    if not os.path.exists(f"{src}/{picture}.png"): return
    im = Image.open(f"{src}/{picture}.png").convert("RGB"); s = im.width / wide; box = tuple(round(v * s) for v in box); a = np.asarray(im.crop(box)).astype(float); m = a.shape[0] // 5
    for _ in range(2):
        t = np.linspace(0, 1, m)[:, None, None]; body = a[m:].copy(); body[-m:] = body[-m:] * (1 - t) + a[:m] * t; a = body.transpose(1, 0, 2)
    lum = gaussian_filter(a, (m, m, 0), mode="wrap"); a = np.clip(a - lum + lum.mean((0, 1)), 0, 255); save(Image.fromarray(a.astype("uint8")).resize((px, px), Image.LANCZOS), name, 60)


if what == "app":
    names = {"dry": "dry", "w3": "up", "dry-bare": "dry-picked", "w3-bare": "up-picked", "seedling-dry": "dry-young", "seedling": "up-young", "empty": "empty", "plants": "plants", "plants-bare": "plants-picked"}
    for a, b in names.items():
        p = f"{src}/app-{a}.png"
        if os.path.exists(p): im = Image.open(p); save(im.resize((1014, round(im.height * 1014 / im.width)), Image.LANCZOS), "map-" + b, 66)
    if os.path.exists(f"{src}/app-empty.png"):
        im = Image.open(f"{src}/app-empty.png"); s = im.width / 390; soil = im.crop(tuple(round(v * s) for v in (182, 242 + 150, 366, 322 + 150))); stains(soil.resize((round(soil.width * 1.0), round(soil.height * 1.0))), 4, 190)
    things(216); can(420); tile("grass", "glass-dry", 656, (20, 120, 260, 360), 400)
else:
    q = {"glass": 64, "glass-tall": 62, "gate": 66}
    for p in sorted(glob.glob(f"{src}/*.png")):
        n = os.path.basename(p)[:-4]; place, _, state = n.rpartition("-")
        if place in ("app", "") or n in ("things", "can"): continue
        im = Image.open(p)
        if place in ("app", "lane", "grass"): continue      # the app has its own set, and lawn is cut below
        if place in ("tomato", "courgette", "courgette-tall", "carrot", "beetroot", "bean"): im = soft(im, 14 if "tall" not in place else 22)
        if place == "front": im = im.convert("RGBA")
        if "jar" in state: im = im.filter(ImageFilter.GaussianBlur(0.6))
        save(im, n, q.get(place, 62))
    things(300); can(560)
    for name, picture, wide, box in LAWN: tile(name, picture, wide, box, 1100 if picture == "lane-x" else 480)
    if os.path.exists(f"{src}/things.png"): Image.open(os.path.join(out, "aase.webp")).resize((96, 96), Image.LANCZOS).save(os.path.join(out, "icon.png"))
