"""3.18: headless driver for ../1.10-rebake_ao.py over the 3.18 GLBs (AO baked alone, distance 0.5).
    blender -b --factory-startup -P rebake_e1.py -- id1,id2,...   → ao/<id>.png, then node ../1.10-patch_ao.mjs per GLB."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
REAL = os.path.normpath(os.path.join(HERE, "..", "..", "..", "..", "public", "models", "real"))
ns = {}
exec(open(os.path.join(HERE, "..", "1.10-rebake_ao.py"), encoding="utf-8").read(), ns)
os.makedirs(os.path.join(HERE, "ao"), exist_ok=True)
for n in sys.argv[sys.argv.index("--") + 1].split(","):
    r = ns["rebake"](os.path.join(REAL, f"{n}.glb"), os.path.join(HERE, "ao", f"{n}.png"))
    print("REBAKE", n, {k: r[k] for k in r if k in ("ok", "size", "skip", "error")})
