"use client";

/**
 * 5.29: the door leaf (ajar) + its floor swing arc, from doorWall3D (door3d.ts).
 * `showSwing` off for views meant as pictures (AI render input, walkthrough).
 */
import * as THREE from "three";
import type { DoorLeaf3D } from "./door3d";

export const DOOR_LEAF_COLOR = "#8B6B4A";

export function DoorLeaf({ leaf, showSwing = true }: { leaf: DoorLeaf3D; showSwing?: boolean }) {
  const { arc } = leaf;
  return (
    <group>
      <mesh position={leaf.position} rotation={[0, leaf.rotationY, 0]} castShadow receiveShadow>
        <boxGeometry args={leaf.size} />
        <meshStandardMaterial color={DOOR_LEAF_COLOR} roughness={0.6} />
      </mesh>
      {showSwing && (
        <mesh position={arc.center} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[arc.radius - 0.015, arc.radius, 24, 1, arc.thetaStart, arc.thetaLength]} />
          <meshBasicMaterial color="#9ca3af" side={THREE.DoubleSide} transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
}
