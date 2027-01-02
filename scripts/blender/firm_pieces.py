"""Pieces of the firm and kiosk templates of 2 Jan 2027 (firmLayouts.ts, businessLayouts.ts). Run through business_pieces.py."""
COLOURS.update({
    "mint": ("#BFE0D0", .5, 0, 1), "pink": ("#E8A0A8", .7, 0, 1), "lilac": ("#B9A0CF", .7, 0, 1), "lemon": ("#F0D964", .35, 0, 1),
    "copper": ("#B87348", .35, 0, 1), "bottle": ("#2F5E50", .25, 0, 1), "amber": ("#8A4A1E", .25, 0, 1), "orange": ("#E8782E", .6, 0, 1),
    "screen": ("#3C5566", .3, 0, 1),
})


def gelato_display():  # 100 x 50 x 35 on the worktop: twelve tubs, glass to the customers, open to the staff
    w, d = .5, .25
    box(-w, w, -d, d, 0, .09, "steel", .004)
    flavours = ("white", "pink", "choco", "sage", "honey", "lilac", "jam", "bread", "mint", "white", "choco", "pink")
    for i, c in enumerate(flavours):
        x, y = -.405 + .162 * (i % 6), (-.1, .1)[i // 6]
        box(x - .072, x + .072, y - .09, y + .09, .09, .115, "steel")
        box(x - .064, x + .064, y - .08, y + .08, .1, .145, c, .02)
    box(-w, w, d - .008, d, .09, .33, "glass")
    for x in (-w, w - .008):
        box(x, x + .008, -d + .03, d - .008, .09, .33, "glass")
    box(-w, w, -d + .12, d, .33, .35, "steel", .003)


def lemonade_jars():  # 55 x 30 x 45, two jars with a tap on wooden blocks
    for x, c in ((-.14, "lemon"), (.14, "pink")):
        box(x - .11, x + .11, -.1, .12, 0, .1, "oak", .004)
        cyl(x, .01, .105, .36, .088, c, 24)
        cyl(x, .01, .1, .41, .098, "glass", 24)
        cyl(x, .01, .41, .45, .1, "steel", 24, bevel=.01)
        cyl(x, -.11, .14, .06, .012, "steel", 10, "Y")


def cone_goods(i, z):
    for k in range(6):
        x = -.34 + .136 * k
        if i in (0, 1):
            if k % 2 == 0:
                box(x - .07, x + .17, -.12, .1, z, z + .2 + .05 * (k % 4 == 0), "bread" if i else "walnut", .004)
        elif i == 2:
            for y in (-.06, .06):
                cyl(x, y, z, z + .13, .035, ("white", "mint", "pink")[k % 3], 10)
        elif i == 3:
            bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=.004, radius2=.04, depth=.15, location=(x, -.03, z + .095))
            add(bpy.context.object, "bread", 0)
            cyl(x, -.03, z, z + .035, .03, "steel", 10)
        else:
            cyl(x, 0, z, z + .1, .05, ("jam", "honey", "choco")[k % 3], 10)


def cone_shelf():  # 90 x 30 x 180
    w, d = .45, .15
    for x in (-w, w - .03):
        box(x, x + .03, -d, d, 0, 1.8, "oak", .003)
    for i in range(5):
        z = .1 + .39 * i
        box(-w + .03, w - .03, -d, d, z, z + .025, "oak", .002)
        cone_goods(i, z + .025)
    box(-w + .03, w - .03, d - .01, d, .1, 1.8, "oak")


def beer_tap():  # 40 x 20 x 45, three handles; the handles point to the staff
    cyl(0, .02, 0, .02, .07, "copper", 24)
    cyl(0, .02, .02, .3, .03, "copper", 20)
    box(-.2, .2, -.015, .055, .26, .32, "copper", .02)
    for i, x in enumerate((-.14, 0, .14)):
        cyl(x, -.05, .285, .08, .012, "steel", 10, "Y")
        cyl(x, -.085, .22, .29, .01, "steel", 10)
        box(x - .016, x + .016, -.06, -.035, .31, .45, ("white", "black", "jam")[i], .006)


def bottles():  # 120 x 20 x 80, two boards on the wall
    for z in (0, .42):
        box(-.6, .6, -.1, .1, z, z + .03, "oak", .002)
        for x in (-.5, .5):
            box(x - .01, x + .01, .08, .1, z - 0, z + .2, "black")
        for k in range(11):
            x, c = -.53 + .106 * k, ("bottle", "amber", "lemon", "jam", "sage")[(k // 2 + (z > 0)) % 5]
            cyl(x, 0, z + .03, z + .22, .034, c, 12, bevel=.008)
            cyl(x, 0, z + .22, z + .32, .013, c, 10)


def kegs():  # 75 x 50 x 60, six slim kegs on the floor
    for i in range(6):
        x, y = -.25 + .25 * (i % 3), (-.125, .125)[i // 3]
        cyl(x, y, 0, .594, .105, "steel", 24, bevel=.012)
        for z in (.02, .3, .55):
            cyl(x, y, z, z + .03, .118, "steel", 24)
        cyl(x, y, .59, .6, .085, "black", 20)


def key_board():  # 60 x 4 x 50 on the wall, twelve keys
    box(-.3, .3, 0, .02, 0, .5, "white", .003)
    for x in (-.3, .28):
        box(x, x + .02, -.02, .02, 0, .5, "oak", .002)
    for z in (0, .48):
        box(-.3, .3, -.02, .02, z, z + .02, "oak", .002)
    for i in range(12):
        x, z = -.225 + .09 * (i % 6), (.32, .12)[i // 6]
        cyl(x, -.008, z + .07, .018, .005, "steel", 8, "Y")
        box(x - .016, x + .016, -.014, -.004, z, z + .05, ("jam", "honey", "sage")[i % 3], .004)


def heater():  # 80 x 10 x 45, electric panel heater
    box(-.4, .4, -.03, .03, 0, .45, "white", .008)
    for i in range(18):
        x = -.36 + .0424 * i
        box(x - .012, x + .012, -.034, -.03, .4, .425, "line")
    box(-.3, -.28, .03, .05, .1, .35, "steel")
    box(.28, .3, .03, .05, .1, .35, "steel")
    cyl(.34, -.035, .08, .012, .018, "black", 12, "Y")


def monitor_pair():  # 100 x 25 x 42, two screens, keyboard and mouse; the screens stand at the back
    for s in (-1, 1):
        box(s * .25 - .24, s * .25 + .24, .05, .075, .1, .42, "black", .004)
        box(s * .25 - .228, s * .25 + .228, .046, .051, .112, .408, "screen")
        box(s * .25 - .02, s * .25 + .02, .06, .085, .01, .15, "black")
        box(s * .25 - .09, s * .25 + .09, .0, .12, 0, .012, "black", .003)
    box(-.2, .2, -.12, -.01, 0, .016, "line", .003)
    box(.26, .32, -.11, -.01, 0, .025, "line", .01)


def plan_table():  # 140 x 70 x 90, standing height, a board under it for rolls
    for x in (-.66, .61):
        for y in (-.31, .26):
            box(x, x + .05, y, y + .05, 0, .86, "black")
    box(-.66, .66, -.28, .28, .28, .305, "oak", .003)
    box(-.7, .7, -.35, .35, .86, .9, "oak", .004)
    for i in range(5):
        cyl(-.4 + .2 * i, 0, .345 if i % 2 else .34, .5, .035, "white", 14, "Y")
    for x, y, r in ((-.28, .02, 0), (.3, -.03, 0)):
        box(x - .29, x + .29, y - .2, y + .2, .9, .903, "white")
        for a, b, c, e in ((-.22, .1, -.14, -.132), (-.22, .1, .13, .138), (-.22, -.212, -.14, .138), (.092, .1, -.14, .138), (-.06, -.052, -.14, .05), (.15, .25, -.14, -.05)):
            box(x + a, x + b, y + c, y + e, .903, .905, "line")


def workwear():  # 100 x 35 x 180: helmets above, vests on hooks, boots below
    w, d = .5, .175
    for x in (-w, w - .03):
        box(x, x + .03, -d, d, 0, 1.8, "oak", .003)
    box(-w + .03, w - .03, d - .012, d, .1, 1.78, "oak")
    for z in (.08, 1.5):
        box(-w + .03, w - .03, -d, d, z, z + .025, "oak", .002)
    box(-w + .03, w - .03, d - .05, d - .012, 1.36, 1.42, "black")
    for i in range(4):
        x = -.345 + .23 * i
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=9, radius=.1, location=(x, .02, 1.56), scale=(1, 1.2, .95))
        add(bpy.context.object, ("lemon", "white", "orange", "white")[i], 0)
        box(x - .1, x + .1, -.13, .14, 1.53, 1.545, ("lemon", "white", "orange", "white")[i], .005)
        for s in (-.045, .045):
            box(x + s - .035, x + s + .035, -.04, .06, .105, .36, "line", .012)
            box(x + s - .035, x + s + .035, -.14, .06, .105, .17, "line", .015)
    for i in range(3):
        x = -.3 + .3 * i
        box(x - .11, x + .11, -.02, .08, .8, 1.36, "orange" if i != 1 else "lemon", .02)
        box(x - .112, x + .112, -.024, .082, .92, .97, "white")
        box(x - .112, x + .112, -.024, .082, 1.08, 1.13, "white")


def planning_board():  # 120 x 4 x 90, coloured notes, no text
    box(-.6, .6, 0, .02, 0, .9, "white", .003)
    for x in (-.6, .58):
        box(x, x + .02, -.02, .02, 0, .9, "oak", .002)
    for z in (0, .88):
        box(-.6, .6, -.02, .02, z, z + .02, "oak", .002)
    for c in range(1, 5):
        box(-.6 + .24 * c - .002, -.6 + .24 * c + .002, -.002, 0, .06, .84, "line")
    for i in range(16):
        if i in (6, 11, 15):
            continue
        x, z = -.48 + .24 * (i % 5), .66 - .2 * (i // 5)
        box(x - .07, x + .07, -.008, 0, z, z + .12, ("lemon", "sage", "orange", "mint")[(i * 3) % 4])


def wall_screen():  # 120 x 6 x 70
    box(-.6, .6, -.02, .03, 0, .7, "black", .006)
    box(-.585, .585, -.023, -.019, .015, .685, "screen")
    for i, h in enumerate((.12, .2, .28, .36)):
        box(-.42 + .13 * i, -.34 + .13 * i, -.026, -.022, .14, .14 + h, "mint")
    box(.2, .46, -.026, -.022, .34, .52, "white")


def double_desk():  # 180 x 60 x 74: two places side by side
    for x in (-.88, -.02, .84):
        for y in (-.27, .23):
            box(x, x + .04, y, y + .04, 0, .71, "black")
    box(-.9, .9, -.3, .3, .71, .74, "oak", .004)
    for s in (-.45, .45):
        box(s - .16, s + .16, -.1, .12, .74, .752, "steel", .004)
        box(s - .16, s + .16, .12, .13, .752, .95, "black", .003)
        box(s - .13, s + .13, -.03, .09, .752, .754, "black")
    cyl(-.1, .18, .74, .83, .05, "white", 16)
    for a in range(6):
        cyl(-.1 + .05 * math.cos(a), .18 + .05 * math.sin(a), .83, .95 + .02 * (a % 3), .022, "sage", 8)


def coffee_cabinet():  # 95 x 60 x 90, two doors under a worktop
    box(-.475, .475, -.24, .3, 0, .1, "black")
    box(-.475, .475, -.28, .3, .1, .86, "white")
    for s in (-1, 1):
        box(min(s * .004, s * .47), max(s * .004, s * .47), -.3, -.28, .11, .85, "white", .003)
        box(s * .05 - .006, s * .05 + .006, -.3, -.298, .6, .78, "black")
    box(-.475, .475, -.3, .3, .86, .9, "oak", .003)


PIECES.update({
    "gelato-display-100": gelato_display, "lemonade-jars-55": lemonade_jars, "cone-shelf-90": cone_shelf, "beer-tap-40": beer_tap,
    "bottle-shelf-120": bottles, "kegs-75": kegs, "key-board-60": key_board, "panel-heater-80": heater, "monitor-pair-100": monitor_pair,
    "plan-table-140": plan_table, "workwear-rack-100": workwear, "planning-board-120": planning_board, "wall-screen-120": wall_screen,
    "double-desk-180": double_desk, "coffee-cabinet-95": coffee_cabinet,
})
