"use client";

/**
 * Scale figures of the Render preview: a potted plant and two people, in a
 * module's own coordinates (0..3 m, floor at y 0). Moved out of
 * RenderScene3D (5.34) so the viewer-look preview (RenderHouseScene) shares them.
 */
export function ScaleFigures({ showPlants, showPeople }: { showPlants: boolean; showPeople: boolean }) {
  return (
    <>
        {showPlants && (
          <group position={[2.6, 0, 2.6]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.15, 0.5, 8]} />
              <meshStandardMaterial color="#8B5E3C" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.7, 0]} castShadow>
              <sphereGeometry args={[0.25, 8, 8]} />
              <meshStandardMaterial color="#4A7A4A" roughness={0.8} />
            </mesh>
          </group>
        )}

        {/* Human silhouette figures for scale — semi-transparent shadow people */}
        {showPeople && (
          <>
            {/* Person 1 — standing near center */}
            <group position={[1.5, 0, 1.2]}>
              {/* Legs */}
              <mesh position={[-0.06, 0.4, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.05, 0.8, 6]} />
                <meshStandardMaterial color="#3a3a3a" transparent opacity={0.6} roughness={0.9} />
              </mesh>
              <mesh position={[0.06, 0.4, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.05, 0.8, 6]} />
                <meshStandardMaterial color="#3a3a3a" transparent opacity={0.6} roughness={0.9} />
              </mesh>
              {/* Torso */}
              <mesh position={[0, 1.05, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.12, 0.6, 8]} />
                <meshStandardMaterial color="#4a4a4a" transparent opacity={0.6} roughness={0.9} />
              </mesh>
              {/* Head */}
              <mesh position={[0, 1.55, 0]} castShadow>
                <sphereGeometry args={[0.12, 8, 8]} />
                <meshStandardMaterial color="#5a5a5a" transparent opacity={0.6} roughness={0.9} />
              </mesh>
            </group>

            {/* Person 2 — seated/leaning, smaller, different spot */}
            <group position={[0.8, 0, 2.0]} rotation={[0, 0.5, 0]}>
              {/* Legs (seated) */}
              <mesh position={[0, 0.3, 0.08]} castShadow rotation={[0.3, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.05, 0.7, 6]} />
                <meshStandardMaterial color="#3a3a3a" transparent opacity={0.5} roughness={0.9} />
              </mesh>
              {/* Torso */}
              <mesh position={[0, 0.85, 0]} castShadow>
                <cylinderGeometry args={[0.13, 0.11, 0.55, 8]} />
                <meshStandardMaterial color="#4a4a4a" transparent opacity={0.5} roughness={0.9} />
              </mesh>
              {/* Head */}
              <mesh position={[0, 1.3, 0]} castShadow>
                <sphereGeometry args={[0.11, 8, 8]} />
                <meshStandardMaterial color="#5a5a5a" transparent opacity={0.5} roughness={0.9} />
              </mesh>
            </group>
          </>
        )}
    </>
  );
}
