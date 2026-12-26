"""The picture on the sheet for the shed door: the can and what the garden gives, as a woodcut, so that any printer can print it.
    python paper.py <folder with can.png and things.png>"""
import json
import os
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, binary_fill_holes, gaussian_filter, label, sobel

src = sys.argv[1]; W, H = 2000, 700
sheet = {n: (Image.open(f"{src}/{n}.png").convert("RGBA"), json.load(open(f"{src}/{n}.json"))) for n in ("can", "things")}
def piece(name, wide):
    """One thing cut out of its sheet, without its shadow."""
    im, info = sheet["can" if name == "can" else "things"]; c, i = im.width // info["cols"], 0 if name == "can" else info["names"].index(name)
    r = c if name != "can" else im.height // 3; im = im.crop((i % info["cols"] * c, i // info["cols"] * r, (i % info["cols"] + 1) * c, (i // info["cols"] + 1) * r)); a = np.asarray(im).astype(float)
    solid = (a[..., 3] > 235) & (a[..., :3].max(-1) > 34) | (a[..., 3] > 120) & (a[..., :3].max(-1) > 70)
    holes, n = label(binary_fill_holes(solid) & ~solid); size = np.bincount(holes.ravel()); solid |= (holes > 0) & (size[holes] < r * r * 0.004); ys, xs = np.where(solid); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    im = np.dstack([a[..., :3], solid * 255.0]).astype("uint8"); im = Image.fromarray(im).crop(box); return im.resize((wide, round(wide * im.height / im.width)), Image.LANCZOS)
paper = np.zeros((H, W), bool); y, x = np.mgrid[0:H, 0:W]
cut = np.abs((((y + 6 * np.sin(x / 110.0)) / 8.0) % 1) * 2 - 1)      # the lines of the knife
def put(name, cx, foot, wide, light=0.0):
    im = piece(name, wide); w, h = im.size; X, Y = round(cx - w / 2), foot - h; a = np.asarray(im).astype(float) / 255; m = np.zeros((H, W)); g = np.ones((H, W))
    y0, x0 = max(0, Y), max(0, X); part = a[y0 - Y:H - Y, x0 - X:W - X]; m[y0:y0 + part.shape[0], x0:x0 + part.shape[1]] = part[..., 3]; v = part[..., :3] @ [0.4, 0.42, 0.18]; g[y0:y0 + v.shape[0], x0:x0 + v.shape[1]] = v
    solid = m > 0.5; lo, hi = np.percentile(g[solid], [6, 90]); tone = np.clip((g - lo) / (hi - lo), 0, 1) ** 0.8 + light
    e = gaussian_filter(np.where(solid, tone, 1.0), 1.8); edge = np.hypot(sobel(e, 0), sobel(e, 1)); rim = binary_dilation(solid, iterations=5) & ~solid
    ink = (cut > np.clip(tone * 1.05 + 0.12, 0, 1)) | (edge > 0.95) | (tone < 0.05); free = binary_dilation(solid, iterations=14)
    paper[free] = False; paper[rim] = True; paper[solid] = ink[solid]
floor = 560
for name, cx, foot, wide, light in (("dahlia-0", 140, 440, 240, 0.1), ("dahlia-2", 330, 560, 250, 0.1), ("beetroot-0", 525, 655, 175, 0.05), ("can", 1020, 580, 800, 0.1), ("courgette-0", 1520, 640, 235, 0.05), ("lettuce-0", 1770, 395, 270, 0.15), ("tomato-0", 1690, 640, 170, 0.1), ("tomato-1", 1880, 600, 170, 0.1)): put(name, cx, foot, wide, light)
r = np.random.default_rng(3); taken = binary_dilation(gaussian_filter(paper.astype(float), 6) > 0.12, iterations=8)
for k in range(330):      # grass under them
    gx, gy = r.uniform(20, W - 20), r.uniform(600, 690); t = r.uniform(18, 46); b = r.normal(0, 9)
    for q in np.linspace(0, 1, 40):
        px, py = int(gx + b * q * q), int(gy - t * q); half = int(4 * (1 - q)) + 1
        if 0 < px < W - 4 and not (taken[py, px - half:px + half].any()): paper[py, px - half:px + half] = True
paper = paper[80:]
out = Image.fromarray(np.where(gaussian_filter(paper.astype(float), 0.8) > 0.5, 0, 255).astype("uint8")).convert("1", dither=Image.NONE)
out.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../pictures/paper.png"), optimize=True); print(out.size)
