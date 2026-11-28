"use client";

/**
 * Hidden 3D scene for Express img2img (8.02 part 2).
 *
 * An off-screen R3F canvas (1024×576, dpr 1) that draws the house from the
 * design store with Chat 5's public pieces (module3d, cameraPresets,
 * depthCapture) and registers a capturer in clientDeps: preset camera → RGB
 * JPEG base + linear depth PNG. Nothing in Chat 5 is modified.
 *
 * No WebGL (Linux Chrome without GPU, Sentry "Error creating WebGL context"),
 * a lost context or a crash inside the canvas → the capturer is unregistered
 * and the orchestrator falls back to text2img. It never throws to the page.
 */
import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { PerspectiveCamera, type Group } from "three";
import { useDesignStore, getEffectiveThickness, type ModuleConfig } from "@/features/design/store";
import { getPreset, getPresetsForType, FLOOR_MATERIALS, WALL_MATERIALS } from "@/features/design/layouts";
import {
  MODULE_SIZE, WALL_HEIGHT, ModuleWalls, ModuleFloor, ModuleCeiling, StaticFurniturePiece,
} from "@/features/design/components/shared/module3d";
import {
  computeCameraPose, focalToVerticalFov, gridBounds, PRESET_FOCAL_MM, type FootprintBounds,
} from "@/features/design/components/render/cameraPresets";
import { captureDepthPng, captureRgbPng } from "@/features/design/components/render/depthCapture";
import { toJpegDataUrl, toPngDataUrl, BASE_IMAGE_QUALITY } from "@/features/design/components/render/renderImage";
import { markSceneCapturePending, registerSceneCapture } from "./clientDeps";
import { EXPRESS_RENDER_SIZE } from "./renderPlan";
import type { ExpressRenderView } from "./types";

/** GLB furniture may still be loading: wait at most this long before capturing anyway. */
const ASSET_WAIT_MS = 8_000;
const CAPTURE_TIMEOUT_MS = 20_000;

/** True when the browser can create a WebGL context (released right away). */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

function roomBounds(m: ModuleConfig): FootprintBounds {
  return { minX: m.col * MODULE_SIZE, maxX: (m.col + 1) * MODULE_SIZE, minZ: m.row * MODULE_SIZE, maxZ: (m.row + 1) * MODULE_SIZE };
}

function House({ modules, ceilingRef }: { modules: ModuleConfig[]; ceilingRef: React.RefObject<Group | null> }) {
  return (
    <>
      {modules.map((mod) => {
        const ox = mod.col * MODULE_SIZE;
        const oz = mod.row * MODULE_SIZE;
        const floorColor = FLOOR_MATERIALS.find((f) => f.id === mod.floorFinish)?.color || "#D4A76A";
        const wallColor = WALL_MATERIALS.find((w) => w.id === mod.wallColor)?.color || "#F0EDE5";
        const preset = getPreset(mod.moduleType, mod.layoutPreset) || getPresetsForType(mod.moduleType)[0];
        const overrides = mod.furnitureOverrides?.[mod.layoutPreset] ?? {};
        return (
          <group key={`m-${mod.row}-${mod.col}`}>
            <ModuleFloor offsetX={ox} offsetZ={oz} color={floorColor} />
            <ModuleWalls wallConfigs={mod.wallConfigs} wallColor={wallColor} offsetX={ox} offsetZ={oz} wallThickness={getEffectiveThickness(mod)} />
            {(preset?.furniture ?? []).map((item) => (
              <StaticFurniturePiece key={item.id} item={item} override={overrides[item.id]} offsetX={ox} offsetZ={oz} />
            ))}
          </group>
        );
      })}
      {/* Ceilings: shown for the interior and the eye-level exterior, hidden for the cutaway overview */}
      <group ref={ceilingRef}>
        {modules.map((mod) => (
          <ModuleCeiling key={`c-${mod.row}-${mod.col}`} offsetX={mod.col * MODULE_SIZE} offsetZ={mod.row * MODULE_SIZE} />
        ))}
      </group>
    </>
  );
}

function CaptureRig({ modules, ceilingRef }: { modules: ModuleConfig[]; ceilingRef: React.RefObject<Group | null> }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const modulesRef = useRef(modules);
  modulesRef.current = modules;

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = () => registerSceneCapture(null);
    canvas.addEventListener("webglcontextlost", onLost);

    async function capture(view: ExpressRenderView) {
      // let React commit the latest modules (applyDesign ran just before)
      await nextFrame();
      await nextFrame();
      const mods = modulesRef.current;
      if (mods.length === 0 || !(camera instanceof PerspectiveCamera)) return null;
      const t0 = Date.now();
      while (useProgress.getState().active && Date.now() - t0 < ASSET_WAIT_MS) await nextFrame();

      const house = gridBounds(mods, MODULE_SIZE);
      const living = mods.find((m) => m.moduleType === "living") ?? mods[0];
      const pose = computeCameraPose(view, house, roomBounds(living));
      camera.position.set(...pose.position);
      camera.lookAt(...pose.target);
      camera.fov = focalToVerticalFov(PRESET_FOCAL_MM[view]);
      camera.aspect = EXPRESS_RENDER_SIZE.width / EXPRESS_RENDER_SIZE.height;
      camera.updateProjectionMatrix();
      if (ceilingRef.current) ceilingRef.current.visible = view !== "overview";

      const rgb = captureRgbPng(gl, scene, camera);
      if (!rgb || rgb.length < 1000) return null;
      const cx = (house.minX + house.maxX) / 2, cz = (house.minZ + house.maxZ) / 2;
      const radius = Math.hypot(house.maxX - house.minX, house.maxZ - house.minZ, WALL_HEIGHT) / 2 + 0.5;
      const depth = captureDepthPng(gl, scene, camera, [cx, WALL_HEIGHT / 2, cz], radius);
      const baseImage = await toJpegDataUrl(rgb, EXPRESS_RENDER_SIZE.width, BASE_IMAGE_QUALITY);
      const controlImage = depth ? await toPngDataUrl(depth, EXPRESS_RENDER_SIZE.width) : null;
      return { baseImage, controlImage };
    }

    registerSceneCapture(async (view) => {
      if (gl.getContext().isContextLost()) return null;
      try {
        return await withTimeout(capture(view), CAPTURE_TIMEOUT_MS);
      } catch {
        return null;
      }
    });
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      registerSceneCapture(null);
    };
  }, [gl, scene, camera, ceilingRef]);

  return null;
}

/** A crash inside the canvas (including a failed context) only disables img2img. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    registerSceneCapture(null);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function ExpressCaptureScene() {
  const modules = useDesignStore((s) => s.modules);
  const ceilingRef = useRef<Group | null>(null);
  const webgl = useMemo(() => (typeof document === "undefined" ? false : hasWebGL()), []);
  useEffect(() => {
    if (webgl) markSceneCapturePending();
    else registerSceneCapture(null);
  }, [webgl]);
  if (!webgl) return null;
  return (
    <div
      aria-hidden
      data-testid="express-capture-scene"
      style={{ position: "fixed", left: -10_000, top: 0, width: EXPRESS_RENDER_SIZE.width, height: EXPRESS_RENDER_SIZE.height, pointerEvents: "none" }}
    >
      <SceneBoundary>
        <Canvas
          shadows
          dpr={1}
          frameloop="demand"
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          camera={{ position: [10, 8, 10], fov: 50, near: 0.05, far: 200 }}
          style={{ width: EXPRESS_RENDER_SIZE.width, height: EXPRESS_RENDER_SIZE.height }}
        >
          <color attach="background" args={["#e8f0f8"]} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[20, 25, 12]} intensity={1.4} color="#fff8e7" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}
            shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-camera-far={80} />
          <directionalLight position={[-10, 12, -6]} intensity={0.3} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <planeGeometry args={[200, 200]} />
            <meshStandardMaterial color="#cfd8c4" roughness={1} />
          </mesh>
          <House modules={modules} ceilingRef={ceilingRef} />
          <CaptureRig modules={modules} ceilingRef={ceilingRef} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
