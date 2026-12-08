"""3.12 stage A — furniture variants at real size (S/M/L, with/without backrest).

Sibling of ../3.11/build_bedroom.py: reuses its textures, materials, box(), bake_piece(),
export() and the 3.11 look (oak albedo on UV1, baked AO on UV2, bevel + weighted normals).
Run inside Blender (MCP execute_blender_code):
    ns = {}; exec(open(PATH).read(), ns); ns["build"]("bed-single-90")
Units: metres. Blender frame: X = width, -Y = front (→ glTF +Z), Z up, origin bottom-centre.
Raw exports land in 3.12/*.raw.glb (not committed), then gltf-transform → *.glb.
"""
import bpy, math, os

HERE = r"C:\Users\Costin\Documents\modulca\docs\research\blender-3d\3.12"
exec(open(os.path.join(os.path.dirname(HERE), "3.11", "build_bedroom.py")).read(), globals())
OUT = HERE  # export() reads the module-level OUT


def piece_setup(piece, ao_size):  # same as 3.11, own collection prefix
    coll = bpy.data.collections.get(f"MCA_3.12_{piece}") or bpy.data.collections.new(f"MCA_3.12_{piece}")
    if coll.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(coll)
    for o in list(coll.objects):
        bpy.data.objects.remove(o)
    img_name = f"AO_{piece}"
    if img_name in bpy.data.images:
        bpy.data.images.remove(bpy.data.images[img_name])
    ao = bpy.data.images.new(img_name, ao_size, ao_size, alpha=False)
    ao.generated_color = (1, 1, 1, 1)
    M = {k: make_mat(piece, k, ao) for k in SPEC}
    return coll, ao, M


# ---------------------------------------------------------------- beds
def bed_w(w, piece, head=0.95):
    """bed w × 2.00, same build as bed-double-140, parametrised on width."""
    c, ao, M = piece_setup(piece, 1024)
    hw = w / 2
    P = []
    for x in (-(hw - 0.08), hw - 0.08):
        for y in (-0.92, 0.86):
            P.append(box("leg", x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0, 0.12, M["wood_dark"], 0.004, 1, c))
    P.append(box("frame", -hw, hw, -1.00, 0.94, 0.12, 0.30, M["wood"], 0.008, 2, c))
    P.append(box("headboard", -hw, hw, 0.94, 1.00, 0.0, head, M["wood"], 0.008, 2, c))
    P.append(box("headpad", -(hw - 0.06), hw - 0.06, 0.90, 0.94, 0.42, head - 0.05, M["uphol"], 0.018, 3, c))
    P.append(box("mattress", -(hw - 0.02), hw - 0.02, -0.98, 0.90, 0.30, 0.50, M["linen"], 0.035, 3, c))
    P.append(box("duvet", -hw, hw, -1.00, 0.38, 0.36, 0.545, M["fabric"], 0.03, 3, c))
    if w < 1.2:  # one pillow
        P.append(box("pillow", -0.30, 0.30, 0.52, 0.86, 0.50, 0.64, M["linen"], 0.05, 4, c))
    else:
        for x in (-w * 0.23, w * 0.23):
            P.append(box("pillow", x - 0.28, x + 0.28, 0.52, 0.86, 0.50, 0.64, M["linen"], 0.05, 4, c))
    return bake_piece(piece, P, c, ao), ao


# ---------------------------------------------------------------- nightstands
def nightstand_w(w, d, h, piece):
    """nightstand-45 build scaled to w × d × h (plinth, carcass, 2 drawers, bar handles)."""
    c, ao, M = piece_setup(piece, 512)
    hw, y0, y1 = w / 2, -d / 2 + 0.03, d / 2
    mid = 0.08 + (h - 0.08) / 2
    P = [
        box("plinth", -(hw - 0.025), hw - 0.025, y0 + 0.02, y1 - 0.02, 0.0, 0.08, M["wood_dark"], 0.003, 1, c),
        box("body", -hw, hw, y0, y1, 0.08, h, M["wood"], 0.004, 2, c),
        box("drawer_top", -(hw - 0.015), hw - 0.015, y0 - 0.015, y0, mid + 0.0075, h - 0.015, M["wood"], 0.003, 2, c),
        box("drawer_low", -(hw - 0.015), hw - 0.015, y0 - 0.015, y0, 0.095, mid - 0.0075, M["wood"], 0.003, 2, c),
        box("handle_top", -0.06, 0.06, y0 - 0.03, y0 - 0.015, h - 0.055, h - 0.043, M["metal"], 0.003, 1, c),
        box("handle_low", -0.06, 0.06, y0 - 0.03, y0 - 0.015, mid - 0.06, mid - 0.048, M["metal"], 0.003, 1, c),
    ]
    return bake_piece(piece, P, c, ao), ao


# ---------------------------------------------------------------- dining tables
def table(w, d, piece, h=0.75):
    """dining table w × d × 0.75: 25 mm top, 80 mm apron, 50 mm square legs."""
    c, ao, M = piece_setup(piece, 1024 if w > 1.0 else 512)
    hw, hd, t, leg, inset = w / 2, d / 2, 0.025, 0.05, 0.04
    P = [box("top", -hw, hw, -hd, hd, h - t, h, M["wood"], 0.006, 2, c)]
    lx, ly = hw - inset - leg / 2, hd - inset - leg / 2
    for x in (-lx, lx):
        for y in (-ly, ly):
            P.append(box("leg", x - leg / 2, x + leg / 2, y - leg / 2, y + leg / 2, 0, h - t, M["wood"], 0.004, 2, c))
    ax, ay, a0 = lx - leg / 2, ly - leg / 2, h - t - 0.08  # aprons between the legs
    P.append(box("apron_f", -ax, ax, -ly - 0.01, -ly + 0.01, a0, h - t, M["wood"], 0.003, 1, c))
    P.append(box("apron_b", -ax, ax, ly - 0.01, ly + 0.01, a0, h - t, M["wood"], 0.003, 1, c))
    P.append(box("apron_l", -lx - 0.01, -lx + 0.01, -ay, ay, a0, h - t, M["wood"], 0.003, 1, c))
    P.append(box("apron_r", lx - 0.01, lx + 0.01, -ay, ay, a0, h - t, M["wood"], 0.003, 1, c))
    return bake_piece(piece, P, c, ao), ao


# ---------------------------------------------------------------- seating
def chair(piece, w=0.41, d=0.41, h=0.82, seat=0.45):
    """dining chair with backrest: oak frame, upholstered seat pad, 2 back rails."""
    c, ao, M = piece_setup(piece, 512)
    hw, hd, leg = w / 2, d / 2, 0.032
    P = []
    for x in (-(hw - leg / 2), hw - leg / 2):
        P.append(box("leg_f", x - leg / 2, x + leg / 2, -hd, -hd + leg, 0, seat - 0.03, M["wood"], 0.004, 1, c))
        P.append(box("leg_b", x - leg / 2, x + leg / 2, hd - leg, hd, 0, h, M["wood"], 0.004, 1, c))
    P.append(box("seat", -hw, hw, -hd, hd - leg, seat - 0.05, seat - 0.025, M["wood"], 0.004, 2, c))
    P.append(box("pad", -(hw - 0.015), hw - 0.015, -(hd - 0.015), hd - leg - 0.005, seat - 0.025, seat, M["uphol"], 0.012, 3, c))
    P.append(box("rail_top", -(hw - leg), hw - leg, hd - 0.026, hd - 0.006, h - 0.12, h - 0.02, M["wood"], 0.004, 2, c))
    P.append(box("rail_mid", -(hw - leg), hw - leg, hd - 0.026, hd - 0.006, seat + 0.12, seat + 0.17, M["wood"], 0.004, 2, c))
    P.append(box("stretcher_l", -hw + 0.008, -hw + 0.024, -hd + leg, hd - leg, 0.15, 0.17, M["wood"], 0.0, 1, c))
    P.append(box("stretcher_r", hw - 0.024, hw - 0.008, -hd + leg, hd - leg, 0.15, 0.17, M["wood"], 0.0, 1, c))
    return bake_piece(piece, P, c, ao), ao


def stool(piece, w=0.35, h=0.70):
    """bar stool without backrest: square padded seat, 4 legs, footrest ring at 0.25."""
    c, ao, M = piece_setup(piece, 512)
    hw, leg = w / 2, 0.03
    lx = hw - leg / 2 - 0.01
    P = [box("seat", -hw, hw, -hw, hw, h - 0.04, h - 0.015, M["wood"], 0.004, 2, c),
         box("pad", -(hw - 0.015), hw - 0.015, -(hw - 0.015), hw - 0.015, h - 0.015, h, M["uphol"], 0.01, 3, c)]
    for x in (-lx, lx):
        for y in (-lx, lx):
            P.append(box("leg", x - leg / 2, x + leg / 2, y - leg / 2, y + leg / 2, 0, h - 0.04, M["wood"], 0.004, 1, c))
    r0, r1, fz = lx - leg / 2, lx + leg / 2, 0.25
    P.append(box("foot_f", -lx, lx, -r1, -r0, fz, fz + 0.02, M["metal"], 0.003, 1, c))
    P.append(box("foot_b", -lx, lx, r0, r1, fz, fz + 0.02, M["metal"], 0.003, 1, c))
    P.append(box("foot_l", -r1, -r0, -lx, lx, fz + 0.03, fz + 0.05, M["metal"], 0.003, 1, c))
    P.append(box("foot_r", r0, r1, -lx, lx, fz + 0.03, fz + 0.05, M["metal"], 0.003, 1, c))
    return bake_piece(piece, P, c, ao), ao


PIECES = {
    "bed-single-80": lambda: bed_w(0.80, "bed-single-80", head=0.85),
    "bed-single-90": lambda: bed_w(0.90, "bed-single-90", head=0.85),
    "bed-double-120": lambda: bed_w(1.20, "bed-double-120"),  # 5.10b: compact double for 250 cm rooms
    "bed-double-160": lambda: bed_w(1.60, "bed-double-160"),
    "nightstand-40": lambda: nightstand_w(0.40, 0.35, 0.45, "nightstand-40"),
    "nightstand-55": lambda: nightstand_w(0.55, 0.40, 0.55, "nightstand-55"),
    "table-2-80": lambda: table(0.80, 0.80, "table-2-80"),
    "table-4-120": lambda: table(1.20, 0.75, "table-4-120"),
    "table-6-180": lambda: table(1.80, 0.90, "table-6-180"),
    "chair-back-41": lambda: chair("chair-back-41"),
    "stool-bar-35": lambda: stool("stool-bar-35"),
}


def build(name):
    ob, ao = PIECES[name]()
    d = ob.dimensions
    info = {"piece": ob.name, "tris": tri_count(ob), "dims_xyz_m": [round(d.x, 3), round(d.y, 3), round(d.z, 3)]}
    info["glb"] = export(ob, f"{ob.name}.raw.glb")
    return info
