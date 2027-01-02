"""Pieces of the service rooms (serviceLayouts.ts). Run through business_pieces.py, after shop_pieces.py (colours, helpers)."""
COLOURS.update({"leather": ("#8A4B35", .5, 0, 1), "mirror": ("#B9C9CE", .1, 0, 1), "light": ("#FFF4DC", .3, 0, 1), "paper": ("#E9C9B4", .9, 0, 1),
                "tile": ("#BFD3C6", .4, 0, 1), "rubber": ("#2E2E30", .9, 0, 1), "frame": ("#D8502F", .4, 0, 1)})


def tube(a, b, r, m, seg=8):
    """A round bar between two points."""
    v = [q - p for p, q in zip(a, b)]
    n = math.sqrt(sum(c * c for c in v))
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=n, location=[(p + q) / 2 for p, q in zip(a, b)],
                                        rotation=(0, math.acos(v[2] / n), math.atan2(v[1], v[0])))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    add(bpy.context.object, m, 0)


def ring(x, y, z, r, t, m, seg=28):  # a wheel standing along X
    bpy.ops.mesh.primitive_torus_add(major_segments=seg, minor_segments=6, major_radius=r, minor_radius=t, location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    add(bpy.context.object, m, 0)


def disc(x, y, z, r, d, m, seg=40):  # flat round plate on the wall
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=d, location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    add(bpy.context.object, m, 0)


def towel_goods(w):
    def goods(i, z):
        n = int(w / .2)
        for k in range(n):
            x = -w / 2 + w / n * (k + .5)
            if i < 2:
                for j in range(3):
                    box(x - .075, x + .075, -.1, .1, z + .065 * j, z + .06 + .065 * j, ("white", "sage", "clay")[(k + i + j) % 3], .012)
            elif i < 4:
                cyl(x, -.02, z, z + .17, .032, ("teal", "white", "honey", "clay")[(k + i) % 4], 10)
                cyl(x, -.02, z + .17, z + .2, .014, "black", 8)
    return goods


def barber_station():  # 125 x 35 x 90: worktop with drawers, tools lie flat
    box(-.625, .625, -.175, .175, .8, .85, "oak", .003)
    box(-.625, -.585, -.155, .175, 0, .8, "oak")
    box(.585, .625, -.155, .175, 0, .8, "oak")
    box(-.585, .585, -.15, .175, .62, .8, "walnut")
    for x in (-.29, .29):
        box(x - .07, x + .07, -.156, -.15, .7, .715, "black")
    box(.2, .5, -.1, .08, .85, .858, "line", .002)
    for k in range(4):
        box(.23 + .065 * k, .255 + .065 * k, -.08, .06, .858, .875, ("steel", "black")[k % 2], .003)
    box(-.5, -.25, -.1, .08, .85, .9, "white", .012)


def barber_mirror():  # 90 x 5 x 90, a light on both sides
    box(-.4, .4, -.005, .025, 0, .9, "black", .004)
    box(-.37, .37, -.011, -.005, .03, .87, "mirror")
    for x in (-.45, .42):
        box(x, x + .03, -.025, .025, .05, .85, "light")


def barber_chair():  # 62 x 95 x 110
    cyl(0, .08, 0, .04, .29, "steel", 28)
    cyl(0, .08, .04, .42, .05, "steel", 14)
    box(-.24, .24, -.2, .3, .42, .55, "leather", .03)
    box(-.23, .23, .27, .38, .5, .96, "leather", .03)
    box(-.13, .13, .3, .39, .97, 1.1, "leather", .02)
    for x in (-.31, .26):
        box(x, x + .05, -.12, .3, .7, .74, "black", .01)
        box(x + .01, x + .04, .2, .24, .45, .7, "steel")
    for x in (-.15, .15):
        tube((x, -.16, .45), (x, -.4, .2), .012, "steel")
    box(-.2, .2, -.475, -.33, .17, .2, "steel", .005)


def wash_unit():  # 70 x 125 x 100: basin at the wall, reclined seat in front
    box(-.35, .35, .2, .625, 0, .78, "black", .005)
    box(-.35, .35, .15, .625, .78, .97, "white", .03)
    cyl(0, .36, .955, .974, .2, "line", 28)
    cyl(0, .36, .96, .976, .17, "tile", 28)
    cyl(0, .58, .97, 1.0, .02, "steel", 10)
    tube((0, .57, .985), (0, .42, .99), .012, "steel")
    box(-.28, .28, -.35, .2, .3, .46, "leather", .03)
    first = len(PARTS)
    box(-.27, .27, .05, .16, .42, .85, "leather", .03)
    PARTS[first].rotation_euler = (-.3, 0, 0)
    box(-.24, .24, -.3, .15, 0, .3, "black")
    box(-.26, .26, -.625, -.36, .26, .38, "leather", .03)
    for x in (-.35, .29):
        box(x, x + .06, -.3, .1, .56, .61, "leather", .01)
        box(x + .015, x + .045, -.2, -.15, .3, .56, "steel")


def waiting_sofa():  # 140 x 75 x 78
    for x in (-.6, .55):
        for y in (-.3, .28):
            box(x, x + .05, y, y + .05, 0, .14, "black")
    box(-.7, .7, -.375, .375, .14, .3, "sage", .02)
    box(-.7, .7, .2, .375, .3, .78, "sage", .03)
    for x in (-.7, .57):
        box(x, x + .13, -.375, .2, .3, .58, "sage", .03)
    for x in (-.57, .002):
        box(x, x + .566, -.365, .2, .3, .44, "sage", .03)
    box(-.5, -.16, .06, .2, .44, .72, "clay", .04)


def massage_table():  # 70 x 190 x 70, head end at the back
    for x in (-.3, .25):
        for y in (-.72, .67):
            box(x, x + .05, y, y + .05, 0, .56, "oak")
    box(-.28, .28, -.7, .7, .2, .225, "oak", .003)
    box(-.33, .33, -.9, .68, .56, .6, "oak")
    box(-.35, .35, -.95, .7, .6, .7, "white", .03)
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8, major_radius=.105, minor_radius=.045, location=(0, .8, .65))
    add(bpy.context.object, "white", 0)
    box(-.352, .352, -.93, -.35, .6, .712, "clay", .02)
    cyl(0, .55, .715, .75, .07, "sage", 14, bevel=.02)
    box(-.05, .05, .68, .72, .6, .64, "steel")


def yoga_shelf():  # 125 x 35 x 80: rolled mats below, blocks and plants on top
    for x in (-.625, -.015, .595):
        box(x, x + .03, -.175, .175, 0, .77, "oak", .003)
    for z in (.06, .4):
        box(-.6, .6, -.175, .175, z, z + .025, "oak")
    box(-.625, .625, -.175, .175, .77, .8, "oak", .003)
    for i, x in enumerate((-.52, -.39, -.26, -.13, .09, .22, .35, .48)):
        cyl(x, 0, .145, .33, .055, ("teal", "clay", "sage", "honey")[i % 4], 14, axis="Y")
    for i, x in enumerate((-.48, -.3, -.12)):
        box(x - .07, x + .07, -.1, .1, .425, .5, ("sage", "bread", "teal")[i], .008)
        box(x - .07, x + .07, -.1, .1, .5, .575, ("bread", "teal", "sage")[i], .008)
    for x in (.16, .42):
        box(x - .1, x + .1, -.13, .13, .425, .56, "white", .02)


def potted_plants():  # 75 x 28 x 32
    for i, x in enumerate((-.25, 0, .25)):
        cyl(x, 0, 0, .12, (.07, .055, .065)[i], ("terra", "white", "teal")[i], 16)
        for a in range(6):
            leaves(x + .07 * math.cos(a), .06 * math.sin(a), .17 + .03 * (a % 3), .055, "green" if a % 2 else "sage")


def yoga_mat(c):  # 60 x 175, flat
    box(-.3, .3, -.875, .875, 0, .008, c, .003)
    box(-.27, .27, -.84, -.83, .008, .01, "white")


def round_mirror():  # 90 across
    disc(0, 0, .45, .45, .04, "oak", 48)
    disc(0, -.018, .45, .42, .01, "mirror", 48)


def paper_backdrop():  # 175 x 25 x 220: roll on two stands, paper to the floor
    for x in (-.86, .83):
        box(x, x + .03, .0, .03, 0, 2.16, "black")
        box(x, x + .03, -.125, .125, 0, .025, "black")
    tube((-.875, .015, 2.15), (.875, .015, 2.15), .045, "paper", 14)
    box(-.82, .82, -.03, -.024, 0, 2.15, "paper")


def paper_sweep():
    box(-.82, .82, -.6, .6, 0, .006, "paper")


def studio_light():  # 55 x 55 x 200, soft box turned to the front
    for a in range(3):
        t = a * 2.094 + math.pi / 2
        tube((0, 0, .5), (.26 * math.cos(t), .24 * math.sin(t), .015), .01, "black")
    cyl(0, 0, .3, 1.68, .012, "black", 10)
    first = len(PARTS)
    box(-.26, .26, -.1, .1, 1.5, 1.94, "black", .01)
    box(-.245, .245, -.106, -.1, 1.515, 1.925, "light")
    for ob in PARTS[first:]:
        ob.rotation_euler = (.25, 0, 0)


def camera_tripod():  # 60 x 60 x 150, lens to the front
    for a in range(3):
        t = a * 2.094 + math.pi / 2
        tube((0, 0, 1.2), (.3 * math.cos(t), .28 * math.sin(t), .012), .012, "black")
    cyl(0, 0, .9, 1.34, .014, "line", 10)
    box(-.075, .075, -.04, .04, 1.34, 1.45, "black", .008)
    box(-.03, .03, -.03, .03, 1.45, 1.49, "black", .006)
    cyl(0, -.09, 1.395, .11, .035, "line", 16, axis="Y")


def podcast_table():  # 90 x 90 x 115: two microphones on arms, headphones, mixer
    cyl(0, 0, 0, .03, .28, "black", 28)
    cyl(0, 0, .03, .7, .035, "black", 14)
    cyl(0, 0, .7, .74, .45, "oak", 44, bevel=.004)
    for s in (-1, 1):
        cyl(s * .1, .3, .74, .76, .05, "black", 14)
        tube((s * .1, .3, .75), (s * .12, .26, 1.08), .008, "black")
        tube((s * .12, .26, 1.08), (s * .25, .03, 1.03), .008, "black")
        tube((s * .25, .03, 1.03), (s * .32, 0, .99), .03, "rubber", 12)
        ring(s * .25, -.25, .775, .07, .012, "black", 18)
    box(-.11, .11, -.08, .1, .74, .78, "line", .005)
    for k in range(6):
        cyl(-.08 + .032 * k, .03, .78, .795, .009, ("red", "white", "honey")[k % 3], 8)
    cyl(.0, -.3, .74, .83, .035, "teal", 14)


def acoustic_panels():  # 125 x 5 x 120, twelve soft squares
    step = 1.25 / 4
    for i in range(4):
        for k in range(4):
            x = -.625 + step * i
            box(x + .005, x + step - .005, -.025 if (i + k) % 2 else -.01, .025, .3 * k + .005, .3 * k + .295, ("clay", "sage", "bread")[(i + 2 * k) % 3], .012)


def pet_bath():  # 120 x 70 x 125: raised bath, tiles and hand shower at the wall
    box(-.6, .6, -.33, .35, 0, .5, "oak", .004)
    box(-.6, .6, -.35, .31, .5, .9, "white", .03)
    box(-.54, .54, -.29, .25, .895, .903, "tile", .03)
    box(-.5, .5, -.25, .21, .9, .906, "line", .03)
    box(-.6, .6, .32, .35, .9, 1.25, "tile")
    for k in range(3):
        box(-.6, .6, .318, .321, .99 + .09 * k, .994 + .09 * k, "white")
    cyl(.3, .28, 1.0, 1.05, .03, "steel", 12)
    tube((.3, .29, 1.03), (.3, .12, 1.02), .012, "steel")
    tube((-.1, .3, .95), (-.1, .24, 1.2), .012, "steel")
    cyl(-.1, .22, 1.18, 1.21, .04, "steel", 14)


def pet_step():  # 50 x 40 x 45, two steps
    box(-.25, .25, -.2, .2, 0, .22, "oak", .004)
    box(-.25, .25, .0, .2, .22, .45, "oak", .004)
    box(-.22, .22, -.18, -.02, .22, .226, "rubber")
    box(-.22, .22, .02, .18, .45, .456, "rubber")


def grooming_table():  # 100 x 60 x 145, arm with a loop
    for y in (-.24, .21):
        tube((-.42, y, .02), (.36, y, .8), .014, "steel")
        tube((.42, y, .02), (-.36, y, .8), .014, "steel")
    for x in (-.42, .42):
        tube((x, -.27, .02), (x, .27, .02), .016, "black")
    box(-.5, .5, -.3, .3, .8, .84, "black", .01)
    box(-.49, .49, -.29, .29, .84, .852, "teal", .004)
    tube((.44, .26, .8), (.44, .26, 1.43), .012, "steel")
    tube((.44, .26, 1.43), (.05, .1, 1.43), .012, "steel")
    tube((.05, .1, 1.43), (.05, .1, 1.2), .005, "red")


def parts(i, z):
    if i == 4:
        for k in range(3):  # helmets
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.1, location=(-.4 + .4 * k, 0, z - .005))
            add(bpy.context.object, ("red", "teal", "honey")[k], 0)
        return
    for k in range(5):
        x = -.48 + .24 * k
        if i in (1, 3) and k % 2 == 0:
            ring(x, 0, z + .115, .09, .022, "rubber", 18)
        else:
            box(x - .095, x + .095, -.11, .11, z, z + .14 + .04 * ((i + k) % 3), ("bread", "teal", "walnut", "sage")[(i + k) % 4], .004)


def parts_shelf():  # 125 x 30 x 172, helmets on the top board
    shelf(.625, .15, (.1, .48, .86, 1.24, 1.62), parts, 1.66)


def bike_workbench():  # 220 x 60 x 90, drawers right, vice left
    for x in (-1.08, .1):
        for y in (-.27, .21):
            box(x, x + .06, y, y + .06, 0, .84, "black")
    box(-1.05, .1, -.24, .25, .2, .225, "oak")
    box(.16, 1.08, -.27, .28, .06, .84, "teal", .004)
    for c in range(2):
        for r in range(3):
            x, z = .18 + .45 * c, .08 + .25 * r
            box(x, x + .43, -.278, -.27, z, z + .24, "teal", .003)
            box(x + .13, x + .3, -.29, -.278, z + .19, z + .205, "steel")
    box(-1.1, 1.1, -.3, .3, .84, .9, "oak", .004)
    box(-.95, -.78, -.28, -.1, .9, .97, "line", .006)
    box(-.93, -.8, -.3, -.26, .93, 1.03, "line", .004)
    box(-.5, -.1, -.05, .15, .9, .99, "red", .01)
    for k in range(3):
        cyl(.3 + .12 * k, .1, .9, 1.04, .035, ("honey", "white", "clay")[k], 12)
    for i, x in enumerate((-.85, -.55, -.25)):
        box(x - .11, x + .11, -.15, .15, .225, .42, ("bread", "walnut", "bread")[i], .004)


def tool_board():  # 220 x 4 x 80: spanners, drivers, pliers and chain rings
    box(-1.1, 1.1, .0, .02, 0, .8, "white", .003)
    for k in range(9):
        x, n = -1.0 + .08 * k, .2 + .018 * k
        box(x - .008, x + .008, -.012, 0, .7 - n, .7, "steel")
        for z in (.7, .7 - n):
            disc(x, -.006, z, .018, .012, "steel", 10)
    for k in range(6):
        x = -.15 + .08 * k
        box(x - .012, x + .012, -.018, 0, .58, .7, ("red", "honey", "black")[k % 3], .003)
        tube((x, -.008, .58), (x, -.008, .44), .004, "steel")
    for k in range(4):
        x = .48 + .15 * k
        tube((x - .035, -.008, .42), (x + .008, -.008, .6), .01, "red")
        tube((x + .035, -.008, .42), (x - .008, -.008, .6), .01, "red")
        tube((x, -.008, .6), (x, -.008, .69), .012, "steel")
    for k in range(4):
        ring(-.9 + .24 * k, -.006, .2, .065 + .01 * k, .007, "line", 22)
    box(.2, 1.0, -.02, 0, .12, .14, "oak")
    for k in range(5):
        cyl(.28 + .16 * k, -.01, .14, .25, .01, ("teal", "clay")[k % 2], 8)


def air_compressor():  # 30 x 55 x 65
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.13, depth=.48, location=(0, 0, .22), rotation=(math.pi / 2, 0, 0))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    add(bpy.context.object, "red", .02)
    for y in (-.17, .17):
        box(-.1, .1, y - .02, y + .02, 0, .1, "black")
    box(-.09, .09, -.05, .18, .34, .52, "black", .01)
    cyl(0, -.14, .34, .47, .05, "steel", 12)
    for x in (-.1, .1):
        tube((x, .2, .3), (x, .25, .64), .01, "black")
    tube((-.1, .25, .64), (.1, .25, .64), .012, "black")
    box(-.15, .15, -.275, -.27, .2, .22, "steel")
    box(-.15, .15, .27, .275, .2, .22, "steel")


def repair_stand():  # 170 x 60 x 165: a bicycle held by the seat post
    cyl(0, .12, 0, .025, .18, "black", 28)
    cyl(0, .12, .025, 1.49, .02, "black", 12)
    box(-.06, .06, -.03, .14, 1.2, 1.28, "red", .01)
    lift = .31
    hub_r, hub_f, zc = (-.52, 0, .33 + lift), (.52, 0, .33 + lift), .33 + lift
    for x in (-.52, .52):
        ring(x, 0, zc, .315, .016, "rubber", 36)
        ring(x, 0, zc, .295, .008, "steel", 36)
        disc(x, 0, zc, .025, .07, "steel", 12)
        for a in range(9):
            t = a * math.pi / 9
            tube((x - .29 * math.cos(t), 0, zc - .29 * math.sin(t)), (x + .29 * math.cos(t), 0, zc + .29 * math.sin(t)), .0025, "steel", 4)
    bb, seat, head = (-.1, 0, .28 + lift), (-.22, 0, .84 + lift), (.36, 0, .86 + lift)
    low = (.4, 0, .74 + lift)
    for a, b, r in ((bb, seat, .016), (seat, head, .016), (bb, low, .019), (head, low, .019), (low, hub_f, .012)):
        tube(a, b, r, "frame")
    for y in (-.03, .03):
        tube((hub_r[0], y, zc), (bb[0], y, bb[2]), .009, "frame")
        tube((hub_r[0], y, zc), (seat[0], y * .4, seat[2]), .008, "frame")
    tube(seat, (-.25, 0, .97 + lift), .012, "steel")
    box(-.39, -.13, -.07, .07, .97 + lift, 1.01 + lift, "walnut", .015)
    tube(head, (.345, 0, .97 + lift), .012, "steel")
    tube((.345, -.28, .98 + lift), (.345, .28, .98 + lift), .011, "black")
    disc(bb[0], -.05, bb[2], .09, .008, "line", 24)
    tube((bb[0], -.06, bb[2]), (bb[0] + .15, -.06, bb[2] - .08), .009, "steel")
    tube((bb[0], .06, bb[2]), (bb[0] - .15, .06, bb[2] + .08), .009, "steel")


PIECES.update({
    "barber-station-125": barber_station, "barber-mirror-90": barber_mirror, "barber-chair-62": barber_chair, "wash-unit-70": wash_unit, "waiting-sofa-140": waiting_sofa,
    "towel-shelf-90": lambda: shelf(.45, .175, BOARDS, towel_goods(.84)), "towel-shelf-125": lambda: shelf(.625, .175, BOARDS, towel_goods(1.19)),
    "massage-table-70": massage_table, "yoga-shelf-125": yoga_shelf, "potted-plants-75": potted_plants, "low-towel-shelf-90": lambda: shelf(.45, .175, (.1, .48, .875), lambda i, z: i < 2 and towel_goods(.84)(i, z), .9), "studio-mat-175": lambda: yoga_mat("teal"), "round-mirror-90": round_mirror,
    "paper-backdrop-175": paper_backdrop, "paper-sweep-175": paper_sweep, "studio-light-55": studio_light, "camera-tripod-60": camera_tripod,
    "podcast-table-90": podcast_table, "acoustic-panels-125": acoustic_panels,
    "pet-bath-120": pet_bath, "pet-step-50": pet_step, "grooming-table-100": grooming_table,
    "parts-shelf-125": parts_shelf, "bike-workbench-220": bike_workbench, "tool-board-220": tool_board, "air-compressor-30": air_compressor, "repair-stand-170": repair_stand,
})
