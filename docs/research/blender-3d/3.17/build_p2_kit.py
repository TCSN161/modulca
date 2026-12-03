"""3.17 — B0 P2 at real size: gazebo / terrace set and private gym set.

Own generic geometry only (B0 §0 #6: brand CAD is for reading sizes, never redistributed).
Reuses the 3.11 / 3.15 helpers (box, cyl, cylz, wheelx, bake_piece, export, preview).
Run headless (does not touch an open Blender session):
    blender -b --factory-startup -P build_p2_kit.py -- terrace [sheet.png] [save.blend]
    blender -b p2-kit-3.17.blend  -P build_p2_kit.py -- gym     [sheet.png] [save.blend]
then: sh compress.sh <names>
Units: metres. Blender frame: X = width, -Y = front (→ glTF +Z), Z up, origin bottom-centre.
Long pieces (lounger, rower, treadmill, gym bench, mats) run along Y: their length is the registry `d`.
Sizes: docs/research/2026-12-02-B0-real-furniture-sources.md §1.1 (terrace), §1.9 (gym), §0 #4–5.
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Matrix, Vector

P2 = os.path.dirname(os.path.abspath(__file__))
_base = os.path.join(os.path.dirname(P2), "3.15")
_src = open(os.path.join(_base, "build_annex_kit.py"), encoding="utf-8").read().replace("MCA_3.15_", "MCA_3.17_")
_src = "\n".join(f"HERE = {_base!r}" if line.startswith("HERE = ") else line for line in _src.splitlines())
exec(compile(_src, "build_annex_kit.py", "exec"), globals())
OUT = P2  # export() reads the module-level OUT

TEX["teak"] = lambda: tinted_wood("T_wood_teak", (0.40, 0.24, 0.12), (0.27, 0.15, 0.07))
SPEC.update({  # base colour (linear), roughness, metallic, texture key, [alpha]
    "teak": ((0.40, 0.24, 0.12), 0.7, 0.0, "teak"),
    "cushion": ((0.62, 0.60, 0.55), 0.95, 0.0, False),
    "fibrestone": ((0.11, 0.11, 0.115), 0.8, 0.0, False),
    "soil": ((0.06, 0.04, 0.03), 1.0, 0.0, False),
    "leaf": ((0.06, 0.16, 0.05), 0.8, 0.0, False),
    "leaf_l": ((0.14, 0.25, 0.07), 0.8, 0.0, False),
    "resin": ((0.11, 0.09, 0.08), 0.7, 0.0, False),
    "resin_d": ((0.04, 0.035, 0.03), 0.8, 0.0, False),
    "vinyl": ((0.02, 0.02, 0.022), 0.45, 0.0, False),
    "accent": ((0.50, 0.08, 0.03), 0.5, 0.0, False),
    "mat_teal": ((0.05, 0.20, 0.20), 0.9, 0.0, False),
})


# ---------------------------------------------------------------- extra primitives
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


def blob(name, cx, cy, cz, rx, ry, rz, mat, coll, rnd, sub=1):
    """low-poly shrub / leaf clump."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    for vv in bm.verts:
        k = rnd.uniform(0.85, 1.12)
        vv.co = (cx + vv.co.x * rx * k, cy + vv.co.y * ry * k, cz + vv.co.z * rz * k)
    bm.to_mesh(me); bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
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


def slats_y(P, M, c, x0, x1, y0, y1, z0, z1, n, mat="teak", gap=0.010):
    """n slats running along Y filling x0..x1."""
    sw = (x1 - x0 - (n - 1) * gap) / n
    for i in range(n):
        xa = x0 + i * (sw + gap)
        P.append(box("slat", xa, xa + sw, y0, y1, z0, z1, M[mat], 0.003, 1, c))


# ================================================================ 1. GAZEBO / TERRACE
def picnic_table(piece, L=1.83, D=0.76, H=0.74):
    """trestle table L × D × H (benches separate, as in the 5.12 terrace preset)."""
    c, ao, M = piece_setup(piece, 1024)
    hl, hd, t = L / 2, D / 2, 0.035
    P = []
    slats_x(P, M, c, -hl, hl, -hd, hd, H - t, H, 5)
    for x in (-hl + 0.22, hl - 0.22):
        P.append(box("cleat", x - 0.025, x + 0.025, -hd + 0.03, hd - 0.03, H - t - 0.07, H - t, M["teak"], 0.003, 1, c))
        for s in (-1, 1):  # legs splay outward in Y
            P.append(sbox("leg", x - 0.025, x + 0.025, s * (hd - 0.07) - 0.035, s * (hd - 0.07) + 0.035, 0.0, H - t - 0.07,
                          M["teak"], 0.003, 1, c, dy=-s * 0.12))
        P.append(box("foot_rail", x - 0.025, x + 0.025, -hd + 0.03, hd - 0.03, 0.18, 0.24, M["teak"], 0.003, 1, c))
    P.append(box("stretcher", -hl + 0.22, hl - 0.22, -0.03, 0.03, 0.18, 0.24, M["teak"], 0.003, 1, c))
    return done(piece, P, c, ao)


def picnic_set(piece, L=1.83, D=1.52, H=0.74):
    """classic picnic table with attached benches: top 0.76 deep at H, seats 0.25 deep at 0.45, A-frame ends."""
    c, ao, M = piece_setup(piece, 1024)
    hl, hd, t = L / 2, D / 2, 0.035
    P = []
    slats_x(P, M, c, -hl, hl, -0.38, 0.38, H - t, H, 5)
    for s in (-1, 1):
        y0, y1 = sorted((s * hd, s * (hd - 0.25)))
        slats_x(P, M, c, -hl, hl, y0, y1, 0.45 - t, 0.45, 2)
    for x in (-hl + 0.25, hl - 0.25):
        P.append(box("cleat", x - 0.025, x + 0.025, -0.36, 0.36, H - t - 0.07, H - t, M["teak"], 0.003, 1, c))
        P.append(box("seat_bearer", x - 0.025, x + 0.025, -hd + 0.01, hd - 0.01, 0.45 - t - 0.08, 0.45 - t, M["teak"], 0.003, 1, c))
        for s in (-1, 1):  # A-frame: foot at s*0.70, top under the table edge
            yb = s * 0.66
            P.append(sbox("leg", x - 0.025, x + 0.025, yb - 0.04, yb + 0.04, 0.0, H - t - 0.07, M["teak"], 0.003, 1, c,
                          dy=-s * 0.40))
    P.append(box("stretcher", -hl + 0.25, hl - 0.25, -0.03, 0.03, 0.30, 0.36, M["teak"], 0.003, 1, c))
    return done(piece, P, c, ao)


def bench(piece, L, D, H=0.45, back=False):
    """garden bench L × D: teak slat seat at 0.45; back=True adds an inclined backrest and arms (H = backrest top)."""
    c, ao, M = piece_setup(piece, 1024 if L > 1.4 else 512)
    hl, t = L / 2, 0.03
    seat = 0.45
    yf, yb = -D / 2, (D / 2 - 0.12) if back else D / 2
    P = []
    slats_x(P, M, c, -hl + (0.05 if back else 0), hl - (0.05 if back else 0), yf, yb, seat - t, seat, 4 if back else 3)
    xs = [-hl + (0.03 if back else 0.12), hl - (0.03 if back else 0.12)] + ([0.0] if L > 1.5 else [])
    for x in xs:
        P.append(box("bearer", x - 0.025, x + 0.025, yf + 0.02, yb - 0.02, seat - t - 0.06, seat - t, M["teak"], 0.003, 1, c))
        P.append(box("leg_f", x - 0.025, x + 0.025, yf + 0.03, yf + 0.08, 0.0, seat - t, M["teak"], 0.003, 1, c))
        if back and abs(x) > 0.01:  # rear post rises and leans back into the backrest
            P.append(sbox("post", x - 0.025, x + 0.025, yb - 0.06, yb - 0.01, 0.0, H, M["teak"], 0.003, 1, c, dy=0.11))
            P.append(box("arm", x - 0.03, x + 0.03, yf, yb + 0.04, 0.64, 0.67, M["teak"], 0.004, 1, c))
            P.append(box("arm_post", x - 0.02, x + 0.02, yf + 0.03, yf + 0.07, seat - t, 0.64, M["teak"], 0.003, 1, c))
        else:
            P.append(box("leg_b", x - 0.025, x + 0.025, yb - 0.08, yb - 0.03, 0.0, seat - t, M["teak"], 0.003, 1, c))
        P.append(box("foot_rail", x - 0.02, x + 0.02, yf + 0.03, yb - 0.03, 0.10, 0.14, M["teak"], 0.003, 1, c))
    P.append(box("stretcher", xs[0], xs[1], -0.02 + (yf + yb) / 2, 0.02 + (yf + yb) / 2, 0.10, 0.14, M["teak"], 0.003, 1, c))
    if back:  # 3 back slats following the post lean (0.11 over the post height)
        for k, z in enumerate((0.55, 0.66, 0.77)):
            y = yb - 0.035 + 0.11 * z / H
            P.append(box("back_slat", -hl + 0.06, hl - 0.06, y, y + 0.022, z, z + 0.08, M["teak"], 0.003, 1, c))
    return done(piece, P, c, ao)


def lounger(piece, L, W=0.70, H=0.35):
    """sun lounger lying flat: teak frame and slats, cushion, 2 wheels at the head (+Y)."""
    c, ao, M = piece_setup(piece, 1024)
    hw, hl = W / 2, L / 2
    top = H - 0.06  # slats top, cushion 0.06 on it
    P = []
    for s in (-1, 1):
        P.append(box("rail", s * hw - (0.035 if s > 0 else 0), s * hw + (0.035 if s < 0 else 0), -hl, hl, top - 0.12, top - 0.02,
                     M["teak"], 0.004, 1, c))
        for y in (-hl + 0.10, hl - 0.20):
            P.append(box("leg", s * (hw - 0.035) - 0.025, s * (hw - 0.035) + 0.025, y - 0.03, y + 0.03, 0.0 if y < 0 else 0.10,
                         top - 0.12, M["teak"], 0.003, 1, c))
    for s in (-1, 1):
        P.append(wheelx("wheel", s * (hw - 0.07), hl - 0.20, 0.10, 0.04, M["rubber"], c))
    n = int((L - 0.10) / 0.10)
    sp = (L - 0.10) / n
    for i in range(n):
        y = -hl + 0.05 + i * sp
        P.append(box("slat", -hw + 0.035, hw - 0.035, y, y + sp - 0.02, top - 0.02, top, M["teak"], 0.002, 1, c))
    P.append(box("cushion", -hw + 0.04, hw - 0.04, -hl + 0.03, hl - 0.04, top, H, M["cushion"], 0.02, 2, c))
    return done(piece, P, c, ao)


def planter(piece, W, D, H, n_shrubs, plant_h, seed):
    """fibrestone planter W × D × H, open top, soil 4 cm below the rim, shrubs inside the footprint."""
    c, ao, M = piece_setup(piece, 512)
    rnd = random.Random(seed)
    hw, hd, t = W / 2, D / 2, 0.025
    P = [
        box("wall_f", -hw, hw, -hd, -hd + t, 0.0, H, M["fibrestone"], 0.004, 1, c),
        box("wall_b", -hw, hw, hd - t, hd, 0.0, H, M["fibrestone"], 0.004, 1, c),
        box("wall_l", -hw, -hw + t, -hd + t, hd - t, 0.0, H, M["fibrestone"], 0.004, 1, c),
        box("wall_r", hw - t, hw, -hd + t, hd - t, 0.0, H, M["fibrestone"], 0.004, 1, c),
        box("soil", -hw + t, hw - t, -hd + t, hd - t, H - 0.10, H - 0.04, M["soil"], 0.0, 1, c),
    ]
    for i in range(n_shrubs):
        fx = (i + 0.5) / n_shrubs if W > D * 1.5 else 0.5
        cx = -hw + W * fx + (rnd.uniform(-0.04, 0.04) if n_shrubs > 1 else 0)
        r = min(D / 2 - t - 0.02, (W / n_shrubs) / 2 - 0.01, 0.30)
        P.append(blob("shrub", cx, rnd.uniform(-0.02, 0.02), H - 0.04 + plant_h * 0.45, r, r, plant_h * 0.55,
                      M["leaf" if i % 2 else "leaf_l"], c, rnd, 2))
    return done(piece, P, c, ao)


def deck_box(piece="deck-box-120", W=1.20, D=0.55, H=0.60):
    """resin deck storage box: body, overhanging lid, horizontal rattan-style grooves, side grips."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd = W / 2, D / 2
    P = [
        box("body", -hw + 0.02, hw - 0.02, -hd + 0.02, hd - 0.02, 0.0, H - 0.05, M["resin"], 0.012, 2, c),
        box("lid", -hw, hw, -hd, hd, H - 0.05, H, M["resin"], 0.015, 2, c),
    ]
    for k in range(5):
        z = 0.07 + k * 0.10
        P.append(box("groove_f", -hw + 0.04, hw - 0.04, -hd + 0.015, -hd + 0.021, z, z + 0.008, M["resin_d"], 0.0, 1, c))
    for s in (-1, 1):
        P.append(box("grip", s * (hw - 0.02) - 0.004, s * (hw - 0.02) + 0.004, -0.12, 0.12, H - 0.17, H - 0.12, M["resin_d"], 0.0, 1, c))
    P.append(box("lock", -0.04, 0.04, -hd, -hd + 0.02, H - 0.09, H - 0.02, M["resin_d"], 0.002, 1, c))
    return done(piece, P, c, ao)


def outdoor_table(piece, W=1.20, D=0.80, H=0.74):
    """teak garden dining table: framed slat top, 4 square legs, apron."""
    c, ao, M = piece_setup(piece, 1024)
    hw, hd, t, leg = W / 2, D / 2, 0.03, 0.055
    P = [
        box("frame_f", -hw, hw, -hd, -hd + 0.06, H - t, H, M["teak"], 0.004, 1, c),
        box("frame_b", -hw, hw, hd - 0.06, hd, H - t, H, M["teak"], 0.004, 1, c),
        box("frame_l", -hw, -hw + 0.06, -hd + 0.06, hd - 0.06, H - t, H, M["teak"], 0.004, 1, c),
        box("frame_r", hw - 0.06, hw, -hd + 0.06, hd - 0.06, H - t, H, M["teak"], 0.004, 1, c),
    ]
    slats_y(P, M, c, -hw + 0.07, hw - 0.07, -hd + 0.06, hd - 0.06, H - t, H - 0.004, 11)
    for x in (-hw + 0.03, hw - 0.03 - leg):
        for y in (-hd + 0.03, hd - 0.03 - leg):
            P.append(box("leg", x, x + leg, y, y + leg, 0.0, H - t, M["teak"], 0.003, 1, c))
    P.append(box("apron_f", -hw + 0.08, hw - 0.08, -hd + 0.04, -hd + 0.06, H - t - 0.08, H - t, M["teak"], 0.0, 1, c))
    P.append(box("apron_b", -hw + 0.08, hw - 0.08, hd - 0.06, hd - 0.04, H - t - 0.08, H - t, M["teak"], 0.0, 1, c))
    return done(piece, P, c, ao)


def outdoor_chair(piece="outdoor-chair-55", W=0.55, D=0.60, H=0.85):
    """teak armchair: seat slats at 0.45, arms 0.65, backrest leaning back to H."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd, seat = W / 2, D / 2, 0.45
    P = []
    slats_x(P, M, c, -hw + 0.06, hw - 0.06, -hd + 0.02, hd - 0.10, seat - 0.025, seat, 5)
    for s in (-1, 1):
        x = s * (hw - 0.05)
        P.append(box("leg_f", x - 0.022, x + 0.022, -hd + 0.03, -hd + 0.075, 0.0, 0.65, M["teak"], 0.003, 1, c))
        P.append(sbox("post", x - 0.022, x + 0.022, hd - 0.16, hd - 0.115, 0.0, H, M["teak"], 0.003, 1, c, dy=0.115))
        P.append(box("arm", s * hw - (0.06 if s > 0 else 0), s * hw + (0.06 if s < 0 else 0), -hd, hd - 0.05, 0.65, 0.675,
                     M["teak"], 0.004, 1, c))
        P.append(box("side_rail", x - 0.02, x + 0.02, -hd + 0.03, hd - 0.12, seat - 0.09, seat - 0.025, M["teak"], 0.003, 1, c))
        P.append(box("low_rail", x - 0.018, x + 0.018, -hd + 0.05, hd - 0.14, 0.12, 0.16, M["teak"], 0.003, 1, c))
    for k, z in enumerate((0.55, 0.65, 0.75)):
        y = hd - 0.115 + 0.115 * z / H - 0.022
        P.append(box("back_slat", -hw + 0.07, hw - 0.07, y, y + 0.02, z, z + 0.07, M["teak"], 0.003, 1, c))
    return done(piece, P, c, ao)


# ================================================================ 2. PRIVATE GYM
def gym_rack(piece="gym-rack-135", W=1.35, D=0.86, H=2.14):
    """compact (short) power rack: 4 uprights 75 mm, base frame, top cross-members, pull-up bar,
    J-hooks at 1.40, safety arms at 0.75. No barbell (B0 §0 #5: a 2.2 m bar does not fit one module)."""
    c, ao, M = piece_setup(piece, 1024)
    u, xu, yu = 0.075, 0.56, 0.31  # upright section and centres
    P = []
    for s in (-1, 1):
        x = s * xu
        P.append(box("base_side", x - u / 2, x + u / 2, -D / 2, D / 2, 0.0, 0.075, M["steel_black"], 0.004, 1, c))
        P.append(box("foot", s * W / 2 - (0.09 if s > 0 else 0), s * W / 2 + (0.09 if s < 0 else 0), -D / 2, -D / 2 + 0.10, 0.0, 0.012,
                     M["rubber"], 0.002, 1, c))
        P.append(box("foot_b", s * W / 2 - (0.09 if s > 0 else 0), s * W / 2 + (0.09 if s < 0 else 0), D / 2 - 0.10, D / 2, 0.0, 0.012,
                     M["rubber"], 0.002, 1, c))
        for y in (-yu, yu):
            P.append(box("upright", x - u / 2, x + u / 2, y - u / 2, y + u / 2, 0.075, H, M["steel_black"], 0.004, 1, c))
        P.append(box("top_side", x - u / 2, x + u / 2, -yu, yu, H - u, H, M["steel_black"], 0.004, 1, c))
        P.append(box("jhook", x - 0.03 * s - 0.03, x - 0.03 * s + 0.03, -yu - u / 2 - 0.09, -yu - u / 2, 1.40, 1.48, M["vinyl"], 0.006, 1, c))
        P.append(box("safety", x - 0.025, x + 0.025, -yu - 0.11, yu + 0.05, 0.72, 0.78, M["metal"], 0.004, 1, c))
    P.append(box("base_back", -xu, xu, yu - u / 2, yu + u / 2, 0.0, 0.075, M["steel_black"], 0.004, 1, c))
    P.append(box("top_back", -xu, xu, yu - u / 2, yu + u / 2, H - u, H, M["steel_black"], 0.004, 1, c))
    P.append(rod("pullup", (-xu - u / 2, -yu - 0.02, H - 0.10), (xu + u / 2, -yu - 0.02, H - 0.10), 0.016, M["metal"], c))
    P.append(box("platform_mark", -xu + 0.05, xu - 0.05, -0.30, 0.30, 0.0, 0.004, M["rubber"], 0.0, 1, c))
    return done(piece, P, c, ao)


def gym_bench(piece="gym-bench-130", W=0.60, D=1.30):
    """adjustable bench, flat position: pad 0.27 wide, top at 0.45; feet 0.60 / 0.48 wide, 2 wheels + handle at +Y."""
    c, ao, M = piece_setup(piece, 512)
    hd = D / 2
    P = [
        box("rail", -0.04, 0.04, -hd + 0.06, hd - 0.10, 0.06, 0.14, M["steel_black"], 0.004, 1, c),
        box("foot_f", -0.24, 0.24, -hd + 0.03, -hd + 0.10, 0.0, 0.07, M["steel_black"], 0.004, 1, c),
        box("foot_b", -W / 2 + 0.03, W / 2 - 0.03, hd - 0.20, hd - 0.13, 0.0, 0.07, M["steel_black"], 0.004, 1, c),
        box("post_seat", -0.03, 0.03, -0.38, -0.32, 0.14, 0.37, M["steel_black"], 0.004, 1, c),
        box("post_back", -0.03, 0.03, 0.18, 0.24, 0.14, 0.37, M["steel_black"], 0.004, 1, c),
        box("ladder", -0.035, 0.035, 0.30, 0.55, 0.14, 0.18, M["metal"], 0.003, 1, c),
        box("seat_pad", -0.135, 0.135, -hd + 0.02, -0.21, 0.37, 0.45, M["vinyl"], 0.02, 2, c),
        box("back_pad", -0.135, 0.135, -0.19, hd - 0.12, 0.37, 0.45, M["vinyl"], 0.02, 2, c),
        rod("handle", (-0.20, hd - 0.015, 0.10), (0.20, hd - 0.015, 0.10), 0.015, M["metal"], c),
        box("handle_arm", -0.02, 0.02, hd - 0.16, hd - 0.03, 0.08, 0.12, M["steel_black"], 0.003, 1, c),
    ]
    for s in (-1, 1):
        P.append(wheelx("wheel", s * (W / 2 - 0.015), hd - 0.165, 0.035, 0.03, M["rubber"], c))
    for x in (-0.20, 0.20):
        P.append(box("foot_cap", x - 0.03, x + 0.03, -hd, -hd + 0.03, 0.0, 0.07, M["rubber"], 0.004, 1, c))
    return done(piece, P, c, ao)


def dumbbell(P, M, c, x, y0, y1, z, r):
    """hex dumbbell lying along Y on a tray at height z."""
    h = min(0.07, 0.03 + r * 0.6)
    P.append(rod("db_head", (x, y0, z + r), (x, y0 + h, z + r), r, M["rubber"], c, seg=6))
    P.append(rod("db_head", (x, y1 - h, z + r), (x, y1, z + r), r, M["rubber"], c, seg=6))
    P.append(rod("db_grip", (x, y0 + h, z + r), (x, y1 - h, z + r), 0.016, M["metal"], c, seg=8))


def dumbbell_rack(piece="dumbbell-rack-100", W=1.00, D=0.50, H=0.80):
    """2-tier rack, A-frame ends, 6 hex dumbbells per tier (5–25 kg look)."""
    c, ao, M = piece_setup(piece, 1024)
    hw, hd = W / 2, D / 2
    P = []
    for s in (-1, 1):
        x = s * (hw - 0.025)
        P.append(box("foot", x - 0.025, x + 0.025, -hd, hd, 0.0, 0.05, M["steel_black"], 0.004, 1, c))
        P.append(sbox("post_f", x - 0.025, x + 0.025, -hd + 0.04, -hd + 0.09, 0.05, H, M["steel_black"], 0.004, 1, c, dy=0.16))
        P.append(sbox("post_b", x - 0.025, x + 0.025, hd - 0.09, hd - 0.04, 0.05, H, M["steel_black"], 0.004, 1, c, dy=-0.16))
        P.append(box("cap", x - 0.025, x + 0.025, -hd + 0.18, hd - 0.18, H - 0.03, H, M["steel_black"], 0.004, 1, c))
    tiers = ((-hd + 0.03, -0.01, 0.34, 0.075), (0.01, hd - 0.03, 0.56, 0.05))
    for y0, y1, z, rmax in tiers:
        P.append(box("tray", -hw + 0.05, hw - 0.05, y0, y1, z - 0.03, z, M["steel_black"], 0.003, 1, c))
        for k in range(6):
            x = -hw + 0.13 + k * (W - 0.26) / 5
            r = rmax * (0.65 + 0.07 * k)
            dumbbell(P, M, c, x, y0 + 0.01, y1 - 0.01, z, r)
    return done(piece, P, c, ao)


def rower(piece="rower-244", W=0.61, L=2.44):
    """air rower (generic): fan housing + monitor at +Y, monorail sloping down to the rear foot at −Y, sliding seat."""
    c, ao, M = piece_setup(piece, 1024)
    hl = L / 2
    P = [
        box("foot_r", -0.20, 0.20, -hl, -hl + 0.07, 0.0, 0.05, M["steel_black"], 0.004, 1, c),
        box("rear_leg", -0.04, 0.04, -hl + 0.01, -hl + 0.07, 0.05, 0.32, M["steel_black"], 0.004, 1, c),
        sbox("rail", -0.045, 0.045, -hl, -hl + 0.05, 0.30, 0.36, M["metal"], 0.003, 1, c),
        box("foot_f", -W / 2, W / 2, hl - 0.30, hl - 0.22, 0.0, 0.05, M["steel_black"], 0.004, 1, c),
        box("body", -0.10, 0.10, 0.45, hl - 0.15, 0.05, 0.42, M["steel_black"], 0.02, 2, c),
        rod("fan", (-0.16, hl - 0.27, 0.48), (0.16, hl - 0.27, 0.48), 0.27, M["plastic"], c, seg=24),
        rod("fan_hub", (-0.17, hl - 0.27, 0.48), (0.17, hl - 0.27, 0.48), 0.06, M["metal"], c, seg=12),
        rod("arm", (0.0, 0.55, 0.42), (0.0, 0.42, 0.98), 0.02, M["steel_black"], c, seg=8),
        box("monitor", -0.11, 0.11, 0.37, 0.40, 0.92, 1.08, M["plastic"], 0.008, 1, c),
        box("screen", -0.09, 0.09, 0.365, 0.371, 0.95, 1.06, M["screen"], 0.0, 1, c),
        rod("handle", (-0.28, 0.42, 0.52), (0.28, 0.42, 0.52), 0.016, M["vinyl"], c, seg=10),
    ]
    rail = P[2]  # stretch the rail: rear at −Y, up to the body, low at the back
    for vv in rail.data.vertices:
        if vv.co.y > -hl + 0.03:
            vv.co.y = 0.50
        vv.co.z += 0.10 if vv.co.y > 0 else 0.0
    for s in (-1, 1):  # footrests, angled plates
        P.append(sbox("footrest", s * 0.11 - 0.065, s * 0.11 + 0.065, 0.20, 0.26, 0.32, 0.50, M["plastic"], 0.006, 1, c, dy=0.10))
        P.append(box("strap", s * 0.11 - 0.06, s * 0.11 + 0.06, 0.24, 0.27, 0.40, 0.43, M["vinyl"], 0.004, 1, c))
    P.append(box("seat", -0.14, 0.14, -0.45, -0.17, 0.39, 0.46, M["vinyl"], 0.02, 2, c))
    P.append(box("seat_carriage", -0.07, 0.07, -0.42, -0.20, 0.35, 0.39, M["plastic"], 0.004, 1, c))
    return done(piece, P, c, ao)


def treadmill(piece="treadmill-199", W=0.90, L=1.99, H=1.50):
    """folding-class home treadmill: deck + belt, motor hood at +Y, 2 uprights, console and handrails."""
    c, ao, M = piece_setup(piece, 1024)
    hw, hl = W / 2, L / 2
    P = [
        box("deck", -hw + 0.05, hw - 0.05, -hl, hl - 0.30, 0.04, 0.17, M["plastic"], 0.01, 2, c),
        box("belt", -0.25, 0.25, -hl + 0.04, hl - 0.32, 0.17, 0.19, M["rubber"], 0.006, 1, c),
        box("hood", -hw + 0.05, hw - 0.05, hl - 0.40, hl, 0.0, 0.30, M["plastic"], 0.03, 2, c),
        box("hood_accent", -0.25, 0.25, hl - 0.405, hl - 0.395, 0.18, 0.24, M["accent"], 0.0, 1, c),
    ]
    for s in (-1, 1):
        P.append(box("side_rail", s * 0.33 - 0.07, s * 0.33 + 0.07, -hl, hl - 0.38, 0.04, 0.20, M["steel_dark"], 0.008, 2, c))
        P.append(box("foot", s * 0.36 - 0.03, s * 0.36 + 0.03, -hl + 0.02, -hl + 0.10, 0.0, 0.04, M["rubber"], 0.003, 1, c))
        P.append(sbox("upright", s * (hw - 0.06) - 0.035, s * (hw - 0.06) + 0.035, hl - 0.22, hl - 0.12, 0.20, 1.26, M["steel_dark"],
                      0.006, 1, c, dy=-0.30))
        P.append(rod("handrail", (s * (hw - 0.06), 0.40, 1.08), (s * (hw - 0.06), -0.05, 1.05), 0.018, M["vinyl"], c, seg=10))
    P.append(sbox("console", -hw, hw, 0.45, 0.62, 1.25, H, M["plastic"], 0.02, 2, c, dy=-0.06))
    P.append(box("display", -0.20, 0.20, 0.40, 0.42, 1.32, 1.44, M["screen"], 0.0, 1, c))
    return done(piece, P, c, ao)


def floor_mat(piece, W, L, t, mat, roll=0.0):
    """floor mat W × L × t; roll > 0: the head end (+Y) partly rolled up (yoga mat), radius `roll`."""
    c, ao, M = piece_setup(piece, 512)
    hl = L / 2
    P = [box("mat", -W / 2, W / 2, -hl, hl - 2 * roll, 0.0, t, M[mat], 0.002, 1, c)]
    if roll:
        P.append(rod("roll", (-W / 2, hl - roll, roll), (W / 2, hl - roll, roll), roll, M[mat], c, seg=16))
    return done(piece, P, c, ao)


# ---------------------------------------------------------------- registry of pieces
PIECES = {
    # gazebo / terrace
    "picnic-table-183": lambda n: picnic_table(n),
    "picnic-set-183": lambda n: picnic_set(n),
    "garden-bench-183": lambda n: bench(n, 1.83, 0.45),
    "outdoor-bench-120": lambda n: bench(n, 1.20, 0.40),
    "garden-bench-back-130": lambda n: bench(n, 1.30, 0.60, 0.85, back=True),
    "lounger-180": lambda n: lounger(n, 1.80, H=0.40),
    "lounger-195": lambda n: lounger(n, 1.95),
    "planter-50": lambda n: planter(n, 0.50, 0.50, 0.60, 1, 0.40, 3171),
    "planter-80": lambda n: planter(n, 0.80, 0.30, 0.40, 3, 0.25, 3172),
    "planter-80-sq": lambda n: planter(n, 0.80, 0.80, 0.50, 1, 0.55, 3173),
    "deck-box-120": lambda n: deck_box(n),
    "outdoor-table-120": lambda n: outdoor_table(n),
    "outdoor-chair-55": lambda n: outdoor_chair(n),
    # private gym
    "gym-rack-135": lambda n: gym_rack(n),
    "gym-bench-130": lambda n: gym_bench(n),
    "dumbbell-rack-100": lambda n: dumbbell_rack(n),
    "rower-244": lambda n: rower(n),
    "treadmill-199": lambda n: treadmill(n),
    "floor-mat-100": lambda n: floor_mat(n, 1.00, 2.00, 0.02, "rubber"),
    "yoga-mat-61": lambda n: floor_mat(n, 0.61, 1.83, 0.006, "mat_teal", roll=0.05),
}
SETS = {
    "terrace": list(PIECES)[:13],
    "gym": list(PIECES)[13:],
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
