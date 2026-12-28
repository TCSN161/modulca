"""3.16 — bathroom set (B0 P2) at real size: wall-hung WC, washbasins, mirror, showers.

Own generic geometry only (no third-party files). Reuses the 3.11 / 3.15 helpers.
Run headless, from anywhere (does not touch an open Blender session):
    blender -b --factory-startup -P build_bathroom.py [-- preview.png]
then: sh compress.sh <names>
Units: metres. Blender frame: X = width, -Y = front (→ glTF +Z), Z up, origin bottom-centre.
Sizes: docs/research/2026-12-02-B0-real-furniture-sources.md §1.6,
docs/research/2026-12-02-R1b-neufert-page-refs.md §3.5 (WC in-wall cistern 40×60, shower ≥ 80×80).
"""
import bpy, bmesh, math, os, sys

BATH = os.path.dirname(os.path.abspath(__file__))
_base = os.path.join(os.path.dirname(BATH), "3.15")
_src = open(os.path.join(_base, "build_annex_kit.py"), encoding="utf-8").read()
_src = "\n".join(f"HERE = {_base!r}" if line.startswith("HERE = ") else line for line in _src.splitlines())
exec(compile(_src, "build_annex_kit.py", "exec"), globals())
OUT = BATH  # export() reads the module-level OUT

SPEC.update({  # base colour (linear), roughness, metallic, texture key, [alpha]
    "ceramic": ((0.83, 0.83, 0.81), 0.12, 0.0, False),
    "chrome": ((0.68, 0.70, 0.72), 0.22, 0.45, False),
    "mirror_glass": ((0.66, 0.76, 0.80), 0.06, 0.1, False),  # no env map in the app: metal reads black
    "glass_clear": ((0.55, 0.72, 0.74), 0.04, 0.0, False, 0.22),
    "plaster": ((0.66, 0.65, 0.62), 0.7, 0.0, False),
    "shadow": ((0.05, 0.05, 0.05), 0.9, 0.0, False),
})


# ---------------------------------------------------------------- shapes
def ring_se(hw, yf, yb, z, nf=2.2, nb=2.2, seg=48):
    """closed outline at height z: superellipse, half width hw, front yf (−Y), back yb;
    exponent nf on the front half, nb on the back half (2 = ellipse, large = rectangle)."""
    yc, ry = (yf + yb) / 2, (yb - yf) / 2
    pts = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        cs, sn = math.cos(a), math.sin(a)
        n = nf if sn < 0 else nb
        pts.append((hw * math.copysign(abs(cs) ** (2 / n), cs), yc + ry * math.copysign(abs(sn) ** (2 / n), sn), z))
    return pts


def loft(name, rings, mat, coll, cap0=True, cap1=True, smooth=True):
    """skin consecutive outlines (same point count) into one mesh."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vr = [[bm.verts.new(p) for p in r] for r in rings]
    n = len(vr[0])
    for a, b in zip(vr, vr[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    if cap0:
        bm.faces.new(list(reversed(vr[0])))
    if cap1:
        bm.faces.new(vr[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for poly in me.polygons:
        poly.use_smooth = smooth
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    wn = ob.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL"); wn.keep_sharp = True
    me.set_sharp_from_angle(angle=math.radians(50))
    return ob


def tube(name, pts, r, mat, coll, seg=10):
    """round pipe through a polyline."""
    from mathutils import Vector
    pts = [Vector(p) for p in pts]
    rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        ref = Vector((1, 0, 0)) if abs(t.x) < 0.9 else Vector((0, 1, 0))
        u = t.cross(ref).normalized(); w = t.cross(u).normalized()
        rings.append([tuple(p + r * (math.cos(2 * math.pi * k / seg) * u + math.sin(2 * math.pi * k / seg) * w))
                      for k in range(seg)])
    return loft(name, rings, mat, coll)


def done(piece, P, c, ao):
    ob = bake_piece(piece, P, c, ao, samples=64)
    return ob, ao


# ================================================================ WC, wall-hung, cistern in a 10 cm pre-wall
def wc(piece, seat_top):
    """0.40 × 0.60 overall (pre-wall 0.10 + bowl 0.50 × 0.36), h 1.14; seat_top 0.42 / 0.48."""
    c, ao, M = piece_setup(piece, 512)
    yb = 0.20  # pre-wall front face
    dz = seat_top - 0.42
    P = [
        box("prewall", -0.20, 0.20, yb, 0.30, 0.0, 1.12, M["plaster"], 0.004, 1, c),
        box("ledge", -0.20, 0.20, yb - 0.004, 0.30, 1.12, 1.14, M["white"], 0.003, 1, c),
        box("plate", -0.12, 0.12, yb - 0.010, yb, 0.90, 1.06, M["chrome"], 0.006, 2, c),
        box("btn_big", -0.095, 0.010, yb - 0.015, yb - 0.010, 0.925, 1.035, M["chrome"], 0.004, 1, c),
        box("btn_small", 0.022, 0.095, yb - 0.015, yb - 0.010, 0.925, 1.035, M["chrome"], 0.004, 1, c),
    ]
    levels = [  # z, half width, front y, back-half exponent
        (0.070, 0.095, -0.06, 4.0), (0.085, 0.118, -0.11, 4.0), (0.140, 0.138, -0.185, 4.0),
        (0.230, 0.160, -0.250, 4.5), (0.310, 0.175, -0.288, 5.0), (0.375, 0.180, -0.300, 5.0),
        (0.390, 0.178, -0.298, 5.0),
    ]
    P.append(loft("bowl", [ring_se(a, yf, yb, z + dz, 2.1, nb) for z, a, yf, nb in levels], M["ceramic"], c))
    P.append(loft("gap", [ring_se(0.166, -0.286, yb - 0.03, z + dz, 2.1, 4.0) for z in (0.390, 0.396)], M["shadow"], c))
    seat = [(0.396, 0.174, -0.296), (0.399, 0.178, -0.300), (0.406, 0.178, -0.300), (0.408, 0.175, -0.297),
            (0.409, 0.175, -0.297), (0.411, 0.178, -0.300), (0.417, 0.174, -0.296), (0.420, 0.150, -0.272)]
    P.append(loft("seat_lid", [ring_se(a, yf, yb - 0.025, z + dz, 2.1, 4.0) for z, a, yf in seat], M["ceramic"], c))
    for x in (-0.075, 0.075):
        P.append(box("hinge", x - 0.022, x + 0.022, yb - 0.045, yb - 0.015, 0.390 + dz, 0.420 + dz, M["chrome"], 0.006, 2, c))
    return done(piece, P, c, ao)


# ================================================================ washbasins
def basin_top(P, M, c, W, D, z0, rim, deck=0.095):
    """ceramic basin block W × D from z0 to rim with a sunk bowl and a tap deck at the back."""
    hw, yf, yb = W / 2, -D / 2, D / 2
    bw = min(hw - 0.055, 0.27)  # bowl half width
    iyf, iyb = yf + 0.040, yb - deck
    n = 7.0

    def r(a, f, b, z, e=n):
        return ring_se(a, f, b, z, e, e, 64)

    rings = [
        r(hw - 0.006, yf + 0.006, yb, z0, 16), r(hw, yf, yb, z0 + 0.006, 16), r(hw, yf, yb, rim - 0.005, 16),
        r(hw - 0.005, yf + 0.005, yb - 0.002, rim, 16),
        r(bw + 0.008, iyf - 0.008, iyb + 0.008, rim), r(bw, iyf, iyb, rim - 0.008),
        r(bw - 0.018, iyf + 0.018, iyb - 0.018, rim - 0.070), r(bw - 0.055, iyf + 0.050, iyb - 0.045, rim - 0.092),
    ]
    P.append(loft("basin", rings, M["ceramic"], c, cap0=True, cap1=True))
    yc = (iyf + iyb) / 2
    P.append(cylz("drain", 0, yc, 0.022, rim - 0.093, rim - 0.088, M["chrome"], 16, 0.001, c))
    # mixer tap on the deck: body, spout towards the front, lever
    ty = yb - deck / 2
    P.append(cylz("tap_body", 0, ty, 0.021, rim, rim + 0.135, M["chrome"], 16, 0.003, c))
    P.append(tube("spout", [(0, ty, rim + 0.105), (0, ty - 0.07, rim + 0.118), (0, ty - 0.125, rim + 0.112),
                            (0, ty - 0.135, rim + 0.090)], 0.012, M["chrome"], c))
    P.append(box("lever", -0.011, 0.011, ty - 0.075, ty + 0.015, rim + 0.150, rim + 0.170, M["chrome"], 0.007, 2, c))
    P.append(cylz("lever_neck", 0, ty, 0.012, rim + 0.133, rim + 0.152, M["chrome"], 12, 0.001, c))


def vanity(piece, W, D, rim=0.85):
    """oak cabinet with two drawers on a recessed plinth under a ceramic basin; overall h = rim + 0.17 (tap)."""
    c, ao, M = piece_setup(piece, 1024)
    P = []
    hw, yf, yb = W / 2, -D / 2, D / 2
    top, bot = rim - 0.11, 0.12
    mid = (top + bot) / 2
    P.append(box("plinth", -hw + 0.03, hw - 0.03, yf + 0.10, yb, 0.0, bot, M["steel_black"], 0.002, 1, c))
    P.append(box("carcass", -hw + 0.008, hw - 0.008, yf + 0.040, yb, bot, top, M["wood"], 0.004, 2, c))
    for z0, z1 in ((bot, mid - 0.003), (mid + 0.003, top - 0.012)):
        P.append(box("drawer", -hw + 0.008, hw - 0.008, yf + 0.022, yf + 0.040, z0, z1, M["wood"], 0.003, 2, c))
        P.append(box("handle", -W * 0.22, W * 0.22, yf + 0.008, yf + 0.022, z1 - 0.040, z1 - 0.028, M["steel_black"], 0.003, 1, c))
    basin_top(P, M, c, W, D, top, rim)
    return done(piece, P, c, ao)


def basin_low(piece="basin-low-100", W=1.0, D=0.5, rim=0.70):
    """accessible basin: shallow wall-hung ceramic, open underneath for a wheelchair, trap against the wall."""
    c, ao, M = piece_setup(piece, 512)
    P = []
    basin_top(P, M, c, W, D, rim - 0.11, rim)
    yb = D / 2
    P.append(tube("trap", [(0, 0.03, rim - 0.10), (0, 0.03, 0.46), (0, 0.07, 0.42), (0, 0.13, 0.42), (0, 0.18, 0.38),
                           (0, 0.18, 0.0)], 0.022, M["chrome"], c))  # waste to the floor, knees stay free
    P.append(cylz("rosette_base", 0, 0.03, 0.035, rim - 0.115, rim - 0.108, M["chrome"], 16, 0.001, c))
    P.append(cylz("rosette_floor", 0, 0.18, 0.045, 0.0, 0.008, M["chrome"], 16, 0.001, c))
    return done(piece, P, c, ao)


# ================================================================ mirror (hung by the layout's mountY)
def mirror(piece="mirror-60", W=0.60, H=0.80):
    c, ao, M = piece_setup(piece, 256)

    def r(inset, y):  # outline in the X–Z plane, at depth y
        return [(x, y, z) for x, z, _ in ring_se(W / 2 - inset, inset, H - inset, 0.0, 9, 9, 64)]

    P = [
        loft("frame", [r(0.0, 0.015), r(0.0, -0.011), r(0.003, -0.015), r(0.014, -0.015), r(0.016, -0.009)],
             M["steel_black"], c, cap0=True, cap1=False),
        loft("glass", [r(0.0155, -0.0095), r(0.0165, -0.010)], M["mirror_glass"], c, cap0=False, cap1=True, smooth=False),
    ]
    return done(piece, P, c, ao)


# ================================================================ showers
def riser(P, M, c, x, yb):
    """thermostatic column on the back wall: mixer, hand shower on a slider, rain head on an arm (top 2.10)."""
    y = yb - 0.045
    P.append(tube("column", [(x, y, 1.08), (x, y, 2.02), (x, y - 0.03, 2.08), (x, y - 0.09, 2.088),
                             (x, y - 0.24, 2.088)], 0.012, M["chrome"], c))
    for z in (1.20, 1.98):
        P.append(box("clamp", x - 0.018, x + 0.018, y, yb, z, z + 0.03, M["chrome"], 0.005, 1, c))
    P.append(cylz("rain_head", x, y - 0.24, 0.12, 2.062, 2.076, M["chrome"], 32, 0.003, c))
    P.append(cylz("rain_neck", x, y - 0.24, 0.018, 2.076, 2.10, M["chrome"], 12, 0.002, c))
    P.append(box("mixer", x - 0.15, x + 0.15, y - 0.025, y + 0.025, 1.04, 1.09, M["chrome"], 0.018, 3, c))
    for sx in (-0.175, 0.175):
        P.append(box("knob", x + sx - 0.025, x + sx + 0.025, y - 0.028, y + 0.028, 1.037, 1.093, M["chrome"], 0.022, 3, c))
    for sx in (-0.08, 0.08):
        P.append(box("union", x + sx - 0.02, x + sx + 0.02, y, yb, 1.045, 1.085, M["chrome"], 0.008, 2, c))
    hx = x + 0.09
    P.append(box("holder", x, hx, y - 0.035, y - 0.01, 1.58, 1.61, M["chrome"], 0.006, 1, c))
    P.append(tube("hand", [(hx, y - 0.025, 1.52), (hx, y - 0.04, 1.66), (hx, y - 0.075, 1.72)], 0.014, M["chrome"], c))
    P.append(tube("hand_head", [(hx, y - 0.068, 1.712), (hx, y - 0.095, 1.742)], 0.042, M["chrome"], c, 16))
    P.append(tube("hose", [(x - 0.06, y - 0.01, 1.04), (x - 0.05, y - 0.03, 0.80), (x + 0.02, y - 0.05, 0.68),
                           (x + 0.08, y - 0.05, 0.80), (hx + 0.02, y - 0.04, 1.15), (hx, y - 0.025, 1.52)],
                  0.007, M["chrome"], c, 8))


def shower(piece, W, D, side):
    """tray W × D, one fixed glass screen on side +1 (right) / −1 (left), walk-in from the front; h 2.10."""
    c, ao, M = piece_setup(piece, 512)
    hw, yf, yb = W / 2, -D / 2, D / 2
    lip = 0.035
    P = [
        box("tray_floor", -hw, hw, yf, yb, 0.0, 0.028, M["ceramic"], 0.006, 2, c),
        box("lip_f", -hw, hw, yf, yf + lip, 0.028, 0.05, M["ceramic"], 0.008, 2, c),
        box("lip_b", -hw, hw, yb - lip, yb, 0.028, 0.05, M["ceramic"], 0.008, 2, c),
        box("lip_l", -hw, -hw + lip, yf + lip, yb - lip, 0.028, 0.05, M["ceramic"], 0.008, 2, c),
        box("lip_r", hw - lip, hw, yf + lip, yb - lip, 0.028, 0.05, M["ceramic"], 0.008, 2, c),
        cylz("drain", 0, 0.05, 0.055, 0.028, 0.032, M["chrome"], 24, 0.001, c),
    ]
    gx0, gx1 = sorted((side * (hw - 0.022), side * (hw - 0.014)))
    P.append(box("glass", gx0, gx1, yf + 0.012, yb - 0.012, 0.05, 2.0, M["glass_clear"], 0.0, 1, c))
    px0, px1 = sorted((side * (hw - 0.030), side * (hw - 0.006)))
    P.append(box("profile_wall", px0, px1, yb - 0.025, yb, 0.05, 2.01, M["steel_black"], 0.002, 1, c))
    P.append(box("profile_end", px0, px1, yf + 0.006, yf + 0.020, 0.05, 2.01, M["steel_black"], 0.002, 1, c))
    P.append(box("profile_top", px0, px1, yf + 0.020, yb - 0.025, 1.99, 2.01, M["steel_black"], 0.002, 1, c))
    P.append(box("profile_bot", px0, px1, yf + 0.020, yb - 0.025, 0.045, 0.062, M["steel_black"], 0.002, 1, c))
    riser(P, M, c, -side * 0.06, yb)
    return done(piece, P, c, ao)


def shower_rollin(piece="shower-120-rollin", W=1.2, D=1.2):
    """barrier-free: flush tray, linear drain, fold-down seat and grab bar on the back wall; h 2.10."""
    c, ao, M = piece_setup(piece, 512)
    hw, yf, yb = W / 2, -D / 2, D / 2
    P = [
        box("tray", -hw, hw, yf, yb, 0.0, 0.015, M["ceramic"], 0.005, 2, c),
        box("drain_slot", -0.40, 0.40, yb - 0.16, yb - 0.10, 0.015, 0.018, M["chrome"], 0.001, 1, c),
        box("drain_dark", -0.38, 0.38, yb - 0.135, yb - 0.125, 0.018, 0.019, M["shadow"], 0.0, 1, c),
        box("seat", -0.50, -0.10, yb - 0.40, yb - 0.05, 0.46, 0.49, M["white"], 0.012, 2, c),
        box("seat_plate", -0.48, -0.12, yb - 0.05, yb, 0.40, 0.56, M["chrome"], 0.004, 1, c),
    ]
    for x in (-0.44, -0.16):
        P.append(tube("seat_arm", [(x, yb - 0.02, 0.30), (x, yb - 0.30, 0.46)], 0.012, M["chrome"], c))
    P.append(tube("grab", [(0.00, yb, 0.85), (0.00, yb - 0.07, 0.85), (0.50, yb - 0.07, 0.85), (0.50, yb, 0.85)],
                  0.016, M["chrome"], c))
    riser(P, M, c, 0.18, yb)
    return done(piece, P, c, ao)


PIECES = {
    "wc-wall-40": lambda n: wc(n, 0.42),
    "wc-wall-raised-40": lambda n: wc(n, 0.48),
    "vanity-60": lambda n: vanity(n, 0.60, 0.46),
    "vanity-80": lambda n: vanity(n, 0.80, 0.50),
    "vanity-100": lambda n: vanity(n, 1.00, 0.50),
    "basin-low-100": lambda n: basin_low(n),
    "mirror-60": lambda n: mirror(n),
    "shower-80x80": lambda n: shower(n, 0.80, 0.80, 1),
    "shower-80x80-left": lambda n: shower(n, 0.80, 0.80, -1),
    "shower-90x90": lambda n: shower(n, 0.90, 0.90, 1),
    "shower-80x90-left": lambda n: shower(n, 0.80, 0.90, -1),
    "shower-90x80": lambda n: shower(n, 0.90, 0.80, 1),
    "shower-90x80-left": lambda n: shower(n, 0.90, 0.80, -1),
    "shower-120-rollin": lambda n: shower_rollin(n),
}


def build(name):
    ob, ao = PIECES[name](name)
    d = ob.dimensions
    export(ob, f"{name}.raw.glb")
    print(f"BUILT {name} tris={tri_count(ob)} w={d.x:.3f} d={d.y:.3f} h={d.z:.3f}")


for o in list(bpy.data.objects):  # factory scene: cube, light, camera
    bpy.data.objects.remove(o)
for _n in PIECES:
    build(_n)
_args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if _args:
    for lc in bpy.context.view_layer.layer_collection.children:
        lc.exclude = False
    preview(list(PIECES), os.path.abspath(_args[0]), (1800, 1000))  # sets lights on first call
    bpy.context.scene.view_settings.exposure = -0.9
    bpy.ops.render.render(write_still=True)
    print("PREVIEW", _args[0])
