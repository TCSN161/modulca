import * as THREE from "three";

/**
 * 3.10: the furniture GLBs in public/models all ship `KHR_materials_unlit`, so
 * GLTFLoader builds MeshBasicMaterial: no light, no shade, no shadow. That flat
 * look is what reads as "blurry" in the configurator (DPR and antialias are fine).
 * This swaps each basic material for a matte MeshStandardMaterial with the same
 * colour/map and turns shadows on. Converted materials are cached per source
 * material, so clones of one model share them. A real PBR GLB passes through.
 */
const litCache = new WeakMap<THREE.Material, THREE.Material>();

export function toLitMaterial(m: THREE.Material): THREE.Material {
  if (!(m instanceof THREE.MeshBasicMaterial)) return m;
  const cached = litCache.get(m);
  if (cached) return cached;
  const lit = new THREE.MeshStandardMaterial({
    name: m.name,
    color: m.color.clone(),
    map: m.map,
    alphaMap: m.alphaMap,
    transparent: m.transparent,
    opacity: m.opacity,
    side: m.side,
    vertexColors: m.vertexColors,
    roughness: 0.8,
    metalness: 0,
  });
  litCache.set(m, lit);
  return lit;
}

export function makeGlbLit(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    // glass lets the light through
    child.castShadow = !(Array.isArray(child.material) ? child.material : [child.material]).every((m) => m.transparent && m.opacity < 0.5);
    child.receiveShadow = true;
    child.material = Array.isArray(child.material)
      ? child.material.map(toLitMaterial)
      : toLitMaterial(child.material);
    for (const mat of Array.isArray(child.material) ? child.material : [child.material]) {
      softenBakedAo(mat);
    }
  });
}

/**
 * 1.10: strength of the AO baked on UV2 into the real-size GLBs (3.11+).
 * The first bakes ran with the other pieces still at the origin (pure-black
 * patches, e.g. the lower 0.6 m of wardrobe-80); all 73 were re-baked alone
 * (docs/research/blender-3d/1.10-rebake_ao.py). 0.8 keeps contact shading
 * soft next to the real-time shadows.
 */
export const GLB_AO_INTENSITY = 0.8;

export function softenBakedAo(m: THREE.Material): void {
  if (m instanceof THREE.MeshStandardMaterial && m.aoMap) {
    m.aoMapIntensity = GLB_AO_INTENSITY;
  }
}
