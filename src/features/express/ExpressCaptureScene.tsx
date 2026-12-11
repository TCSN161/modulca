"use client";

/**
 * Hidden 3D scene for Express img2img (8.02 part 2, rebuilt in 8.04).
 *
 * An off-screen R3F canvas (1024×576, dpr 1) that draws the house from the
 * design store and registers a capturer in clientDeps: preset camera → RGB
 * JPEG base + linear depth PNG.
 *
 * 8.04: the house is drawn with the 3D viewer's layers, exactly like the
 * Render step preview (5.34 RenderHouseScene): base on pads, rooms with
 * furniture, vertical timber cladding, flat roof, 2.75 m pitch with shared
 * walls, module heights. So an Express base image looks like the manual one.
 * Overview = cutaway (no roof); interior = eye height above the raised floor;
 * exterior = Chat 5's direction and eye height, walked in until the house
 * fills the frame (captureFraming.ts: wide L / U shapes were small).
 *
 * No WebGL (Linux Chrome without GPU, Sentry "Error creating WebGL context"),
 * a lost context or a crash inside the canvas → the capturer is unregistered
 * and the orchestrator falls back to text2img. It never throws to the page.
 */
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import * as THREE from "three";
import { useDesignStore } from "@/features/design/store";
import { facadeColor } from "@/features/design/viewerPrefs";
import { buildHouse, houseBounds, M, type HouseBounds, type ModuleInfo } from "@/features/design/components/viewer/houseModel";
import { Base, Envelope } from "@/features/design/components/viewer/layers/Envelope";
import { Rooms } from "@/features/design/components/viewer/layers/Rooms";
import {
  computeCameraPose, focalToVerticalFov, PRESET_FOCAL_MM, type CameraPose,
} from "@/features/design/components/render/cameraPresets";
import { captureDepthPng, captureRgbPng } from "@/features/design/components/render/depthCapture";
import { toJpegDataUrl, toPngDataUrl, BASE_IMAGE_QUALITY } from "@/features/design/components/render/renderImage";
import { markSceneCapturePending, registerSceneCapture } from "./clientDeps";
import { fitExteriorPose } from "./captureFraming";
import { EXPRESS_RENDER_SIZE } from "./renderPlan";
import type { ExpressRenderView } from "./types";

/** GLB furniture may still be loading: wait at most this long before capturing anyway. */
const ASSET_WAIT_MS = 8_000;
const CAPTURE_TIMEOUT_MS = 20_000;
const ASPECT = EXPRESS_RENDER_SIZE.width / EXPRESS_RENDER_SIZE.height;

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

/** Camera for a view: the Render step's presets, with Express's tighter exterior. */
export function expressPose(view: ExpressRenderView, house: ModuleInfo[], b: HouseBounds): CameraPose {
  if (view === "exterior") return fitExteriorPose(b, focalToVerticalFov(PRESET_FOCAL_MM.exterior), ASPECT);
  const living = house.find((h) => h.module.moduleType === "living") ?? house[0];
  const room = { minX: living.x, maxX: living.x + M, minZ: living.z, maxZ: living.z + M };
  const pose = computeCameraPose(view, b, room);
  if (view !== "interior") return pose;
  // interior: eye height above the raised floor, not above the ground (as RenderHouseScene)
  const lift = living.heights.floorTopM;
  const up = (v: [number, number, number]): [number, number, number] => [v[0], v[1] + lift, v[2]];
  return { ...pose, position: up(pose.position), target: up(pose.target) };
}

/** The house as the viewer draws it; roof and ceilings follow the view being captured. */
function House({ house, view }: { house: ModuleInfo[]; view: ExpressRenderView }) {
  const facadeId = useDesignStore((s) => s.viewerPrefs.facade);
  return (
    <>
      <Base house={house} />
      <Rooms house={house} cut={false} furniture ceilings={view === "interior"} swing={false} />
      <Envelope house={house} facade={facadeColor(facadeId)} roof={view !== "overview"} />
    </>
  );
}

function Lights({ b }: { b: HouseBounds }) {
  // Daylight of the 3D viewer / Render preview (RenderHouseScene LIGHT.daylight)
  const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
  const radius = Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ) / 2 + 3;
  return (
    <>
      <color attach="background" args={["#f6f5f1"]} />
      <hemisphereLight args={["#ffffff", "#cfc8bb", 1.1]} />
      <directionalLight
        position={[cx + radius * 0.5, radius * 1.4 + 4, cz + radius]}
        intensity={1.5}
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.01, cz]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <shadowMaterial transparent opacity={0.16} />
      </mesh>
    </>
  );
}

function CaptureRig({ house, b, setView }: { house: ModuleInfo[]; b: HouseBounds; setView: (v: ExpressRenderView) => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const latest = useRef({ house, b });
  useEffect(() => {
    latest.current = { house, b };
  }, [house, b]);

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = () => registerSceneCapture(null);
    canvas.addEventListener("webglcontextlost", onLost);

    async function capture(view: ExpressRenderView) {
      // roof / ceilings follow the view; let React commit it and the latest modules (applyDesign ran just before)
      setView(view);
      await nextFrame();
      await nextFrame();
      const { house: h, b: hb } = latest.current;
      if (h.length === 0 || !(camera instanceof THREE.PerspectiveCamera)) return null;
      const t0 = Date.now();
      while (useProgress.getState().active && Date.now() - t0 < ASSET_WAIT_MS) await nextFrame();

      const pose = expressPose(view, h, hb);
      camera.position.set(...pose.position);
      camera.lookAt(...pose.target);
      camera.fov = focalToVerticalFov(PRESET_FOCAL_MM[view]);
      camera.aspect = ASPECT;
      camera.updateProjectionMatrix();

      const rgb = captureRgbPng(gl, scene, camera);
      if (!rgb || rgb.length < 1000) return null;
      const cx = (hb.minX + hb.maxX) / 2, cz = (hb.minZ + hb.maxZ) / 2;
      const radius = Math.hypot(hb.maxX - hb.minX, hb.maxY - hb.minY, hb.maxZ - hb.minZ) / 2 + 0.5;
      const depth = captureDepthPng(gl, scene, camera, [cx, (hb.minY + hb.maxY) / 2, cz], radius);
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
  }, [gl, scene, camera, setView]);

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
  const house = useMemo(() => buildHouse(modules), [modules]);
  const b = useMemo(() => houseBounds(house), [house]);
  const [view, setView] = useState<ExpressRenderView>("exterior");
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
          shadows={{ type: THREE.PCFShadowMap, enabled: true }}
          dpr={1}
          frameloop="demand"
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          camera={{ position: [10, 8, 10], fov: 50, near: 0.05, far: 300 }}
          onCreated={({ gl }) => {
            gl.localClippingEnabled = true;
          }}
          style={{ width: EXPRESS_RENDER_SIZE.width, height: EXPRESS_RENDER_SIZE.height }}
        >
          <Lights b={b} />
          {house.length > 0 && <House house={house} view={view} />}
          <CaptureRig house={house} b={b} setView={setView} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
