"""
ModulCA - base STRUCTURE of the 3 x 3 m module, parametric (Blender 5.x).

One source for every 3D / drawing we derive later: corner posts, wall
frames (sides, plates, studs), battens on both faces, floor cassette, flat
roof joists. Layers (insulation, boards, cladding) are added later, on top of
this base, in their own collections.

Decisions it follows (docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md):
  exterior 3.00 x 3.00 m; wall 25 cm asymmetric (~10 cm outside the frame,
  10 cm frame, ~5 cm inside) -> clear interior 2.50 m; frame 2.60 m between
  posts; corner posts 10 x 10; frame members 10 x 5; battens 5 x 2.5 on both
  faces; studs at max 62.5 cm; each module stands alone (two frames side by
  side between modules); heights 2.50 / 3.00 / 3.30 = gap 0.15 + floor 0.25 +
  clear + flat roof 0.20.
Draft geometry, not checked by an engineer. Values marked (?) wait for Costin.

Origin: exterior corner of the module at (0, 0); z = 0 is the underside of the
floor cassette (the 0.15 m gap to the ground is below z = 0).

Run in Blender:   exec(open(PATH).read()); build_all()
Run headless:     blender --background --python module_structure.py -- OUT_DIR
"""
import math
import os
import sys

import bpy

# ---- parameters (m) ---------------------------------------------------------
EXT = 3.00                 # exterior side
OUT_LAYER = 0.10           # wall build-up outside the frame (battens + layers)
FRAME_D = 0.10             # frame depth (wall thickness of the timber frame)
IN_LAYER = 0.05            # wall build-up inside the frame -> interior 2.50
POST = 0.10                # corner post 10 x 10
MEMBER_W = 0.05            # frame member in-plane width (10 x 5)
STUD_SPACING = 0.625       # max stud spacing
BATTEN_T = 0.025           # batten thickness (5 x 2.5)
BATTEN_W = 0.05
BATTEN_SPACING = 0.40      # (?) horizontal batten grid, to confirm with Costin
GAP = 0.15                 # under the module (supports / screw piles)
FLOOR = 0.25               # floor cassette
FLOOR_JOIST_H = 0.20
ROOF = 0.20                # flat roof
ROOF_JOIST_H = 0.12
DECK = 0.022               # OSB deck (floor) / 0.018 roof, shown as a board
HEIGHTS = {"jos": 2.50, "mediu": 3.00, "inalt": 3.30}   # total from the ground

FRAME_IN = OUT_LAYER                      # outer face of the frame layer
FRAME_OUT = EXT - OUT_LAYER               # 2.90
FRAME_LEN = EXT - 2 * (OUT_LAYER + POST)  # 2.60 between posts

COLORS = {
    "Stalpi": (0.36, 0.24, 0.14, 1),
    "Cadre": (0.62, 0.45, 0.28, 1),
    "Montanti": (0.70, 0.53, 0.33, 1),
    "Sipci": (0.82, 0.68, 0.48, 1),
    "Pardoseala": (0.55, 0.40, 0.25, 1),
    "Acoperis": (0.55, 0.40, 0.25, 1),
    "Placi": (0.80, 0.74, 0.60, 1),
}


def clear_of(e):
    """Clear interior height for a total height e."""
    return round(e - GAP - FLOOR - ROOF, 3)


# ---- helpers ----------------------------------------------------------------
def material(name):
    m = bpy.data.materials.get("MCA_" + name)
    if m is None:
        m = bpy.data.materials.new("MCA_" + name)
        m.diffuse_color = COLORS[name]
        m.use_nodes = True
        bsdf = m.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = COLORS[name]
            bsdf.inputs["Roughness"].default_value = 0.8
    return m


def collection(name, parent):
    c = bpy.data.collections.new(name)
    parent.children.link(c)
    return c


def box(name, coll, x0, y0, z0, x1, y1, z1, kind, section=None):
    """Axis-aligned timber piece from corner (x0,y0,z0) to (x1,y1,z1)."""
    import bmesh
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    ob.scale = (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))
    ob.data.materials.append(material(kind))
    dims = sorted([abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)])
    ob["mca_kind"] = kind
    ob["mca_section_mm"] = section or f"{round(dims[0]*1000)}x{round(dims[1]*1000)}"
    ob["mca_length_mm"] = round(dims[2] * 1000)
    coll.objects.link(ob)
    return ob


# ---- one wall frame, built along +X in local coords, then placed -----------
def wall_frame(coll, side, z0, clear):
    """
    Frame between two corner posts on one side (N/E/S/W): side members,
    bottom/top plates, studs at <= 62.5 cm, battens on both faces.
    Local u runs along the wall (0..FRAME_LEN), d across (0 = outer face of
    frame layer, FRAME_D = inner face).
    """
    pieces = []
    L, H = FRAME_LEN, clear
    # side members (against posts) + plates
    pieces.append(("Latura_1", 0, 0, 0, MEMBER_W, FRAME_D, H, "Cadre"))
    pieces.append(("Latura_2", L - MEMBER_W, 0, 0, L, FRAME_D, H, "Cadre"))
    pieces.append(("Talpa_jos", MEMBER_W, 0, 0, L - MEMBER_W, FRAME_D, MEMBER_W, "Cadre"))
    pieces.append(("Talpa_sus", MEMBER_W, 0, H - MEMBER_W, L - MEMBER_W, FRAME_D, H, "Cadre"))
    # studs: equal bays not wider than STUD_SPACING (axis to axis)
    bays = math.ceil((L - MEMBER_W) / STUD_SPACING)
    step = (L - MEMBER_W) / bays
    for i in range(1, bays):
        u = MEMBER_W / 2 + i * step
        pieces.append((f"Montant_{i}", u - MEMBER_W / 2, 0, MEMBER_W, u + MEMBER_W / 2, FRAME_D, H - MEMBER_W, "Montanti"))
    # battens, both faces, horizontal, full frame length
    n = int((H - BATTEN_W) // BATTEN_SPACING) + 1
    gap = (H - BATTEN_W) / max(n - 1, 1)
    for i in range(n):
        z = i * gap
        pieces.append((f"Sipca_ext_{i+1}", 0, -BATTEN_T, z, L, 0, z + BATTEN_W, "Sipci"))
        pieces.append((f"Sipca_int_{i+1}", 0, FRAME_D, z, L, FRAME_D + BATTEN_T, z + BATTEN_W, "Sipci"))

    o = OUT_LAYER + POST  # where the frame starts along the wall
    for (nm, u0, d0, h0, u1, d1, h1, kind) in pieces:
        if side == "S":    # y = FRAME_IN face, along +x
            x0, x1, y0, y1 = o + u0, o + u1, FRAME_IN + d0, FRAME_IN + d1
        elif side == "N":  # y = FRAME_OUT face, along +x, outside is +y
            x0, x1, y0, y1 = o + u0, o + u1, FRAME_OUT - d1, FRAME_OUT - d0
        elif side == "W":  # x = FRAME_IN face, along +y
            x0, x1, y0, y1 = FRAME_IN + d0, FRAME_IN + d1, o + u0, o + u1
        else:              # E: x = FRAME_OUT face, along +y
            x0, x1, y0, y1 = FRAME_OUT - d1, FRAME_OUT - d0, o + u0, o + u1
        box(f"{side}_{nm}", coll, x0, y0, z0 + h0, x1, y1, z0 + h1, kind,
            "50x25" if kind == "Sipci" else "100x50")


# ---- one module ----------------------------------------------------------------
def build_module(variant, offset_x=0.0, root=None):
    total = HEIGHTS[variant]
    clear = clear_of(total)
    root = root or bpy.context.scene.collection
    mod = collection(f"Modul_{variant}_{int(total*100)}", root)
    mod["mca_total_m"] = total
    mod["mca_clear_m"] = clear
    mod["mca_note"] = "Structura de baza, orientativa (neverificata de inginer)"
    posts = collection(f"{variant}_Stalpi", mod)
    walls = collection(f"{variant}_Pereti", mod)
    floor = collection(f"{variant}_Pardoseala", mod)
    roof = collection(f"{variant}_Acoperis", mod)
    boards = collection(f"{variant}_Placi", mod)

    top_floor = FLOOR
    top_wall = FLOOR + clear
    # corner posts: floor underside to top of walls (roof joists sit on the ring)
    for nm, x, y in (("SV", FRAME_IN, FRAME_IN), ("SE", FRAME_OUT - POST, FRAME_IN),
                     ("NE", FRAME_OUT - POST, FRAME_OUT - POST), ("NV", FRAME_IN, FRAME_OUT - POST)):
        box(f"Stalp_{nm}", posts, x, y, 0, x + POST, y + POST, top_wall, "Stalpi", "100x100")

    # floor cassette: rim beams between posts + joists at <= 62.5 cm + deck
    zj0, zj1 = 0.0, FLOOR_JOIST_H
    a, b = FRAME_IN + POST, FRAME_OUT - POST
    box("Pardoseala_rim_S", floor, a, FRAME_IN, zj0, b, FRAME_IN + POST, zj1, "Pardoseala", "100x200")
    box("Pardoseala_rim_N", floor, a, FRAME_OUT - POST, zj0, b, FRAME_OUT, zj1, "Pardoseala", "100x200")
    span = b - a
    bays = math.ceil(span / STUD_SPACING)
    for i in range(1, bays):
        x = a + i * span / bays
        box(f"Pardoseala_grinda_{i}", floor, x - 0.025, FRAME_IN + POST, zj0, x + 0.025, FRAME_OUT - POST, zj1, "Pardoseala", "50x200")
    box("Pardoseala_rim_V", floor, FRAME_IN, a, zj0, FRAME_IN + POST, b, zj1, "Pardoseala", "100x200")
    box("Pardoseala_rim_E", floor, FRAME_OUT - POST, a, zj0, FRAME_OUT, b, zj1, "Pardoseala", "100x200")
    box("Pardoseala_OSB", boards, FRAME_IN, FRAME_IN, FLOOR - DECK, FRAME_OUT, FRAME_OUT, FLOOR, "Placi", "OSB 22")

    # walls, one collection per side (swap families later: plin / fereastra / usa / deschis)
    for side in ("S", "E", "N", "W"):
        c = collection(f"{variant}_Perete_{side}", walls)
        c["mca_family"] = "plin"
        wall_frame(c, side, top_floor, clear)

    # flat roof: ring beams on the frame line + joists + deck
    zr0, zr1 = top_wall, top_wall + ROOF_JOIST_H
    box("Acoperis_inel_S", roof, FRAME_IN, FRAME_IN, zr0, FRAME_OUT, FRAME_IN + POST, zr1, "Acoperis", "100x120")
    box("Acoperis_inel_N", roof, FRAME_IN, FRAME_OUT - POST, zr0, FRAME_OUT, FRAME_OUT, zr1, "Acoperis", "100x120")
    for i in range(1, bays):
        x = a + i * span / bays
        box(f"Acoperis_grinda_{i}", roof, x - 0.025, FRAME_IN + POST, zr0, x + 0.025, FRAME_OUT - POST, zr1, "Acoperis", "50x120")
    box("Acoperis_inel_V", roof, FRAME_IN, a, zr0, FRAME_IN + POST, b, zr1, "Acoperis", "100x120")
    box("Acoperis_inel_E", roof, FRAME_OUT - POST, a, zr0, FRAME_OUT, b, zr1, "Acoperis", "100x120")
    box("Acoperis_OSB", boards, 0, 0, zr1, EXT, EXT, zr1 + 0.018, "Placi", "OSB 18")

    # move the whole module; unique names per variant (jos_S_Montant_1 ...)
    for ob in [o for c in [mod, *mod.children_recursive] for o in c.objects]:
        ob.location.x += offset_x
        ob.name = f"{variant}_{ob.name.split('.')[0]}"
    return mod


def build_all(spacing=4.5):
    root = bpy.data.collections.get("MCA_Structura_Baza") or collection("MCA_Structura_Baza", bpy.context.scene.collection)
    for i, v in enumerate(("jos", "mediu", "inalt")):
        build_module(v, offset_x=i * spacing, root=root)
    bpy.context.scene.unit_settings.system = "METRIC"
    return root


def export(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out_dir, "MCA-modul-structura-baza.blend"))
    # every collection visible while exporting, so selection is exact
    def walk(lc):
        yield lc
        for c in lc.children:
            yield from walk(c)
    hidden = [lc for lc in walk(bpy.context.view_layer.layer_collection) if lc.hide_viewport]
    for lc in hidden:
        lc.hide_viewport = False
    for coll in bpy.data.collections["MCA_Structura_Baza"].children:
        for ob in bpy.context.view_layer.objects:
            ob.select_set(False)
        for ob in [o for c in [coll, *coll.children_recursive] for o in c.objects]:
            ob.select_set(True)
        bpy.ops.export_scene.gltf(filepath=os.path.join(out_dir, f"{coll.name}.glb"), use_selection=True, export_apply=True)
    for lc in hidden:
        lc.hide_viewport = True


if __name__ == "__main__" and "--" in sys.argv:
    out = sys.argv[sys.argv.index("--") + 1]
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    build_all()
    export(out)
