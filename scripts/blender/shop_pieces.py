"""Pieces of the small shops (shopLayouts.ts). Run through business_pieces.py, after firm_pieces.py (colours)."""
COLOURS.update({"teal": ("#3F7F86", .6, 0, 1), "clay": ("#C4744A", .8, 0, 1), "terra": ("#B5603C", .8, 0, 1), "green": ("#5E8A4A", .8, 0, 1),
                "red": ("#C23B30", .5, 0, 1), "card": ("#9FC3C9", .7, 0, 1)})


def shelf(w2, d2, boards, goods, top=1.8):
    for x in (-w2, w2 - .03):
        box(x, x + .03, -d2, d2, 0, top, "oak", .003)
    for i, z in enumerate(boards):
        box(-w2 + .03, w2 - .03, -d2, d2, z, z + .025, "oak", .002)
        goods(i, z + .025)
    box(-w2 + .03, w2 - .03, d2 - .01, d2, boards[0], top - .04, "oak")


BOARDS = (.1, .51, .92, 1.33, 1.74)


def vase(x, y, z, h, r, m):
    cyl(x, y, z, z + h * .62, r, m, 12, bevel=r * .3)
    cyl(x, y, z + h * .6, z + h, r * .5, m, 10)


def ceramics(i, z):
    if i == 4:
        return
    for k in range(5):
        x, c = -.48 + .24 * k, ("white", "teal", "clay", "sage", "card")[(k * 2 + i) % 5]
        if (i + k) % 3:
            vase(x, 0, z, .2 + .03 * (k % 3), .055, c)
        else:
            cyl(x, 0, z, z + .07, .08, c, 14, bevel=.02)


def leaves(x, y, z, r, m="green"):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x, y, z))
    add(bpy.context.object, m, 0)


def plants(i, z):
    if i == 4:
        return
    for k in range(5):
        x = -.48 + .24 * k
        cyl(x, 0, z, z + .11, .06, ("terra", "white", "teal")[(i + k) % 3], 12)
        if (i + k) % 4 != 3:
            leaves(x, 0, z + .18, .085, "green" if k % 2 else "sage")


def souvenirs(i, z):
    if i == 4:
        return
    for k in range(6):
        x, c = -.5 + .2 * k, ("red", "white", "teal", "honey", "clay")[(i * 2 + k) % 5]
        if i == 3:  # small houses
            box(x - .05, x + .05, -.05, .05, z, z + .1, c)
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.085, radius2=0, depth=.07, location=(x, 0, z + .135), rotation=(0, 0, math.pi / 4))
            add(bpy.context.object, "terra", 0)
        elif i == 2:
            cyl(x, 0, z, z + .1, .042, c, 12)
        elif i == 1:  # glass globes
            cyl(x, 0, z, z + .03, .05, "walnut", 12)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=.055, location=(x, 0, z + .08))
            add(bpy.context.object, "card", 0)
        elif k % 2 == 0:
            box(x - .08, x + .12, -.1, .08, z, z + .22, "bread", .004)


def jars(i, z):
    if i == 4:
        return
    for k in range(8):
        x = -.49 + .14 * k
        for y in ((-.07, .05) if k % 2 else (-.01,)):
            cyl(x, y, z, z + .12, .045, ("jam", "honey", "choco", "sage")[(k // 2 + i) % 4], 8)
            cyl(x, y, z + .12, z + .135, .047, "white", 8)


def print_rows(w2, d2, rows, n, top):  # covers facing the room, leaning back a little
    for x in (-w2, w2 - .03):
        box(x, x + .03, -d2, d2, 0, top, "oak", .003)
    box(-w2 + .03, w2 - .03, d2 - .012, d2, .1, top, "oak")
    box(-w2 + .03, w2 - .03, -d2, d2, 0, .1, "oak")
    step = (2 * w2 - .1) / n
    for i in range(rows):
        z = .2 + (top - .3) / rows * i
        box(-w2 + .03, w2 - .03, -d2 + .02, d2 - .012, z, z + .018, "oak")
        box(-w2 + .03, w2 - .03, -d2 + .02, -d2 + .028, z, z + .05, "oak")
        for k in range(n):
            x = -w2 + .05 + step * (k + .5)
            box(x - step * .4, x + step * .4, -.02, 0, z + .02, z + .26, ("teal", "white", "clay", "card", "honey", "sage", "red")[(k * 3 + i * 2) % 7])
            box(x - step * .28, x + step * .28, -.023, -.02, z + .17, z + .215, "white" if (k * 3 + i * 2) % 7 != 1 else "teal")


def slatted(w, d, z0, z1, y, m):
    n = int(w / .06)
    for i in range(n):
        x = -w / 2 + w / n * (i + .5)
        box(x - .02, x + .02, y - .012, y, z0, z1, m)


def till_counter():  # 120 x 50 x 90: low screen and card reader on top, slats to the customers
    box(-.6, .6, -.235, .25, .04, .86, "teal")
    slatted(1.2, .5, .05, .85, -.235, "teal")
    box(-.58, .58, -.21, .25, 0, .04, "black")
    box(-.6, .6, -.25, .25, .86, .9, "oak", .003)


def till_goods():
    till_counter()
    box(.1, .36, .0, .02, .95, 1.12, "black", .004)
    box(.2, .26, .0, .05, .9, .98, "black")
    box(.13, .33, -.02, .1, .9, .91, "black")
    box(-.06, .02, -.14, -.01, .9, .925, "line", .005)
    box(-.5, -.26, -.14, .06, .9, .925, "sage", .002)
    box(-.48, -.28, -.12, .05, .925, .95, "bread", .002)


def information_counter():  # 120 x 50 x 90: screen for the adviser, leaflets for the visitors
    box(-.6, .6, -.235, .2, .04, .86, "sage")
    slatted(1.2, .5, .05, .85, -.235, "sage")
    box(-.58, .58, -.21, .2, 0, .04, "black")
    box(-.6, .6, -.25, .25, .86, .9, "oak", .003)
    box(.02, .5, -.03, -.005, .97, 1.25, "black", .004)
    box(.032, .488, -.005, -.002, .982, 1.238, "screen")
    box(.24, .28, -.04, -.01, .9, 1.05, "black")
    box(.16, .36, -.08, .06, .9, .912, "black")
    box(.08, .44, .1, .22, .9, .914, "line", .003)
    for i, c in enumerate(("teal", "honey", "red")):
        box(-.5 + .13 * i, -.4 + .13 * i, -.2, -.02, .9, .915 + .006 * i, c)


def plinths():  # 90 x 40, two heights
    box(-.45, -.02, -.2, .2, 0, .85, "white", .004)
    box(.02, .45, -.2, .2, 0, .55, "white", .004)
    vase(-.235, 0, .85, .32, .09, "clay")
    cyl(.235, 0, .55, .62, .13, "card", 20, bevel=.03)


def window_bench():  # 90 x 40 x 45
    box(-.43, .43, -.17, .2, 0, .41, "black")
    box(-.45, .45, -.2, .2, .41, .45, "oak", .004)
    vase(-.25, .02, .45, .24, .06, "teal")
    vase(0, .02, .45, .16, .05, "white")
    cyl(.25, .02, .45, .51, .09, "clay", 16, bevel=.02)


def waiting_bench():  # 150 x 40 x 45, cushion
    box(-.72, .72, -.16, .2, 0, .36, "black")
    box(-.75, .75, -.2, .2, .36, .4, "oak", .004)
    box(-.74, .74, -.19, .19, .4, .45, "clay", .015)


def flower_stand():  # 140 x 45 x 90, three steps with zinc buckets
    for i, (y, h) in enumerate(((-.15, .12), (0, .36), (.15, .6))):
        for x in (-.68, .64):
            box(x, x + .04, y - .06, y + .06, 0, h - .03, "oak")
        box(-.7, .7, y - .075, y + .075, h - .03, h, "oak", .003)
        for k in range(5):
            x = -.56 + .28 * k
            cyl(x, y, h, h + .16, .065, "steel", 12)
            c = ("red", "white", "lilac", "honey", "pink")[(k * 2 + i) % 5]
            cyl(x, y, h + .15, h + .24, .075, "green", 8)
            for a in range(3):
                leaves(x + .05 * math.cos(a * 2.09 + i), y + .045 * math.sin(a * 2.09 + i), h + .255 + .012 * (a % 2), .038, c)


def bouquet_bench():  # 80 x 50 x 90, work top, paper roll and ribbons
    box(-.38, .38, -.22, .22, .04, .86, "sage")
    slatted(.76, .5, .05, .85, -.22, "sage")
    box(-.4, .4, -.25, .25, .86, .9, "oak", .003)
    bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=.035, depth=.44, location=(-.08, .19, .937), rotation=(0, math.pi / 2, 0))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    add(bpy.context.object, "bread", 0)
    box(-.34, .0, -.14, .12, .9, .902, "bread")
    for k in range(7):
        leaves(-.17 + .05 * math.cos(k), -.02 + .05 * math.sin(k * 1.9), .95, .04, ("pink", "white", "red", "green")[k % 4])
    for k in range(3):
        cyl(.13 + .09 * k, .02, .9, .94, .035, ("red", "honey", "teal")[k], 14)


def postcard_stand():  # 42 x 42 x 140, turning rack
    cyl(0, 0, 0, .025, .2, "black", 24)
    cyl(0, 0, .025, 1.4, .015, "black", 10)
    for i in range(6):
        z = .3 + .18 * i
        for a in range(4):
            c, s = (1, 0, -1, 0)[a], (0, 1, 0, -1)[a]
            for t in (-.065, .065):
                x, y = .145 * c - t * s, .145 * s + t * c
                e = (.006, .052) if c else (.052, .006)
                box(x - e[0], x + e[0], y - e[1], y + e[1], z, z + .14, ("card", "teal", "honey", "clay", "sage")[(i * 2 + a + (t > 0) * 3) % 5])
        box(-.15, .15, -.15, .15, z - .008, z, "black")


def dairy_cooler():  # 65 x 65 x 195, glass door
    for x in (-.325, .285):
        box(x, x + .04, -.29, .325, .1, 1.95, "black")
    box(-.325, .325, -.325, .325, 0, .12, "black", .004)
    box(-.325, .325, -.325, .325, 1.8, 1.95, "black", .004)
    box(-.285, .285, .29, .325, .12, 1.8, "white")
    for i in range(5):
        z = .14 + .33 * i
        box(-.285, .285, -.25, .29, z, z + .012, "steel")
        for k in range(4):
            x = -.21 + .14 * k
            if i in (1, 3):
                cyl(x, -.15, z + .012, z + .2, .04, "white", 10)
                cyl(x, -.15, z + .2, z + .22, .025, "teal", 8)
            elif i == 2:
                cyl(x, -.13, z + .012, z + .08, .06, "honey", 12)
            else:
                box(x - .055, x + .055, -.22, -.06, z + .012, z + .08, "bread")
    box(-.285, .285, -.32, -.31, .12, 1.8, "glass")
    for x in (-.325, .285):
        box(x, x + .04, -.325, -.29, .12, 1.8, "black")
    box(.255, .275, -.325, -.32, .8, 1.2, "steel")


def weighing_table():  # 120 x 60 x 90, scales and paper bags
    for x in (-.58, .53):
        for y in (-.28, .23):
            box(x, x + .05, y, y + .05, 0, .86, "oak")
    box(-.58, .58, -.27, .27, .25, .275, "oak", .003)
    box(-.6, .6, -.3, .3, .86, .9, "oak", .004)
    box(-.15, .15, -.12, .14, .9, .96, "white", .008)
    box(-.17, .17, -.14, .14, .965, .975, "steel", .003)
    box(-.1, .1, .15, .165, .96, 1.1, "black", .004)
    for k in range(3):
        box(.28 + .09 * k, .36 + .09 * k, -.05, .1, .9, 1.1 - .03 * k, "bread", .003)
    box(-.48, -.28, -.1, .1, .9, 1.0, "walnut", .004)
    for k in range(3):
        box(-.45, -.1, -.2 + .15 * k, -.09 + .15 * k, .275, .37, "walnut", .004)


def produce_crates():  # 125 x 80 x 115, two tiers of two tilted crates
    for x in (-.625, .585):
        box(x, x + .04, .34, .38, 0, 1.15, "oak")
        box(x, x + .04, -.36, -.32, 0, .5, "oak")
        box(x, x + .04, -.36, .38, .4, .44, "oak")
    box(-.585, .585, .35, .37, 1.05, 1.12, "oak")
    for t, (yc, z) in enumerate(((-.17, .48), (.2, .86))):
        for s in (-1, 1):
            xc, first = s * .3, len(PARTS)
            box(xc - .28, xc + .28, yc - .18, yc + .18, z, z + .015, "walnut")
            for y in (yc - .18, yc + .165):
                box(xc - .28, xc + .28, y, y + .015, z, z + .13, "walnut")
            for x in (xc - .28, xc + .265):
                box(x, x + .015, yc - .18, yc + .18, z, z + .13, "walnut")
            c = ("red", "honey", "green", "terra")[t * 2 + (s > 0)]
            box(xc - .26, xc + .26, yc - .16, yc + .16, z + .015, z + .09, c)
            for k in range(15):
                leaves(xc - .2 + .1 * (k % 5), yc - .1 + .1 * (k // 5), z + .1, .05, c)
            for ob in PARTS[first:]:  # tilt to the customer about the crate's middle
                p = ob.location.copy()
                a, dy, dz = .3, p.y - yc, p.z - z
                ob.location = (p.x, yc + dy * math.cos(a) - dz * math.sin(a), z + dy * math.sin(a) + dz * math.cos(a))
                ob.rotation_euler = (a, 0, 0)


PIECES.update({
    "ceramics-shelf-125": lambda: shelf(.625, .1, BOARDS, ceramics), "plant-shelf-125": lambda: shelf(.625, .15, BOARDS, plants),
    "souvenir-shelf-125": lambda: shelf(.625, .1, BOARDS, souvenirs), "jar-shelf-125": lambda: shelf(.625, .15, BOARDS, jars),
    "magazine-wall-200": lambda: print_rows(1, .1, 5, 9, 1.9), "leaflet-wall-125": lambda: print_rows(.625, .1, 5, 8, 1.9),
    "till-counter-120": till_goods, "information-counter-120": information_counter, "display-plinths-90": plinths,
    "window-bench-90": window_bench, "waiting-bench-150": waiting_bench, "flower-stand-140": flower_stand, "bouquet-bench-80": bouquet_bench,
    "postcard-stand-42": postcard_stand, "dairy-cooler-65": dairy_cooler, "weighing-table-120": weighing_table, "produce-crates-125": produce_crates,
})
