"""3.15 — annex kit B0 P1 at real size: sauna, summer kitchen, workshop/shed, garden office.

Generic shapes only (B0 §0 #6: brand CAD is for reading sizes, never redistributed).
Sibling of ../3.12/build_variants.py: reuses the 3.11 helpers (box, bake_piece, export, AO on UV2,
bevel + weighted normals) and adds a few materials (aspen, pegboard, glass, steels, plastics).
Run inside Blender (MCP execute_blender_code):
    ns = {}; exec(open(PATH).read(), ns); ns["build"]("sauna-bench-50-120")
Units: metres. Blender frame: X = width, -Y = front (→ glTF +Z), Z up, origin bottom-centre.
Raw exports land in 3.15/*.raw.glb (not committed), then gltf-transform → public/models/real/*.glb.
Sizes: docs/research/2026-12-02-B0-real-furniture-sources.md §1.2–1.5, §3 P1.
"""
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Matrix

HERE = r"C:\Users\Costin\Documents\modulca\docs\research\blender-3d\3.15"
exec(open(os.path.join(os.path.dirname(HERE), "3.11", "build_bedroom.py")).read(), globals())
OUT = HERE  # export() reads the module-level OUT

# ---------------------------------------------------------------- extra textures + materials
def tinted_wood(name, light, dark, size=1024):
    if name in bpy.data.images:
        return bpy.data.images[name]
    u = np.linspace(0, 1, size, endpoint=False)
    U, V = np.meshgrid(u, u)
    tau = 2 * math.pi
    warp = (0.010 * np.sin(tau * (2 * U + 0.3)) + 0.006 * np.sin(tau * (5 * U + 3 * V))
            + 0.004 * np.sin(tau * (11 * U - 2 * V + 0.7)))
    rings = 0.5 + 0.5 * np.sin(tau * (30 * V + 10 * warp))
    fine = 0.5 + 0.5 * np.sin(tau * (180 * V + 1.5 * np.sin(tau * 7 * U)))
    t = np.clip(0.45 * rings ** 2.5 + 0.15 * fine, 0, 1)
    light, dark = np.array(light), np.array(dark)
    rgb = light[None, None, :] * (1 - t[..., None]) + dark[None, None, :] * t[..., None]
    rgba = np.concatenate([rgb, np.ones((size, size, 1))], axis=2).astype(np.float32)
    img = bpy.data.images.new(name, size, size, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def pegboard_image(size=512):
    """hardboard with 25 mm hole grid: 40 holes per 1 m tile (UV1 cube, 1 tile = 1 m) → tileable."""
    name = "T_pegboard"
    if name in bpy.data.images:
        return bpy.data.images[name]
    u = (np.arange(size) + 0.5) / size
    U, V = np.meshgrid(u, u)
    fu, fv = (U * 40) % 1 - 0.5, (V * 40) % 1 - 0.5
    hole = (fu ** 2 + fv ** 2) < 0.16 ** 2
    base = np.array([0.50, 0.37, 0.24]); dark = np.array([0.05, 0.04, 0.03])
    rgb = np.where(hole[..., None], dark[None, None, :], base[None, None, :])
    rgba = np.concatenate([rgb, np.ones((size, size, 1))], axis=2).astype(np.float32)
    img = bpy.data.images.new(name, size, size, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


TEX = {
    True: lambda: wood_image(),
    "aspen": lambda: tinted_wood("T_wood_aspen", (0.86, 0.74, 0.57), (0.76, 0.62, 0.45)),
    "peg": lambda: pegboard_image(),
}

SPEC.update({  # base colour (linear), roughness, metallic, texture key, [alpha]
    "aspen": ((0.86, 0.74, 0.57), 0.6, 0.0, "aspen"),
    "pegboard": ((0.50, 0.37, 0.24), 0.8, 0.0, "peg"),
    "glass_bronze": ((0.45, 0.33, 0.20), 0.05, 0.0, False, 0.35),
    "steel_dark": ((0.035, 0.035, 0.04), 0.45, 0.7, False),
    "steel_black": ((0.025, 0.025, 0.028), 0.5, 0.6, False),
    "galv": ((0.50, 0.52, 0.54), 0.45, 1.0, False),
    "stone": ((0.16, 0.16, 0.165), 0.55, 0.0, False),
    "rocks": ((0.20, 0.19, 0.18), 0.9, 0.0, False),
    "rubber": ((0.02, 0.02, 0.02), 0.9, 0.0, False),
    "plastic": ((0.03, 0.03, 0.032), 0.6, 0.0, False),
    "mesh_fab": ((0.06, 0.065, 0.07), 0.95, 0.0, False),
    "paint_blue": ((0.07, 0.14, 0.24), 0.4, 0.2, False),
    "white": ((0.80, 0.80, 0.79), 0.5, 0.0, False),
    "screen": ((0.008, 0.009, 0.011), 0.12, 0.0, False),
    "card": ((0.50, 0.36, 0.21), 0.9, 0.0, False),
    "bin": ((0.28, 0.31, 0.34), 0.6, 0.0, False),
    "red": ((0.45, 0.06, 0.04), 0.5, 0.0, False),
})


def make_mat(piece, kind, ao_img):  # 3.11 make_mat + texture key + alpha (overrides the exec'd one)
    name = f"{piece}_{kind}"
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    spec = SPEC[kind]
    col, rough, metal, tex = spec[:4]
    alpha = spec[4] if len(spec) > 4 else 1.0
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    nt.links.new(p.outputs["BSDF"], out.inputs["Surface"])
    if tex:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = TEX[tex]()
        uv1 = nt.nodes.new("ShaderNodeUVMap"); uv1.uv_map = "UVMap"
        nt.links.new(uv1.outputs["UV"], t.inputs["Vector"])
        nt.links.new(t.outputs["Color"], p.inputs["Base Color"])
    else:
        p.inputs["Base Color"].default_value = (*col, 1)
    if alpha < 1:
        p.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            m.blend_method = "BLEND"
    ao = nt.nodes.new("ShaderNodeTexImage"); ao.image = ao_img; ao.name = "AO"
    uv2 = nt.nodes.new("ShaderNodeUVMap"); uv2.uv_map = "UV2"
    nt.links.new(uv2.outputs["UV"], ao.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(ao.outputs["Color"], sep.inputs["Color"])
    g = nt.nodes.new("ShaderNodeGroup"); g.node_tree = gltf_group()
    nt.links.new(sep.outputs[0], g.inputs["Occlusion"])
    nt.nodes.active = ao
    return m


def piece_setup(piece, ao_size):
    coll = bpy.data.collections.get(f"MCA_3.15_{piece}") or bpy.data.collections.new(f"MCA_3.15_{piece}")
    if coll.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(coll)
    for o in list(coll.objects):
        bpy.data.objects.remove(o)
    # every piece sits at the origin: exclude the other pieces so they do not darken this AO bake
    for lc in bpy.context.view_layer.layer_collection.children:
        lc.exclude = lc.name.startswith("MCA_3.15_") and lc.name != coll.name
    img_name = f"AO_{piece}"
    if img_name in bpy.data.images:
        bpy.data.images.remove(bpy.data.images[img_name])
    ao = bpy.data.images.new(img_name, ao_size, ao_size, alpha=False)
    ao.generated_color = (1, 1, 1, 1)
    M = {k: make_mat(piece, k, ao) for k in SPEC}
    return coll, ao, M


# ---------------------------------------------------------------- extra primitives
def cylz(name, cx, cy, r, z0, z1, mat, seg=16, bevel=0.002, coll=None):
    """vertical cylinder (axis Z), centre (cx, cy)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=z1 - z0)
    for v in bm.verts:
        v.co = (cx + v.co.x, cy + v.co.y, (z0 + z1) / 2 + v.co.z)
    bm.to_mesh(me); bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    if bevel > 0:
        b = ob.modifiers.new("Bevel", "BEVEL")
        b.width = bevel; b.segments = 1; b.limit_method = "ANGLE"; b.harden_normals = True
    wn = ob.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL"); wn.keep_sharp = True
    return ob


def wheelx(name, cx, cy, r, w, mat, coll):
    """caster wheel: cylinder along X, resting on the floor."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=r, radius2=r, depth=w)
    for v in bm.verts:
        x, y, z = v.co
        v.co = (cx + z, cy + y, r + x)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    wn = ob.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL"); wn.keep_sharp = True
    return ob


def rock(name, cx, cy, cz, r, mat, coll, rnd):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
    for v in bm.verts:
        k = rnd.uniform(0.8, 1.15)
        v.co = (cx + v.co.x * k, cy + v.co.y * k, cz + v.co.z * k * 0.75)
    bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob


def rotz(ob, ang):
    """rotate mesh data about the piece origin (keeps object transform identity)."""
    ob.data.transform(Matrix.Rotation(ang, 4, "Z"))
    return ob


def finish(piece, P, c, ao, swap_uv=False):
    ob = bake_piece(piece, P, c, ao)
    if swap_uv:  # vertical grain on tall pieces (UV2/AO untouched)
        for dd in ob.data.uv_layers["UVMap"].data:
            dd.uv = (dd.uv[1], dd.uv[0])
    return ob, ao


# ================================================================ 1. SAUNA
def slats(P, M, c, x0, x1, y0, y1, top, mat="aspen", gap=0.012, t=0.028, target=0.095):
    """bench seat of slats running along X between y0..y1, top surface at `top`."""
    D = y1 - y0
    n = max(2, round((D + gap) / (target + gap)))
    sw = (D - (n - 1) * gap) / n
    for i in range(n):
        ya = y0 + i * (sw + gap)
        P.append(box("slat", x0, x1, ya, ya + sw, top - t, top, M[mat], 0.003, 1, c))


def bench_frames(P, M, c, x0, x1, y0, y1, top, t=0.028):
    """leg frames under a seat: 2 frames up to 1.3 m long, 3 above."""
    L = x1 - x0
    xs = [x0 + 0.10, x1 - 0.10] + ([(x0 + x1) / 2] if L > 1.3 else [])
    leg, z_r = 0.045, top - t
    for x in xs:
        for y in (y0 + 0.04, y1 - 0.04 - leg):
            P.append(box("leg", x - leg / 2, x + leg / 2, y, y + leg, 0, z_r, M["aspen"], 0.003, 1, c))
        P.append(box("rail", x - 0.02, x + 0.02, y0 + 0.02, y1 - 0.02, z_r - 0.07, z_r, M["aspen"], 0.003, 1, c))
        P.append(box("foot", x - 0.02, x + 0.02, y0 + 0.04, y1 - 0.04, 0.05, 0.10, M["aspen"], 0.003, 1, c))


def sauna_bench(L, D, piece, h=0.45):
    """free-standing sauna bench module L × D, seat at h (lower bench)."""
    c, ao, M = piece_setup(piece, 512 if L < 1.5 else 1024)
    P = []
    slats(P, M, c, -L / 2, L / 2, -D / 2, D / 2, h)
    bench_frames(P, M, c, -L / 2, L / 2, -D / 2, D / 2, h)
    return finish(piece, P, c, ao)


def backrest_parts(P, M, c, x0, x1, yb, z0):
    """wall backrest: 2–3 vertical battens (back, 0.07 deep) + 3 horizontal slats in front; 0.10 deep, 0.30 high."""
    L = x1 - x0
    xs = [x0 + 0.08, x1 - 0.08] + ([(x0 + x1) / 2] if L > 1.3 else [])
    for x in xs:
        P.append(box("batten", x - 0.02, x + 0.02, yb - 0.07, yb, z0, z0 + 0.30, M["aspen"], 0.003, 1, c))
    for i in range(3):
        z = z0 + 0.015 + i * 0.095
        P.append(box("back_slat", x0, x1, yb - 0.10, yb - 0.07, z, z + 0.08, M["aspen"], 0.004, 1, c))


def sauna_backrest(L, piece):
    c, ao, M = piece_setup(piece, 512)
    P = []
    backrest_parts(P, M, c, -L / 2, L / 2, 0.05, 0.0)
    return finish(piece, P, c, ao)


def sauna_bench_set(L, piece):
    """2-level set against the back wall: upper 60 deep at 0.95, lower 50 deep at 0.45 in front, backrest."""
    c, ao, M = piece_setup(piece, 1024)
    P = []
    yl0, yl1, yu0, yu1 = -0.55, -0.05, -0.05, 0.55
    slats(P, M, c, -L / 2, L / 2, yl0, yl1, 0.45)
    bench_frames(P, M, c, -L / 2, L / 2, yl0, yl1, 0.45)
    slats(P, M, c, -L / 2, L / 2, yu0, yu1, 0.95)
    bench_frames(P, M, c, -L / 2, L / 2, yu0, yu1, 0.95)
    P.append(box("riser", -L / 2, L / 2, yu0, yu0 + 0.02, 0.10, 0.85, M["aspen"], 0.003, 1, c))  # upper front skirt
    backrest_parts(P, M, c, -L / 2 + 0.05, L / 2 - 0.05, yu1, 1.05)
    return finish(piece, P, c, ao)


def sauna_heater(piece="sauna-heater-48"):
    """wall heater 48 × 31 × 54 (Vega-class 6 kW size, generic shape): steel shell, stones on top, 2 knobs."""
    c, ao, M = piece_setup(piece, 512)
    rnd = random.Random(315)
    hw, y0, y1, H, t = 0.24, -0.14, 0.155, 0.54, 0.012  # knobs reach y0 - 0.015 → 0.31 deep
    P = [
        box("base", -hw, hw, y0, y1 - 0.02, 0.0, 0.20, M["steel_dark"], 0.008, 2, c),
        box("wall_f", -hw, hw, y0, y0 + t, 0.20, H, M["steel_dark"], 0.004, 1, c),
        box("wall_b", -hw, hw, y1 - 0.02 - t, y1 - 0.02, 0.20, H, M["steel_dark"], 0.004, 1, c),
        box("wall_l", -hw, -hw + t, y0 + t, y1 - 0.02 - t, 0.20, H, M["steel_dark"], 0.004, 1, c),
        box("wall_r", hw - t, hw, y0 + t, y1 - 0.02 - t, 0.20, H, M["steel_dark"], 0.004, 1, c),
        box("bracket", -0.18, 0.18, y1 - 0.02, y1, 0.08, 0.46, M["metal"], 0.002, 1, c),
        box("vent", -0.20, 0.20, y0 - 0.002, y0, 0.24, 0.27, M["rocks"], 0.0, 1, c),
    ]
    for x in (-0.12, 0.12):
        P.append(cyl("knob", x, 0.10, 0.025, y0 - 0.015, y0, M["plastic"], 16, 0.003, c))
    for zc, r in ((0.45, 0.055), (0.50, 0.050)):  # 2 visible layers of stones
        for ix in range(4):
            for iy in range(2):
                x = -0.165 + ix * 0.11 + rnd.uniform(-0.02, 0.02)
                y = -0.06 + iy * 0.10 + rnd.uniform(-0.015, 0.015)
                P.append(rock("stone", x, y, zc, r * rnd.uniform(0.85, 1.0), M["rocks"], c, rnd))
    return finish(piece, P, c, ao)


def sauna_guard_rail(piece="sauna-rail-66"):
    """wooden guard rail around a wall heater, open to the wall: 0.66 × 0.42 × 0.80."""
    c, ao, M = piece_setup(piece, 512)
    W, D, H = 0.66, 0.42, 0.80
    x0, x1, y0, y1 = -W / 2, W / 2, -D / 2, D / 2
    t, sw = 0.022, 0.07
    P = []
    for z in (0.10, H - 0.07):  # rails: front + 2 sides
        P.append(box("rail_f", x0, x1, y0, y0 + t, z, z + 0.07, M["aspen"], 0.003, 1, c))
        P.append(box("rail_l", x0, x0 + t, y0 + t, y1, z, z + 0.07, M["aspen"], 0.003, 1, c))
        P.append(box("rail_r", x1 - t, x1, y0 + t, y1, z, z + 0.07, M["aspen"], 0.003, 1, c))
    for i in range(5):  # front slats
        x = x0 + 0.04 + i * (W - 0.08 - sw) / 4
        P.append(box("slat_f", x, x + sw, y0 - 0.0, y0 + t, 0.0, H, M["aspen"], 0.003, 1, c))
    for sx in (x0, x1 - t):
        for j in range(3):
            y = y0 + 0.08 + j * (D - 0.08 - sw) / 2
            P.append(box("slat_s", sx, sx + t, min(y, y1 - sw), min(y + sw, y1), 0.0, H, M["aspen"], 0.003, 1, c))
    return finish(piece, P, c, ao, swap_uv=True)


def sauna_door(piece="sauna-door-70"):
    """glass sauna door 70 × 190 (frame outside size), bronze glass leaf, wooden bar handle on the swing side (front)."""
    c, ao, M = piece_setup(piece, 512)
    W, H, j = 0.70, 1.90, 0.045
    P = [
        box("jamb_l", -W / 2, -W / 2 + j, -0.04, 0.04, 0.0, H, M["aspen"], 0.004, 1, c),
        box("jamb_r", W / 2 - j, W / 2, -0.04, 0.04, 0.0, H, M["aspen"], 0.004, 1, c),
        box("head", -W / 2 + j, W / 2 - j, -0.04, 0.04, H - j, H, M["aspen"], 0.004, 1, c),
        box("glass", -W / 2 + j + 0.004, W / 2 - j - 0.004, -0.044, -0.036, 0.01, H - j - 0.004, M["glass_bronze"], 0.0, 1, c),
    ]
    for z in (0.25, H - 0.30):  # hinges (left)
        P.append(box("hinge", -W / 2 + j - 0.01, -W / 2 + j + 0.05, -0.05, -0.036, z, z + 0.08, M["metal"], 0.002, 1, c))
    hx = W / 2 - j - 0.07
    P.append(box("handle", hx - 0.02, hx + 0.02, -0.10, -0.07, 0.90, 1.30, M["aspen"], 0.006, 2, c))
    for z in (0.95, 1.22):
        P.append(cyl("standoff", hx, z, 0.008, -0.07, -0.044, M["metal"], 8, 0.0, c))
    return finish(piece, P, c, ao, swap_uv=True)


# ================================================================ 2. SUMMER KITCHEN
def kitchen_unit(w, piece, sink=False):
    """base unit w × 0.60 × 0.90: plinth, carcass, oak fronts, 30 mm stone top; sink unit = basin + tap."""
    c, ao, M = piece_setup(piece, 512)
    hw, top0 = w / 2, 0.87
    P = [box("plinth", -(hw - 0.01), hw - 0.01, -0.22, 0.28, 0.0, 0.10, M["wood_dark"], 0.002, 1, c)]
    if not sink:
        P.append(box("carcass", -hw, hw, -0.265, 0.30, 0.10, top0, M["wood"], 0.004, 1, c))
    else:  # open above 0.71 so the basin is not filled: sides + back + front rail only
        P += [
            box("carcass", -hw, hw, -0.265, 0.30, 0.10, 0.71, M["wood"], 0.004, 1, c),
            box("side_l", -hw, -hw + 0.018, -0.265, 0.30, 0.71, top0, M["wood"], 0.0, 1, c),
            box("side_r", hw - 0.018, hw, -0.265, 0.30, 0.71, top0, M["wood"], 0.0, 1, c),
            box("back", -hw + 0.018, hw - 0.018, 0.282, 0.30, 0.71, top0, M["wood"], 0.0, 1, c),
        ]
    yf0, yf1 = -0.285, -0.265
    doors_top = top0 - 0.005
    if not sink:  # drawer above the door(s)
        P.append(box("drawer", -(hw - 0.003), hw - 0.003, yf0, yf1, top0 - 0.16, doors_top, M["wood"], 0.003, 2, c))
        P.append(box("h_drawer", -0.12, 0.12, -0.30, yf0, top0 - 0.06, top0 - 0.048, M["metal"], 0.002, 1, c))
        doors_top = top0 - 0.165
    n = 1 if w <= 0.6 else 2
    dw = (w - 0.006 - (n - 1) * 0.003) / n
    for i in range(n):
        x = -(hw - 0.003) + i * (dw + 0.003)
        P.append(box("door", x, x + dw, yf0, yf1, 0.105, doors_top, M["wood"], 0.003, 2, c))
        hx = x + dw - 0.05 if (n == 1 or i == 0) else x + 0.05
        P.append(box("h_door", hx - 0.006, hx + 0.006, -0.30, yf0, doors_top - 0.22, doors_top - 0.04, M["metal"], 0.002, 1, c))
    if not sink:
        P.append(box("top", -hw, hw, -0.30, 0.30, top0, 0.90, M["stone"], 0.003, 2, c))
    else:  # top with a 44 × 36 cut-out, 18 cm deep steel basin, tap at the back
        bx, by0, by1 = 0.22, -0.20, 0.16
        P += [
            box("top_f", -hw, hw, -0.30, by0, top0, 0.90, M["stone"], 0.003, 2, c),
            box("top_b", -hw, hw, by1, 0.30, top0, 0.90, M["stone"], 0.003, 2, c),
            box("top_l", -hw, -bx, by0, by1, top0, 0.90, M["stone"], 0.0, 1, c),
            box("top_r", bx, hw, by0, by1, top0, 0.90, M["stone"], 0.0, 1, c),
            box("basin_b", -bx, bx, by0, by1, 0.72, 0.73, M["metal"], 0.0, 1, c),
            box("basin_f", -bx, bx, by0, by0 + 0.008, 0.72, 0.895, M["metal"], 0.0, 1, c),
            box("basin_k", -bx, bx, by1 - 0.008, by1, 0.72, 0.895, M["metal"], 0.0, 1, c),
            box("basin_l", -bx, -bx + 0.008, by0, by1, 0.72, 0.895, M["metal"], 0.0, 1, c),
            box("basin_r", bx - 0.008, bx, by0, by1, 0.72, 0.895, M["metal"], 0.0, 1, c),
            cylz("tap", 0.0, 0.23, 0.018, 0.90, 1.16, M["metal"], 16, 0.002, c),
            box("spout", -0.012, 0.012, 0.03, 0.23, 1.13, 1.155, M["metal"], 0.004, 1, c),
            box("lever", 0.018, 0.07, 0.22, 0.24, 1.08, 1.095, M["metal"], 0.002, 1, c),
        ]
    return finish(piece, P, c, ao, swap_uv=True)  # vertical grain on the fronts


def gas_grill(piece="grill-gas-126"):
    """3-burner gas grill on a cart, lid closed: 1.26 × 0.61 × 1.16 (generic shape)."""
    c, ao, M = piece_setup(piece, 1024)
    P = []
    for x in (-0.26, 0.26):
        for y in (-0.20, 0.20):
            P.append(wheelx("caster", x, y, 0.035, 0.03, M["rubber"], c))
            P.append(box("fork", x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0.05, 0.08, M["metal"], 0.0, 1, c))
    P += [
        box("cart", -0.31, 0.31, -0.25, 0.25, 0.08, 0.80, M["steel_dark"], 0.006, 2, c),
        box("door_l", -0.305, -0.002, -0.265, -0.25, 0.11, 0.77, M["metal"], 0.004, 1, c),
        box("door_r", 0.002, 0.305, -0.265, -0.25, 0.11, 0.77, M["metal"], 0.004, 1, c),
        box("dh_l", -0.06, -0.045, -0.29, -0.265, 0.50, 0.70, M["steel_black"], 0.003, 1, c),
        box("dh_r", 0.045, 0.06, -0.29, -0.265, 0.50, 0.70, M["steel_black"], 0.003, 1, c),
        box("firebox", -0.31, 0.31, -0.24, 0.275, 0.80, 0.93, M["steel_dark"], 0.006, 2, c),
        box("panel", -0.31, 0.31, -0.29, -0.24, 0.80, 0.91, M["metal"], 0.006, 2, c),
        box("lid", -0.30, 0.30, -0.23, 0.275, 0.93, 1.16, M["steel_dark"], 0.085, 4, c),
        box("lid_bar", -0.22, 0.22, -0.335, -0.31, 1.035, 1.06, M["metal"], 0.008, 2, c),
        box("shelf_l", -0.63, -0.31, -0.24, 0.24, 0.885, 0.91, M["metal"], 0.004, 1, c),
        box("shelf_r", 0.31, 0.63, -0.24, 0.24, 0.885, 0.91, M["metal"], 0.004, 1, c),
        box("brace_l", -0.50, -0.31, -0.015, 0.015, 0.80, 0.885, M["steel_dark"], 0.0, 1, c),
        box("brace_r", 0.31, 0.50, -0.015, 0.015, 0.80, 0.885, M["steel_dark"], 0.0, 1, c),
    ]
    for x in (-0.18, 0.18):
        P.append(box("lid_post", x - 0.01, x + 0.01, -0.31, -0.22, 1.035, 1.06, M["metal"], 0.0, 1, c))
    for x in (-0.18, 0.0, 0.18):
        P.append(cyl("knob", x, 0.855, 0.025, -0.315, -0.29, M["plastic"], 16, 0.003, c))
    return finish(piece, P, c, ao)


def fridge_undercounter(piece="fridge-55-uc"):
    """under-counter fridge 0.55 × 0.58 × 0.85, flush grip at the top of the door."""
    c, ao, M = piece_setup(piece, 512)
    P = [
        box("feet", -0.25, 0.25, -0.24, 0.26, 0.0, 0.02, M["plastic"], 0.0, 1, c),
        box("body", -0.275, 0.275, -0.27, 0.29, 0.02, 0.85, M["appliance"], 0.01, 2, c),
        box("door", -0.272, 0.272, -0.29, -0.27, 0.03, 0.84, M["appliance"], 0.008, 2, c),
        box("grip", -0.20, 0.20, -0.291, -0.285, 0.78, 0.80, M["plastic"], 0.0, 1, c),
        box("vent", -0.20, 0.20, -0.282, -0.27, 0.022, 0.028, M["plastic"], 0.0, 1, c),
    ]
    return finish(piece, P, c, ao)


# ================================================================ 3. WORKSHOP / SHED
def workbench(L, piece):
    """workbench L × 0.60 × 0.84: 40 mm top, 70 mm legs, apron, lower shelf, 4-drawer block right."""
    c, ao, M = piece_setup(piece, 1024 if L > 1.4 else 512)
    hl, leg, i = L / 2, 0.07, 0.04
    P = [box("top", -hl, hl, -0.30, 0.30, 0.80, 0.84, M["wood"], 0.004, 2, c)]
    for x in (-hl + i, hl - i - leg):
        for y in (-0.30 + i, 0.30 - i - leg):
            P.append(box("leg", x, x + leg, y, y + leg, 0.0, 0.80, M["wood"], 0.003, 1, c))
    P.append(box("apron_b", -hl + i, hl - i, 0.30 - i - 0.02, 0.30 - i, 0.70, 0.80, M["wood"], 0.003, 1, c))
    P.append(box("shelf", -hl + i, hl - i, -0.30 + i, 0.30 - i, 0.13, 0.15, M["wood"], 0.003, 1, c))
    P.append(box("str_f", -hl + i, hl - i, -0.30 + i, -0.30 + i + 0.02, 0.08, 0.13, M["wood"], 0.0, 1, c))
    P.append(box("str_b", -hl + i, hl - i, 0.30 - i - 0.02, 0.30 - i, 0.08, 0.13, M["wood"], 0.0, 1, c))
    bx0, bx1 = hl - i - leg - 0.50, hl - i - leg
    P.append(box("drawer_box", bx0, bx1, -0.26, 0.26 - 0.02, 0.36, 0.80, M["wood_dark"], 0.003, 1, c))
    h = (0.80 - 0.36 - 0.012) / 4
    for k in range(4):
        z = 0.364 + k * (h + 0.003)
        P.append(box("drawer", bx0 + 0.004, bx1 - 0.004, -0.285, -0.26, z, z + h - 0.003, M["wood"], 0.003, 1, c))
        P.append(box("pull", (bx0 + bx1) / 2 - 0.06, (bx0 + bx1) / 2 + 0.06, -0.30, -0.285, z + h - 0.04, z + h - 0.028, M["metal"], 0.002, 1, c))
    P.append(box("apron_f", -hl + i, bx0, -0.30 + i, -0.30 + i + 0.02, 0.70, 0.80, M["wood"], 0.003, 1, c))
    return finish(piece, P, c, ao)


def storage_props(P, M, c, x0, x1, y0, y1, z, rnd, kinds=("card", "bin")):
    """a few boxes / bins / cans on a shelf, front ~2/3 filled."""
    x = x0 + 0.02
    while x < x1 - 0.18:
        kind = rnd.choice(kinds)
        bw = rnd.uniform(0.20, 0.34)
        if x + bw > x1 - 0.02:
            break
        if kind == "can":
            r = 0.08
            P.append(cylz("can", x + r, (y0 + y1) / 2, r, z, z + 0.19, M["metal"], 14, 0.002, c))
            bw = 2 * r
        else:
            bh, bd = rnd.uniform(0.16, 0.28), min(y1 - y0 - 0.04, rnd.uniform(0.30, 0.42))
            P.append(box(kind, x, x + bw, y1 - 0.02 - bd, y1 - 0.02, z, z + bh, M[kind], 0.004, 1, c))
        x += bw + rnd.uniform(0.02, 0.10)


def shelving_wood(piece="shelving-wood-89"):
    """pine shelving 0.89 × 0.50 × 1.79: 4 posts 45 mm, 5 boards, boxes on 3 boards."""
    c, ao, M = piece_setup(piece, 1024)
    rnd = random.Random(3151)
    W, D, H, p = 0.89, 0.50, 1.79, 0.045
    x0, x1, y0, y1 = -W / 2, W / 2, -D / 2, D / 2
    P = []
    for x in (x0, x1 - p):
        for y in (y0, y1 - p):
            P.append(box("post", x, x + p, y, y + p, 0.0, H, M["aspen"], 0.003, 1, c))
    levels = [0.10, 0.50, 0.90, 1.30, H - 0.022]
    for zb in levels:
        P.append(box("board", x0 + p, x1 - p, y0, y1, zb, zb + 0.022, M["aspen"], 0.003, 1, c))
    for zb in levels[:3]:
        storage_props(P, M, c, x0 + p, x1 - p, y0, y1, zb + 0.022, rnd, ("card", "card", "bin"))
    return finish(piece, P, c, ao)


def shelving_steel(piece="shelving-steel-85"):
    """galvanised boltless shelving 0.85 × 0.55 × 1.90: angle posts, 5 decks with lips, bins + cans."""
    c, ao, M = piece_setup(piece, 1024)
    rnd = random.Random(3152)
    W, D, H, a, t = 0.85, 0.55, 1.90, 0.035, 0.003
    x0, x1, y0, y1 = -W / 2, W / 2, -D / 2, D / 2
    P = []
    for sx, sy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
        ex = sx + (a if sx == x0 else -a); ey = sy + (a if sy == y0 else -a)
        P.append(box("post_x", min(sx, ex), max(sx, ex), min(sy, sy + (t if sy == y0 else -t)), max(sy, sy + (t if sy == y0 else -t)), 0.0, H, M["galv"], 0.0, 1, c))
        P.append(box("post_y", min(sx, sx + (t if sx == x0 else -t)), max(sx, sx + (t if sx == x0 else -t)), min(sy, ey), max(sy, ey), 0.0, H, M["galv"], 0.0, 1, c))
    levels = [0.08, 0.52, 0.96, 1.40, H - 0.035]
    for zb in levels:
        P.append(box("deck", x0 + t, x1 - t, y0 + t, y1 - t, zb + 0.028, zb + 0.032, M["galv"], 0.0, 1, c))
        P.append(box("lip_f", x0 + t, x1 - t, y0 + t, y0 + 0.01, zb, zb + 0.035, M["galv"], 0.0, 1, c))
        P.append(box("lip_b", x0 + t, x1 - t, y1 - 0.01, y1 - t, zb, zb + 0.035, M["galv"], 0.0, 1, c))
    for zb in levels[:3]:
        storage_props(P, M, c, x0 + a, x1 - a, y0, y1, zb + 0.032, rnd, ("bin", "bin", "can"))
    return finish(piece, P, c, ao)


def pegboard(piece="pegboard-120"):
    """tool wall: 1.20 × 0.05 × 0.80 hardboard with 25 mm holes on battens, a few hand tools (generic)."""
    c, ao, M = piece_setup(piece, 512)
    W, H = 1.20, 0.80
    P = [box("board", -W / 2, W / 2, 0.005, 0.011, 0.0, H, M["pegboard"], 0.002, 1, c)]
    for z in (0.03, H - 0.07):
        P.append(box("batten", -W / 2 + 0.02, W / 2 - 0.02, 0.011, 0.025, z, z + 0.04, M["wood_dark"], 0.0, 1, c))
    # hammer, saw, wrench set, screwdrivers, square (all hung on the front, y < 0.005)
    P += [
        box("hammer_h", -0.50, -0.475, -0.022, -0.003, 0.25, 0.55, M["wood"], 0.004, 1, c),
        box("hammer_k", -0.54, -0.43, -0.027, 0.002, 0.55, 0.585, M["steel_black"], 0.003, 1, c),
        box("saw_blade", -0.38, -0.08, -0.008, 0.003, 0.30, 0.42, M["metal"], 0.0, 1, c),
        box("saw_grip", -0.08, 0.02, -0.015, 0.003, 0.34, 0.46, M["red"], 0.006, 1, c),
        box("square", 0.10, 0.12, -0.006, 0.003, 0.20, 0.50, M["metal"], 0.0, 1, c),
        box("square_f", 0.10, 0.25, -0.006, 0.003, 0.20, 0.22, M["metal"], 0.0, 1, c),
        box("rail", 0.30, 0.56, -0.02, 0.003, 0.60, 0.615, M["steel_black"], 0.0, 1, c),
    ]
    for k in range(5):
        x = 0.32 + k * 0.05
        P.append(box("wrench", x - 0.008, x + 0.008, -0.012, 0.003, 0.42 - k * 0.02, 0.60, M["metal"], 0.002, 1, c))
    for k in range(4):
        x = -0.40 + k * 0.06
        P.append(cylz("sd_shaft", x, -0.012, 0.004, 0.62, 0.72, M["metal"], 8, 0.0, c))
        P.append(cylz("sd_grip", x, -0.012, 0.013, 0.72, 0.82 - 0.04, M["red"] if k % 2 else M["plastic"], 10, 0.002, c))
    return finish(piece, P, c, ao)


def tool_cabinet(piece="tool-cabinet-70"):
    """rolling tool cabinet 0.70 × 0.45 × 0.90, 5 drawers, full-width bar pulls, rubber top mat."""
    c, ao, M = piece_setup(piece, 512)
    hw = 0.35
    P = []
    for x in (-0.29, 0.29):
        for y in (-0.16, 0.16):
            P.append(wheelx("caster", x, y, 0.04, 0.035, M["rubber"], c))
            P.append(box("fork", x - 0.025, x + 0.025, y - 0.03, y + 0.03, 0.06, 0.10, M["metal"], 0.0, 1, c))
    P += [
        box("body", -hw, hw, -0.205, 0.225, 0.10, 0.885, M["paint_blue"], 0.005, 2, c),
        box("mat", -hw + 0.01, hw - 0.01, -0.195, 0.215, 0.885, 0.90, M["rubber"], 0.003, 1, c),
    ]
    heights = [0.09, 0.09, 0.12, 0.17, 0.25]
    z = 0.875
    for hgt in heights:
        z0 = z - hgt
        P.append(box("drawer", -hw + 0.015, hw - 0.015, -0.215, -0.205, z0 + 0.004, z - 0.004, M["paint_blue"], 0.003, 1, c))
        P.append(box("pull", -hw + 0.04, hw - 0.04, -0.225, -0.215, z - 0.03, z - 0.016, M["metal"], 0.002, 1, c))
        z = z0
    return finish(piece, P, c, ao)


# ================================================================ 4. GARDEN OFFICE
def desk(w, d, piece, h=0.74):
    """desk w × d × 0.74: 25 mm oak top, black steel 4-leg frame with rails."""
    c, ao, M = piece_setup(piece, 1024 if w > 1.4 else 512)
    hw, hd, leg, i = w / 2, d / 2, 0.045, 0.03
    t = 0.025
    P = [box("top", -hw, hw, -hd, hd, h - t, h, M["wood"], 0.004, 2, c)]
    lx, ly = hw - i - leg / 2, hd - i - leg / 2
    for x in (-lx, lx):
        for y in (-ly, ly):
            P.append(box("leg", x - leg / 2, x + leg / 2, y - leg / 2, y + leg / 2, 0.0, h - t, M["steel_black"], 0.003, 1, c))
        P.append(box("rail_s", x - 0.01, x + 0.01, -ly, ly, h - t - 0.06, h - t, M["steel_black"], 0.0, 1, c))
    P.append(box("rail_b", -lx, lx, ly - 0.01, ly + 0.01, h - t - 0.06, h - t, M["steel_black"], 0.0, 1, c))
    P.append(box("rail_f", -lx, lx, -ly - 0.01, -ly + 0.01, h - t - 0.04, h - t, M["steel_black"], 0.0, 1, c))
    return finish(piece, P, c, ao)


def office_chair(piece="office-chair-65"):
    """swivel office chair: 5-star base Ø 0.65 on casters, gas lift, padded seat, mesh back, arms; seat 0.47, back 1.00."""
    c, ao, M = piece_setup(piece, 512)
    P = [box("seat", -0.25, 0.25, -0.25, 0.22, 0.42, 0.49, M["mesh_fab"], 0.03, 3, c)]  # parts[0]: unrotated
    R = 0.32  # base Ø ≈ 0.69 over the casters → bbox ≈ 0.66 × 0.62, fits a 0.65 slot ±5 %
    for k in range(5):
        a = math.radians(90 + 72 * k)
        arm = box("arm", 0.03, R, -0.02, 0.02, 0.07, 0.10, M["plastic"], 0.006, 1, c)
        P.append(rotz(arm, a))
        cx, cy = R * math.cos(a), R * math.sin(a)
        P.append(cylz("caster", cx, cy, 0.025, 0.0, 0.05, M["plastic"], 12, 0.004, c))
        P.append(cylz("stem", cx, cy, 0.008, 0.05, 0.075, M["metal"], 6, 0.0, c))
    P += [
        cylz("hub", 0, 0, 0.045, 0.07, 0.11, M["plastic"], 16, 0.004, c),
        cylz("lift", 0, 0, 0.025, 0.11, 0.42, M["metal"], 16, 0.0, c),
        box("mech", -0.10, 0.10, -0.10, 0.10, 0.39, 0.42, M["plastic"], 0.004, 1, c),
        box("spine", -0.04, 0.04, 0.20, 0.25, 0.40, 0.62, M["plastic"], 0.006, 1, c),
        box("back", -0.23, 0.23, 0.22, 0.27, 0.56, 1.00, M["mesh_fab"], 0.025, 3, c),
    ]
    for x in (-0.265, 0.265):
        P.append(box("arm_post", x - 0.015, x + 0.015, -0.02, 0.06, 0.47, 0.64, M["plastic"], 0.004, 1, c))
        P.append(box("arm_pad", x - 0.035, x + 0.035, -0.12, 0.10, 0.64, 0.67, M["plastic"], 0.01, 2, c))
    return finish(piece, P, c, ao)


def monitor(piece="monitor-27"):
    """27-inch monitor on a stand: 0.61 × 0.20 × 0.45."""
    c, ao, M = piece_setup(piece, 512)
    P = [
        box("base", -0.13, 0.13, -0.10, 0.10, 0.0, 0.014, M["steel_black"], 0.004, 1, c),
        box("neck", -0.035, 0.035, 0.03, 0.05, 0.014, 0.30, M["steel_black"], 0.004, 1, c),
        box("panel", -0.305, 0.305, -0.02, 0.012, 0.095, 0.45, M["plastic"], 0.004, 1, c),
        box("back_hump", -0.15, 0.15, 0.012, 0.03, 0.18, 0.36, M["plastic"], 0.01, 2, c),
        box("screen", -0.297, 0.297, -0.0205, -0.019, 0.11, 0.442, M["screen"], 0.0, 1, c),
    ]
    return finish(piece, P, c, ao)


def drawer_unit(piece="drawer-unit-42"):
    """mobile pedestal 0.42 × 0.55 × 0.57 on casters: 2 small drawers + 1 file drawer."""
    c, ao, M = piece_setup(piece, 512)
    hw = 0.21
    P = []
    for x in (-0.16, 0.16):
        for y in (-0.21, 0.21):
            P.append(cylz("caster", x, y, 0.022, 0.0, 0.045, M["plastic"], 10, 0.004, c))
    P.append(box("body", -hw, hw, -0.25, 0.275, 0.045, 0.57, M["white"], 0.004, 2, c))
    z = 0.565
    for hgt in (0.12, 0.12, 0.27):
        z0 = z - hgt
        P.append(box("front", -hw + 0.003, hw - 0.003, -0.265, -0.25, max(z0, 0.05) + 0.002, z - 0.002, M["wood"], 0.003, 2, c))
        P.append(box("pull", -0.07, 0.07, -0.275, -0.265, z - 0.035, z - 0.024, M["metal"], 0.002, 1, c))
        z = z0
    return finish(piece, P, c, ao)


# ---------------------------------------------------------------- registry of pieces
PIECES = {
    # sauna
    "sauna-bench-50-120": lambda: sauna_bench(1.20, 0.50, "sauna-bench-50-120"),
    "sauna-bench-50-180": lambda: sauna_bench(1.80, 0.50, "sauna-bench-50-180"),
    "sauna-bench-60-120": lambda: sauna_bench(1.20, 0.60, "sauna-bench-60-120"),
    "sauna-bench-60-180": lambda: sauna_bench(1.80, 0.60, "sauna-bench-60-180"),
    "sauna-bench-set-180": lambda: sauna_bench_set(1.80, "sauna-bench-set-180"),
    "sauna-heater-48": sauna_heater,
    "sauna-rail-66": sauna_guard_rail,
    "sauna-backrest-120": lambda: sauna_backrest(1.20, "sauna-backrest-120"),
    "sauna-door-70": sauna_door,
    # summer kitchen
    "kitchen-counter-60": lambda: kitchen_unit(0.60, "kitchen-counter-60"),
    "kitchen-counter-80": lambda: kitchen_unit(0.80, "kitchen-counter-80"),
    "kitchen-sink-80": lambda: kitchen_unit(0.80, "kitchen-sink-80", sink=True),
    "grill-gas-126": gas_grill,
    "fridge-55-uc": fridge_undercounter,
    # workshop / shed
    "workbench-120": lambda: workbench(1.20, "workbench-120"),
    "workbench-170": lambda: workbench(1.70, "workbench-170"),
    "shelving-wood-89": shelving_wood,
    "shelving-steel-85": shelving_steel,
    "pegboard-120": pegboard,
    "tool-cabinet-70": tool_cabinet,
    # garden office
    "desk-160": lambda: desk(1.60, 0.80, "desk-160"),
    "desk-120": lambda: desk(1.20, 0.60, "desk-120"),
    "office-chair-65": office_chair,
    "monitor-27": monitor,
    "drawer-unit-42": drawer_unit,
}

SETS = {
    "sauna": [k for k in PIECES if k.startswith("sauna-")],
    "kitchen": ["kitchen-counter-60", "kitchen-counter-80", "kitchen-sink-80", "grill-gas-126", "fridge-55-uc"],
    "workshop": ["workbench-120", "workbench-170", "shelving-wood-89", "shelving-steel-85", "pegboard-120", "tool-cabinet-70"],
    "office": ["desk-160", "desk-120", "office-chair-65", "monitor-27", "drawer-unit-42"],
}


def build(name):
    ob, ao = PIECES[name]()
    d = ob.dimensions
    info = {"piece": ob.name, "tris": tri_count(ob), "dims_xyz_m": [round(d.x, 3), round(d.y, 3), round(d.z, 3)]}
    info["glb"] = export(ob, f"{ob.name}.raw.glb")
    return info


def build_set(set_name):
    return [build(n) for n in SETS[set_name]]


def preview(names, path, res=(1600, 700)):
    """contact sheet: the given pieces in a row on a floor, EEVEE, 3/4 front view (−Y = front)."""
    sc = bpy.context.scene
    want = {f"MCA_3.15_{n}" for n in names}
    for lc in bpy.context.view_layer.layer_collection.children:
        lc.exclude = lc.name.startswith("MCA_3.15_") and lc.name not in want
    gap, row_max = 0.35, 5.2
    rows, cur, wsum = [], [], 0.0
    for n in names:  # wrap into rows of ≤ row_max m
        w = bpy.data.objects[n].dimensions.x
        if cur and wsum + w > row_max:
            rows.append(cur); cur, wsum = [], 0.0
        cur.append(n); wsum += w + gap
    rows.append(cur)
    obs, span = [], 0.0
    for r, row in enumerate(rows):
        x, robs = 0.0, []
        for n in row:
            ob = bpy.data.objects[n]
            ob.location = (x + ob.dimensions.x / 2, r * 1.9, 0)
            x += ob.dimensions.x + gap
            robs.append(ob)
        for o in robs:
            o.location.x -= (x - gap) / 2
        span = max(span, x - gap)
        obs += robs
    yc = (len(rows) - 1) * 1.9 / 2
    # floor, light, camera (created once, kept out of the MCA_ collections)
    if "PV_floor" not in bpy.data.objects:
        me = bpy.data.meshes.new("PV_floor")
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30); bm.to_mesh(me); bm.free()
        fl = bpy.data.objects.new("PV_floor", me); sc.collection.objects.link(fl)
        m = bpy.data.materials.new("PV_floor"); m.use_nodes = True
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.55, 0.55, 0.53, 1)
        me.materials.append(m)
        sun = bpy.data.objects.new("PV_sun", bpy.data.lights.new("PV_sun", "SUN"))
        sun.data.energy = 3.5; sun.data.angle = math.radians(8)
        sun.rotation_euler = (math.radians(50), 0, math.radians(-35)); sc.collection.objects.link(sun)
        cam = bpy.data.objects.new("PV_cam", bpy.data.cameras.new("PV_cam")); sc.collection.objects.link(cam)
    cam = bpy.data.objects["PV_cam"]
    hmax = max(o.dimensions.z for o in obs)
    cam.data.type = "ORTHO"  # same scale everywhere → sizes comparable on the sheet
    cam.data.ortho_scale = max(span * 1.2, 2.6)
    dist = 12.0
    cam.location = (span * 0.06, yc - dist * 0.88, dist * 0.45 + hmax * 0.3)
    target = (0, yc + 0.2, hmax * 0.35)
    d = [target[i] - cam.location[i] for i in range(3)]
    cam.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    sc.camera = cam
    if sc.world is None:
        sc.world = bpy.data.worlds.new("PV_world")
    sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.75, 0.78, 0.82, 1)
    sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.9
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = "AgX"
    sc.render.filepath = path  # PNG; the committed sheets are JPEG copies (3.15-*.jpg)
    bpy.ops.render.render(write_still=True)
    return path
