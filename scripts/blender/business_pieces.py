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
    "honey": ("#D99A2B", .4, 0, 1), "jam": ("#A33A32", .5, 0, 1),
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


def griddle():  # 80 x 60 x 90, electric hob left, flat griddle right
    w, d = .4, .3
    for x in (-w + .06, w - .06):
        for y in (-d + .07, d - .06):
            cyl(x, y, 0, .1, .02, "black", 10)
    box(-w, w, -d + .01, d, .1, .88, "steel", .004)
    box(-w, w, -d, d, .86, .885, "steel", .003)
    box(-w, w, d - .02, d, .885, .94, "steel", .003)
    box(-w + .03, -.02, -d + .07, d - .05, .885, .89, "black")
    for y in (-.1, .12):
        cyl(-.21, y, .89, .892, .09, "line", 24)
    box(.02, w - .03, -d + .07, d - .05, .885, .9, "line", .003)
    for i in range(4):
        cyl(-.3 + .2 * i, -d + .005, .8, .03, .022, "black", 14, "Y")
    for s in (-1, 1):
        box(min(s * .01, s * (w - .02)), max(s * .01, s * (w - .02)), -d, -d + .012, .13, .73, "steel", .003)
        box(s * .2 - .1, s * .2 + .1, -d - 0, -d + .016, .68, .695, "black")


def fryer():  # 40 x 60 x 90, two baskets
    w, d = .2, .3
    for x in (-w + .05, w - .05):
        for y in (-d + .07, d - .06):
            cyl(x, y, 0, .1, .02, "black", 10)
    box(-w, w, -d + .01, d, .1, .84, "steel", .004)
    for a, b, c, e in ((-w, -w + .02, -d, d), (w - .02, w, -d, d), (-w, w, -d, -d + .07), (-w, w, d - .08, d)):
        box(a, b, c, e, .84, .885, "steel")
    box(-w + .02, w - .02, -d + .07, d - .08, .84, .85, "bread")
    for x in (-.088, .088):
        for a, b, c, e in ((-.075, -.07, -.2, .18), (.07, .075, -.2, .18), (-.075, .075, -.2, -.195), (-.075, .075, .175, .18)):
            box(x + a, x + b, c, e, .85, .9, "line")
        box(x - .01, x + .01, -d + .0, -.195, .885, .9, "black", .003)
    box(-w, w, d - .03, d, .885, .94, "steel", .003)
    box(-w + .02, w - .02, -d, -d + .012, .13, .7, "steel", .003)
    box(-.1, .1, -d, -d + .016, .65, .665, "black")
    for x in (-.09, .09):
        cyl(x, -d + .005, .78, .02, .02, "black", 14, "Y")


def hood():  # 120 x 70 x 40, wall hood with filters
    w, d = .6, .35
    box(-w, w, -d, d, 0, .1, "steel", .003)
    for i in range(6):
        y1 = -d + .09 * i
        box(-w + .0, w - .0, y1, d, .1 + .05 * i, .15 + .05 * i, "steel")
    for i in range(3):
        box(-w + .05 + .375 * i, -w + .4 + .375 * i, -d + .06, d - .06, -.0, .004, "line")


def warm_display():  # 80 x 40 x 40, stands on the worktop; glass to the customers, open to the staff
    w, d = .4, .2
    box(-w, w, -d, d, 0, .07, "black", .004)
    box(-w + .02, w - .02, -d + .02, d - .02, .07, .075, "steel")
    for i in range(4):
        x = -.28 + .187 * i
        cyl(x, .05, .075, .1, .05, "bread", 14, bevel=.01)
        cyl(x, .05, .1, .115, .053, "choco", 14)
        cyl(x, .05, .115, .15, .05, "bread", 14, bevel=.02)
    box(-w, w, d - .008, d, .07, .38, "glass")
    for x in (-w, w - .008):
        box(x, x + .008, -d + .02, d - .008, .07, .38, "glass")
    box(-w, w, -d + .02, d, .38, .4, "steel", .003)
    for x in (-w, w - .015):
        for y in (-d + .02, d - .015):
            box(x, x + .015, y, y + .015, .07, .38, "steel")


def shelf_unit(goods):  # 120 x 30 x 180, five boards
    w, d = .6, .15
    for x in (-w, w - .03):
        box(x, x + .03, -d, d, 0, 1.8, "oak", .003)
    for i in range(5):
        z = .1 + .41 * i
        box(-w + .03, w - .03, -d, d, z, z + .025, "oak", .002)
        goods(i, z + .025)
    box(-w + .03, w - .03, d - .01, d, .1, 1.76, "oak")


def produce(i, z):
    if i == 4:
        return
    for k in range(7):
        x = -.48 + .16 * k
        if i in (0, 1):
            if k % 2 == 0:
                box(x - .1, x + .1, -.12, .1, z, z + .15, "walnut", .004)
                for n in range(3):
                    box(x - .08 + .06 * n, x - .04 + .06 * n, -.06, .04, z + .15, z + .18, "sage" if k % 4 else "bread")
        elif i == 2:
            cyl(x, -.02, z, z + .09, .065, "bread", 10, bevel=.03)
        else:
            for y in (-.07, .05):
                cyl(x, y, z, z + .1, .042, ("choco", "honey", "jam")[k % 3], 7)
                cyl(x, y, z + .1, z + .115, .044, "white", 8)


def gifts(i, z):
    if i == 4:
        return
    for k in range(5):
        x = -.44 + .22 * k
        if i == 3:
            for dx in (-.045, .05):
                cyl(x + dx, -.03, z, z + .09, .036, "jam" if k % 2 else "white", 10)
        else:
            h, c = .11 + .03 * ((i + k) % 3), ("jam", "sage", "white", "honey")[(i + 2 * k) % 4]
            box(x - .075, x + .075, -.1, .05, z, z + h, c)
            box(x - .01, x + .01, -.102, .052, z, z + h + .003, "white" if c != "white" else "jam")
            box(x - .03, x + .03, -.045, -.005, z + h, z + h + .025, "white" if c != "white" else "jam")


def urns():  # 80 x 40 x 50, two hot drink urns on the worktop
    for x in (-.2, .2):
        cyl(x, 0, 0, .05, .15, "black", 24)
        cyl(x, 0, .05, .42, .16, "steel", 28, bevel=.01)
        cyl(x, 0, .42, .46, .165, "steel", 28, bevel=.015)
        cyl(x, 0, .46, .5, .02, "black", 12)
        cyl(x, -.17, .12, .06, .014, "black", 10, "Y")
        for s in (-1, 1):
            box(x + s * .175 - .015, x + s * .175 + .015, -.04, .04, .32, .345, "black", .004)


def ticket_terminal():  # 50 x 30 x 35: screen and ticket printer, stands on the desk
    box(-.25, .07, .0, .025, .07, .33, "black", .004)
    box(-.24, .06, -.004, .001, .08, .32, "line")
    box(-.11, -.07, .01, .03, .01, .1, "black")
    box(-.17, -.01, -.06, .08, 0, .012, "black", .003)
    box(-.22, .04, -.15, -.07, 0, .015, "line", .003)
    box(.11, .25, -.08, .15, 0, .13, "black", .008)
    box(.14, .22, -.04, -.035, .13, .2, "white")



def corner_base():  # 60 x 60 x 90, carcass and worktop, like the counters next to it
    box(-.3, .3, -.24, .3, 0, .1, "black")
    box(-.3, .3, -.28, .3, .1, .86, "oak")
    box(-.3, .3, -.3, .3, .86, .895, "white", .003)


def corner_waste():  # waste opening in the worktop, bin lifted out from above
    corner_base()
    cyl(0, 0, .893, .9, .125, "steel", 32)
    cyl(0, 0, .895, .901, .1, "black", 32)


def corner_lid():  # lift-up lid with a flush grip
    corner_base()
    box(-.22, .22, -.22, .22, .893, .896, "line")
    box(-.216, .216, -.216, .216, .894, .9, "white")
    box(-.06, .06, -.19, -.165, .899, .902, "black")


def booth_cabinet():  # 65 x 60 x 75, three drawers, as high as the desk next to it
    box(-.325, .325, -.24, .3, 0, .06, "black")
    box(-.325, .325, -.28, .3, .06, .72, "oak")
    box(-.325, .325, -.3, .3, .72, .75, "walnut", .003)
    for i in range(3):
        box(-.315, .315, -.297, -.28, .07 + i * .215, .275 + i * .215, "oak", .003)
        box(-.08, .08, -.3, -.296, .235 + i * .215, .25 + i * .215, "black")


PIECES = {"pastry-case-90": pastry_case, "espresso-machine-54": espresso_machine, "scale-model-100": scale_model,
          "sample-board-120": lambda: board(1.2, samples), "plans-board-140": lambda: board(1.4, plans),
          "griddle-80": griddle, "fryer-40": fryer, "hood-120": hood, "warm-display-80": warm_display,
          "produce-shelf-120": lambda: shelf_unit(produce), "gift-shelf-120": lambda: shelf_unit(gifts), "drink-urns-80": urns,
          "ticket-terminal-50": ticket_terminal,
          "corner-waste-60": corner_waste, "corner-lid-60": corner_lid, "booth-cabinet-65": booth_cabinet}
for extra in ("room_pieces.py", "firm_pieces.py", "shop_pieces.py", "service_pieces.py"):
    exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), extra), encoding="utf-8").read(), extra, "exec"))
if os.environ.get("ONLY"):  # ONLY=fryer-40,hood-120: just these files
    PIECES = {k: v for k, v in PIECES.items() if k in os.environ["ONLY"].split(",")}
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
        ob.location = ((i - (len(done) - 1) / 2) * 1.45, 0, 0)
    bpy.ops.mesh.primitive_plane_add(size=20)
    bpy.context.object.data.materials.append(mat("white"))
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    bpy.context.collection.objects.link(cam)
    cam.location, cam.rotation_euler, cam.data.lens = (0, -5.2 * max(1, len(done) / 5), 2.7 * max(1, len(done) / 5)), (math.radians(66), 0, 0), 32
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
