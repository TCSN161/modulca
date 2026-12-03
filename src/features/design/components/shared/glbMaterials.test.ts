import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { GLB_AO_INTENSITY, makeGlbLit, softenBakedAo } from "./glbMaterials";

describe("baked AO strength (1.10)", () => {
  it("softens the AO of a PBR GLB material", () => {
    const m = new THREE.MeshStandardMaterial({ aoMap: new THREE.Texture() });
    softenBakedAo(m);
    expect(m.aoMapIntensity).toBe(GLB_AO_INTENSITY);
    expect(GLB_AO_INTENSITY).toBeLessThan(0.6);
  });

  it("leaves materials without an AO map alone", () => {
    const m = new THREE.MeshStandardMaterial();
    softenBakedAo(m);
    expect(m.aoMapIntensity).toBe(1);
  });

  it("makeGlbLit applies it to every mesh material", () => {
    const root = new THREE.Group();
    const a = new THREE.MeshStandardMaterial({ aoMap: new THREE.Texture() });
    const b = new THREE.MeshStandardMaterial({ aoMap: new THREE.Texture() });
    root.add(new THREE.Mesh(new THREE.BoxGeometry(), [a, b]));
    makeGlbLit(root);
    expect(a.aoMapIntensity).toBe(GLB_AO_INTENSITY);
    expect(b.aoMapIntensity).toBe(GLB_AO_INTENSITY);
  });
});
