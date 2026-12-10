"use client";

/**
 * 5.20 E3: moves the first-person camera of the rooms view. Keys (WASD, arrows)
 * and the on-screen pad both feed it; looking around stays with OrbitControls,
 * so we move the camera and its look target together.
 */
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EYE_HEIGHT } from "../render/cameraPresets";
import { houseBounds, type ModuleInfo } from "./houseModel";
import { inputFromKeys, keyInput, moduleAt, walkObstacles, walkStep, WALK_SPEED, type WalkInput } from "./walkModel";

export function WalkControls({ house, pad, onRoom }: {
  house: ModuleInfo[];
  /** Written by the on-screen buttons. */
  pad: MutableRefObject<WalkInput>;
  onRoom: (key: string) => void;
}) {
  const get = useThree((s) => s.get);
  const held = useRef(new Set<string>());
  const here = useRef<string | null>(null);
  const obstacles = useMemo(() => walkObstacles(house), [house]);
  const bounds = useMemo(() => houseBounds(house), [house]);

  useEffect(() => {
    const keys = held.current;
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (!keyInput(e.code) || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault(); // arrows must not scroll the page
      keys.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const clear = () => keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      keys.clear();
    };
  }, []);

  useFrame((_, delta) => {
    const { camera, controls } = get();
    const target = (controls as unknown as { target?: THREE.Vector3; update?: () => void } | null)?.target;
    if (!target) return;
    const keys = inputFromKeys(held.current);
    const forward = keys.forward || pad.current.forward;
    const strafe = keys.strafe || pad.current.strafe;

    const before = camera.position.clone();
    if (forward || strafe) {
      const ahead = target.clone().sub(camera.position).setY(0).normalize();
      const right = new THREE.Vector3(-ahead.z, 0, ahead.x);
      const move = ahead.multiplyScalar(forward).add(right.multiplyScalar(strafe));
      // short sub-steps: a slow phone walks at the same pace and still cannot jump a wall
      const time = Math.min(delta, 0.25);
      const steps = Math.ceil(time / 0.05);
      move.normalize().multiplyScalar((WALK_SPEED * time) / steps);
      for (let i = 0; i < steps; i++) {
        [camera.position.x, camera.position.z] = walkStep(obstacles, bounds, camera.position.x, camera.position.z, move.x, move.z);
      }
    }

    const room = moduleAt(house, camera.position.x, camera.position.z);
    if (room) {
      // eye height follows the floor of the module you are in, smoothly
      const eye = room.heights.floorTopM + EYE_HEIGHT;
      camera.position.y += (eye - camera.position.y) * Math.min(1, delta * 6);
      if (here.current !== room.key) {
        here.current = room.key;
        onRoom(room.key);
      }
    }
    const shift = camera.position.clone().sub(before);
    if (shift.lengthSq() > 1e-9) {
      target.add(shift);
      (controls as unknown as { update: () => void }).update();
    }
  });

  return null;
}
