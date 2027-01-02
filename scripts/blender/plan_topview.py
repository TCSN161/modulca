# A house plan as a real 3D render seen from above (Cycles), from the same data as the 2D plans.
#   blender --background --factory-startup --python plan_topview.py -- <house.json> <out.png>
# Env: SAMPLES (64), PX (1400, long side), GARDEN (1), ASPECT (none, width / height), MARGIN (2.3 m of garden).
# Plan frame: x west->east, z north->south, metres. Blender: X = x, Y = -z, Z up.
import bpy, json, math, os, random, sys
from mathutils import Vector

SRC, OUT = sys.argv[sys.argv.index("--") + 1:][:2]
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SAMPLES, PX, GARDEN = int(os.environ.get("SAMPLES", "64")), int(os.environ.get("PX", "1400")), os.environ.get("GARDEN", "1") == "1"
WALL_H, T, CAM_H, MARGIN = 2.3, 0.25, 21.0, float(os.environ.get("MARGIN", "2.3"))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
mods = json.load(open(SRC, encoding="utf8"))
W = max(m["x"] for m in mods) + 3
H = max(m["z"] for m in mods) + 3


# ---------- materials ----------
def srgb(h):
    return [((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (1, 3, 5)]


def mat(name, color, rough=0.6, metal=0.0, trans=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Transmission Weight"].default_value = trans
    return m


def noise_mat(name, c1, c2, scale, stretch=(1, 1, 1), rough=0.7, bump=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = mat(name, c1, rough)
    nt, b = m.node_tree, m.node_tree.nodes["Principled BSDF"]
    geo, mp, n, r = (nt.nodes.new(k) for k in ("ShaderNodeNewGeometry", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB"))
    mp.inputs["Scale"].default_value = stretch
    n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = scale, 8
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.3, 0.7
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = (*srgb(c1), 1), (*srgb(c2), 1)
    nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    if bump:
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = bump, 0.02
        nt.links.new(n.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def brick_mat(name, c1, c2, joint, bw, bh, offset, gap, grain=0.0, rough=0.45):
    """Planks or tiles: a brick pattern in world metres, with optional wood grain."""
    m = mat(name, c1, rough)
    nt, b = m.node_tree, m.node_tree.nodes["Principled BSDF"]
    geo, br = nt.nodes.new("ShaderNodeNewGeometry"), nt.nodes.new("ShaderNodeTexBrick")
    br.offset, br.squash = offset, 1
    for k, v in (("Color1", (*srgb(c1), 1)), ("Color2", (*srgb(c2), 1)), ("Mortar", (*srgb(joint), 1)), ("Scale", 1), ("Mortar Size", gap), ("Mortar Smooth", 0.1), ("Brick Width", bw), ("Row Height", bh)):
        br.inputs[k].default_value = v
    nt.links.new(geo.outputs["Position"], br.inputs["Vector"])
    out = br.outputs["Color"]
    if grain:
        mp, n, mix = nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexNoise"), nt.nodes.new("ShaderNodeMix")
        mp.inputs["Scale"].default_value = (2.2, 38, 1)
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = 1.6, 8
        r = nt.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.3, 0.72
        r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = (1 - grain, 1 - grain * 1.1, 1 - grain * 1.25, 1), (1, 1, 1, 1)
        mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
        mix.inputs["Factor"].default_value = 1
        nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
        nt.links.new(n.outputs["Fac"], r.inputs["Fac"])
        nt.links.new(out, mix.inputs["A"])
        nt.links.new(r.outputs["Color"], mix.inputs["B"])
        out = mix.outputs["Result"]
    nt.links.new(out, b.inputs["Base Color"])
    return m


OAK = brick_mat("oak-floor", "#C2A07A", "#B08C66", "#86694A", 1.35, 0.14, 0.37, 0.0022, 0.3)
TILE = brick_mat("tiles", "#D3D2CD", "#C9C8C3", "#A9A8A3", 0.6, 0.6, 0.0, 0.004, 0, 0.3)
PAVER = brick_mat("pavers", "#B9B3A8", "#ABA498", "#7F8468", 0.6, 0.6, 0.5, 0.02, 0, 0.85)
DECK = brick_mat("deck", "#A88560", "#987550", "#4E3B28", 4.0, 0.145, 0.3, 0.007, 0.35, 0.7)
LAWN = noise_mat("lawn", "#5C6B45", "#7F8A5C", 26, (1, 1, 1), 0.95, 0.9)
PLASTER, TOP, CLAD = mat("plaster", "#F1EEE8", 0.85), mat("wall-top", "#2B2A28", 0.8), mat("cladding", "#B08C66", 0.7)
WOOD = noise_mat("wood", "#B38A5E", "#CBA679", 3.2, (1.5, 16, 16), 0.5)
WALNUT = noise_mat("walnut", "#6B4A32", "#8A6446", 3.2, (1.5, 16, 16), 0.45)
WHITE, STONE, STEEL, BLACK = mat("white", "#EDEBE6", 0.5), noise_mat("stone", "#D9D5CD", "#C6C1B7", 6, rough=0.3), mat("steel", "#B8BBBD", 0.25, 1), mat("black", "#1D1F21", 0.2)
FABRIC, FABRIC2 = noise_mat("fabric", "#8D8F88", "#A3A59D", 120, rough=0.95, bump=0.3), noise_mat("fabric2", "#B4764A", "#C48A5C", 120, rough=0.95, bump=0.3)
LINEN, RUG = noise_mat("linen", "#DDD5C6", "#EAE3D6", 90, rough=0.95, bump=0.3), noise_mat("rug", "#C4B9A4", "#DAD1BF", 70, rough=1, bump=0.8)
GLASS = mat("glass", "#DDEBEE", 0.02, 0, 1)
LEAVES = [noise_mat(f"leaf{i}", a, b, 4, rough=0.7) for i, (a, b) in enumerate([("#4C6B34", "#6F8C49"), ("#5E7F3E", "#87A35A"), ("#3F5B33", "#5C7A45")])]


# ---------- geometry ----------
def box(x0, y0, z0, x1, y1, z1, material, bevel=0.0, seg=3):
    """Corners in the plan frame: x east, y = plan z (south), z up."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.object
    o.scale = (abs(x1 - x0), abs(y1 - y0), z1 - z0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = bevel, seg
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def cyl(x, y, z0, z1, r, material, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=z1 - z0, location=(x, -y, (z0 + z1) / 2))
    o = bpy.context.object
    o.data.materials.append(material)
    return o


def wall_box(m, side, s0, s1, z0, z1, d0=0.0, d1=T, material=PLASTER, bevel=0.0):
    x, z = m["x"], m["z"]
    a = {"north": (x + s0, z + d0, x + s1, z + d1), "south": (x + s0, z + 3 - d1, x + s1, z + 3 - d0),
         "west": (x + d0, z + s0, x + d1, z + s1), "east": (x + 3 - d1, z + s0, x + 3 - d0, z + s1)}[side]
    return box(a[0], a[1], z0, a[2], a[3], z1, material, bevel)


def leaf_ball(x, y, z, r, n, material, size, flat=0.8):
    """Foliage: n small folded leaves on and inside a lumpy ball."""
    vs, fs = [], []
    lobes = [(random.uniform(-.45, .45) * r, random.uniform(-.45, .45) * r, random.uniform(-.2, .4) * r, r * random.uniform(.45, .68)) for _ in range(9)]
    for i in range(n):
        lx, ly, lz, lr = lobes[i % 9]
        d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0.25, 1))).normalized() * lr * random.uniform(0.72, 1)
        c = Vector((x + lx + d.x, -y + ly + d.y, z + (lz + d.z) * flat))
        u = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, .5))).normalized() * size * random.uniform(.7, 1.2)
        v = u.cross(Vector((0, 0, 1))).normalized() * size * .45
        k = len(vs)
        vs += [c - u, c + v, c + u, c - v]
        fs.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new("leaves")
    me.from_pydata(vs, [], fs)
    me.materials.append(material)
    scene.collection.objects.link(bpy.data.objects.new("leaves", me))


def plant(x, y, z, r):
    cyl(x, y, z, z + r * .8, r * .5, mat("pot", "#D8D2C8", 0.7), r * .62)
    leaf_ball(x, y, z + r * 1.2, r, 170, random.choice(LEAVES), r * .3)


class Local:
    """Build a piece in its own frame: u along it, v from its back to its front; centre at 0,0."""
    def __init__(self, m, it):
        self.cx, self.cy, self.rot, self.w, self.d, self.h, self.b = m["x"] + it["x"] + it["w"] / 2, m["z"] + it["z"] + it["d"] / 2, it["rotationY"], it["modelW"], it["modelD"], it["h"], it["baseY"]
        self.objs = []

    def box(self, u0, v0, z0, u1, v1, z1, material, bevel=0.0):
        self.objs.append(box(u0 - self.w / 2, v0 - self.d / 2, z0 + self.b, u1 - self.w / 2, v1 - self.d / 2, z1 + self.b, material, bevel))
        return self.objs[-1]

    def cyl(self, u, v, z0, z1, r, material):
        self.objs.append(cyl(u - self.w / 2, v - self.d / 2, z0 + self.b, z1 + self.b, r, material))

    def done(self):
        root = bpy.data.objects.new("piece", None)
        scene.collection.objects.link(root)
        for o in self.objs:
            o.parent = root
        root.location, root.rotation_euler = (self.cx, -self.cy, 0), (0, 0, self.rot)


def glb(path, m, it, scale=1.0):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=REPO + "/public" + path)
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new("glb", None)
    scene.collection.objects.link(root)
    for o in new:
        if o.parent is None:
            o.parent = root
    root.location = (m["x"] + it["x"] + it["w"] / 2, -(m["z"] + it["z"] + it["d"] / 2), it["baseY"])
    root.rotation_euler, root.scale = (0, 0, it["rotationY"]), (scale,) * 3


def furniture(m, it):
    l, p = it["label"].lower(), Local(m, it)
    w, d, h = p.w, p.d, p.h
    if "hood" in it["label"].lower():  # above the cut: it would hide the hob under it
        return
    kitchen = m["type"] in ("kitchen", "summer-kitchen") and any(k in l for k in ("counter", "sink", "stove", "fridge"))
    if kitchen:
        if it["glb"]:
            p.box(0, 0, .1, w, d - .02, .86, WHITE)
        else:
            p.box(0, 0, .1, w, d - .02, .87, WHITE, .003)
        p.box(0, 0, .87, w, d + .02, .9, STONE)
        if "sink" in l:
            p.box(w * .14, d * .2, .895, w * .86, d * .78, .903, STEEL, .01)
            p.box(w * .2, d * .26, .899, w * .8, d * .72, .906, mat("basin", "#6F7376", .35, 1), .02)
            p.cyl(w / 2, d * .12, .9, 1.2, .014, STEEL)
            p.box(w / 2 - .011, d * .12, 1.18, w / 2 + .011, d * .42, 1.2, STEEL)
        if "stove" in l:
            p.box(.03, d * .13, .9, w - .03, d * .88, .908, BLACK, .004)
            for a, b, r in ((.28, .32, .075), (.72, .32, .095), (.28, .7, .095), (.72, .7, .075)):
                p.cyl(w * a, d * b, .908, .9095, r, mat("ring", "#4A4D50", .3))
    elif l == "utility sink":  # the flower shop: cabinet, steel basin and tap
        p.box(0, 0, 0, w, d, h - .03, WHITE, .003)
        p.box(0, 0, h - .03, w, d, h, STONE)
        p.box(w * .14, d * .24, h - .005, w * .86, d * .86, h + .004, STEEL, .01)
        p.box(w * .2, d * .3, h, w * .8, d * .8, h + .007, mat("basin", "#6F7376", .35, 1), .02)
        p.cyl(w / 2, d * .12, h, h + .3, .014, STEEL)
        p.box(w / 2 - .011, d * .12, h + .28, w / 2 + .011, d * .46, h + .3, STEEL)
    elif l == "partition wall":  # inner wall of a split module, cut like the others; nothing over the doorway
        if not it["baseY"]:
            p.box(0, 0, 0, w, d, WALL_H, PLASTER)
            p.box(0, 0, WALL_H, w, d, WALL_H + .011, TOP)
    elif l == "inner door":
        p.box(0, 0, .01, w, d, 2.05, WHITE, .004)
    elif it["glb"]:
        return glb(it["glb"], m, it)
    elif "wardrobe" in l:
        p.box(0, 0, 0, w, d - .02, h, WHITE, .004)
        for i in range(2):
            p.box(i * w / 2 + .003, d - .02, .05, (i + 1) * w / 2 - .003, d, h - .02, WOOD)
        p.box(.02, .03, h, w - .02, d - .05, h + .004, WOOD)
    elif "coat rack" in l:
        p.box(0, 0, 0, w, .025, .1, WALNUT)
        for i, c in enumerate((FABRIC, FABRIC2, LINEN)):
            p.box(.06 + i * w * .3, .02, -.75, .06 + i * w * .3 + w * .2, .14, .06, c, .04)
    elif "corner cabinet" in l:  # the worktop goes on round the corner
        p.box(0, 0, .1, w, d - .02, .87, WHITE, .003)
        p.box(0, 0, .87, w, d + .02, .9, STONE)
    elif "shoe cabinet" in l or "cabinet" in l or "sideboard" in l:
        p.box(0, 0, .06, w, d, h, WOOD, .006)
    elif "rug" in l:
        p.box(0, 0, .001, w, d, .012, RUG, .004)
    elif "wall tv" in l:
        p.box(0, .01, 0, w, .05, h, BLACK, .004)
    elif "tv unit" in l:
        p.box(0, 0, .1, w, d, h, WOOD, .006)
    elif "grab bar" in l:
        p.box(0, .03, 0, w, .06, .03, STEEL, .01)
    elif "sofa" in l:
        n, arm = max(2, round((w - .3) / .75)), .15
        p.box(0, 0, .08, w, d, .36, FABRIC, .04)
        p.box(0, 0, .3, w, .2, .78, FABRIC, .06)
        for u in (0, w - arm):
            p.box(u, 0, .3, u + arm, d, .58, FABRIC, .05)
        s = (w - 2 * arm) / n
        for i in range(n):
            p.box(arm + i * s + .006, .2, .34, arm + (i + 1) * s - .006, d + .01, .47, FABRIC, .04)
            p.box(arm + i * s + .02, .13, .44, arm + (i + 1) * s - .02, .33, .8, FABRIC, .07)
        for u, c, t in ((arm + .2, FABRIC2, .3), (w - arm - .22, LINEN, -.35), (w - arm - .5, LINEN, .1)):
            o = p.box(u - .2, .3, .5, u + .2, .42, .84, c, .055)
            o.rotation_euler = (-.55, 0, t)
    elif "pastry case" in l:
        p.box(0, 0, 0, w, d, .5, WOOD, .006)
        p.box(.02, .02, .5, w - .02, d - .02, .52, WHITE)
        for i in range(4):
            for j in range(2):
                p.cyl(w * (.17 + .22 * i), d * (.3 + .4 * j), .52, .56, .055, mat("pastry", "#C98F4E", .7))
        for u0, v0, u1, v1 in ((0, 0, w, .012), (0, d - .012, w, d), (0, 0, .012, d), (w - .012, 0, w, d)):
            p.box(u0, v0, .5, u1, v1, h, STEEL)
    elif "espresso machine" in l:
        p.box(0, .04, .04, w, d - .1, h, STEEL, .02)
        p.box(.03, d - .2, 0, w - .03, d, .05, BLACK, .006)
        for i in range(6):
            p.cyl(w * (.15 + .14 * i), d * .3, h, h + .07, .032, WHITE)
        for u in (.3, .7):
            p.box(w * u - .015, d - .12, h * .45, w * u + .015, d + .04, h * .5, BLACK, .006)
    elif "scale model" in l:
        p.box(0, 0, 0, w, d, h - .03, WOOD, .006)
        p.box(.02, .02, h - .03, w - .02, d - .02, h, mat("lawn", "#8FA36B", .9))
        p.box(w * .46, .02, h, w * .54, d - .02, h + .004, WHITE)
        for i, (u, v) in enumerate(((.1, .1), (.1, .4), (.1, .7), (.62, .1), (.62, .4), (.62, .7))):
            p.box(w * u, d * v, h, w * (u + .27), d * (v + .18), h + .09 + .03 * (i % 3), WHITE if i % 2 else WALNUT, .003)
    elif "board" in l:
        p.box(0, 0, 0, w, d, h, WHITE, .003)
        for i in range(4):
            p.box(w * (.06 + .24 * i), d, h * .2, w * (.22 + .24 * i), d + .012, h * .85, (WOOD, WALNUT, FABRIC2, STONE)[i])
    elif "round table" in l:
        p.cyl(w / 2, d / 2, .71, .74, w / 2, WOOD)
        p.cyl(w / 2, d / 2, 0, .71, .04, BLACK)
        p.cyl(w / 2, d / 2, 0, .02, .22, BLACK)
    elif "table" in l:
        low = h < .55
        p.box(0, 0, h - .035, w, d, h, WALNUT if low else WOOD, .012)
        for u in (.05, w - .09):
            for v in (.05, d - .09):
                p.box(u, v, 0, u + .04, v + .04, h - .035, WALNUT if low else WOOD)
    elif "piano" in l:
        p.box(0, 0, h - .14, w, d, h, BLACK, .01)
        p.box(.1, d * .55, h, w - .1, d - .02, h + .006, WHITE)
        for i in range(int((w - .2) / .07)):
            p.box(.14 + i * .07, d * .55, h, .165 + i * .07, d * .8, h + .012, BLACK)
    elif "speaker" in l:
        p.box(0, 0, 0, w, d, h, BLACK, .01)
    elif "guitar" in l:
        for v, r in ((.3, .15), (.52, .12)):
            p.cyl(w / 2, d * v, .25, .33, r, mat("guitar", "#9A5A24", .35))
        p.cyl(w / 2, d * .34, .33, .332, .045, BLACK)
        p.box(w / 2 - .025, d * .6, .29, w / 2 + .025, d * .6 + .5, .345, WALNUT)
    elif "easel" in l:
        p.box(.05, d * .3, .6, w - .05, d * .34, 1.5, WHITE).rotation_euler = (-.3, 0, 0)
        for u in (.08, w - .11):
            p.box(u, d * .2, 0, u + .03, d * .23, h, WALNUT).rotation_euler = (-.3, 0, 0)
        p.box(.02, d * .5, .58, w - .02, d * .62, .61, WALNUT)
    elif "board game" in l:
        p.box(0, 0, 0, w, d, .012, mat("game", "#2F5D50", .6))
        for i in range(4):
            p.cyl(w * (.2 + .2 * i), d * (.25 if i % 2 else .7), .012, .035, .018, FABRIC2 if i % 2 else WHITE)
    elif "cushion" in l:
        p.box(0, 0, 0, w, d, h, mat("cushion" + it.get("color", ""), it.get("color", "#A8662F"), .95), .06)
    elif "chair" in l:
        return glb("/models/real/chair-back-41.glb", m, it, min(it["w"] / .4, it["d"] / .4, 1))
    else:
        print("BOX", it["label"])
        p.box(0, 0, 0, w, d, h, WOOD, .006)
    p.done()


def decor(m):
    """Small things on the furniture that is already there; nothing that changes the plan."""
    for it in m["items"]:
        l, x, y, w, d, h = it["label"].lower(), m["x"] + it["x"], m["z"] + it["z"], it["w"], it["d"], it["h"]
        if "shoe cabinet" in l or "sideboard" in l:
            plant(x + w / 2, y + d * .28, h, .11)
        if "coffee table" in l:
            box(x + w * .18, y + d * .25, h, x + w * .18 + .21, y + d * .25 + .15, h + .025, FABRIC2, .003)
            box(x + w * .2, y + d * .27, h + .025, x + w * .2 + .19, y + d * .27 + .14, h + .045, LINEN, .003)
            cyl(x + w * .76, y + d * .5, h, h + .08, .04, WHITE)
        if ("dining table" in l or "round table" in l) and not any("board game" in i["label"].lower() for i in m["items"]):
            cyl(x + w / 2, y + d / 2, h, h + .06, .07, WHITE, .13)
            for a in range(4):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=.036, location=(x + w / 2 + .045 * math.cos(a * 1.57), -(y + d / 2 + .045 * math.sin(a * 1.57)), h + .075))
                bpy.context.object.data.materials.append(mat("orange", "#C9772F", .5))
        if "desk" in l and not any(x in i["label"].lower() for x in ("ticket terminal", "easel", "monitor pair", "double desk") for i in m["items"]):
            cx = x + w / 2
            box(cx - .16, y + d * .42, h, cx + .16, y + d * .42 + .22, h + .014, STEEL, .004)
            o = box(cx - .16, y + d * .42 - .012, h, cx + .16, y + d * .42, h + .21, BLACK, .003)
            o.rotation_euler = (-.25, 0, 0)
            box(cx - .13, y + d * .42 + .03, h + .014, cx + .13, y + d * .42 + .12, h + .0155, BLACK)
            box(cx + .3, y + d * .3, h, cx + .51, y + d * .3 + .28, h + .006, WHITE)
            cyl(cx - .32, y + d * .5, h, h + .09, .04, WHITE)
            plant(x + w - .13, y + .13, h, .09)
    if m["type"] == "living":
        s = next((i for i in m["items"] if "sofa" in i["label"].lower()), None)
        if s and not any("rug" in i["label"].lower() for i in m["items"]):
            box(m["x"] + .45, m["z"] + 1.0, .001, m["x"] + 2.55, m["z"] + 2.3, .012, RUG, .004)
    if m["type"] == "bathroom":
        s = next((i for i in m["items"] if "shower" in i["label"].lower()), None)
        if s and not m.get("parts"):  # a split module has no floor to spare beside its shower
            x0 = m["x"] + (s["x"] - .52 if s["x"] > 1.2 else s["x"] + s["w"] + .06)
            y0 = m["z"] + s["z"] + s["d"] / 2
            box(x0, y0 - .35, .001, x0 + .46, y0 + .35, .018, LINEN, .008)


# ---------- the house ----------
box(-.02, -.02, -.12, 0, 0, -.11, PLASTER)
front, TOPS = None, []
for m in mods:
    box(m["x"] + .12, m["z"] + .12, -.1, m["x"] + 2.88, m["z"] + 2.88, 0, TILE if m["type"] == "bathroom" and not m.get("parts") else DECK if m["type"] == "terrace" else OAK)
    for q in m.get("parts") or []:
        if q["type"] == "bathroom":
            box(m["x"] + q["x"], m["z"] + q["z"], -.05, m["x"] + q["x"] + q["width"], m["z"] + q["z"] + q["depth"], .003, TILE)
    for wl in m["walls"]:
        side, o = wl["side"], wl["opening"]
        spans = [(0, 3, 0, WALL_H)]
        if o:
            a, b = o["a"], o["a"] + o["w"]
            spans = [(0, a, 0, WALL_H), (b, 3, 0, WALL_H)]
            if o["kind"] == "window":
                sill = 1.5 if wl["type"] == "window-high" else .9
                spans.append((a, b, 0, sill))
                wall_box(m, side, a - .02, b + .02, sill, sill + .03, .02, T + .03, WHITE)
                for s0, s1 in ((a, a + .06), (b - .06, b), ((a + b) / 2 - .03, (a + b) / 2 + .03)):
                    wall_box(m, side, s0, s1, sill + .03, WALL_H - .1, .08, .16, WHITE)
                wall_box(m, side, a, b, WALL_H - .16, WALL_H - .1, .08, .16, WHITE)
                wall_box(m, side, a + .06, b - .06, sill + .03, WALL_H - .16, .115, .125, GLASS)
            elif o["kind"] in ("glass", "doors"):  # the front of a concept picture: a glass wall, or double doors standing open
                wall_box(m, side, a, b, -.005, .012, 0, T, WALNUT)
                if o["kind"] == "glass":
                    for s0, s1 in ((a, a + .06), (b - .06, b), ((a + b) / 2 - .03, (a + b) / 2 + .03)):
                        wall_box(m, side, s0, s1, 0, WALL_H - .1, .08, .16, BLACK)
                    wall_box(m, side, a, b, WALL_H - .16, WALL_H - .1, .08, .16, BLACK)
                    wall_box(m, side, a + .06, b - .06, .02, WALL_H - .16, .115, .125, GLASS)
                else:
                    for s0 in (a, b - .04):
                        wall_box(m, side, s0, s0 + .04, .01, 2.05, -.84, .06, WALNUT, .004)
                if front is None:
                    front = (side, m["x"] + (a + b) / 2, m["z"] + 3)
            else:
                wall_box(m, side, a, b, -.005, .012, 0, T, WALNUT)
                for s0, s1 in ((a, a + .04), (b - .04, b)):
                    wall_box(m, side, s0, s1, 0, 2.08, .06, .19, WOOD)
                # the leaf, open 90 degrees
                r, hs, inside = o["w"] - .08, (a + .04 if o["hingeAtStart"] else b - .08), o["inward"]
                wall_box(m, side, hs, hs + .04, .01, 2.05, *((.19, .19 + r) if inside else (.06 - r, .06)), WHITE if wl["interior"] else WALNUT, .004)
                if not wl["interior"] and front is None:
                    c = (a + b) / 2
                    front = (side, *{"north": (m["x"] + c, m["z"]), "south": (m["x"] + c, m["z"] + 3), "west": (m["x"], m["z"] + c), "east": (m["x"] + 3, m["z"] + c)}[side])
        for s0, s1, z0, z1 in spans:
            wall_box(m, side, s0, s1, z0, z1)
            if z1 == WALL_H:
                TOPS.append(1)  # a hair higher each time: crossing walls share no face
                wall_box(m, side, s0, s1, z1, z1 + .012 + len(TOPS) * .0004, material=TOP)
            if not wl["interior"]:
                wall_box(m, side, s0, s1, z0, z1, -.03, 0, CLAD)
    for it in m["items"]:
        furniture(m, it)
    decor(m)

# ---------- garden ----------
R = 40
box(-R, -R, -.3, R, R, -.12, LAWN if GARDEN else mat("paper", "#E9E7E2", .9))
if GARDEN:
    side, fx, fy = front or ("south", W / 2, H)
    far = (-R, -R, -R, -R)  # no wall with a door or glass at all: an open terrace has no extra deck
    path = far if front is None else {"north": (fx - .75, -R, fx + .75, fy - 1.25), "south": (fx - .75, fy + 1.25, fx + .75, R), "west": (-R, fy - .75, fx - 1.25, fy + .75), "east": (fx + 1.25, fy - .75, R, fy + .75)}[side]
    deck = far if front is None else {"north": (fx - 1.2, fy - 1.25, fx + 1.2, fy - .03), "south": (fx - 1.2, fy + .03, fx + 1.2, fy + 1.25), "west": (fx - 1.25, fy - 1.2, fx - .03, fy + 1.2), "east": (fx + .03, fy - 1.2, fx + 1.25, fy + 1.2)}[side]
    box(path[0], path[1], -.12, path[2], path[3], -.09, PAVER)
    # a serving hatch: paving where the customers stand
    hatch = [(q["x"], q["z"] + 3.03, q["x"] + 3, q["z"] + 4.6) for q in mods if q["type"] == "kiosk"]
    for q in hatch:
        box(q[0], q[1], -.12, q[2], q[3], -.09, PAVER)
    box(deck[0], deck[1], -.12, deck[2], deck[3], -.03, DECK, .004)
    hit = lambda x, y, r: any(b[0] - r < x < b[2] + r and b[1] - r < y < b[3] + r for b in (path, deck, *hatch)) or any(q["x"] - r < x < q["x"] + 3 + r and q["z"] - r < y < q["z"] + 3 + r for q in mods)
    # loose groups of shrubs along the walls, not a row
    for _ in range(150):
        e = random.choice("nsew")
        x, y = (random.uniform(0, W), -.55 - random.random() * .5 if e == "n" else H + .55 + random.random() * .5) if e in "ns" else (-.55 - random.random() * .5 if e == "w" else W + .55 + random.random() * .5, random.uniform(0, H))
        r = random.choice((.16, .22, .3, .38))
        if hit(x, y, r + .06) or math.sin(x * 2.1 + y * 1.7) < -.1:
            continue
        leaf_ball(x, y, r * .5, r, int(900 * r), random.choice(LEAVES), .045)
    taken = []
    for x, y, r in ((-1.7, -1.5, 1.55), (W + 1.5, -1.9, 1.35), (-1.9, H + 1.2, 1.3), (W + 1.9, H + 1.7, 1.75), (W + 2.1, H * .42, 1.0), (W * .62, H + 2.1, 1.0), (W * .28, -2.1, .95), (-2.2, H * .5, .9)):
        if hit(x, y, r * .75) or any(math.hypot(x - a, y - b) < (r + c) * .85 for a, b, c in taken):
            continue
        taken.append((x, y, r))
        cyl(x, y, -.12, 1.4, .09, WALNUT)
        leaf_ball(x, y, 1.9, r, int(7000 * r), LEAVES[len(taken) % 3], .075, .62)

# ---------- light, camera, render ----------
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy, sun.data.angle, sun.data.color = 3.1, math.radians(5), (1, .94, .86)
sun.rotation_euler = Vector((.42, -.34, -1)).to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(sun)
scene.world = bpy.data.worlds.new("w")
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value, bg.inputs["Strength"].default_value = (.86, .92, 1, 1), 0.95
vw, vh = W + 2 * MARGIN, H + 2 * MARGIN
if os.environ.get("ASPECT"):  # e.g. 1.333: widen the garden until the picture has this shape
    vw, vh = max(vw, vh * float(os.environ["ASPECT"])), max(vh, vw / float(os.environ["ASPECT"]))
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
cam.location, cam.data.sensor_fit, cam.data.sensor_width = (W / 2, -H / 2, CAM_H), "HORIZONTAL", 36
cam.data.lens = 36 * CAM_H / vw
scene.collection.objects.link(cam)
scene.camera = cam
r = scene.render
r.engine, r.filepath, r.image_settings.file_format = "CYCLES", OUT, "PNG"
k = PX / max(vw, vh)
r.resolution_x, r.resolution_y = round(vw * k), round(vh * k)
c = scene.cycles
c.samples, c.use_denoising, c.max_bounces = SAMPLES, True, 6
for kind in ("OPTIX", "CUDA"):
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = kind
        prefs.get_devices()
        for dv in prefs.devices:
            dv.use = dv.type == kind
        c.device = "GPU"
        break
    except Exception as e:
        print("no", kind, e)
scene.view_settings.view_transform, scene.view_settings.look, scene.view_settings.exposure = "AgX", "AgX - Medium High Contrast", .2
bpy.ops.render.render(write_still=True)
print("DONE", vw, vh, r.resolution_x, r.resolution_y)
