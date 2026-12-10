"""3.18 — E1 small-space furniture (5.16 / 5.19 presets) + P3 left-overs, at real size.

Copy of ../3.17/build_p2_kit.py: same helpers (box, sbox, rod, cylz, bake_piece, export, preview, sheet),
own generic geometry only (B0 §0 #6). Sizes: src/features/design/furniturePlaceholders.ts and the slots in
smallSpaceLayouts.ts (R8 §4.1), layouts.ts / annex/annexLayouts*.ts (outdoor sofa, coffee / side table,
water heater), B0 2026-12-02 for clearances.
Run headless (does not touch an open Blender session):
    blender -b --factory-startup -P build_e1_kit.py -- e1     [sheet.png] [save.blend]
    blender -b e1-kit-3.18.blend  -P build_e1_kit.py -- living [sheet.png] [save.blend]
then: sh compress.sh <names>
Units: metres. Blender frame: X = width, -Y = front (→ glTF +Z), Z up, origin bottom-centre.
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Matrix, Vector

E1 = os.path.dirname(os.path.abspath(__file__))
_base = os.path.join(os.path.dirname(E1), "3.15")
_src = open(os.path.join(_base, "build_annex_kit.py"), encoding="utf-8").read().replace("MCA_3.15_", "MCA_3.18_")
_src = "\n".join(f"HERE = {_base!r}" if line.startswith("HERE = ") else line for line in _src.splitlines())
exec(compile(_src, "build_annex_kit.py", "exec"), globals())
OUT = E1  # export() reads the module-level OUT

TEX["teak"] = lambda: tinted_wood("T_wood_teak", (0.40, 0.24, 0.12), (0.27, 0.15, 0.07))
SPEC.update({  # base colour (linear), roughness, metallic, texture key, [alpha]
    "teak": ((0.40, 0.24, 0.12), 0.7, 0.0, "teak"),
    "cushion": ((0.62, 0.60, 0.55), 0.95, 0.0, False),
    "sage": ((0.17, 0.25, 0.17), 0.95, 0.0, False),     # armchair upholstery
    "mattress": ((0.80, 0.79, 0.76), 0.9, 0.0, False),
    "mirror": ((0.92, 0.93, 0.95), 0.03, 1.0, False),
    "led": ((1.0, 0.95, 0.85), 0.3, 0.0, False),
})


# ---------------------------------------------------------------- extra primitives (as 3.17)
def sbox(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.003, seg=1, coll=None, dx=0.0, dy=0.0):
    """box whose top face is shifted by (dx, dy): slanted legs and posts."""
    ob = box(name, x0, x1, y0, y1, z0, z1, mat, bevel, seg, coll)
    zm = (z0 + z1) / 2
    for vv in ob.data.vertices:
        if vv.co.z > zm:
            vv.co.x += dx; vv.co.y += dy
    return ob


def rod(name, p0, p1, r, mat, coll, seg=12):
    """round bar between two points (any direction)."""
    a, b = Vector(p0), Vector(p1)
    d = b - a
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length)
    M = Matrix.Translation((a + b) / 2) @ d.normalized().to_track_quat("Z", "Y").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    bm.to_mesh(me); bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(50))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    wn = ob.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL"); wn.keep_sharp = True
    return ob


def done(piece, P, c, ao, swap_uv=False):
    ob = bake_piece(piece, P, c, ao, samples=64)
    if swap_uv:
        for dd in ob.data.uv_layers["UVMap"].data:
            dd.uv = (dd.uv[1], dd.uv[0])
    return ob, ao


def slats_x(P, M, c, x0, x1, y0, y1, z0, z1, n, mat="teak", gap=0.008):
    """n slats running along X filling y0..y1."""
    sw = (y1 - y0 - (n - 1) * gap) / n
    for i in range(n):
        ya = y0 + i * (sw + gap)
        P.append(box("slat", x0, x1, ya, ya + sw, z0, z1, M[mat], 0.003, 1, c))


def books(P, M, c, x0, x1, y0, z, hmax, rnd, fill=0.75):
    """a row of books standing on z between x0..x1 (back at y0 + depth)."""
    x = x0
    kinds = ("book_r", "book_b", "book_g", "book_c")
    while x < x0 + (x1 - x0) * fill:
        t = rnd.uniform(0.018, 0.04)
        h = hmax * rnd.uniform(0.72, 0.98)
        d = rnd.uniform(0.15, 0.20)
        P.append(box("book", x, x + t, y0, y0 + d, z, z + h, M[rnd.choice(kinds)], 0.001, 1, c))
        x += t + 0.002


# ================================================================ 1. E1 SMALL-SPACE (R8 §4.1)
def storage_bench(piece, L, D=0.45, H=0.45):
    """R8 PT-11: oak storage bench, lift-up lid(s), recessed plinth, finger pulls; seat top H."""
    c, ao, M = piece_setup(piece, 512)
    hl, hd = L / 2, D / 2
    P = [
        box("plinth", -hl + 0.03, hl - 0.03, -hd + 0.04, hd - 0.02, 0.0, 0.06, M["wood_dark"], 0.002, 1, c),
        box("body", -hl, hl, -hd + 0.01, hd, 0.06, H - 0.03, M["wood"], 0.003, 1, c),
    ]
    n = 1 if L < 1.3 else 2
    lw = (L - (n - 1) * 0.004) / n
    for k in range(n):
        x0 = -hl + k * (lw + 0.004)
        P.append(box("lid", x0, x0 + lw, -hd, hd, H - 0.03, H, M["wood"], 0.004, 2, c))
        xm = x0 + lw / 2
        P.append(box("pull", xm - 0.06, xm + 0.06, -hd + 0.006, -hd + 0.011, H - 0.055, H - 0.035, M["wood_dark"], 0.0, 1, c))
    P.append(box("seam", -hl + 0.005, hl - 0.005, -hd + 0.007, -hd + 0.011, H - 0.034, H - 0.030, M["wood_dark"], 0.0, 1, c))
    return done(piece, P, c, ao)


def bunk_bed(piece="bunk-bed-90", W=0.94, L=2.04, H=1.75):
    """R8 PT-04: bunk 2 × 90 × 200, pine-oak frame. Lower mattress top 0.46, upper 1.50, guard rail to H.
    Ladder on the +X long side (room side when the bunk faces west along a north wall), at the foot (−Y) end."""
    c, ao, M = piece_setup(piece, 1024)
    hw, hl, p = W / 2, L / 2, 0.06
    P = []
    for x in (-hw, hw - p):
        for y in (-hl, hl - p):
            P.append(box("post", x, x + p, y, y + p, 0.0, H, M["wood"], 0.004, 1, c))
    for z0, mz in ((0.20, 0.31), (1.24, 1.35)):  # lower / upper deck: rails, slats, mattress
        for s in (-1, 1):
            x0 = hw - p + 0.01 if s > 0 else -hw + 0.01
            P.append(box("side_rail", x0, x0 + p - 0.02, -hl + p, hl - p, z0, z0 + 0.12, M["wood"], 0.003, 1, c))
            y0 = hl - p if s > 0 else -hl
            P.append(box("end_rail", -hw + p, hw - p, y0 + 0.01, y0 + p - 0.01, z0, z0 + 0.12, M["wood"], 0.003, 1, c))
        for k in range(12):
            y = -hl + p + 0.03 + k * (L - 2 * p - 0.10) / 11
            P.append(box("slat", -hw + p, hw - p, y, y + 0.06, z0 + 0.09, z0 + 0.11, M["wood"], 0.0, 1, c))
        P.append(box("mattress", -0.45, 0.45, -1.0 + 0.0, 1.0 - 0.0, mz, mz + 0.15, M["mattress"], 0.03, 3, c))
    # head (+Y) and foot (−Y) boards, upper guard
    for y0, top in ((hl - 0.045, H - 0.02), (-hl + 0.015, H - 0.10)):
        P.append(box("end_board_up", -hw + p, hw - p, y0, y0 + 0.03, 1.36, top, M["wood"], 0.003, 1, c))
        P.append(box("end_board_lo", -hw + p, hw - p, y0, y0 + 0.03, 0.32, 0.62 if top > 1.7 else 0.55, M["wood"], 0.003, 1, c))
    # wall side (−X): full guard, two rails
    for z in (1.56, 1.69):
        P.append(box("guard_w", -hw + 0.01, -hw + 0.05, -hl + p, hl - p, z, z + 0.06, M["wood"], 0.003, 1, c))
    # room side (+X): ladder at the foot end, guard from the ladder to the head
    ly = -hl + 0.50
    P.append(box("ladder_post", hw - p, hw, ly, ly + p, 0.0, H, M["wood"], 0.004, 1, c))
    for z in (1.56, 1.69):
        P.append(box("guard_r", hw - 0.05, hw - 0.01, ly + p, hl - p, z, z + 0.06, M["wood"], 0.003, 1, c))
    for k in range(5):
        z = 0.30 + k * 0.27
        P.append(rod("rung", (hw - 0.03, -hl + p, z), (hw - 0.03, ly, z), 0.016, M["wood"], c, seg=10))
    return done(piece, P, c, ao)


def headboard_shelf(piece, W, D=0.30, H=0.90):
    """R8 PT-03: storage unit behind the bed head: closed lower cupboard (2 doors), open niche, top shelf."""
    c, ao, M = piece_setup(piece, 512)
    rnd = random.Random(int(W * 100))
    hw, hd, t = W / 2, D / 2, 0.018
    P = [
        box("side_l", -hw, -hw + t, -hd, hd, 0.0, H, M["wood"], 0.002, 1, c),
        box("side_r", hw - t, hw, -hd, hd, 0.0, H, M["wood"], 0.002, 1, c),
        box("top", -hw, hw, -hd, hd, H - t, H, M["wood"], 0.003, 1, c),
        box("bottom", -hw + t, hw - t, -hd + 0.02, hd, 0.0, 0.06, M["wood_dark"], 0.0, 1, c),
        box("shelf", -hw + t, hw - t, -hd, hd, 0.52, 0.52 + t, M["wood"], 0.002, 1, c),
        box("back", -hw + t, hw - t, hd - 0.008, hd, 0.06, H - t, M["wood"], 0.0, 1, c),
    ]
    n = 2 if W < 1.2 else 3
    dw = (W - 2 * t - (n - 1) * 0.003) / n
    for k in range(n):
        x0 = -hw + t + k * (dw + 0.003)
        P.append(box("door", x0, x0 + dw, -hd, -hd + t, 0.065, 0.515, M["wood"], 0.002, 1, c))
        P.append(box("knob", x0 + dw / 2 - 0.04, x0 + dw / 2 + 0.04, -hd - 0.012, -hd, 0.46, 0.475, M["metal"], 0.002, 1, c))
    books(P, M, c, -hw + t + 0.02, hw - t - 0.02, hd - 0.21, 0.52 + t, H - 0.56 - 2 * t, rnd, 0.55)
    return done(piece, P, c, ao)


def fold_table(piece="fold-table-70", W=0.70, D=0.60, H=0.75):
    """R8 PT-09: wall fold-down table, OPEN state: top on a wall batten (+Y) and a folding gate leg at the front.
    Folded (later): ~0.15 deep against the wall."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd, t = W / 2, D / 2, 0.025
    P = [
        box("batten", -hw, hw, hd - 0.025, hd, H - t - 0.12, H - t, M["wood"], 0.003, 1, c),
        box("top", -hw, hw, -hd, hd - 0.025, H - t, H, M["wood"], 0.004, 2, c),
        box("hinge", -hw + 0.05, hw - 0.05, hd - 0.03, hd - 0.02, H - t - 0.012, H - t, M["metal"], 0.0, 1, c),
    ]
    y = -hd + 0.08  # gate leg (folds up under the top)
    for x in (-hw + 0.08, hw - 0.11):
        P.append(box("leg", x, x + 0.03, y - 0.015, y + 0.015, 0.0, H - t, M["wood"], 0.003, 1, c))
    P.append(box("leg_rail", -hw + 0.08, hw - 0.08, y - 0.012, y + 0.012, 0.08, 0.13, M["wood"], 0.002, 1, c))
    P.append(box("leg_rail_t", -hw + 0.08, hw - 0.08, y - 0.012, y + 0.012, H - t - 0.06, H - t, M["wood"], 0.002, 1, c))
    return done(piece, P, c, ao)


def window_seat(piece, L, D=0.60, H=0.45):
    """R8 PT-12: built-in window seat with drawers under a linen cushion; seat (cushion top) H."""
    c, ao, M = piece_setup(piece, 1024)
    hl, hd = L / 2, D / 2
    P = [
        box("plinth", -hl + 0.01, hl - 0.01, -hd + 0.05, hd, 0.0, 0.08, M["wood_dark"], 0.002, 1, c),
        box("body", -hl, hl, -hd + 0.02, hd, 0.08, H - 0.07, M["white"], 0.003, 1, c),
        box("top", -hl, hl, -hd, hd, H - 0.07, H - 0.05, M["wood"], 0.004, 2, c),
        box("cushion", -hl + 0.01, hl - 0.01, -hd + 0.01, hd - 0.01, H - 0.05, H, M["cushion"], 0.02, 3, c),
    ]
    n = max(2, round(L / 0.62))
    dw = (L - 0.02 - (n - 1) * 0.004) / n
    for k in range(n):
        x0 = -hl + 0.01 + k * (dw + 0.004)
        P.append(box("drawer", x0, x0 + dw, -hd, -hd + 0.02, 0.09, H - 0.08, M["white"], 0.002, 1, c))
        P.append(box("pull", x0 + dw / 2 - 0.07, x0 + dw / 2 + 0.07, -hd - 0.014, -hd, H - 0.13, H - 0.115, M["metal"], 0.002, 1, c))
    return done(piece, P, c, ao)


def wall_shelf(piece, L, D=0.25, H=0.30):
    """R8 PT-18: open wall box shelf (hung at 1.40), one divider per 0.6 m, books and a plant pot."""
    c, ao, M = piece_setup(piece, 512)
    rnd = random.Random(int(L * 100))
    hl, hd, t = L / 2, D / 2, 0.02
    P = [
        box("bottom", -hl, hl, -hd, hd, 0.0, t, M["wood"], 0.002, 1, c),
        box("top", -hl, hl, -hd, hd, H - t, H, M["wood"], 0.002, 1, c),
        box("end_l", -hl, -hl + t, -hd, hd, t, H - t, M["wood"], 0.002, 1, c),
        box("end_r", hl - t, hl, -hd, hd, t, H - t, M["wood"], 0.002, 1, c),
        box("back", -hl + t, hl - t, hd - 0.006, hd, t, H - t, M["white"], 0.0, 1, c),
    ]
    n = max(2, round(L / 0.6))
    cw = (L - 2 * t - (n - 1) * t) / n
    for k in range(1, n):
        x = -hl + t + k * cw + (k - 1) * t
        P.append(box("divider", x, x + t, -hd, hd - 0.006, t, H - t, M["wood"], 0.002, 1, c))
    x0 = -hl + t + 0.01
    books(P, M, c, x0, x0 + cw - 0.02, hd - 0.21, t, H - 2 * t - 0.01, rnd, 0.8)
    xp = -hl + t + (n - 1) * (cw + t) + cw / 2
    P.append(cylz("pot", xp, 0.0, 0.055, t, t + 0.11, M["white"], 16, 0.003, c))
    P.append(cylz("plant", xp, 0.0, 0.065, t + 0.11, t + 0.20, M["leaf"] if "leaf" in M else M["book_g"], 10, 0.0, c))
    if n > 2:
        books(P, M, c, -hl + 2 * t + cw + 0.01, -hl + 2 * t + 2 * cw - 0.01, hd - 0.21, t, H - 2 * t - 0.01, rnd, 0.6)
    return done(piece, P, c, ao)


def armchair(piece="armchair-75", W=0.75, D=0.75, H=0.80):
    """R8 §4.1 #5: upholstered reading armchair, seat 0.44, arms 0.60, back to H, oak legs."""
    c, ao, M = piece_setup(piece, 1024)
    hw, hd = W / 2, D / 2
    P = [
        box("base", -hw, hw, -hd + 0.02, hd, 0.12, 0.36, M["sage"], 0.03, 3, c),
        box("seat", -hw + 0.13, hw - 0.13, -hd, hd - 0.17, 0.36, 0.44, M["sage"], 0.035, 3, c),
        sbox("back", -hw + 0.02, hw - 0.02, hd - 0.17, hd, 0.36, H, M["sage"], 0.04, 3, c, dy=0.0),
        box("back_cushion", -hw + 0.13, hw - 0.13, hd - 0.27, hd - 0.15, 0.44, H - 0.06, M["sage"], 0.04, 3, c),
    ]
    for s in (-1, 1):
        x0 = s * hw - (0.13 if s > 0 else 0)
        P.append(box("arm", x0, x0 + 0.13, -hd + 0.01, hd - 0.02, 0.36, 0.60, M["sage"], 0.035, 3, c))
    for x in (-hw + 0.06, hw - 0.06):
        for y in (-hd + 0.08, hd - 0.06):
            P.append(sbox("leg", x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0.0, 0.12, M["wood"], 0.003, 1, c,
                          dx=0.012 * (1 if x < 0 else -1), dy=0.012 * (1 if y < 0 else -1)))
    return done(piece, P, c, ao)


def side_table(piece, Dm=0.45, H=0.50):
    """round oak side table Ø Dm, 3 legs, lower shelf ring."""
    c, ao, M = piece_setup(piece, 512)
    r = Dm / 2
    P = [cylz("top", 0, 0, r, H - 0.025, H, M["wood"], 40, 0.004, c),
         cylz("shelf", 0, 0, r * 0.68, 0.16, 0.178, M["wood"], 32, 0.003, c)]
    for k in range(3):
        a = math.radians(90 + 120 * k)
        x, y = r * 0.62 * math.cos(a), r * 0.62 * math.sin(a)
        P.append(cylz("leg", x, y, 0.016, 0.0, H - 0.025, M["wood_dark"], 10, 0.0, c))
    return done(piece, P, c, ao)


def sideboard(piece, W, D=0.40, H=0.80):
    """oak sideboard on black steel legs: top drawer row + 2 doors."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd, leg = W / 2, D / 2, 0.15
    P = [box("body", -hw, hw, -hd + 0.02, hd, leg, H, M["wood"], 0.004, 2, c)]
    for x in (-hw + 0.04, hw - 0.06):
        for y in (-hd + 0.05, hd - 0.07):
            P.append(box("leg", x, x + 0.02, y, y + 0.02, 0.0, leg, M["steel_black"], 0.002, 1, c))
    zt = H - 0.17
    for k, x0 in enumerate((-hw + 0.005, 0.0015)):
        x1 = x0 + hw - 0.0065
        P.append(box("drawer", x0, x1, -hd, -hd + 0.02, zt, H - 0.01, M["wood"], 0.002, 1, c))
        P.append(box("door", x0, x1, -hd, -hd + 0.02, leg + 0.01, zt - 0.004, M["wood"], 0.002, 1, c))
        xm = (x0 + x1) / 2
        P.append(box("pull_d", xm - 0.05, xm + 0.05, -hd - 0.012, -hd, H - 0.07, H - 0.058, M["steel_black"], 0.002, 1, c))
        xe = x1 - 0.04 if k == 0 else x0 + 0.03
        P.append(box("pull", xe, xe + 0.012, -hd - 0.012, -hd, zt - 0.16, zt - 0.04, M["steel_black"], 0.002, 1, c))
    return done(piece, P, c, ao)


# ================================================================ 2. P3 LEFT-OVERS: garden lounge, bathroom
def outdoor_sofa(piece="outdoor-sofa-180", W=1.80, D=0.80, H=0.70):
    """teak lounge sofa: slatted frame, seat cushions at 0.42, back cushions, arms 0.58."""
    c, ao, M = piece_setup(piece, 1024)
    hw, hd = W / 2, D / 2
    P = []
    for s in (-1, 1):
        x0 = s * hw - (0.08 if s > 0 else 0)
        P.append(box("arm", x0, x0 + 0.08, -hd, hd, 0.55, 0.58, M["teak"], 0.004, 1, c))
        for y in (-hd + 0.03, hd - 0.08):
            P.append(box("leg", x0 + 0.015, x0 + 0.065, y, y + 0.05, 0.0, 0.55, M["teak"], 0.003, 1, c))
        P.append(box("arm_rail", x0 + 0.02, x0 + 0.06, -hd + 0.08, hd - 0.08, 0.10, 0.30, M["teak"], 0.003, 1, c))
    slats_x(P, M, c, -hw + 0.08, hw - 0.08, -hd + 0.02, hd - 0.02, 0.27, 0.30, 6)
    P.append(box("apron", -hw + 0.08, hw - 0.08, -hd + 0.02, -hd + 0.05, 0.20, 0.30, M["teak"], 0.003, 1, c))
    for k in range(4):  # back slats rising to H
        z = 0.34 + k * 0.09
        P.append(box("back_slat", -hw + 0.08, hw - 0.08, hd - 0.05, hd - 0.02, z, z + 0.06, M["teak"], 0.003, 1, c))
    P.append(box("back_top", -hw + 0.08, hw - 0.08, hd - 0.06, hd, H - 0.03, H, M["teak"], 0.004, 1, c))
    for k in range(2):
        x0 = -hw + 0.09 + k * (W - 0.18) / 2
        x1 = x0 + (W - 0.18) / 2 - 0.01
        P.append(box("seat_cushion", x0, x1, -hd + 0.03, hd - 0.06, 0.30, 0.42, M["cushion"], 0.03, 3, c))
        P.append(sbox("back_cushion", x0, x1, hd - 0.20, hd - 0.06, 0.42, H - 0.04, M["cushion"], 0.035, 3, c, dy=0.03))
    return done(piece, P, c, ao)


def outdoor_low_table(piece, W, D, H, slat_n):
    """teak low table (coffee / side): framed slat top, 4 legs, lower slat shelf."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd, t, leg = W / 2, D / 2, 0.03, 0.045
    P = [
        box("frame_f", -hw, hw, -hd, -hd + 0.05, H - t, H, M["teak"], 0.004, 1, c),
        box("frame_b", -hw, hw, hd - 0.05, hd, H - t, H, M["teak"], 0.004, 1, c),
        box("frame_l", -hw, -hw + 0.05, -hd + 0.05, hd - 0.05, H - t, H, M["teak"], 0.004, 1, c),
        box("frame_r", hw - 0.05, hw, -hd + 0.05, hd - 0.05, H - t, H, M["teak"], 0.004, 1, c),
    ]
    slats_x(P, M, c, -hw + 0.05, hw - 0.05, -hd + 0.055, hd - 0.055, H - t, H - 0.006, slat_n)
    for x in (-hw + 0.02, hw - 0.02 - leg):
        for y in (-hd + 0.02, hd - 0.02 - leg):
            P.append(box("leg", x, x + leg, y, y + leg, 0.0, H - t, M["teak"], 0.003, 1, c))
    slats_x(P, M, c, -hw + 0.06, hw - 0.06, -hd + 0.06, hd - 0.06, 0.10, 0.12, max(2, slat_n - 2))
    for x in (-hw + 0.02, hw - 0.02 - leg):
        P.append(box("shelf_rail", x, x + leg, -hd + 0.06, hd - 0.06, 0.07, 0.10, M["teak"], 0.002, 1, c))
    return done(piece, P, c, ao)


def water_heater(piece="water-heater-50", W=0.50, D=0.45, H=0.90):
    """wall-hung electric water heater (~80 L, flat-oval look), white enamel; pipe stubs under it."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd = W / 2, D / 2
    P = [
        box("body", -hw, hw, -hd + 0.025, hd - 0.03, 0.07, H, M["appliance"], 0.09, 6, c),
        box("bracket", -hw + 0.08, hw - 0.08, hd - 0.03, hd, H - 0.16, H - 0.08, M["metal"], 0.003, 1, c),
        box("bracket_lo", -hw + 0.08, hw - 0.08, hd - 0.03, hd, 0.20, 0.26, M["metal"], 0.003, 1, c),
        box("panel", -0.09, 0.09, -hd + 0.019, -hd + 0.04, 0.16, 0.26, M["plastic"], 0.006, 1, c),
        box("dial", -0.025, 0.025, -hd, -hd + 0.02, 0.185, 0.235, M["plastic"], 0.008, 2, c),
    ]
    for x, mat in ((-0.06, "red"), (0.06, "paint_blue")):
        P.append(cylz("pipe", x, 0.0, 0.012, 0.0, 0.08, M["metal"], 10, 0.0, c))
        P.append(cylz("ring", x, 0.0, 0.016, 0.05, 0.06, M[mat], 10, 0.0, c))
    return done(piece, P, c, ao)


def towel_radiator(piece="towel-radiator-50", W=0.50, D=0.10, H=1.20):
    """bathroom ladder towel radiator, white; 2 risers, flat bars, wall brackets, valves at the bottom."""
    c, ao, M = piece_setup(piece, 512)
    hw = W / 2
    P = []
    for s in (-1, 1):
        x = s * (hw - 0.02)
        P.append(cylz("riser", x, -0.01, 0.015, 0.06, H, M["white"], 12, 0.0, c))
        P.append(box("bracket", x - 0.01, x + 0.01, -0.01, D / 2, H - 0.15, H - 0.12, M["white"], 0.002, 1, c))
        P.append(box("bracket_lo", x - 0.01, x + 0.01, -0.01, D / 2, 0.20, 0.23, M["white"], 0.002, 1, c))
        P.append(cylz("valve", x, -0.01, 0.012, 0.0, 0.06, M["metal"], 10, 0.0, c))
    z = 0.12
    while z < H - 0.03:
        P.append(box("bar", -hw + 0.02, hw - 0.02, -D / 2, -D / 2 + 0.03, z, z + 0.022, M["white"], 0.004, 1, c))
        z += 0.07 if z < 0.55 or z > 0.80 else 0.12
    return done(piece, P, c, ao)


def mirror_cabinet(piece="mirror-cabinet-60", W=0.60, D=0.15, H=0.70):
    """mirror cabinet: white body, 2 mirror doors, LED strip on top."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd = W / 2, D / 2
    P = [
        box("body", -hw, hw, -hd + 0.02, hd, 0.0, H - 0.04, M["white"], 0.003, 1, c),
        box("light", -hw, hw, -hd + 0.01, hd, H - 0.04, H, M["white"], 0.003, 1, c),
        box("led", -hw + 0.03, hw - 0.03, -hd, -hd + 0.012, H - 0.03, H - 0.01, M["led"], 0.0, 1, c),
    ]
    for x0 in (-hw + 0.003, 0.0015):
        P.append(box("door", x0, x0 + hw - 0.0045, -hd, -hd + 0.02, 0.003, H - 0.043, M["mirror"], 0.001, 1, c))
    return done(piece, P, c, ao)


# ---------------------------------------------------------------- registry of pieces
PIECES = {
    # E1 small-space
    "storage-bench-100": lambda n: storage_bench(n, 1.00),
    "storage-bench-120": lambda n: storage_bench(n, 1.20),
    "storage-bench-140": lambda n: storage_bench(n, 1.40),
    "storage-bench-160": lambda n: storage_bench(n, 1.60),
    "storage-bench-180": lambda n: storage_bench(n, 1.80),
    "bunk-bed-90": lambda n: bunk_bed(n),
    "headboard-shelf-90": lambda n: headboard_shelf(n, 0.90),
    "headboard-shelf-140": lambda n: headboard_shelf(n, 1.40),
    "fold-table-70": lambda n: fold_table(n),
    "window-seat-200": lambda n: window_seat(n, 2.00),
    "window-seat-250": lambda n: window_seat(n, 2.50),
    "wall-shelf-120": lambda n: wall_shelf(n, 1.20),
    "wall-shelf-160": lambda n: wall_shelf(n, 1.60),
    # living (E1 reading room, dining nook, house living)
    "armchair-75": lambda n: armchair(n),
    "side-table-45": lambda n: side_table(n),
    "sideboard-70": lambda n: sideboard(n, 0.70, H=0.85),
    "sideboard-80": lambda n: sideboard(n, 0.80),
    # P3 left-overs: garden lounge
    "outdoor-sofa-180": lambda n: outdoor_sofa(n),
    "outdoor-coffee-80": lambda n: outdoor_low_table(n, 0.80, 0.50, 0.40, 5),
    "outdoor-coffee-80x60": lambda n: outdoor_low_table(n, 0.80, 0.60, 0.40, 6),
    "outdoor-side-40": lambda n: outdoor_low_table(n, 0.40, 0.40, 0.50, 4),
    "outdoor-side-50": lambda n: outdoor_low_table(n, 0.50, 0.50, 0.45, 5),
    # P3 left-overs: bathroom
    "water-heater-50": lambda n: water_heater(n),
    "towel-radiator-50": lambda n: towel_radiator(n),
    "mirror-cabinet-60": lambda n: mirror_cabinet(n),
}
SETS = {
    "e1": list(PIECES)[:13],
    "living": list(PIECES)[13:17],
    "lounge": list(PIECES)[17:22],
    "bath": list(PIECES)[22:],
}


def sheet(names, row_max=5.6, gap=0.40):
    """re-lay the pieces in rows (pitch = deepest piece + gap) and frame the ortho camera on all rows."""
    rows, cur, wsum = [], [], 0.0
    for n in names:
        w = bpy.data.objects[n].dimensions.x
        if cur and wsum + w > row_max:
            rows.append(cur); cur, wsum = [], 0.0
        cur.append(n); wsum += w + gap
    rows.append(cur)
    y, span, hmax = 0.0, 0.0, 0.0
    for row in rows:  # first row in front (−Y), later rows behind
        dmax = max(bpy.data.objects[n].dimensions.y for n in row)
        x = 0.0
        for n in row:
            ob = bpy.data.objects[n]
            ob.location = (x + ob.dimensions.x / 2, y + dmax / 2, 0)
            x += ob.dimensions.x + gap
            hmax = max(hmax, ob.dimensions.z)
        for n in row:
            bpy.data.objects[n].location.x -= (x - gap) / 2
        span = max(span, x - gap)
        y += dmax + gap
    depth = y - gap
    cam = bpy.data.objects["PV_cam"]
    yc = depth / 2
    dist = 14.0
    cam.location = (span * 0.08, yc - dist * 0.80, dist * 0.60)
    target = (0, yc, hmax * 0.3)
    d = [target[i] - cam.location[i] for i in range(3)]
    cam.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    el = math.atan2(-d[2], math.hypot(d[0], d[1]))
    vert = depth * math.sin(el) + hmax * math.cos(el)
    cam.data.ortho_scale = max(span * 1.10, vert * 1.8 * 1.12)


def build(name):
    ob, ao = PIECES[name](name)
    d = ob.dimensions
    export(ob, f"{name}.raw.glb")
    print(f"BUILT {name} tris={tri_count(ob)} w={d.x:.3f} d={d.y:.3f} h={d.z:.3f}")


_args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if _args:
    if not bpy.data.filepath:  # factory scene: cube, light, camera
        for o in list(bpy.data.objects):
            bpy.data.objects.remove(o)
    names = SETS.get(_args[0]) or _args[0].split(",")
    for _n in names:
        build(_n)
    if len(_args) > 1 and _args[1].endswith(".png"):
        preview(names, os.path.abspath(_args[1]), (320, 180))  # sets floor, sun, camera, world (draft)
        sheet(names)
        bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 1800, 1000
        bpy.context.scene.view_settings.exposure = -0.9
        bpy.ops.render.render(write_still=True)
        print("PREVIEW", _args[1])
    for lc in bpy.context.view_layer.layer_collection.children:
        lc.exclude = False
    if _args[-1].endswith(".blend"):
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(_args[-1]), compress=True)
        print("SAVED", _args[-1])
