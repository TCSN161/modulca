"""1.10 — re-bake the AO of a finished real-size GLB, alone in a clean scene.

Why: the 3.11+ build scripts baked every piece with the other pieces still in the
scene at the origin (and the world AO distance at 10 m), so parts of many AO maps
are pure black (wardrobe-80: lower 0.6 m inside the bed). See 1.10-wardrobe-ao.md.

What: import public/models/real/X.glb into a temporary scene, rebuild one "AOUV"
layer from whichever UV each material's occlusionTexture uses, bake Cycles AO
(distance 0.5 m) into a new image of the same size, save it as PNG.
The GLB itself is NOT re-exported: 1.10-patch_ao.mjs swaps only the AO image,
so geometry, UVs, materials and compression stay byte-identical.

Run inside Blender (MCP execute_blender_code):
    ns = {}; exec(open(PATH).read(), ns); result = ns["rebake"](glb_path, out_png)
Works next to an open, unsaved .blend: own scene, everything removed afterwards.
"""
import bpy, json, struct

AO_DISTANCE = 0.5
SAMPLES = 64
MARGIN = 8


def _glb_json(path):
    with open(path, "rb") as f:
        b = f.read()
    n = struct.unpack_from("<I", b, 12)[0]
    return json.loads(b[20:20 + n])


def _ao_images(j):
    """image names used as occlusion (by any material)."""
    out = set()
    for m in j.get("materials", []):
        oc = m.get("occlusionTexture")
        if oc is None:
            continue
        t = j["textures"][oc["index"]]
        src = t.get("extensions", {}).get("EXT_texture_webp", {}).get("source", t.get("source"))
        out.add(j["images"][src].get("name"))
    return out


def rebake(glb_path, out_png):
    j = _glb_json(glb_path)
    ao_names = _ao_images(j)
    if len(ao_names) != 1:
        return {"skip": f"{len(ao_names)} AO images"}
    ao_name = ao_names.pop()

    win = bpy.context.window
    orig_scene = win.scene
    before = {k: set(getattr(bpy.data, k)) for k in ("objects", "meshes", "materials", "images", "node_groups", "textures", "worlds")}
    # the build scripts' own "glTF Material Output" group lacks sockets the 5.x importer expects
    old_groups = [g for g in bpy.data.node_groups if g.name == "glTF Material Output"]
    for g in old_groups:
        g.name = "glTF Material Output (1.10 parked)"
    sc = bpy.data.scenes.new("AO_rebake_tmp")
    world = bpy.data.worlds.new("AO_rebake_world")
    world.light_settings.distance = AO_DISTANCE
    sc.world = world
    win.scene = sc
    try:
        bpy.ops.import_scene.gltf(filepath=glb_path)
        obs = [o for o in sc.collection.all_objects if o.type == "MESH"]
        src_img = next((i for i in bpy.data.images if i not in before["images"] and i.name.startswith(ao_name)), None)
        if src_img is None:
            return {"error": "AO image not found after import"}
        W, H = src_img.size
        new = bpy.data.images.new("AO_rebaked", W, H, alpha=False)
        new.pixels.foreach_set([1.0] * (W * H * 4))  # white background: no dark bleed into mips

        # which UV layer feeds the AO in each material
        mat_uv = {}
        for o in obs:
            for slot in o.material_slots:
                m = slot.material
                if m is None or m.name in mat_uv:
                    continue
                uv = None
                for n in m.node_tree.nodes:
                    if n.type == "TEX_IMAGE" and n.image == src_img:
                        lk = n.inputs["Vector"].links
                        if lk and lk[0].from_node.type == "UVMAP":
                            uv = lk[0].from_node.uv_map or None
                        elif lk:  # mapping node chain → walk one step
                            fn = lk[0].from_node
                            l2 = fn.inputs[0].links if fn.inputs else []
                            if l2 and l2[0].from_node.type == "UVMAP":
                                uv = l2[0].from_node.uv_map or None
                        mat_uv[m.name] = uv or "__first__"
                        break

        stats = []
        for o in obs:
            me = o.data
            if not me.uv_layers:
                continue
            first = me.uv_layers[0].name
            ao_uv = me.uv_layers.new(name="AOUV")
            me.uv_layers.active = ao_uv  # Cycles bakes into the ACTIVE UV layer
            for p in me.polygons:
                m = o.material_slots[p.material_index].material if o.material_slots else None
                key = mat_uv.get(m.name) if m else None
                src_name = first if key in (None, "__first__") else key
                src = me.uv_layers.get(src_name) or me.uv_layers[first]
                for li in p.loop_indices:
                    ao_uv.data[li].uv = src.data[li].uv
            stats.append({"ob": o.name, "polys": len(me.polygons)})
            for slot in o.material_slots:
                m = slot.material
                if m is None:
                    continue
                nt = m.node_tree
                if "AO_rebake_tex" in nt.nodes:
                    nt.nodes.active = nt.nodes["AO_rebake_tex"]
                    continue
                t = nt.nodes.new("ShaderNodeTexImage"); t.name = "AO_rebake_tex"; t.image = new
                u = nt.nodes.new("ShaderNodeUVMap"); u.uv_map = "AOUV"
                nt.links.new(u.outputs["UV"], t.inputs["Vector"])
                nt.nodes.active = t

        sc.render.engine = "CYCLES"
        try:
            prefs = bpy.context.preferences.addons["cycles"].preferences
            prefs.compute_device_type = "OPTIX"; prefs.get_devices()
            for d in prefs.devices:
                d.use = d.type == "OPTIX"
            sc.cycles.device = "GPU"
        except Exception:
            sc.cycles.device = "CPU"
        sc.cycles.samples = SAMPLES
        sc.render.bake.margin = MARGIN
        sc.render.bake.use_selected_to_active = False
        sc.render.bake.target = "IMAGE_TEXTURES"
        vl = sc.view_layers[0]
        for o in sc.objects:
            o.select_set(o in obs)
        vl.objects.active = obs[0]
        with bpy.context.temp_override(window=win, scene=sc, view_layer=vl,
                                       selected_objects=obs, selected_editable_objects=obs, active_object=obs[0]):
            bpy.ops.object.bake(type="AO")
        new.filepath_raw = out_png
        new.file_format = "PNG"
        new.save()
        px = list(new.pixels[::4][: W * H])
        return {"ok": out_png, "size": [W, H], "ao_image": ao_name, "mat_uv": mat_uv, "objects": stats,
                "mean": round(sum(px) / len(px), 3)}
    finally:
        win.scene = orig_scene
        bpy.data.scenes.remove(sc)
        for k in ("objects", "meshes", "materials", "images", "node_groups", "textures", "worlds"):
            coll = getattr(bpy.data, k)
            for d in list(coll):
                if d not in before[k]:
                    coll.remove(d)
        for g in old_groups:
            g.name = "glTF Material Output"
