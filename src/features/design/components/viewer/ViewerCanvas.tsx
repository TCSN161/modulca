"use client";

/** 5.20: one <Canvas> for all views: switching a view swaps layers and camera, never the WebGL context. */
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, OrthographicCamera, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import type { SavedView, SectionAxis, Side, ViewId } from "../../viewerPrefs";
import { orbitPropsFor } from "../render/ViewportRig";
import { cameraFor, ISO_POLAR, orthoZoom, type CameraSpec } from "./cameras";
import { houseBounds, sectionAt, sectionCaps, type HouseBounds, type ModuleInfo } from "./houseModel";
import { InstancedBoxes } from "./InstancedBoxes";
import { Base, Envelope } from "./layers/Envelope";
import { Rooms } from "./layers/Rooms";
import { Structure } from "./layers/Structure";

export type CameraSnapshot = Pick<SavedView, "position" | "target" | "fov" | "zoom" | "size">;

export interface ViewerCanvasProps {
  house: ModuleInfo[];
  view: ViewId;
  side: Side;
  axis: SectionAxis;
  roomKey: string | null;
  fullHeight: boolean;
  panels: boolean;
  boards: boolean;
  facade: string;
  /** Changes when the user asks to reset the camera. */
  resetNonce: number;
  onReady: (capture: () => CameraSnapshot) => void;
}

const BACKGROUND = "#f6f5f1";

function Lights({ b, shadows }: { b: HouseBounds; shadows: boolean }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
  const radius = Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ) / 2 + 3;
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(cx, 0, cz);
    scene.add(light.target);
    light.shadow.camera.updateProjectionMatrix();
    return () => void scene.remove(light.target);
  }, [cx, cz, radius, scene]);
  const small = typeof window !== "undefined" && window.innerWidth < 768;
  return (
    <>
      <hemisphereLight args={["#ffffff", "#cfc8bb", shadows ? 1.1 : 1.8]} />
      <directionalLight
        ref={sun}
        position={[cx + radius * 0.5, radius * 1.4 + 4, cz + radius]}
        intensity={shadows ? 1.5 : 0.7}
        castShadow={shadows}
        shadow-mapSize={small ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-radius}
        shadow-camera-right={radius}
        shadow-camera-top={radius}
        shadow-camera-bottom={-radius}
        shadow-camera-near={0.5}
        shadow-camera-far={radius * 4 + 20}
        shadow-radius={5}
        shadow-bias={-0.0002}
        shadow-normalBias={0.03}
      />
    </>
  );
}

function Rig({ spec, onReady }: { spec: CameraSpec; onReady: ViewerCanvasProps["onReady"] }) {
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  useEffect(() => {
    onReady(() => {
      const { camera, controls, size: now } = get();
      const target = (controls as unknown as { target?: THREE.Vector3 } | null)?.target;
      const round = (v: THREE.Vector3) => v.toArray().map((n) => Math.round(n * 1000) / 1000) as [number, number, number];
      return camera instanceof THREE.OrthographicCamera
        ? { position: round(camera.position), target: round(target ?? new THREE.Vector3()), zoom: camera.zoom, size: [now.width, now.height] }
        : { position: round(camera.position), target: round(target ?? new THREE.Vector3()), fov: (camera as THREE.PerspectiveCamera).fov };
    });
  }, [get, onReady]);

  const controls =
    spec.rotate === "look"
      ? { ...orbitPropsFor(true, { minDistance: 0, maxDistance: 1, maxPolarAngle: Math.PI }) }
      : spec.rotate === "azimuth"
        ? { enableRotate: true, minPolarAngle: ISO_POLAR, maxPolarAngle: ISO_POLAR }
        : spec.rotate === "none"
          ? { enableRotate: false }
          : { maxPolarAngle: Math.PI / 2.05, minDistance: 3, maxDistance: 120 };

  return (
    <>
      {spec.ortho ? (
        <OrthographicCamera makeDefault position={spec.position} zoom={orthoZoom(spec.fit, size.width, size.height)} near={0.1} far={250} />
      ) : (
        <PerspectiveCamera makeDefault position={spec.position} fov={spec.fov} near={0.05} far={300} />
      )}
      <OrbitControls makeDefault target={spec.target} enableDamping={false} {...controls} />
    </>
  );
}

/** Section views: everything in front of the cut line is hidden, cut faces filled. */
function SectionCut({ house, axis }: { house: ModuleInfo[]; axis: SectionAxis }) {
  const get = useThree((s) => s.get);
  const at = sectionAt(house, axis);
  const caps = useMemo(() => sectionCaps(house, axis, at), [house, axis, at]);
  useLayoutEffect(() => {
    const normal = axis === "A" ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(-1, 0, 0);
    const { gl } = get();
    gl.clippingPlanes = [new THREE.Plane(normal, at)];
    return () => {
      gl.clippingPlanes = [];
    };
  }, [get, axis, at]);
  return <InstancedBoxes boxes={caps} color="#3f3c38" />;
}

function Scene(props: ViewerCanvasProps) {
  const { house, view, side, axis, roomKey, fullHeight, panels, boards, facade, resetNonce, onReady } = props;
  const size = useThree((s) => s.size);
  const bounds = useMemo(() => houseBounds(house), [house]);
  const room = house.find((h) => h.key === roomKey) ?? house[0];
  const portrait = size.width < size.height;
  const spec = useMemo(
    () => cameraFor(view, bounds, { side, axis, room, portrait }),
    // the camera moves on view changes only, not on every design edit
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [view, side, axis, room?.key, portrait, resetNonce, bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ],
  );
  const cut = view === "plan" || (view === "interior" && !fullHeight);
  const outside = view === "exterior" || view === "facade" || view === "axo" || view === "section";
  const elevation = view === "facade" || view === "section";
  const cx = (bounds.minX + bounds.maxX) / 2, cz = (bounds.minZ + bounds.maxZ) / 2;

  return (
    <>
      <color attach="background" args={[BACKGROUND]} />
      <Lights b={bounds} shadows={view !== "rooms" && view !== "section" && view !== "plan"} />
      <Rig key={`${view}-${side}-${axis}-${room?.key}-${resetNonce}-${portrait}`} spec={spec} onReady={onReady} />

      {elevation ? (
        // ground line instead of a ground plane seen edge-on
        <mesh position={[cx, -0.012, cz]}>
          <boxGeometry args={[bounds.maxX - bounds.minX + 4, 0.02, bounds.maxZ - bounds.minZ + 4]} />
          <meshBasicMaterial color="#9a958a" />
        </mesh>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.01, cz]} receiveShadow>
          <planeGeometry args={[400, 400]} />
          {/* only the shadows are drawn: the page stays as light as the background */}
          <shadowMaterial transparent opacity={0.16} />
        </mesh>
      )}

      {view === "structure" ? (
        <Structure house={house} panels={panels} boards={boards} />
      ) : (
        <>
          <Base house={house} />
          <Rooms house={house} cut={cut} furniture ceilings={view === "rooms"} swing={view === "plan" || view === "interior"} />
          {(outside || view === "rooms") && <Envelope house={house} facade={facade} />}
          {view === "section" && <SectionCut house={house} axis={axis} />}
        </>
      )}
    </>
  );
}

export default function ViewerCanvas(props: ViewerCanvasProps) {
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap, enabled: true }}
      dpr={[1, 1.5]}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
