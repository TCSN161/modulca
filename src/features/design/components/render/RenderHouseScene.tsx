"use client";

/**
 * 5.34 — Render step live preview with the 3D viewer's look (viewer/layers:
 * base on pads, rooms with furniture, vertical timber cladding, flat roof),
 * on the 2.75 m pitch with shared walls, so the preview matches Visualize.
 * Camera presets, lens, lighting and the RGB + depth capture (ViewportRig)
 * are the same as before: the render request flow does not change.
 *
 * `modules`: the whole house (All Modules) or one module (Single Module).
 */
import { memo, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useDesignStore, type ModuleConfig } from "../../store";
import { facadeColor } from "../../viewerPrefs";
import { buildHouse, houseBounds, M } from "../viewer/houseModel";
import { Base, Envelope } from "../viewer/layers/Envelope";
import { Rooms } from "../viewer/layers/Rooms";
import { useWASD } from "../visualize/scene/useWASD";
import { computeCameraPose, focalToVerticalFov, type CameraPose, type CameraPreset } from "./cameraPresets";
import { ViewportRig, orbitPropsFor, type SceneCapture } from "./ViewportRig";
import { ScaleFigures } from "./ScaleFigures";

export type PreviewLighting = "daylight" | "evening" | "night";

/** Daylight = the viewer's light; evening / night as the old preview. */
const LIGHT: Record<PreviewLighting, { bg: string; sky: number; sun: number; sunColor: string; lamp: number }> = {
  daylight: { bg: "#f6f5f1", sky: 1.1, sun: 1.5, sunColor: "#ffffff", lamp: 0 },
  evening: { bg: "#2a1810", sky: 0.45, sun: 0.9, sunColor: "#ff9944", lamp: 0.8 },
  night: { bg: "#0a0a1a", sky: 0.2, sun: 0.3, sunColor: "#6688cc", lamp: 1.4 },
};

export interface RenderHouseSceneProps {
  modules: ModuleConfig[];
  camera: CameraPreset;
  focalMm: number;
  lighting?: PreviewLighting;
  showPlants?: boolean;
  showPeople?: boolean;
  onReady?: (capture: SceneCapture) => void;
}

function Scene({ modules, camera, focalMm, lighting = "daylight", showPlants = false, showPeople = false, onReady }: RenderHouseSceneProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orbitRef = useRef<any>(null);
  useWASD(orbitRef);
  const facadeId = useDesignStore((s) => s.viewerPrefs.facade);
  const selected = useDesignStore((s) => s.selectedModule);
  const house = useMemo(() => buildHouse(modules), [modules]);
  const b = useMemo(() => houseBounds(house), [house]);
  const room = house.find((h) => h.module.row === selected?.row && h.module.col === selected?.col) ?? house[0];

  const rig = useMemo((): { pose: CameraPose; key: string } => {
    const roomBounds = room ? { minX: room.x, maxX: room.x + M, minZ: room.z, maxZ: room.z + M } : b;
    const pose = computeCameraPose(camera, b, roomBounds);
    // interior: eye height above the raised floor, not above the ground
    const lift = camera === "interior" && room ? room.heights.floorTopM : 0;
    const up = (v: [number, number, number]): [number, number, number] => [v[0], v[1] + lift, v[2]];
    return {
      pose: { ...pose, position: up(pose.position), target: up(pose.target) },
      key: camera === "interior" ? `interior-${room?.key}` : `${camera}-${b.minX},${b.maxX},${b.minZ},${b.maxZ}`,
    };
  }, [camera, b, room]);

  const l = LIGHT[lighting];
  const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
  const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ);
  const radius = Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ) / 2 + 3;
  // overview = cutaway into the rooms (no roof), as before; exterior / interior show the facade
  const outside = camera !== "overview";

  return (
    <>
      <color attach="background" args={[l.bg]} />
      <hemisphereLight args={["#ffffff", "#cfc8bb", l.sky]} />
      <directionalLight
        position={[cx + radius * 0.5, radius * 1.4 + 4, cz + radius]}
        intensity={l.sun}
        color={l.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-radius}
        shadow-camera-right={radius}
        shadow-camera-top={radius}
        shadow-camera-bottom={-radius}
        shadow-camera-near={0.5}
        shadow-camera-far={radius * 4 + 20}
        shadow-bias={-0.0002}
        shadow-normalBias={0.03}
      />
      {l.lamp > 0 && house.filter((h) => !h.open).map((h) => (
        <pointLight key={h.key} position={[h.x + M / 2, h.heights.floorTopM + h.heights.clearM - 0.3, h.z + M / 2]} intensity={l.lamp} color="#ffcc88" />
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.01, cz]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <shadowMaterial transparent opacity={0.16} />
      </mesh>

      <Base house={house} />
      <Rooms house={house} cut={false} furniture ceilings={camera === "interior"} swing={false} />
      {outside && <Envelope house={house} facade={facadeColor(facadeId)} />}
      {room && (
        <group position={[room.x, room.heights.floorTopM, room.z]}>
          <ScaleFigures showPlants={showPlants} showPeople={showPeople} />
        </group>
      )}

      <OrbitControls
        ref={orbitRef}
        makeDefault
        enablePan={!rig.pose.firstPerson}
        {...orbitPropsFor(rig.pose.firstPerson, { minDistance: 0.5, maxDistance: (span * 1.4 + 4) * 2, maxPolarAngle: Math.PI / 2.05 })}
      />
      <ViewportRig
        pose={rig.pose}
        poseKey={rig.key}
        fovDeg={focalToVerticalFov(focalMm)}
        sphere={{ center: [cx, (b.minY + b.maxY) / 2, cz], radius: Math.hypot(b.maxX - b.minX, b.maxY - b.minY, b.maxZ - b.minZ) / 2 + 0.5 }}
        onReady={onReady}
      />
    </>
  );
}

function RenderHouseScene(props: RenderHouseSceneProps) {
  if (props.modules.length === 0) return null;
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap, enabled: true }}
      dpr={[1, 1.5]}
      gl={{ preserveDrawingBuffer: true }}
      camera={{ position: [8, 6, 8], fov: focalToVerticalFov(props.focalMm), near: 0.05, far: 300 }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <Scene {...props} />
    </Canvas>
  );
}

export default memo(RenderHouseScene);
