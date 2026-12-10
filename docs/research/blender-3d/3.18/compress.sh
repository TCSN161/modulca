#!/bin/sh
# 3.18 (copy of 3.17/compress.sh): raw Blender export → meshopt + webp (textures ≤ 512 px) → public/models/real/ (never overwrites).
# usage: sh compress.sh storage-bench-100 bunk-bed-90 ...
cd "$(dirname "$0")"
REAL=../../../../public/models/real
for n in "$@"; do
  npx -y @gltf-transform/cli optimize "$n.raw.glb" "$n.glb" --compress meshopt --texture-compress webp --texture-size 512 >/dev/null 2>&1 || { echo "FAIL $n"; continue; }
  if [ -e "$REAL/$n.glb" ] && [ "${OVERWRITE_OWN:-0}" != 1 ]; then echo "EXISTS $REAL/$n.glb (not copied)"; else cp "$n.glb" "$REAL/$n.glb"; fi
  bb=$(npx -y @gltf-transform/cli inspect "$n.glb" --format csv 2>/dev/null | grep "^0,Scene," | cut -d, -f4-)
  echo "$n $(wc -c < "$n.glb") B  bboxMin,bboxMax,renderVerts: $bb"
done
