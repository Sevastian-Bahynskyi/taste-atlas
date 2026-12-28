"""A small photo studio in Blender: shape a real thing, light it, and take it to the page as pictures or as a model.
Runs without a window:   uv run --python 3.13 --with bpy example_jar.py      (or: blender --background --python example_jar.py)
One unit is 10 cm, so an 11 cm jar is 1.1 high. z is up, the camera looks along +y.
"""
import math, os
import bpy
from mathutils import Vector


def start(samples=96, view="Khronos PBR Neutral", exposure=0):
    """An empty scene for objects: Cycles, denoised. This view keeps product colours true; "AgX" is softer and paler, for places and moods."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising = samples, True
    s.cycles.transmission_bounces = 12
    s.view_settings.view_transform, s.view_settings.exposure = view, exposure
    return s


def colour(hexa, alpha=1):
    c = [int(hexa.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [alpha]


def material(name, base="#cccccc", rough=.45, metal=0, coat=0, glass=0, ior=1.45, soft=0, image=None, bumps=None, mottle=0):
    """soft: light enters it (fruit, wax, skin). bumps: (size, height), e.g. (60, .02) for orange peel. mottle: 0..1 uneven colour."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n["Principled BSDF"]
    for key, value in {"Base Color": colour(base), "Roughness": rough, "Metallic": metal, "Coat Weight": coat, "Coat Roughness": .08,
                       "Transmission Weight": glass, "IOR": ior, "Subsurface Weight": soft, "Subsurface Scale": .05}.items():
        b.inputs[key].default_value = value
    b.inputs["Subsurface Radius"].default_value = (1, .7, .5)  # the default lets red escape from thin parts and leaves them green
    if image:
        t = n.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(os.path.abspath(image))
        link(t.outputs["Color"], b.inputs["Base Color"])
    where = n.new("ShaderNodeTexCoord").outputs["Object"]
    if mottle:
        noise, ramp = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeMix")
        noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = 3, 6
        ramp.data_type = "RGBA"
        ramp.inputs["A"].default_value, ramp.inputs["B"].default_value = [x * (1 - mottle) for x in colour(base)[:3]] + [1], colour(base)
        link(where, noise.inputs["Vector"]); link(noise.outputs["Fac"], ramp.inputs["Factor"]); link(ramp.outputs["Result"], b.inputs["Base Color"])
    if bumps:
        v, h = n.new("ShaderNodeTexVoronoi"), n.new("ShaderNodeBump")
        v.inputs["Scale"].default_value, h.inputs["Distance"].default_value = bumps
        v.feature = "SMOOTH_F1"
        link(where, v.inputs["Vector"]); link(v.outputs["Distance"], h.inputs["Height"]); link(h.outputs["Normal"], b.inputs["Normal"])
    return m


def mesh(name, verts, faces, mat, uv=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if uv:
        layer = me.uv_layers.new()
        for loop in me.loops: layer.data[loop.index].uv = uv[loop.vertex_index]
    me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(mat)
    return o


def rounded(points, radius=.02, steps=6):
    """Softens the corners of a profile. Real things have no sharp edges, and the soft ones catch the light."""
    out = [points[0]]
    for a, p, b in zip(points, points[1:], points[2:]):
        a, p, b = Vector(a), Vector(p), Vector(b)
        r = min(radius, (a - p).length * .45, (b - p).length * .45)
        s, e = p + (a - p).normalized() * r, p + (b - p).normalized() * r
        out += [tuple((1 - t) ** 2 * s + 2 * t * (1 - t) * p + t * t * e) for t in (i / steps for i in range(steps + 1))]
    return out + [points[-1]]


def lathe(name, profile, mat, around=160, ribs=0, depth=0):
    """Turns a profile [(radius, z), ...] from bottom to top: bottles, jars, lids, cups, lamps. ribs/depth: a fluted side."""
    v, f, n = [], [], len(profile)
    for i in range(around):
        a = math.tau * i / around
        for r, z in profile:
            k = r + (depth * math.cos(ribs * a) if ribs and r > .6 * max(p[0] for p in profile) else 0)
            v.append((k * math.sin(a), -k * math.cos(a), z))
    for i in range(around):
        for j in range(n - 1):
            f.append((i * n + j, ((i + 1) % around) * n + j, ((i + 1) % around) * n + j + 1, i * n + j + 1))
    return mesh(name, v, f, mat)


def label(name, radius, z0, z1, mat, degrees=200, steps=96):
    """A printed label wrapped round something turned. Its middle faces the camera; the material's image fills it."""
    v, f, uv = [], [], []
    for i in range(steps + 1):
        t = i / steps
        a = math.radians(degrees) * (t - .5)
        for k, z in enumerate((z0, z1)):
            v.append((radius * math.sin(a), -radius * math.cos(a), z)); uv.append((t, k))
        if i: f.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    return mesh(name, v, f, mat, uv)


def ball(name, radius, mat, squash=1, dimple=0, detail=96):
    """Fruit and the like: a sphere, pressed a little, with a dimple at the top."""
    prof = []
    for i in range(detail + 1):
        a = -math.pi / 2 + math.pi * i / detail
        prof.append((max(radius * math.cos(a), 1e-4), radius * squash * math.sin(a) - dimple * math.exp(-((a - math.pi / 2) / .22) ** 2)))
    return lathe(name, prof, mat)


def box(name, size, mat, bevel=.03):
    x, y, z = (s / 2 for s in size)
    o = mesh(name, [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (0, 2 * z)],
             [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat)
    m = o.modifiers.new("soft edges", "BEVEL")
    m.width, m.segments = bevel, 5
    o.modifiers.new("shading", "WEIGHTED_NORMAL")
    return o


def place(o, x=0, y=0, z=0, turn=0, tip=0):
    o.location, o.rotation_euler = (x, y, z), (math.radians(tip), 0, math.radians(turn))
    return o


def lights(key=1.0, side=-1, warm="#fff1dd", cool="#dfeaff", world=.25):
    """A big window from one side, a strip behind the other for a bright edge, a weak sky. Large lights make soft, expensive shadows."""
    def area(name, at, size, power, tint):
        l = bpy.data.lights.new(name, "AREA")
        l.shape, l.size, l.size_y, l.energy, l.color = "RECTANGLE", *size, power, colour(tint)[:3]
        o = bpy.data.objects.new(name, l)
        bpy.context.collection.objects.link(o)
        o.location = at
        o.rotation_euler = (Vector((0, 0, .5)) - o.location).to_track_quat("-Z", "Y").to_euler()
    area("window", (side * 3.2, -1.8, 3.0), (2.6, 2.6), 230 * key, warm)
    area("edge", (-side * 2.4, 2.2, 1.8), (.5, 2.6), 120 * key, cool)
    w = bpy.data.worlds.new("sky")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = colour(cool)
    w.node_tree.nodes["Background"].inputs[1].default_value = world
    bpy.context.scene.world = w


def ground(tint="#e9c9a0", rough=.6):
    """A sheet that curves up behind the object: no horizon line."""
    prof = [(-3.5, 0), (2.2, 0)] + [(2.2 + 1.6 * math.sin(a), 1.6 - 1.6 * math.cos(a)) for a in (math.pi / 2 * i / 24 for i in range(1, 25))] + [(3.8, 8)]
    v = [(x, y, z) for y, z in prof for x in (-9, 9)]
    return mesh("ground", v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)], material("ground", tint, rough))


def camera(look_at=(0, 0, .5), distance=6, up=14, round_=0, lens=85, blur=0):
    """85 to 110 mm for products (straight, dear), 35 to 50 for being among things. blur: an f-stop such as 2.8."""
    c = bpy.data.cameras.new("camera")
    o = bpy.data.objects.new("camera", c)
    bpy.context.collection.objects.link(o)
    e, a, t = math.radians(up), math.radians(round_), Vector(look_at)
    o.location = t + distance * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    o.rotation_euler = (t - o.location).to_track_quat("-Z", "Y").to_euler()
    c.lens = lens
    if blur: c.dof.use_dof, c.dof.focus_distance, c.dof.aperture_fstop = True, distance, blur / 10
    bpy.context.scene.camera = o
    return o


def still(path, width=1600, height=1200, cutout=False):
    """One picture. cutout: no ground or sky behind it, with alpha, for pages where the object stands on your own colour."""
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y, s.render.film_transparent = width, height, cutout
    s.render.image_settings.file_format = "WEBP" if path.endswith(".webp") else "PNG"
    s.render.image_settings.color_mode = "RGBA" if cutout else "RGB"
    s.render.image_settings.quality = 88
    s.render.filepath = os.path.abspath(path)
    bpy.ops.render.render(write_still=True)


def turntable(folder, objects, frames=36, **size):
    """The same light, the thing turning: a sequence to scrub by scroll or drag."""
    pivot = bpy.data.objects.new("pivot", None)
    bpy.context.collection.objects.link(pivot)
    for o in objects: o.parent = pivot
    for i in range(frames):
        pivot.rotation_euler.z = math.tau * i / frames
        still(f"{folder}/{i:03}.webp", **size)


def model(path, objects, bake=1024):
    """A GLB for three.js. bake: paints the studio's soft light and contact shadows into each object's texture (pixels a side),
    so it looks lit on a phone at no cost; use MeshBasicMaterial or a little environment light on it. bake=0 exports plain materials.
    Bake matt things. Glass and chrome need real reflections: export them plain and give them MeshPhysicalMaterial on the page.
    Slow: a 1024 bake takes minutes per object on a laptop, so try 128 first and run the real one in the background."""
    s = bpy.context.scene
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
        if bake:
            o.data.uv_layers.active = o.data.uv_layers.new(name="light")
            bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
            bpy.ops.uv.smart_project(island_margin=.01); bpy.ops.object.mode_set(mode="OBJECT")
            img = bpy.data.images.new(o.name + "-light", bake, bake)
            for m in o.data.materials:
                t = m.node_tree.nodes.new("ShaderNodeTexImage")
                t.image, m.node_tree.nodes.active = img, t
            # The label's picture must keep reading its own UVs while the light is written to the new ones.
            for m in o.data.materials:
                for t in [t for t in m.node_tree.nodes if t.type == "TEX_IMAGE" and t.image != img]:
                    uv = m.node_tree.nodes.new("ShaderNodeUVMap")
                    uv.uv_map = o.data.uv_layers[0].name
                    m.node_tree.links.new(uv.outputs[0], t.inputs[0])
            s.cycles.samples = 32
            bpy.ops.object.bake(type="COMBINED", pass_filter={"DIRECT", "INDIRECT", "DIFFUSE", "EMIT"}, margin=8)
            img.pack()
            flat = bpy.data.materials.new(o.name + "-baked")
            flat.use_nodes = True
            t = flat.node_tree.nodes.new("ShaderNodeTexImage")
            t.image = img
            flat.node_tree.links.new(t.outputs[0], flat.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
            for layer in [l for l in o.data.uv_layers if l.name != "light"]: o.data.uv_layers.remove(layer)
            o.data.materials.clear(); o.data.materials.append(flat)
        o.select_set(False)
    for o in objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(path), use_selection=True, export_image_format="WEBP" if bake else "AUTO")


def layers(folder, groups, width=1600, height=900):
    """One scene whose things can come and go on the page: the empty set, and every group {name: [objects]} as a cut-out that
    carries its own shadow. Stack them in the page in per cent of the picture (layers.json has the boxes, far things first),
    and people can furnish the room, fill the box, dress the table. Text can stand between the set and the things."""
    import json
    import numpy as np
    from PIL import Image, ImageFilter
    os.makedirs(folder, exist_ok=True)
    movable = {o for objects in groups.values() for o in objects}
    stage = [o for o in bpy.context.scene.objects if o.type == "MESH" and o not in movable]

    def shot(only, cutout=False):
        for name, objects in groups.items():
            for o in objects: o.hide_render = name != only
        still(f"{folder}/_shot.png", width, height, cutout)
        return np.asarray(Image.open(f"{folder}/_shot.png").convert("RGBA")).astype(float) / 255

    light = lambda a: a[..., :3] @ np.array([.3, .59, .11]) + .02
    empty, boxes = shot(None), {}
    Image.fromarray((empty[..., :3] * 255).astype("uint8")).save(f"{folder}/empty.webp", quality=86)
    for name in groups:
        full = shot(name)
        for o in stage: o.is_holdout = True   # the set hides what stands behind it, and is itself left out
        shape = shot(name, cutout=True)[..., 3]
        for o in stage: o.is_holdout = False
        shade = np.clip(1 - light(full) / light(empty) - .035, 0, 1)   # how much darker the thing makes the set
        shade = np.asarray(Image.fromarray((shade * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1))) / 255
        alpha = shape + (1 - shape) * shade
        tone = np.clip(full[..., :3] * (shape / np.maximum(alpha, 1e-4))[..., None], 0, 1)
        ys, xs = np.where(alpha > .03)
        x0, y0, x1, y1 = max(xs.min() - 4, 0), max(ys.min() - 4, 0), min(xs.max() + 5, width), min(ys.max() + 5, height)
        picture = Image.fromarray((np.dstack([tone, alpha]) * 255 + .5).astype("uint8"), "RGBA")
        picture.crop((x0, y0, x1, y1)).save(f"{folder}/{name}.webp", quality=84)
        boxes[name] = dict(x=x0 / width, y=y0 / height, w=(x1 - x0) / width, h=(y1 - y0) / height)
    os.remove(f"{folder}/_shot.png")
    with open(f"{folder}/layers.json", "w") as f: json.dump(boxes, f, indent=1)
    for objects in groups.values():
        for o in objects: o.hide_render = False
