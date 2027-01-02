"""More pieces for business_pieces.py (src/features/design/useLayouts.ts): music room, studio, technical room, car.
Run through business_pieces.py, which gives box, cyl, add, mat and COLOURS. Generic shapes, no brands, no text."""

COLOURS.update({"ebony": ("#1A1A18", .35, 0, 1), "amber": ("#9A5A24", .4, 0, 1), "canvas": ("#EEEAE0", .9, 0, 1),
                "rust": ("#B0603A", .8, 0, 1), "moss": ("#5A6B45", .8, 0, 1), "ochre": ("#C9973A", .8, 0, 1),
                "paint": ("#3F5158", .35, 0, 1), "carglass": ("#1B2226", .1, 0, 1), "tyre": ("#1E1E1F", .8, 0, 1),
                "lamp": ("#E4E8EA", .15, 0, 1), "rear": ("#8E1F1B", .25, 0, 1)})


def stage_piano():  # 135 x 42 x 82
    w, d = .675, .21
    for s in (-1, 1):
        box(s * .5 - .02, s * .5 + .02, -.02, .02, .02, .7, "ebony")
        box(s * .5 - .03, s * .5 + .03, -d + .02, d - .02, 0, .03, "ebony")
    box(-.5, .5, -.012, .012, .25, .29, "ebony")
    box(-w, w, -d, d, .7, .79, "ebony", .008)
    box(-w + .05, w - .05, -d + .015, -.03, .79, .802, "canvas")
    n = 28
    step = (2 * w - .1) / n
    for i in range(n):
        if i % 7 not in (2, 6):
            x = -w + .05 + (i + 1) * step
            box(x - .011, x + .011, -d + .07, -.03, .802, .815, "ebony")
    box(-.28, .28, .1, .115, .79, .82, "ebony")


def speaker():  # 30 x 30 x 88, below the window sill
    box(-.15, .15, -.14, .15, 0, .88, "ebony", .01)
    for z, r in ((.74, .05), (.52, .1), (.26, .1)):
        cyl(0, -.14, z, .016, r, "line", 24, "Y")


def guitar():  # 40 x 30 x 110 on a stand
    box(-.2, .2, -.02, .02, 0, .03, "ebony")
    box(-.02, .02, -.15, .15, 0, .03, "ebony")
    box(-.015, .015, .05, .08, .03, .6, "ebony")
    for z, r in ((.26, .19), (.5, .145)):
        cyl(0, 0, z, .09, r, "amber", 28, "Y")
    cyl(0, 0, .4, .094, .05, "ebony", 20, "Y")
    box(-.05, .05, -.055, -.04, .2, .215, "ebony")
    box(-.026, .026, -.05, -.02, .6, 1.0, "walnut")
    box(-.042, .042, -.05, -.02, .98, 1.1, "amber", .004)


def easel():  # 70 x 60 x 165, canvas to the painter
    for x in (-.28, .24):
        box(x, x + .04, 0, .04, 0, 1.55, "oak", .003)
    for x in (-.28, .24):
        box(x, x + .04, -.3, .3, 0, .04, "oak", .003)
    box(-.02, .02, .24, .28, 0, 1.65, "oak", .003)
    box(-.28, .28, .24, .28, 0, .04, "oak")
    box(-.02, .02, .0, .28, 1.5, 1.54, "oak")
    box(-.35, .35, -.08, .02, .72, .76, "oak", .003)
    box(-.31, .31, -.04, -.01, .76, 1.6, "canvas", .003)
    for a, b, c, e, m in ((-.24, .24, .84, 1.05, "moss"), (-.24, .02, 1.05, 1.3, "rust"), (.02, .24, 1.05, 1.2, "ochre"), (-.1, .24, 1.3, 1.42, "sage")):
        box(a, b, -.043, -.039, c, e, m)


def buffer_tank():  # 60 x 60 x 170
    for x, y in ((-.18, -.18), (.18, -.18), (0, .22)):
        cyl(x, y, 0, .08, .025, "black", 10)
    cyl(0, 0, .08, 1.6, .29, "white", 40, bevel=.03)
    cyl(0, 0, 1.6, 1.64, .1, "steel", 20)
    for x in (-.07, .07):
        cyl(x, .0, 1.6, 1.7, .016, "bread", 12)
    cyl(0, -.285, 1.15, .02, .05, "black", 20, "Y")
    box(-.05, .05, -.3, -.28, .3, .36, "steel", .004)


def battery():  # 60 x 25 x 100, on the floor
    box(-.29, .29, -.1, .125, 0, .05, "black")
    box(-.3, .3, -.125, .125, .05, 1.0, "white", .012)
    box(-.3, .3, -.1255, .0, .52, .524, "line")
    box(-.05, .05, -.1265, -.12, .9, .91, "sage")


def panel():  # 60 x 15 x 70, on the wall
    box(-.3, .3, -.065, .075, 0, .7, "white", .006)
    box(-.27, .27, -.075, -.06, .03, .67, "white", .004)
    box(-.2, .2, -.0755, -.07, .36, .56, "line")
    for i in range(8):
        box(-.18 + .046 * i, -.145 + .046 * i, -.079, -.07, .42, .5, "white")
    box(.22, .24, -.0755, -.07, .3, .4, "black")


def lerp(x, pts):
    for (a, p), (b, q) in zip(pts, pts[1:]):
        if x <= b:
            return p + (q - p) * max(0, x - a) / (b - a)
    return pts[-1][1]


def smooth(x, pts, r=.1):
    return sum(lerp(max(pts[0][0], x + r * k / 4), pts) * (5 - abs(k)) for k in range(-4, 5)) / 25


def car():  # our own plain hatchback, 180 wide x 440 long x 150 high, nose to -Y (front)
    Wd = [(0, .6), (.05, .7), (.15, .79), (.32, .86), (.6, .89), (1.2, .9), (3.3, .9), (3.9, .875), (4.2, .83), (4.35, .76), (4.4, .66)]
    Belt = [(0, .62), (.1, .7), (.5, .82), (1.1, .93), (2.4, .965), (4.15, 1.01), (4.3, 1.0), (4.4, .93)]
    Top = [(0, .66), (.1, .76), (.5, .89), (1.08, .98), (1.9, 1.4), (2.45, 1.475), (3.2, 1.455), (3.85, 1.37), (4.25, 1.06), (4.33, 1.02), (4.4, .95)]
    Bot = [(0, .27), (.25, .19), (4.1, .19), (4.4, .33)]
    Rail = [(0, .52), (.5, .74), (1.1, .78), (1.9, .6), (2.5, .575), (3.8, .565), (4.25, .66), (4.4, .56)]
    xs = sorted(set([0, .02, .08, .16, .3] + [round(.45 + .15 * i, 2) for i in range(25)] + [1.12, 1.42, 1.9, 2.36, 2.47, 3.44, 3.52, 3.98, 4.14, 4.24, 4.33, 4.4]))

    def half(x):
        w, b, z0, r = smooth(x, Wd, .06), smooth(x, Belt), smooth(x, Bot), smooth(x, Rail, .14)
        t = max(smooth(x, Top, .14), b + .02)
        r = min(r, w - .05)
        p = [(0, z0), (w * .8, z0)] + [(w * f, z0 + (b - z0) * g) for f, g in ((.96, .1), (1, .42), (.985, .82), (.935, 1))]
        e = (w * .935 - .012, b + min(.03, (t - b) * .3))
        h = t - e[1]
        p += [e, ((e[0] + r) / 2 + .03, e[1] + h * .5), (r, e[1] + h * .93), (r * .6, e[1] + h * 1.01), (0, e[1] + h * 1.025)]
        return p

    rows = [half(x) for x in xs]
    n = len(rows[0])
    verts = [v for x, h in zip(xs, rows) for v in [(y, x - 2.2, z) for y, z in h] + [(-y, x - 2.2, z) for y, z in h[-2:0:-1]]]
    ring, names = 2 * n - 2, ["paint", "carglass", "black", "lamp", "rear"]
    faces, kinds = [], []
    for i in range(len(xs) - 1):
        xm = (xs[i] + xs[i + 1]) / 2
        for j in range(ring):
            a, b = i * ring + j, i * ring + (j + 1) % ring
            faces.append((a, b, b + ring, a + ring))
            k = j if j < n - 1 else ring - 1 - j
            glass = (6 <= k <= 7 and 1.42 < xm < 3.98) or (k >= 8 and (1.12 < xm < 1.9 or 3.98 < xm < 4.24))
            post = 6 <= k <= 7 and (2.36 < xm < 2.47 or 3.44 < xm < 3.52)
            kinds.append(2 if k == 0 or post else 1 if glass else 3 if k in (3, 4) and .02 < xm < .3 else 4 if k in (3, 4) and xm > 4.24 else 0)
    faces += [tuple(range(ring - 1, -1, -1)), tuple((len(xs) - 1) * ring + j for j in range(ring))]
    kinds += [2, 0]
    me = bpy.data.meshes.new("car")
    me.from_pydata(verts, [], faces)
    for name in names:
        me.materials.append(mat(name))
    for p, k in zip(me.polygons, kinds):
        p.material_index, p.use_smooth = k, len(p.vertices) == 4
    ob = bpy.data.objects.new("car", me)
    bpy.context.collection.objects.link(ob)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    PARTS.append(ob)
    for y in (-1.36, 1.24):
        for s in (-1, 1):
            for r, x0, x1, m in ((.36, .7, .893, "black"), (.32, .7, .897, "tyre"), (.21, .7, .9, "steel"), (.05, .7, .902, "black")):
                bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=x1 - x0, location=(s * (x0 + x1) / 2, y, .32), rotation=(0, math.pi / 2, 0))
                bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
                add(bpy.context.object, m, 0)


PIECES.update({"stage-piano-135": stage_piano, "speaker-30": speaker, "guitar-40": guitar, "easel-70": easel,
               "buffer-tank-60": buffer_tank, "battery-60": battery, "electrical-panel-60": panel, "car-440": car})
