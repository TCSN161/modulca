"""Furniture of the business templates (src/features/design/businessLayouts.ts), real size, plain colours, no textures.

blender --background --factory-startup --python scripts/blender/business_pieces.py -- public/models/real [preview.png]
Metres. X = width, -Y = front (glTF +Z), origin bottom centre. Sizes: furnitureVariantsBusiness.ts.
"""
import bpy, math, os, sys

ARGS = sys.argv[sys.argv.index("--") + 1:]
OUT = os.path.abspath(ARGS[0])
bpy.ops.wm.read_factory_settings(use_empty=True)
MATS, PARTS = {}, []
COLOURS = {  # sRGB, roughness, metallic, alpha
    "oak": ("#C4A57C", .6, 0, 1), "walnut": ("#6F4E37", .6, 0, 1), "white": ("#F2F0EB", .6, 0, 1),
    "steel": ("#C4C8CA", .35, 0, 1), "black": ("#26282A", .5, 0, 1), "glass": ("#DCEBEB", .05, 0, .22),
    "bread": ("#C98F4E", .8, 0, 1), "choco": ("#6B4226", .8, 0, 1), "lawn": ("#8FA36B", .95, 0, 1),
    "sage": ("#8A9A7B", .8, 0, 1), "stone": ("#9C9A94", .8, 0, 1), "line": ("#55595C", .8, 0, 1),
}


def mat(name):
    if name not in MATS:
        hexa, rough, metal, alpha = COLOURS[name]
        srgb = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        lin = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in srgb]
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*lin, 1)
        b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value, b.inputs["Alpha"].default_value = rough, metal, alpha
        if alpha < 1:
            m.surface_render_method = "BLENDED"
        MATS[name] = m
    return MATS[name]


def add(ob, m, bevel):
    ob.data.materials.append(mat(m))
    if bevel:
        mod = ob.modifiers.new("b", "BEVEL")
        mod.width, mod.segments = bevel, 1
    PARTS.append(ob)


def box(x0, x1, y0, y1, z0, z1, m, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    ob = bpy.context.object
    ob.scale = (x1 - x0, y1 - y0, z1 - z0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add(ob, m, bevel)


def cyl(x, y, z0, z1, r, m, seg=16, axis="Z", bevel=0):
    """axis Z: z0..z1 is the height; axis Y: z0 is the height of the axis, z1 the length."""
    if axis == "Z":
        bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2))
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=z1, location=(x, y, z0), rotation=(math.pi / 2, 0, 0))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    add(bpy.context.object, m, bevel)


def pastry_case():  # 90 x 60 x 90; the front (staff side) is open above the drawers
    w, d = .45, .3
    box(-w + .02, w - .02, -d + .03, d - .02, 0, .08, "black")
    box(-w, w, -d + .005, d, .08, .5, "oak", .004)
    for s in (-1, 1):
        box(min(s * .01, s * (w - .01)), max(s * .01, s * (w - .01)), -d, -d + .008, .1, .48, "oak", .002)
        box(s * .22 - .06, s * .22 + .06, -d - 0, -d + .012, .43, .445, "black")
    box(-w, w, -d, d, .5, .52, "white", .003)
    box(-w + .02, w - .02, -.02, d - .03, .69, .7, "glass")
    for i in range(5):
        x = -.34 + .17 * i
        cyl(x, .12, .52, .57, .055, "bread" if i % 2 else "choco", 14, bevel=.012)
        cyl(x, -.1, .52, .575, .055, "choco" if i % 2 else "bread", 14, bevel=.012)
        cyl(x, .13, .7, .74, .045, "bread", 14, bevel=.01)
    box(-w, w, d - .008, d, .52, .9, "glass")
    box(-w, -w + .008, -d + .02, d - .008, .52, .9, "glass")
    box(w - .008, w, -d + .02, d - .008, .52, .9, "glass")
    box(-w, w, -d + .1, d, .892, .9, "glass")
    box(-w, w, -d + .1, -d + .115, .88, .9, "steel")
    box(-w, w, d - .015, d, .88, .9, "steel")
    for x in (-w, w - .015):
        box(x, x + .015, d - .015, d, .52, .88, "steel")


def espresso_machine():  # 54 x 50 x 45, two groups
    w, d = .27, .25
    for x in (-w + .05, w - .05):
        for y in (-d + .07, d - .05):
            cyl(x, y, 0, .04, .018, "black", 10)
    box(-w, w, -d + .02, d, .04, .11, "steel", .01)
    box(-w + .03, w - .03, -d + .03, -.02, .11, .115, "black")
    box(-w, w, .0, d, .1, .4, "steel", .015)
    box(-w, w, -d + .06, d, .28, .4, "black", .015)
    box(-w + .02, w - .02, -d + .07, d - .02, .4, .41, "steel")
    for x in (-.13, .13):
        cyl(x, -.11, .22, .285, .036, "steel", 16)
        cyl(x, -.11, .2, .225, .04, "black", 16)
        cyl(x, -.2, .212, .1, .013, "walnut", 10, "Y")
        cyl(x, -.11, .115, .17, .032, "white", 14)
    for i in range(6):
        cyl(-.2 + .08 * i, .08, .41, .45, .032, "white", 12)
        cyl(-.2 + .08 * i, .17, .41, .45, .032, "white", 12)
    for x in (-.25, .25):
        cyl(x, -.15, .13, .3, .006, "steel", 8)


def scale_model():  # 100 x 100 x 90: a small district on a stand
    box(-.42, .42, -.42, .42, 0, .06, "black")
    box(-.46, .46, -.46, .46, .06, .72, "white", .006)
    box(-.5, .5, -.5, .5, .72, .76, "oak", .006)
    box(-.48, .48, -.48, .48, .76, .765, "lawn")
    box(-.05, .05, -.48, .48, .765, .768, "stone")
    box(-.48, .48, -.04, .04, .765, .7685, "stone")
    spots = [(-.27, .3), (-.27, .15), (.27, .3), (.27, .15), (-.27, -.15), (-.27, -.32), (.27, -.16), (.27, -.33)]
    for i, (x, y) in enumerate(spots):
        n = 1 + i % 3
        for k in range(n):
            x0 = x - .045 * n + .09 * k
            box(x0, x0 + .088, y - .045, y + .045, .765, .82 if i % 4 else .9, "white" if i % 2 else "oak", .002)
    for i in range(14):
        x, y = (-.45, -.09, .09, .45)[i % 4], -.42 + .065 * i
        cyl(x, y, .765, .785, .003, "walnut", 6)
        cyl(x, y, .785, .825, .022, "sage", 8)


def board(w, draw):
    box(-w / 2, w / 2, 0, .02, 0, 1, "white", .003)
    for x in (-w / 2, w / 2 - .02):
        box(x, x + .02, -.02, .02, 0, 1, "oak", .002)
    for z in (0, .98):
        box(-w / 2, w / 2, -.02, .02, z, z + .02, "oak", .002)
    draw()


def samples():  # 120 x 4 x 100
    kinds = ["oak", "walnut", "sage", "stone", "white", "black", "bread", "steel", "lawn", "choco", "line", "oak"]
    for i, k in enumerate(kinds):
        x, z = -.5 + .26 * (i % 4), .7 - .29 * (i // 4)
        box(x, x + .22, -.02, 0, z, z + .22, k, .004)


def plans():  # 140 x 4 x 100: three plan sheets, no text
    for x in (-.64, -.2, .24):
        box(x, x + .4, -.006, 0, .2, .82, "white")
        y0, y1 = -.02, -.006
        for a, b, c, e in ((.05, .35, .3, .312), (.05, .35, .7, .712), (.05, .062, .3, .712), (.338, .35, .3, .712), (.05, .22, .5, .512), (.21, .222, .5, .712)):
            box(x + a, x + b, y0 + .01, y1, c, e, "line")
        box(x + .25, x + .33, y0 + .01, y1, .33, .45, "oak")


PIECES = {"pastry-case-90": pastry_case, "espresso-machine-54": espresso_machine, "scale-model-100": scale_model,
          "sample-board-120": lambda: board(1.2, samples), "plans-board-140": lambda: board(1.4, plans)}
done = []
for name, make in PIECES.items():
    PARTS.clear()
    make()
    bpy.ops.object.select_all(action="DESELECT")
    for ob in PARTS:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = PARTS[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    ob = bpy.context.object
    ob.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + ".glb"), use_selection=True, export_apply=True, export_texcoords=False, export_yup=True)
    dim = [round(v, 3) for v in ob.dimensions]
    print("PIECE", name, dim, os.path.getsize(os.path.join(OUT, name + ".glb")))
    done.append(ob)

if len(ARGS) > 1:
    for i, ob in enumerate(done):
        ob.location = (-2.9 + 1.45 * i, 0, 0)
    bpy.ops.mesh.primitive_plane_add(size=20)
    bpy.context.object.data.materials.append(mat("white"))
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    bpy.context.collection.objects.link(cam)
    cam.location, cam.rotation_euler, cam.data.lens = (0, -5.2, 2.7), (math.radians(66), 0, 0), 32
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN"))
    bpy.context.collection.objects.link(sun)
    sun.data.energy, sun.rotation_euler = 3, (math.radians(40), 0, math.radians(-30))
    sc = bpy.context.scene
    sc.world = bpy.data.worlds.new("w")
    sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs[0].default_value = (.8, .85, .9, 1)
    sc.camera, sc.render.engine, sc.render.filepath = cam, "CYCLES", os.path.abspath(ARGS[1])
    sc.cycles.samples, sc.render.resolution_x, sc.render.resolution_y = 24, 1500, 600
    bpy.ops.render.render(write_still=True)
