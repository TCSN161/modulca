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
  5.28 "jos_ingropat" (sunk low, R11): the same structure as "jos" but with
  2.20 m clear, set 0.15 m INTO a drained gravel dish: cassette underside at
  -0.15, top at +0.10, roof at +2.50 above the NATURAL ground (still P2).
Draft geometry, not checked by an engineer. Values marked (?) wait for Costin.

Origin: exterior corner of the module at (0, 0); z = 0 is the underside of the
floor cassette (the 0.15 m gap to the ground is below z = 0). Each module gets
a thin "Teren_natural" marker at the natural ground (z = -BASE[variant]: -0.15
on supports, +0.15 for the sunk module) and the custom properties mca_base_m /
mca_ground_z. build_all(ground_ref=True) instead puts z = 0 on the natural
ground for every module (sunk one 0.15 m lower).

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
GAP = 0.15                 # under the module (supports / screw piles)
FLOOR = 0.25               # floor cassette
FLOOR_JOIST_H = 0.20
ROOF = 0.20                # flat roof
ROOF_JOIST_H = 0.12
DECK = 0.022               # OSB deck (floor) / 0.018 roof, shown as a board
HEIGHTS = {"jos": 2.50, "jos_ingropat": 2.50, "mediu": 3.00, "inalt": 3.30}   # total above the natural ground
SUNK = 0.15                # 5.28: cassette underside below the natural ground (sunk low module)
# cassette underside relative to the natural ground, per variant (+ gap on supports, - when sunk)
BASE = {"jos": GAP, "jos_ingropat": -SUNK, "mediu": GAP, "inalt": GAP}
VARIANTS = ("jos", "jos_ingropat", "mediu", "inalt")   # low -> sunk low -> medium -> tall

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
    "Teren": (0.45, 0.55, 0.35, 0.35),
}


def clear_of(e, base=GAP):
    """Clear interior height for a total height e above the natural ground (base = cassette underside vs ground)."""
    return round(e - base - FLOOR - ROOF, 3)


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


# ---- one wall = frame (middle) + two removable face panels (sandwich) -------
# Elevation by Costin, 9 Dec 2026 (frame 2.60 wide). Along the wall (u, m):
#   frame sides 0-0.05 and 2.55-2.60; panel edge verticals 0.20-0.25 and
#   2.35-2.40; panel studs 10 wide at 0.65, 1.25, 1.85 (bays 0.40/0.50/0.50/0.40);
#   panel battens 5 high, every 0.35 m (0.30 clear), from 0.20 under the top.
# Assembly order: 1 posts, 2 frames, 3 face panels on the frame, 4 doors/windows.
PANEL_VERTICALS = [(0.20, 0.25), (0.65, 0.75), (1.25, 1.35), (1.85, 1.95), (2.35, 2.40)]
PANEL_STUD_D = 0.05        # (?) depth of the panel verticals, against the frame
PANEL_BATTEN_T = 0.025     # panel battens, outermost (finishes fixed on them)
PANEL_INNER_D = 0.025      # interior panel: one 2.5 cm plane (+ finish 2.5) = 5 cm
BATTEN_PITCH = 0.35        # axis to axis (0.05 batten + 0.30 clear)
BATTEN_TOP = 0.20          # top of the first batten under the top of the wall


def _place(coll, side, pieces, z0, kind, section):
    o = OUT_LAYER + POST  # where the frame starts along the wall
    for (nm, u0, d0, h0, u1, d1, h1) in pieces:
        if side == "S":    # outside is -y
            x0, x1, y0, y1 = o + u0, o + u1, FRAME_IN + d0, FRAME_IN + d1
        elif side == "N":  # outside is +y
            x0, x1, y0, y1 = o + u0, o + u1, FRAME_OUT - d1, FRAME_OUT - d0
        elif side == "W":  # outside is -x
            x0, x1, y0, y1 = FRAME_IN + d0, FRAME_IN + d1, o + u0, o + u1
        else:              # E: outside is +x
            x0, x1, y0, y1 = FRAME_OUT - d1, FRAME_OUT - d0, o + u0, o + u1
        box(f"{side}_{nm}", coll, x0, y0, z0 + h0, x1, y1, z0 + h1, kind, section)


def wall_frame(coll, side, z0, H):
    """Wall on one side: Cadru (middle) + Panou_ext + Panou_int, each its own collection."""
    L = FRAME_LEN
    cadru = collection(f"{coll.name}_Cadru", coll)
    _place(cadru, side, [
        ("Cadru_latura_1", 0, 0, 0, MEMBER_W, FRAME_D, H),
        ("Cadru_latura_2", L - MEMBER_W, 0, 0, L, FRAME_D, H),
        ("Cadru_grinda_sus", MEMBER_W, 0, H - 0.10, L - MEMBER_W, FRAME_D, H),
        ("Cadru_grinda_jos", MEMBER_W, 0, 0, L - MEMBER_W, FRAME_D, 0.10),
    ], z0, "Cadre", "100x50")

    n = int((H - BATTEN_TOP - 0.10) // BATTEN_PITCH) + 1
    tops = [H - BATTEN_TOP - i * BATTEN_PITCH for i in range(n)]

    # Exterior panel (7.5 cm): verticals 5 deep against the frame, battens 2.5 on
    # them; cladding (~2.5) fills the 10 cm outside the frame -> exterior 3.00.
    ext = collection(f"{coll.name}_Panou_ext", coll)
    ext["mca_removable"] = True
    _place(ext, side, [(f"Panou_ext_montant_{i+1}", u0, -PANEL_STUD_D, 0, u1, 0, H)
                       for i, (u0, u1) in enumerate(PANEL_VERTICALS)], z0, "Montanti", None)
    d0 = -PANEL_STUD_D - PANEL_BATTEN_T
    _place(ext, side, [(f"Panou_ext_sipca_{i+1}", PANEL_VERTICALS[0][0], d0, t - BATTEN_W, PANEL_VERTICALS[-1][1], -PANEL_STUD_D, t)
                       for i, t in enumerate(tops)], z0, "Sipci", "50x25")

    # Interior panel (Costin, 9 Dec: thin, so the interior stays 2.50 m): same
    # grid, one plane 2.5 deep (verticals laid flat, battens between them);
    # the finish board (gypsum-fibre 12.5 + reserve) goes straight on it = 5 cm.
    inn = collection(f"{coll.name}_Panou_int", coll)
    inn["mca_removable"] = True
    d0, d1 = FRAME_D, FRAME_D + PANEL_INNER_D
    _place(inn, side, [(f"Panou_int_montant_{i+1}", u0, d0, 0, u1, d1, H)
                       for i, (u0, u1) in enumerate(PANEL_VERTICALS)], z0, "Montanti", None)
    segs = []
    for i, t in enumerate(tops):
        for j in range(len(PANEL_VERTICALS) - 1):
            a, b = PANEL_VERTICALS[j][1], PANEL_VERTICALS[j + 1][0]
            segs.append((f"Panou_int_sipca_{i+1}_{j+1}", a, d0, t - BATTEN_W, b, d1, t))
    _place(inn, side, segs, z0, "Sipci", "50x25")


# ---- one module ----------------------------------------------------------------
def build_module(variant, offset_x=0.0, root=None, ground_ref=False):
    total = HEIGHTS[variant]
    base = BASE[variant]
    clear = clear_of(total, base)   # jos 1.90, jos_ingropat 2.20, mediu 2.40, inalt 2.70
    root = root or bpy.context.scene.collection
    mod = collection(f"Modul_{variant}_{int(total*100)}", root)
    mod["mca_total_m"] = total
    mod["mca_clear_m"] = clear
    mod["mca_base_m"] = base
    mod["mca_ground_z"] = 0.0 if ground_ref else -base
    mod["mca_note"] = "Structura de baza, orientativa (neverificata de inginer)"
    posts = collection(f"{variant}_Stalpi", mod)
    walls = collection(f"{variant}_Pereti", mod)
    floor = collection(f"{variant}_Pardoseala", mod)
    roof = collection(f"{variant}_Acoperis", mod)
    boards = collection(f"{variant}_Placi", mod)

    top_floor = FLOOR
    top_wall = FLOOR + clear
    # corner posts: floor underside up into the flat roof (top of the roof joists).
    # Pitched roofs (later): wall posts a bit shorter, roof posts come down between the frames.
    for nm, x, y in (("SV", FRAME_IN, FRAME_IN), ("SE", FRAME_OUT - POST, FRAME_IN),
                     ("NE", FRAME_OUT - POST, FRAME_OUT - POST), ("NV", FRAME_IN, FRAME_OUT - POST)):
        box(f"Stalp_{nm}", posts, x, y, 0, x + POST, y + POST, top_wall + ROOF_JOIST_H, "Stalpi", "100x100")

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
    box("Acoperis_inel_S", roof, a, FRAME_IN, zr0, b, FRAME_IN + POST, zr1, "Acoperis", "100x120")
    box("Acoperis_inel_N", roof, a, FRAME_OUT - POST, zr0, b, FRAME_OUT, zr1, "Acoperis", "100x120")
    for i in range(1, bays):
        x = a + i * span / bays
        box(f"Acoperis_grinda_{i}", roof, x - 0.025, FRAME_IN + POST, zr0, x + 0.025, FRAME_OUT - POST, zr1, "Acoperis", "50x120")
    box("Acoperis_inel_V", roof, FRAME_IN, a, zr0, FRAME_IN + POST, b, zr1, "Acoperis", "100x120")
    box("Acoperis_inel_E", roof, FRAME_OUT - POST, a, zr0, FRAME_OUT, b, zr1, "Acoperis", "100x120")
    box("Acoperis_OSB", boards, 0, 0, zr1, EXT, EXT, zr1 + 0.018, "Placi", "OSB 18")

    # natural ground marker (thin plate 0.6 m around the footprint), not a building part
    ground = collection(f"{variant}_Teren", mod)
    gz = -base
    box("Teren_natural", ground, -0.6, -0.6, gz - 0.005, EXT + 0.6, EXT + 0.6, gz, "Teren", None)

    # move the whole module; unique names per variant (jos_S_Montant_1 ...)
    dz = base if ground_ref else 0.0
    for ob in [o for c in [mod, *mod.children_recursive] for o in c.objects]:
        ob.location.x += offset_x
        ob.location.z += dz
        ob.name = f"{variant}_{ob.name.split('.')[0]}"
    return mod


# ---- 5.33: several modules with shared walls (Costin, 11 Dec 2026) ----------------
# One wall between neighbours, symmetric on the grid axis (frame on the axis,
# thin panel + finish on both faces, no cladding); one 10 x 10 post per grid node.
# Modules keep their 3.00 m box on a 2.75 m pitch, so neighbours overlap by one
# wall: a single module = build_module, two in a row = 5.75 m, three = 8.50 m.
WALL = OUT_LAYER + FRAME_D + IN_LAYER      # 0.25
PITCH = EXT - WALL                          # 2.75
AXIS_IN = (WALL - FRAME_D) / 2              # 0.075: shared frame, from the module edge


def _place_at(coll, side, pieces, z0, kind, section, ox, oy, inset, start):
    """Like _place, for a module at (ox, oy) with its own frame inset and start along the wall."""
    for (nm, u0, d0, h0, u1, d1, h1) in pieces:
        a, b = inset + min(d0, d1), inset + max(d0, d1)
        if side == "S":
            x0, x1, y0, y1 = ox + start + u0, ox + start + u1, oy + a, oy + b
        elif side == "N":
            x0, x1, y0, y1 = ox + start + u0, ox + start + u1, oy + EXT - b, oy + EXT - a
        elif side == "W":
            x0, x1, y0, y1 = ox + a, ox + b, oy + start + u0, oy + start + u1
        else:
            x0, x1, y0, y1 = ox + EXT - b, ox + EXT - a, oy + start + u0, oy + start + u1
        box(f"{side}_{nm}", coll, x0, y0, z0 + h0, x1, y1, z0 + h1, kind, section)


def _wall_at(coll, side, z0, H, ox, oy, inset, start, L, shared):
    """One wall: frame + panels. Exterior = outer panel + thin inner panel; shared = thin panel on both faces."""
    def put(c, pieces, kind, section):
        _place_at(c, side, pieces, z0, kind, section, ox, oy, inset, start)
    cadru = collection(f"{coll.name}_Cadru", coll)
    put(cadru, [
        ("Cadru_latura_1", 0, 0, 0, MEMBER_W, FRAME_D, H),
        ("Cadru_latura_2", L - MEMBER_W, 0, 0, L, FRAME_D, H),
        ("Cadru_grinda_sus", MEMBER_W, 0, H - 0.10, L - MEMBER_W, FRAME_D, H),
        ("Cadru_grinda_jos", MEMBER_W, 0, 0, L - MEMBER_W, FRAME_D, 0.10),
    ], "Cadre", "100x50")
    n = int((H - BATTEN_TOP - 0.10) // BATTEN_PITCH) + 1
    tops = [H - BATTEN_TOP - i * BATTEN_PITCH for i in range(n)]

    def thin_panel(name, d0, d1):
        c = collection(f"{coll.name}_{name}", coll)
        c["mca_removable"] = True
        put(c, [(f"{name}_montant_{i+1}", u0, d0, 0, u1, d1, H) for i, (u0, u1) in enumerate(PANEL_VERTICALS)], "Montanti", None)
        segs = []
        for i, t in enumerate(tops):
            for j in range(len(PANEL_VERTICALS) - 1):
                segs.append((f"{name}_sipca_{i+1}_{j+1}", PANEL_VERTICALS[j][1], d0, t - BATTEN_W, PANEL_VERTICALS[j + 1][0], d1, t))
        put(c, segs, "Sipci", "50x25")

    if shared:
        thin_panel("Panou_int_A", -PANEL_INNER_D, 0)
    else:
        ext = collection(f"{coll.name}_Panou_ext", coll)
        ext["mca_removable"] = True
        put(ext, [(f"Panou_ext_montant_{i+1}", u0, -PANEL_STUD_D, 0, u1, 0, H)
                  for i, (u0, u1) in enumerate(PANEL_VERTICALS)], "Montanti", None)
        d0 = -PANEL_STUD_D - PANEL_BATTEN_T
        put(ext, [(f"Panou_ext_sipca_{i+1}", PANEL_VERTICALS[0][0], d0, t - BATTEN_W, PANEL_VERTICALS[-1][1], -PANEL_STUD_D, t)
                  for i, t in enumerate(tops)], "Sipci", "50x25")
    thin_panel("Panou_int" if not shared else "Panou_int_B", FRAME_D, FRAME_D + PANEL_INNER_D)


def build_grid(cells, variant="inalt", root=None, name=None):
    """Modules at grid cells [(row, col), ...] (row 0 = north) with shared walls and one post per node."""
    total, base = HEIGHTS[variant], BASE[variant]
    clear = clear_of(total, base)
    cells = sorted(set(cells))
    occupied = set(cells)
    max_row = max(r for r, _ in cells)
    root = root or bpy.context.scene.collection
    grp = collection(name or f"Casa_{len(cells)}_module_{variant}", root)
    grp["mca_pitch_m"] = PITCH
    grp["mca_note"] = "Pereti comuni pe axa, stalp 10x10 la fiecare nod (orientativ, neverificat de inginer)"
    posts, walls = collection(f"{grp.name}_Stalpi", grp), collection(f"{grp.name}_Pereti", grp)
    floor, roof, boards = collection(f"{grp.name}_Pardoseala", grp), collection(f"{grp.name}_Acoperis", grp), collection(f"{grp.name}_Placi", grp)
    top_floor, top_wall = FLOOR, FLOOR + clear
    seen = set()

    def once(nm, coll, x0, y0, z0, x1, y1, z1, kind, section):
        key = (kind, round(x0, 3), round(y0, 3), round(z0, 3), round(x1, 3), round(y1, 3), round(z1, 3))
        if key not in seen:
            seen.add(key)
            box(nm, coll, x0, y0, z0, x1, y1, z1, kind, section)

    # neighbour of (row, col) on a side; Blender y points north, so north = row - 1
    step = {"N": (-1, 0), "S": (1, 0), "W": (0, -1), "E": (0, 1)}
    for (row, col) in cells:
        ox, oy = col * PITCH, (max_row - row) * PITCH
        nb = {s: (row + dr, col + dc) in occupied for s, (dr, dc) in step.items()}
        ins = {s: AXIS_IN if nb[s] else OUT_LAYER for s in step}
        tag = f"r{row}c{col}"
        # posts at the four nodes (deduplicated: neighbours share them)
        xs = (ox + ins["W"], ox + EXT - ins["E"] - POST)
        ys = (oy + ins["S"], oy + EXT - ins["N"] - POST)
        for x in xs:
            for y in ys:
                once(f"Stalp_{tag}", posts, x, y, 0, x + POST, y + POST, top_wall + ROOF_JOIST_H, "Stalpi", "100x100")
        # floor and roof: rim beams on the frame lines (shared ones once) + joists + decks
        ax, bx = xs[0] + POST, xs[1]
        ay, by = ys[0] + POST, ys[1]
        bays = math.ceil((bx - ax) / STUD_SPACING)
        for part, coll, z0, z1, sec, jsec in (("Pardoseala", floor, 0.0, FLOOR_JOIST_H, "100x200", "50x200"),
                                               ("Acoperis", roof, top_wall, top_wall + ROOF_JOIST_H, "100x120", "50x120")):
            once(f"{part}_rim_S_{tag}", coll, ax, ys[0], z0, bx, ay, z1, part, sec)
            once(f"{part}_rim_N_{tag}", coll, ax, by, z0, bx, by + POST, z1, part, sec)
            once(f"{part}_rim_V_{tag}", coll, xs[0], ay, z0, ax, by, z1, part, sec)
            once(f"{part}_rim_E_{tag}", coll, bx, ay, z0, bx + POST, by, z1, part, sec)
            for i in range(1, bays):
                x = ax + i * (bx - ax) / bays
                once(f"{part}_grinda_{tag}_{i}", coll, x - 0.025, ay, z0, x + 0.025, by, z1, part, jsec)
        # decks: to the outside of the frame on exterior sides, to the axis on shared sides
        e = {s: WALL / 2 if nb[s] else None for s in step}
        fx0, fx1 = ox + (e["W"] or FRAME_IN), ox + EXT - (e["E"] or OUT_LAYER)
        fy0, fy1 = oy + (e["S"] or FRAME_IN), oy + EXT - (e["N"] or OUT_LAYER)
        once(f"Pardoseala_OSB_{tag}", boards, fx0, fy0, FLOOR - DECK, fx1, fy1, FLOOR, "Placi", "OSB 22")
        rx0, rx1 = ox + (e["W"] or 0), ox + EXT - (e["E"] or 0)
        ry0, ry1 = oy + (e["S"] or 0), oy + EXT - (e["N"] or 0)
        once(f"Acoperis_OSB_{tag}", boards, rx0, ry0, top_wall + ROOF_JOIST_H, rx1, ry1, top_wall + ROOF_JOIST_H + 0.018, "Placi", "OSB 18")
        # walls: exterior sides always; a shared wall once, by the north / west module (as in the app)
        for side in ("S", "E", "N", "W"):
            if nb[side] and side in ("N", "W"):
                continue
            along = side in ("S", "N")
            start = (ins["W"] if along else ins["S"]) + POST
            L = EXT - (ins["E"] if along else ins["N"]) - POST - start
            c = collection(f"{grp.name}_{tag}_Perete_{side}", walls)
            c["mca_family"] = "comun" if nb[side] else "plin"
            _wall_at(c, side, top_floor, clear, ox, oy, ins[side], start, L, nb[side])

    grp["mca_base_m"] = base  # z = 0 at the underside of the floor cassette, as build_module
    bpy.context.scene.unit_settings.system = "METRIC"
    return grp


def build_row(n, variant="inalt", root=None):
    """n modules in a row: n x 2.75 + 0.25 m (2 = 5.75, 3 = 8.50)."""
    return build_grid([(0, c) for c in range(n)], variant, root, name=f"Casa_{n}_in_linie_{variant}")


def build_all(spacing=4.5, ground_ref=False):
    root = bpy.data.collections.get("MCA_Structura_Baza") or collection("MCA_Structura_Baza", bpy.context.scene.collection)
    for i, v in enumerate(VARIANTS):
        build_module(v, offset_x=i * spacing, root=root, ground_ref=ground_ref)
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
