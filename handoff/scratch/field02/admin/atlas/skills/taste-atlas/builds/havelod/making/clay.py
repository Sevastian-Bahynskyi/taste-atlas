"""Small modelling kit on top of Blender's Python module: collect leaves, tubes and turned shapes in one mesh, give them
materials, light them with one evening sun, look at them from one height. Everything is in centimetres of garden.
Map positions are the app's own (native/apps/havelod/seed.ts): x to the right, y down the page, one unit is one centimetre."""
import math
import bpy
import numpy as np

TILT = math.radians(38)            # the camera leans back this far from straight down
CT, ST = math.cos(TILT), math.sin(TILT)
TAU = math.tau
GOLDEN = 2.39996
S = 0.01                           # centimetres to Blender metres


def ground(x, y, z=0.0):
    """A place on the map as a place in the world. The ground is stretched so that the map keeps its proportions."""
    return np.array([x, -y / CT, z], float)


# ---------------------------------------------------------------- one mesh, many parts
class Clay:
    def __init__(self):
        self.v, self.f, self.uv, self.m, self.r, self.n, self.names = [], [], [], [], [], 0, []

    def mat(self, name):
        if name not in self.names:
            self.names.append(name)
        return self.names.index(name)

    def grid(self, pts, mat, rnd=0.5, uv=None, wrap=False):
        """pts: (a, b, 3). Sews a sheet, or a tube when `wrap`."""
        a, b = pts.shape[:2]
        if uv is None:
            uu, vv = np.meshgrid(np.linspace(0, 1, a), np.linspace(0, 1, b), indexing="ij")
            uv = np.stack([uu, vv], -1)
        i = np.arange(a * b).reshape(a, b) + self.n
        if wrap:
            j = np.roll(i, -1, axis=1)
            q = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)
        else:
            q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        self.v.append(pts.reshape(-1, 3)); self.uv.append(uv.reshape(-1, 2)); self.f.append(q)
        self.m.append(np.full(len(q), self.mat(mat))); self.r.append(np.full(a * b, rnd)); self.n += a * b

    # -- a leaf or petal: a sheet along a bending rib
    def leaf(self, at, yaw, pitch, length, width, mat, outline, bend=0.5, fold=0.2, ripple=0.0, waves=6, twist=0.0, rnd=0.5, nu=12, nv=7, phase=0.0, cup=0.0, hang=0.0):
        """`outline(u)` is half the width from base to tip. `fold` lifts the edges, `bend` lets the tip fall, `hang` lets the sides fall."""
        u = np.linspace(0, 1, nu); v = np.linspace(-1, 1, nv)
        p = pitch - bend * u ** 1.3
        d = np.stack([np.cos(p) * math.cos(yaw), np.cos(p) * math.sin(yaw), np.sin(p)], -1)
        rib = np.asarray(at) + np.concatenate([np.zeros((1, 3)), np.cumsum((d[1:] + d[:-1]) / 2, 0)]) * length / (nu - 1)
        side0 = np.array([-math.sin(yaw), math.cos(yaw), 0.0])
        up = np.cross(d, side0)
        tw = twist * u
        side = side0 * np.cos(tw)[:, None] + up * np.sin(tw)[:, None]
        up = np.cross(d, side)
        w = outline(u) * width
        a = np.abs(v)[None, :]
        rise = w[:, None] * (fold * a + cup * a ** 2 - hang * a ** 1.6) + ripple * width * np.sin(waves * TAU * u[:, None] + phase + (v > 0)[None, :] * 1.7) * a ** 2.5 * np.minimum(1, u * 4)[:, None]
        shrink = np.sqrt(np.maximum(0.25, 1 - (hang * a) ** 2 * 0.6))
        pts = rib[:, None, :] + side[:, None, :] * (w[:, None] * v[None, :] * shrink)[..., None] + up[:, None, :] * rise[..., None]
        uu, vv = np.meshgrid(u, v, indexing="ij")
        self.grid(pts, mat, rnd, np.stack([uu, vv * 0.5 + 0.5], -1))
        return rib

    def lobed(self, at, yaw, pitch, r, mat, shape, rnd=0.5, hang=0.0, dish=0.15, ripple=0.03, rings=6, spokes=56, phase=0.0):
        """A round leaf on a stalk (courgette, bean): the stalk meets it near the back; `shape(angle)` is the rim, 0 is the tip."""
        q = np.linspace(-math.pi, math.pi, spokes, endpoint=False); t = np.linspace(0, 1, rings) ** 0.8
        rim = shape(q) * r
        X = t[:, None] * (np.cos(q) * rim)[None]; Y = t[:, None] * (np.sin(q) * rim)[None]
        far = np.hypot(X, Y) / r
        Z = r * (dish * far ** 2 - hang * far ** 1.8 + ripple * np.sin(q * 11 + phase)[None] * far ** 3 + ripple * 0.7 * np.sin(q * 23 + phase * 2)[None] * far ** 4)
        X = X * (1 - 0.35 * hang * far); Y = Y * (1 - 0.35 * hang * far)
        cp, sp, cy, sy = math.cos(pitch), math.sin(pitch), math.cos(yaw), math.sin(yaw)
        x1, z1 = X * cp - Z * sp, X * sp + Z * cp
        pts = np.stack([x1 * cy - Y * sy, x1 * sy + Y * cy, z1], -1) + np.asarray(at)
        uv = np.stack([np.repeat(t[:, None], spokes, 1), np.repeat((q / TAU + 0.5)[None], rings, 0)], -1)
        self.grid(pts, mat, rnd, uv, wrap=True)

    def tube(self, pts, radii, mat, sides=7, rnd=0.5, caps=True):
        pts = np.asarray(pts, float); k = len(pts); radii = np.broadcast_to(np.asarray(radii, float), (k,)).copy()
        d = np.gradient(pts, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
        ref = np.array([0, 0, 1.0]) if abs(d[0][2]) < 0.9 else np.array([1.0, 0, 0])
        s = np.cross(d[0], ref); s /= np.linalg.norm(s); frames = []
        for i in range(k):
            s = s - d[i] * np.dot(s, d[i]); s /= np.linalg.norm(s) + 1e-9
            frames.append((s, np.cross(d[i], s)))
        if caps:
            pts = np.concatenate([pts[:1], pts, pts[-1:]]); radii = np.concatenate([[1e-4], radii, [1e-4]]); frames = [frames[0], *frames, frames[-1]]
        q = np.linspace(0, TAU, sides, endpoint=False)
        ring = np.stack([p + r * (np.cos(q)[:, None] * a + np.sin(q)[:, None] * b) for p, r, (a, b) in zip(pts, radii, frames)])
        self.grid(ring, mat, rnd, wrap=True)

    def lathe(self, profile, mat, at=(0, 0, 0), axis=(0, 0, 1), sides=28, ribs=0, deep=0.0, rnd=0.5, squash=1.0, bend=0.0, wob=0.0, seed=0, yaw=0.0):
        """Turns `profile` [(radius, height)…] round an axis. `ribs` and `deep` pull it in like a tomato."""
        pr = np.asarray(profile, float); q = np.linspace(0, TAU, sides, endpoint=False)
        r = np.random.default_rng(seed); k = 1 + wob * (np.sin(q * 2 + r.random() * 6) + 0.6 * np.sin(q * 3 + r.random() * 6)) / 1.6
        if ribs:
            k = k * (1 - deep * (0.5 + 0.5 * np.cos(ribs * q + r.random() * 6)) ** 3)
        X = pr[:, 0:1] * (np.cos(q) * k)[None]; Y = pr[:, 0:1] * (np.sin(q) * k)[None] * squash; Z = np.repeat(pr[:, 1:2], sides, 1)
        L = np.ptp(pr[:, 1]) + 1e-6
        X = X + bend * ((Z - pr[:, 1].min()) / L) ** 2 * L
        c, s = math.cos(yaw), math.sin(yaw); X, Y = X * c - Y * s, X * s + Y * c
        w = np.asarray(axis, float); w = w / np.linalg.norm(w)
        a = np.cross([0, 1, 0] if abs(w[1]) < 0.9 else [1, 0, 0], w); a /= np.linalg.norm(a); b = np.cross(w, a)
        pts = np.asarray(at) + X[..., None] * a + Y[..., None] * b + Z[..., None] * w
        self.grid(pts, mat, rnd, wrap=True)

    def ball(self, at, r, mat, flat=1.0, ribs=0, deep=0.0, sides=24, rnd=0.5, seed=0, wob=0.03, axis=(0, 0, 1), dent=0.0):
        t = np.linspace(-math.pi / 2, math.pi / 2, 13)
        z = np.sin(t) * r * flat; z = z - dent * r * np.exp(-((np.cos(t)) / 0.35) ** 2) * np.sign(z)
        self.lathe(np.stack([np.cos(t) * r + 1e-4, z], -1), mat, at, axis, sides, ribs, deep, rnd, wob=wob, seed=seed)

    def box(self, lo, hi, mat, rnd=0.5, turn=0.0, about=None, wob=0.0, rng=None, soft=0.35):
        """A board with slightly rounded edges."""
        lo, hi = np.asarray(lo, float), np.asarray(hi, float); c, h = (lo + hi) / 2, np.abs(hi - lo) / 2
        e = min(soft, h.min() * 0.6)
        q = np.array([-1.0, -1.0, 1.0, 1.0]); p = np.array([-1.0, 1.0, 1.0, -1.0])
        order = np.argsort(-h); L, A, B = order[0], order[1], order[2]
        rings = []
        for s, ins in [(-1, e), (-1, 0), (1, 0), (1, e)]:
            ring = []
            for k in range(4):
                for corner in (0, 1):
                    x = np.zeros(3); a, b = p[k], q[k]
                    first = (k + corner) % 2
                    x[A] = a * (h[A] - ins - (e if first else 0)); x[B] = b * (h[B] - ins - (0 if first else e))
                    x[L] = s * (h[L] - (e if ins == 0 else 0))
                    ring.append(x)
            rings.append(ring)
        r = np.array(rings)
        ends = np.concatenate([np.repeat(r[:1].mean(1, keepdims=True), 8, 1), r, np.repeat(r[-1:].mean(1, keepdims=True), 8, 1)])
        if wob and rng is not None:
            ends = ends + rng.normal(0, wob, (6, 1, 3))
        pts = ends + c
        if turn:
            o = np.asarray(about if about is not None else c); d = pts - o; k, s = math.cos(turn), math.sin(turn)
            pts = o + np.stack([d[..., 0] * k - d[..., 1] * s, d[..., 0] * s + d[..., 1] * k, d[..., 2]], -1)
        # u runs along the board, so the grain does too
        along = np.array([0, 0.0, 0.01, 0.99, 1, 1]); uv = np.stack([np.repeat(along[:, None], 8, 1), np.repeat(np.linspace(0, 1, 8)[None], 6, 0)], -1)
        self.grid(pts, mat, rnd, uv, wrap=True)

    def bake(self, name, smooth=True, where=None):
        """Makes the Blender object."""
        me = bpy.data.meshes.new(name)
        v, f = np.concatenate(self.v) * S, np.concatenate(self.f)
        me.vertices.add(len(v)); me.vertices.foreach_set("co", v.astype("f4").ravel())
        me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.astype("i4").ravel())
        me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4, dtype="i4"))
        me.polygons.foreach_set("material_index", np.concatenate(self.m).astype("i4"))
        uv = np.concatenate(self.uv)[f.ravel()]
        me.uv_layers.new(name="uv").data.foreach_set("uv", uv.astype("f4").ravel())
        me.attributes.new("rnd", "FLOAT", "POINT").data.foreach_set("value", np.concatenate(self.r).astype("f4"))
        for n in self.names:
            me.materials.append(material(n))
        me.update(calc_edges=True); me.validate()
        me.polygons.foreach_set("use_smooth", np.full(len(f), smooth))
        ob = bpy.data.objects.new(name, me); (where or bpy.context.scene.collection).objects.link(ob)
        return ob


# ---------------------------------------------------------------- materials
MATERIALS = {}


def paint(name):
    def add(fn): MATERIALS[name] = fn; return fn
    return add


def material(name):
    have = bpy.data.materials.get(name)
    if have:
        return have
    m = bpy.data.materials.new(name); m.use_nodes = True
    MATERIALS[name](Nodes(m))
    return m


def rgb(h, k=1.0):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) * k) for x in c) + (1.0,)


class Nodes:
    """Just enough shorthand to write a material in a few lines."""
    def __init__(self, m):
        self.m, self.t = m, m.node_tree; self.t.nodes.clear()
        self.out = self.t.nodes.new("ShaderNodeOutputMaterial")

    def new(self, kind, **sets):
        n = self.t.nodes.new("ShaderNode" + kind)
        for k, v in sets.items():
            setattr(n, k, v)
        return n

    def put(self, sock, v):
        if hasattr(v, "is_output"):
            self.t.links.new(v, sock)
        elif isinstance(v, str):
            sock.default_value = rgb(v)
        elif v is not None:
            sock.default_value = v

    def attr(self, name): return self.new("Attribute", attribute_name=name).outputs["Fac"]
    def uv(self):
        s = self.new("SeparateXYZ"); self.put(s.inputs[0], self.new("UVMap", uv_map="uv").outputs[0]); return s.outputs[0], s.outputs[1]
    def pos(self): return self.new("NewGeometry").outputs["Position"]
    def noise(self, scale, detail=3, vec=None, rough=0.55, warp=0.0):
        n = self.new("TexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail; n.inputs["Roughness"].default_value = rough; n.inputs["Distortion"].default_value = warp
        self.put(n.inputs["Vector"], vec if vec is not None else self.pos()); return n.outputs["Fac"] if "Fac" in n.outputs else n.outputs[0]
    def cells(self, scale, vec=None, feature="F1"):
        n = self.new("TexVoronoi", feature=feature); n.inputs["Scale"].default_value = scale
        self.put(n.inputs["Vector"], vec if vec is not None else self.pos()); return n.outputs["Distance"]
    def math(self, op, a, b=0.0, clamp=False):
        n = self.new("Math", operation=op, use_clamp=clamp); self.put(n.inputs[0], a); self.put(n.inputs[1], b); return n.outputs[0]
    def span(self, x, a, b, c=0.0, d=1.0, smooth=True):
        n = self.new("MapRange", interpolation_type="SMOOTHSTEP" if smooth else "LINEAR", clamp=True)
        for i, q in enumerate((x, a, b, c, d)): self.put(n.inputs[i], q)
        return n.outputs[0]
    def mix(self, f, a, b, how="MIX"):
        n = self.new("Mix", data_type="RGBA", blend_type=how); self.put(n.inputs[0], f); self.put(n.inputs[6], a); self.put(n.inputs[7], b); return n.outputs[2]
    def shift(self, colour, h=0.5, s=1.0, v=1.0):
        n = self.new("HueSaturation"); self.put(n.inputs["Hue"], h); self.put(n.inputs["Saturation"], s); self.put(n.inputs["Value"], v); self.put(n.inputs["Color"], colour); return n.outputs[0]
    def bump(self, height, dist=0.002, strength=1.0):
        n = self.new("Bump"); n.inputs["Distance"].default_value = dist; n.inputs["Strength"].default_value = strength; self.put(n.inputs["Height"], height); return n.outputs[0]
    def scaled(self, x=1, y=1, z=1, vec=None):
        n = self.new("Mapping"); n.inputs["Scale"].default_value = (x, y, z); self.put(n.inputs[0], vec if vec is not None else self.pos()); return n.outputs[0]
    def uv3(self, x=1, y=1, z=0.0):
        """The sheet's own coordinates plus something different for every sheet."""
        u, v = self.uv(); c = self.new("CombineXYZ"); self.put(c.inputs[0], self.math("MULTIPLY", u, x)); self.put(c.inputs[1], self.math("MULTIPLY", v, y)); self.put(c.inputs[2], self.math("MULTIPLY", self.attr("rnd"), 40)); return c.outputs[0]

    def solid(self, colour, rough=0.6, bump=None, spec=0.4, coat=0.0, glow=None, sss=0.0, metal=0.0):
        b = self.new("BsdfPrincipled"); self.put(b.inputs["Base Color"], colour); self.put(b.inputs["Roughness"], rough); b.inputs["Specular IOR Level"].default_value = spec
        b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.12; b.inputs["Metallic"].default_value = metal
        if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (1, 0.35, 0.2); b.inputs["Subsurface Scale"].default_value = 0.01
        if glow: self.put(b.inputs["Emission Color"], glow[0]); b.inputs["Emission Strength"].default_value = glow[1]
        if bump is not None: self.put(b.inputs["Normal"], bump)
        self.t.links.new(b.outputs[0], self.out.inputs[0]); return b

    def leafy(self, colour, light, thin=0.42, rough=0.5, bump=None, spec=0.35):
        """A leaf: a surface, and evening sun coming through it from behind."""
        b = self.new("BsdfPrincipled"); self.put(b.inputs["Base Color"], colour); self.put(b.inputs["Roughness"], rough); b.inputs["Specular IOR Level"].default_value = spec
        t = self.new("BsdfTranslucent"); self.put(t.inputs[0], light)
        if bump is not None: self.put(b.inputs["Normal"], bump); self.put(t.inputs["Normal"], bump)
        m = self.new("MixShader"); self.put(m.inputs[0], thin); self.t.links.new(b.outputs[0], m.inputs[1]); self.t.links.new(t.outputs[0], m.inputs[2]); self.t.links.new(m.outputs[0], self.out.inputs[0])


# ---------------------------------------------------------------- the stage
def stage():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"
    s.world = bpy.data.worlds.new("sky"); s.world.use_nodes = True
    return s


def light(sun="#ffd9a0", power=5.0, height=27, west=62, sky="#9cc4ff", fill=0.75, soft=2.2):
    """`height` of the sun over the horizon in degrees; `west` turns it from straight behind the garden (0) to the left (90)."""
    s = bpy.context.scene; bg = s.world.node_tree.nodes.get("Background") or s.world.node_tree.nodes.new("ShaderNodeBackground")
    out = s.world.node_tree.nodes.get("World Output") or s.world.node_tree.nodes.new("ShaderNodeOutputWorld")
    s.world.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[0].default_value = rgb(sky); bg.inputs[1].default_value = fill
    if power:
        l = bpy.data.lights.new("sun", "SUN"); l.color = rgb(sun)[:3]; l.energy = power; l.angle = math.radians(soft)
        o = bpy.data.objects.new("sun", l); s.collection.objects.link(o)
        h, w = math.radians(height), math.radians(west)
        d = np.array([-math.sin(w) * math.cos(h), math.cos(w) * math.cos(h), math.sin(h)])  # where the sun stands
        import mathutils
        o.rotation_euler = mathutils.Vector(d).to_track_quat("Z", "Y").to_euler()


def shoot(path, x0, y0, x1, y1, width, samples=64, clear=False, exposure=0.0, look="AgX", contrast=None):
    """Renders the piece of the map from (x0, y0) to (x1, y1)."""
    s = bpy.context.scene; w, h = x1 - x0, y1 - y0
    c = bpy.data.cameras.new("cam"); c.type = "ORTHO"; c.sensor_fit = "HORIZONTAL"; c.ortho_scale = w * S; c.clip_end = 200
    o = bpy.data.objects.new("cam", c); s.collection.objects.link(o); s.camera = o
    mid = ground((x0 + x1) / 2, (y0 + y1) / 2) * S
    o.location = mid + np.array([0, -ST, CT]) * 40; o.rotation_euler = (TILT, 0, 0)
    r = s.render; r.resolution_x = width; r.resolution_y = round(width * h / w); r.resolution_percentage = 100
    r.film_transparent = clear; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA" if clear else "RGB"; r.filepath = path
    cy = s.cycles; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.06; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"
    cy.max_bounces = 6; cy.transparent_max_bounces = 12; cy.transmission_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False
    v = s.view_settings
    try: v.view_transform = look
    except TypeError: v.view_transform = "Standard"
    if contrast: v.look = contrast
    v.exposure = exposure
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(o)
