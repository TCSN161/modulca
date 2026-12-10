"use client";

/** Many boxes of one colour in one draw call (boards, timber members). */
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import type { Box } from "./houseModel";

export function InstancedBoxes({ boxes, color, vary = 0, opacity = 1 }: {
  boxes: Box[];
  color: string;
  /** Lightness difference between neighbouring pieces (timber boards). */
  vary?: number;
  opacity?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    boxes.forEach((b, i) => {
      dummy.position.set(...b.p);
      dummy.scale.set(...b.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, tint.set(color).offsetHSL(0, 0, (((i * 7) % 5) - 2) * vary));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [boxes, color, vary]);

  if (boxes.length === 0) return null;
  return (
    <instancedMesh key={boxes.length} ref={ref} args={[undefined, undefined, boxes.length]} castShadow receiveShadow>
      <boxGeometry />
      <meshStandardMaterial roughness={0.85} transparent={opacity < 1} opacity={opacity} />
    </instancedMesh>
  );
}
