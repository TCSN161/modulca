"use client";

import { BackSide, Color } from "three";
import { useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";

/**
 * Light and reflections for a 3D scene, drawn in the browser.
 * drei's `preset` environments download an HDR picture from another server
 * (raw.githack.com); when it did not answer, the whole scene failed.
 */
const LOOKS = {
  outdoor: { sky: "#cfe0ee", ground: "#7d8464", dome: 1, sun: 4 },
  indoor: { sky: "#e9e2d6", ground: "#8a7660", dome: 0.7, sun: 2.5 },
} as const;

const VERTEX = "varying float h; void main() { h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const FRAGMENT = "uniform vec3 sky; uniform vec3 ground; uniform float power; varying float h; void main() { gl_FragColor = vec4(mix(ground, sky, smoothstep(-0.15, 0.15, h)) * power, 1.0); }";

export default function LocalEnvironment({ look, intensity = 1 }: { look: keyof typeof LOOKS; intensity?: number }) {
  const { sky, ground, dome, sun } = LOOKS[look];
  const uniforms = useMemo(() => ({ sky: { value: new Color(sky) }, ground: { value: new Color(ground) }, power: { value: dome } }), [sky, ground, dome]);
  return (
    <Environment resolution={128} frames={1} background={false} environmentIntensity={intensity}>
      <mesh scale={50}>
        <sphereGeometry args={[1, 32, 16]} />
        <shaderMaterial side={BackSide} depthWrite={false} uniforms={uniforms} vertexShader={VERTEX} fragmentShader={FRAGMENT} />
      </mesh>
      <Lightformer form="circle" color="#fff4e0" intensity={sun} scale={6} position={[10, 15, 10]} target={[0, 0, 0]} />
    </Environment>
  );
}
