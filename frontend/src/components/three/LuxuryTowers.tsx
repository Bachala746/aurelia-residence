"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ThreeEvent } from "@react-three/fiber";
import { LIGHTING_CONFIGS } from "@/data/residence-overview";
import { PODIUM_TOP_Y, TOWER_GEOMETRY } from "@/data/floors";
import { getSharedProceduralTextures } from "@/components/three/proceduralMaterials";
import type { LightingMode, TowerId } from "@/types/building";

interface LuxuryTowersProps {
  lightingMode: LightingMode;
  selectedTower: TowerId;
  selectedFloor: number | null;
  hoveredFloor: { tower: TowerId; level: number } | null;
  onSelectFloor?: (tower: TowerId, level: number) => void;
  onHoverFloor?: (hover: { tower: TowerId; level: number } | null) => void;
}

const TOWERS = [TOWER_GEOMETRY.north, TOWER_GEOMETRY.south];

function getFloorGlowFactor(towerIndex: number, floorIndex: number): number {
  const seed = ((towerIndex + 1) * 41 + (floorIndex + 1) * 17) % 10;
  if (seed === 0 || seed === 6) return 0.28;
  if (seed === 2 || seed === 5 || seed === 8) return 0.72;
  return 1.0;
}

export const LuxuryTowers = memo(function LuxuryTowers({
  lightingMode,
  selectedTower,
  selectedFloor,
  hoveredFloor,
  onSelectFloor,
  onHoverFloor,
}: LuxuryTowersProps) {
  const lightCfg = LIGHTING_CONFIGS[lightingMode];
  const isWarmLit = lightingMode === "sunset" || lightingMode === "night";
  const hasSelection = selectedFloor !== null;

  const textures = useMemo(() => getSharedProceduralTextures(), []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  const materials = useMemo(() => {
    const travertine = new THREE.MeshStandardMaterial({
      color: "#F0E8D9",
      map: textures.travertineMap,
      bumpMap: textures.travertineBumpMap,
      bumpScale: 0.028,
      roughnessMap: textures.travertineRoughnessMap,
      roughness: 0.56,
      metalness: 0.06,
      envMapIntensity: 1.15,
    });

    const dimmedTravertine = new THREE.MeshStandardMaterial({
      color: "#6A655D",
      map: textures.travertineMap,
      roughness: 0.78,
      metalness: 0.04,
      envMapIntensity: 0.4,
    });

    const hoveredTravertine = new THREE.MeshStandardMaterial({
      color: "#F3E3C2",
      map: textures.travertineMap,
      emissive: new THREE.Color("#C9A96E"),
      emissiveIntensity: 0.24,
      roughness: 0.42,
      metalness: 0.14,
    });

    const selectedTravertine = new THREE.MeshStandardMaterial({
      color: "#F5DEB0",
      map: textures.travertineMap,
      emissive: new THREE.Color("#D4AE6A"),
      emissiveIntensity: 0.58,
      roughness: 0.3,
      metalness: 0.25,
    });

    const obsidianStone = new THREE.MeshStandardMaterial({
      color: "#15161A",
      roughness: 0.34,
      metalness: 0.36,
      envMapIntensity: 1.25,
    });

    const darkBronze = new THREE.MeshStandardMaterial({
      color: "#3F3224",
      roughness: 0.25,
      metalness: 0.86,
      envMapIntensity: 1.4,
    });

    const champagneBronze = new THREE.MeshStandardMaterial({
      color: "#D6B172",
      map: textures.bronzeMap,
      roughness: 0.2,
      metalness: 0.92,
      envMapIntensity: 1.6,
    });

    const highlightRing = new THREE.MeshStandardMaterial({
      color: "#FFE3A3",
      emissive: new THREE.Color("#E8BA67"),
      emissiveIntensity: 1.9,
      roughness: 0.18,
      metalness: 0.6,
    });

    const teakWood = new THREE.MeshStandardMaterial({
      color: "#875C3B",
      map: textures.teakMap,
      roughness: 0.62,
      metalness: 0.05,
    });

    const balconyGlass = new THREE.MeshPhysicalMaterial({
      color: "#C5E0ED",
      transparent: true,
      opacity: 0.3,
      roughness: 0.035,
      metalness: 0.16,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      envMapIntensity: 1.7,
    });

    const greenery = new THREE.MeshStandardMaterial({
      color: "#2C5236",
      roughness: 0.82,
      metalness: 0.02,
    });

    const louverScreen = new THREE.MeshStandardMaterial({
      color: "#231F1B",
      roughness: 0.34,
      metalness: 0.78,
      envMapIntensity: 1.3,
    });

    return {
      travertine,
      dimmedTravertine,
      hoveredTravertine,
      selectedTravertine,
      obsidianStone,
      darkBronze,
      champagneBronze,
      highlightRing,
      teakWood,
      balconyGlass,
      greenery,
      louverScreen,
    };
  }, [textures]);

  const glassMaterials = useMemo(() => {
    const baseColor =
      lightingMode === "day"
        ? "#26495E"
        : lightingMode === "sunset"
          ? "#3E3544"
          : "#0D1520";

    return [0.28, 0.72, 1.0].map(
      (factor) =>
        new THREE.MeshPhysicalMaterial({
          color: baseColor,
          roughness: 0.04,
          metalness: 0.34,
          ior: 1.52,
          clearcoat: 1.0,
          clearcoatRoughness: 0.035,
          reflectivity: 1.0,
          envMapIntensity: 1.75,
          bumpMap: textures.glassNormalMap,
          bumpScale: 0.014,
          emissive: new THREE.Color(lightCfg.windowGlowColor),
          emissiveMap: textures.windowInteriorMap,
          emissiveIntensity: lightCfg.windowGlowIntensity * factor,
        })
    );
  }, [
    lightingMode,
    lightCfg.windowGlowColor,
    lightCfg.windowGlowIntensity,
    textures.windowInteriorMap,
    textures.glassNormalMap,
  ]);

  const floorStateGlassMaterials = useMemo(() => {
    const dimmedGlass = new THREE.MeshStandardMaterial({
      color: "#151B22",
      roughness: 0.22,
      metalness: 0.25,
      envMapIntensity: 0.45,
      emissive: new THREE.Color("#2A2218"),
      emissiveIntensity: 0.04,
    });

    const hoveredGlass = new THREE.MeshStandardMaterial({
      color: "#3F4959",
      roughness: 0.1,
      metalness: 0.35,
      envMapIntensity: 1.4,
      emissive: new THREE.Color("#FFD891"),
      emissiveMap: textures.windowInteriorMap,
      emissiveIntensity: 1.25,
    });

    const selectedGlass = new THREE.MeshStandardMaterial({
      color: "#52463A",
      roughness: 0.08,
      metalness: 0.3,
      envMapIntensity: 1.6,
      emissive: new THREE.Color("#FFE09E"),
      emissiveMap: textures.windowInteriorMap,
      emissiveIntensity: 2.35,
    });

    return { dimmedGlass, hoveredGlass, selectedGlass };
  }, [textures.windowInteriorMap]);

  const warmCoveMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#F3D39B",
        emissive: new THREE.Color("#FFCB77"),
        emissiveIntensity: 1.45,
        roughness: 0.2,
      }),
    []
  );

  const atriumGlassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#1B2530",
        roughness: 0.08,
        metalness: 0.3,
        clearcoat: 1.0,
        reflectivity: 0.9,
        emissive: new THREE.Color("#FFD58C"),
        emissiveMap: textures.windowInteriorMap,
        emissiveIntensity: 1.55,
      }),
    [textures.windowInteriorMap]
  );

  // Mutate uniform scalars in-place instead of recreating materials / recompiling GLSL shaders
  useEffect(() => {
    warmCoveMaterial.emissiveIntensity = isWarmLit
      ? lightingMode === "night"
        ? 2.6
        : 1.45
      : 0.12;
  }, [warmCoveMaterial, isWarmLit, lightingMode]);

  useEffect(() => {
    atriumGlassMaterial.color.set(lightingMode === "day" ? "#263E4D" : "#1B2530");
    atriumGlassMaterial.emissiveIntensity = hasSelection
      ? 0.35
      : isWarmLit
        ? 1.55
        : 0.22;
  }, [atriumGlassMaterial, hasSelection, isWarmLit, lightingMode]);

  // Instanced curtain-wall mullions across all 15 floors of both towers
  const mullionTransforms = useMemo(() => {
    const dummy = new THREE.Object3D();
    const matrices: THREE.Matrix4[] = [];

    TOWERS.forEach((tower) => {
      const towerMat = new THREE.Matrix4().compose(
        new THREE.Vector3(...tower.position),
        new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          tower.rotationY
        ),
        new THREE.Vector3(1, 1, 1)
      );

      for (let f = 0; f < tower.floors; f++) {
        const isSetback = f >= tower.floors - 3;
        const w = isSetback ? tower.baseWidth * 0.84 : tower.baseWidth;
        const d = isSetback ? tower.baseDepth * 0.84 : tower.baseDepth;
        const y =
          PODIUM_TOP_Y + f * tower.floorHeight + tower.floorHeight / 2 + 0.04;

        const xDivs = [-0.38, -0.23, -0.08, 0.08, 0.23, 0.38];
        xDivs.forEach((ratio) => {
          const x = w * ratio;
          [d / 2 - 0.04, -(d / 2 - 0.04)].forEach((z) => {
            dummy.position.set(x, y, z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, tower.floorHeight - 0.16, 1);
            dummy.updateMatrix();
            matrices.push(towerMat.clone().multiply(dummy.matrix));
          });
        });

        const zDivs = [-0.34, -0.12, 0.12, 0.34];
        zDivs.forEach((ratio) => {
          const z = d * ratio;
          [w / 2 - 0.04, -(w / 2 - 0.04)].forEach((x) => {
            dummy.position.set(x, y, z);
            dummy.rotation.set(0, Math.PI / 2, 0);
            dummy.scale.set(1, tower.floorHeight - 0.16, 1);
            dummy.updateMatrix();
            matrices.push(towerMat.clone().multiply(dummy.matrix));
          });
        });
      }
    });

    return matrices;
  }, []);

  const mullionRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mullionRef.current) return;
    mullionTransforms.forEach((mat, i) => {
      mullionRef.current!.setMatrixAt(i, mat);
    });
    mullionRef.current.instanceMatrix.needsUpdate = true;
  }, [mullionTransforms]);

  const handleFloorClick = (
    e: ThreeEvent<MouseEvent>,
    tower: TowerId,
    level: number
  ) => {
    e.stopPropagation();
    if (e.delta > 5) return; // Ignore drag gestures
    onSelectFloor?.(tower, level);
  };

  return (
    <group name="aurelia-towers-complex">
      {/* Pre-warm floor-selection shaders at mount so hover/click never stalls */}
      <group position={[0, 0.5, 0]} scale={0.001}>
        <mesh material={materials.dimmedTravertine}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh material={materials.hoveredTravertine}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh material={materials.selectedTravertine}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh material={materials.highlightRing}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh material={floorStateGlassMaterials.dimmedGlass}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh material={floorStateGlassMaterials.hoveredGlass}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh material={floorStateGlassMaterials.selectedGlass}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      </group>

      {/* Instanced Curtain-Wall Vertical Mullions */}
      <instancedMesh
        ref={mullionRef}
        args={[undefined, undefined, mullionTransforms.length]}
        material={materials.darkBronze}
        castShadow
      >
        <boxGeometry args={[0.075, 1, 0.11]} />
      </instancedMesh>

      {/* ================================================================= */}
      {/* GRAND ARRIVAL PODIUM & LUXURY PORTE-COCHERE                       */}
      {/* ================================================================= */}
      <group position={[0, 0, 0]}>
        <mesh
          position={[0, 0.3, 0]}
          castShadow
          receiveShadow
          material={materials.obsidianStone}
        >
          <boxGeometry args={[31.6, 0.6, 19.2]} />
        </mesh>

        <mesh
          position={[0, 0.72, 0]}
          castShadow
          receiveShadow
          material={materials.travertine}
        >
          <boxGeometry args={[30.2, 0.24, 17.8]} />
        </mesh>

        <mesh
          position={[0, 2.02, 0]}
          castShadow
          receiveShadow
          material={materials.obsidianStone}
        >
          <boxGeometry args={[28.4, 2.36, 15.6]} />
        </mesh>

        <mesh position={[0, 2.02, 0]} material={atriumGlassMaterial}>
          <boxGeometry args={[28.56, 1.98, 15.78]} />
        </mesh>

        <mesh
          position={[0, 3.3, 0]}
          castShadow
          receiveShadow
          material={materials.travertine}
        >
          <boxGeometry args={[29.8, 0.28, 16.8]} />
        </mesh>

        <mesh position={[0, 3.64, 8.32]} material={materials.balconyGlass}>
          <boxGeometry args={[29.4, 0.42, 0.05]} />
        </mesh>
        <mesh position={[0, 3.86, 8.32]} material={materials.champagneBronze}>
          <boxGeometry args={[29.5, 0.05, 0.08]} />
        </mesh>

        {[-12.2, 0, 12.2].map((px) => (
          <group key={`podium-garden-${px}`} position={[px, 3.55, 6.2]}>
            <mesh material={materials.obsidianStone}>
              <boxGeometry args={[3.4, 0.22, 1.2]} />
            </mesh>
            <mesh position={[0, 0.18, 0]} material={materials.greenery}>
              <boxGeometry args={[3.1, 0.24, 0.95]} />
            </mesh>
          </group>
        ))}

        {[-13.5, -10.8, -8.1, -5.4, 5.4, 8.1, 10.8, 13.5].map((x) => (
          <mesh
            key={`podium-col-front-${x}`}
            position={[x, 2.04, 8.02]}
            castShadow
            material={materials.champagneBronze}
          >
            <boxGeometry args={[0.24, 2.55, 0.48]} />
          </mesh>
        ))}
        {[-6.2, -3.1, 0, 3.1, 6.2].map((z) => (
          <group key={`podium-side-cols-${z}`}>
            <mesh
              position={[-14.35, 2.04, z]}
              castShadow
              material={materials.champagneBronze}
            >
              <boxGeometry args={[0.45, 2.55, 0.24]} />
            </mesh>
            <mesh
              position={[14.35, 2.04, z]}
              castShadow
              material={materials.champagneBronze}
            >
              <boxGeometry args={[0.45, 2.55, 0.24]} />
            </mesh>
          </group>
        ))}

        <group position={[0, 2.7, 9.6]}>
          <mesh castShadow receiveShadow material={materials.darkBronze}>
            <boxGeometry args={[11.6, 0.32, 4.4]} />
          </mesh>
          <mesh position={[0, 0.18, 0]} material={materials.travertine}>
            <boxGeometry args={[11.8, 0.08, 4.55]} />
          </mesh>
          <mesh position={[0, -0.17, 0]} material={materials.teakWood}>
            <boxGeometry args={[10.9, 0.05, 3.85]} />
          </mesh>
          <mesh position={[0, 0.02, 2.24]} material={warmCoveMaterial}>
            <boxGeometry args={[11.5, 0.07, 0.06]} />
          </mesh>
          {[-4.9, 4.9].map((x) => (
            <group key={`porte-portal-${x}`} position={[x, -1.2, 1.35]}>
              <mesh castShadow material={materials.travertine}>
                <boxGeometry args={[0.46, 2.35, 0.65]} />
              </mesh>
              <mesh position={[0, 0, 0.35]} material={materials.champagneBronze}>
                <boxGeometry args={[0.16, 2.35, 0.1]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ================================================================= */}
      {/* ELEVATED ARCHITECTURAL SKYBRIDGE (LEVELS 7–8)                     */}
      {/* ================================================================= */}
      <group position={[0, 9.45, 0]}>
        <mesh
          position={[0, 0, 0]}
          castShadow
          receiveShadow
          material={materials.travertine}
        >
          <boxGeometry args={[12.8, 0.28, 4.2]} />
        </mesh>
        <mesh position={[0, -0.17, 0]} material={materials.teakWood}>
          <boxGeometry args={[12.4, 0.06, 3.8]} />
        </mesh>
        <mesh position={[0, -0.16, 1.98]} material={warmCoveMaterial}>
          <boxGeometry args={[11.8, 0.05, 0.06]} />
        </mesh>

        <mesh position={[0, 1.08, 0]} material={atriumGlassMaterial}>
          <boxGeometry args={[12.5, 1.92, 3.65]} />
        </mesh>

        <mesh
          position={[0, 2.15, 0]}
          castShadow
          receiveShadow
          material={materials.travertine}
        >
          <boxGeometry args={[13.0, 0.26, 4.35]} />
        </mesh>
        <mesh position={[0, 2.31, 0]} material={materials.darkBronze}>
          <boxGeometry args={[13.08, 0.06, 4.4]} />
        </mesh>

        <mesh position={[0, 2.48, 0]} material={materials.greenery}>
          <boxGeometry args={[8.6, 0.2, 2.2]} />
        </mesh>
        {[2.08, -2.08].map((z) => (
          <group key={`bridge-rail-${z}`}>
            <mesh position={[0, 2.52, z]} material={materials.balconyGlass}>
              <boxGeometry args={[11.6, 0.42, 0.04]} />
            </mesh>
            <mesh position={[0, 2.74, z]} material={materials.champagneBronze}>
              <boxGeometry args={[11.7, 0.05, 0.07]} />
            </mesh>
          </group>
        ))}

        {[-3.6, 0, 3.6].map((bx) => (
          <group key={`truss-${bx}`} position={[bx, 1.08, 0]}>
            {[2.02, -2.02].map((bz) => (
              <group key={`truss-side-${bz}`} position={[0, 0, bz]}>
                <mesh
                  position={[-0.75, 0, 0]}
                  rotation={[0, 0, -0.58]}
                  castShadow
                  material={materials.champagneBronze}
                >
                  <boxGeometry args={[0.16, 2.35, 0.16]} />
                </mesh>
                <mesh
                  position={[0.75, 0, 0]}
                  rotation={[0, 0, 0.58]}
                  castShadow
                  material={materials.champagneBronze}
                >
                  <boxGeometry args={[0.16, 2.35, 0.16]} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* DUAL LUXURY RESIDENTIAL TOWERS (15 SELECTABLE LEVELS EACH)        */}
      {/* ================================================================= */}
      {TOWERS.map((tower, towerIdx) => {
        const totalTowerHeight = tower.floors * tower.floorHeight;
        const crownY = PODIUM_TOP_Y + totalTowerHeight;

        return (
          <group
            key={tower.id}
            position={tower.position}
            rotation={[0, tower.rotationY, 0]}
          >
            {/* Central Structural Core */}
            <mesh
              position={[0, PODIUM_TOP_Y + totalTowerHeight / 2, 0]}
              castShadow
              receiveShadow
              material={materials.obsidianStone}
            >
              <boxGeometry
                args={[
                  tower.baseWidth * 0.54,
                  totalTowerHeight,
                  tower.baseDepth * 0.54,
                ]}
              />
            </mesh>

            {/* Continuous Vertical Champagne-Bronze Corner Exo-Ribs */}
            {[
              [-tower.baseWidth / 2 + 0.08, -tower.baseDepth / 2 + 0.08],
              [tower.baseWidth / 2 - 0.08, -tower.baseDepth / 2 + 0.08],
              [-tower.baseWidth / 2 + 0.08, tower.baseDepth / 2 - 0.08],
              [tower.baseWidth / 2 - 0.08, tower.baseDepth / 2 - 0.08],
            ].map(([rx, rz], idx) => (
              <mesh
                key={`exo-rib-${idx}`}
                position={[
                  rx,
                  PODIUM_TOP_Y +
                    (totalTowerHeight - tower.floorHeight * 3) / 2,
                  rz,
                ]}
                castShadow
                material={materials.champagneBronze}
              >
                <boxGeometry
                  args={[0.2, totalTowerHeight - tower.floorHeight * 3, 0.2]}
                />
              </mesh>
            ))}

            {/* 15 Interactive Floor Modules (Level 1 to Level 15) */}
            {Array.from({ length: tower.floors }).map((_, floorIdx) => {
              const level = floorIdx + 1;
              const isPenthouseSetback = floorIdx >= tower.floors - 3;
              const isAmenityLevel = level === tower.amenityLevel;
              const width = isPenthouseSetback
                ? tower.baseWidth * 0.84
                : tower.baseWidth;
              const depth = isPenthouseSetback
                ? tower.baseDepth * 0.84
                : tower.baseDepth;

              const yBase = PODIUM_TOP_Y + floorIdx * tower.floorHeight;

              const isSelected =
                hasSelection &&
                selectedTower === tower.id &&
                selectedFloor === level;
              const isHovered =
                hoveredFloor !== null &&
                hoveredFloor.tower === tower.id &&
                hoveredFloor.level === level;

              const slabMat = isSelected
                ? materials.selectedTravertine
                : isHovered
                  ? materials.hoveredTravertine
                  : hasSelection
                    ? materials.dimmedTravertine
                    : materials.travertine;

              const glowFactor = getFloorGlowFactor(towerIdx, floorIdx);
              const baseGlassMat = isAmenityLevel
                ? atriumGlassMaterial
                : glowFactor < 0.5
                  ? glassMaterials[0]
                  : glowFactor < 0.85
                    ? glassMaterials[1]
                    : glassMaterials[2];

              const glassMat = isSelected
                ? floorStateGlassMaterials.selectedGlass
                : isHovered
                  ? floorStateGlassMaterials.hoveredGlass
                  : hasSelection
                    ? floorStateGlassMaterials.dimmedGlass
                    : baseGlassMat;

              const balconyFront = floorIdx % 2 === 0;
              const balconySign = balconyFront ? 1 : -1;
              const balconyZ = balconySign * (depth / 2 + 0.62);
              const balconyWidth = isPenthouseSetback
                ? width * 0.92
                : width * 0.78;
              const balconyDepth = isPenthouseSetback ? 1.25 : 1.15;

              return (
                <group
                  key={`${tower.id}-level-${level}`}
                  position={[0, yBase, 0]}
                  onClick={(e) => handleFloorClick(e, tower.id, level)}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = "pointer";
                    onHoverFloor?.({ tower: tower.id, level });
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = "auto";
                    onHoverFloor?.(null);
                  }}
                >
                  {/* Floor Slab Fascia */}
                  <mesh
                    position={[0, 0.08, 0]}
                    castShadow
                    receiveShadow
                    material={slabMat}
                  >
                    <boxGeometry args={[width + 0.34, 0.16, depth + 0.34]} />
                  </mesh>

                  {/* Selected / Hovered Architectural Perimeter Highlight Frame */}
                  {(isSelected || isHovered) && (
                    <mesh
                      position={[0, 0.08, 0]}
                      material={materials.highlightRing}
                    >
                      <boxGeometry
                        args={[
                          width + (isSelected ? 0.56 : 0.44),
                          isSelected ? 0.11 : 0.06,
                          depth + (isSelected ? 0.56 : 0.44),
                        ]}
                      />
                    </mesh>
                  )}

                  {/* Recessed Dark Bronze Shadow-Gap Spandrel Trim */}
                  <mesh
                    position={[0, 0.19, 0]}
                    material={materials.darkBronze}
                  >
                    <boxGeometry args={[width + 0.18, 0.07, depth + 0.18]} />
                  </mesh>

                  {/* Reflective Low-E Glass Curtain Wall */}
                  <mesh
                    position={[0, tower.floorHeight / 2 + 0.05, 0]}
                    castShadow
                    material={glassMat}
                  >
                    <boxGeometry
                      args={[
                        width - 0.14,
                        tower.floorHeight - 0.18,
                        depth - 0.14,
                      ]}
                    />
                  </mesh>

                  {/* Corner Obsidian Stone Piers */}
                  {[
                    [-width / 2 + 0.2, -depth / 2 + 0.2],
                    [width / 2 - 0.2, -depth / 2 + 0.2],
                    [-width / 2 + 0.2, depth / 2 - 0.2],
                    [width / 2 - 0.2, depth / 2 - 0.2],
                  ].map(([cx, cz], cornerIdx) => (
                    <mesh
                      key={`pier-${cornerIdx}`}
                      position={[cx, tower.floorHeight / 2 + 0.04, cz]}
                      castShadow
                      material={materials.obsidianStone}
                    >
                      <boxGeometry args={[0.38, tower.floorHeight, 0.38]} />
                    </mesh>
                  ))}

                  {/* Skybridge Level Louvered Screen Band */}
                  {isAmenityLevel && (
                    <group position={[0, tower.floorHeight / 2 + 0.05, 0]}>
                      <mesh material={materials.louverScreen}>
                        <boxGeometry args={[width + 0.06, 0.24, depth + 0.06]} />
                      </mesh>
                      <mesh
                        position={[0, -0.22, 0]}
                        material={warmCoveMaterial}
                      >
                        <boxGeometry args={[width + 0.08, 0.05, depth + 0.08]} />
                      </mesh>
                    </group>
                  )}

                  {/* Sculpted Cantilevered Balcony Structure */}
                  <group position={[0, 0.08, balconyZ]}>
                    <mesh castShadow receiveShadow material={slabMat}>
                      <boxGeometry args={[balconyWidth, 0.14, balconyDepth]} />
                    </mesh>
                    <mesh
                      position={[0, -0.08, 0]}
                      material={materials.teakWood}
                    >
                      <boxGeometry
                        args={[balconyWidth - 0.14, 0.03, balconyDepth - 0.12]}
                      />
                    </mesh>
                    <mesh
                      position={[
                        0,
                        -0.07,
                        balconySign * (balconyDepth / 2 - 0.08),
                      ]}
                      material={
                        isSelected ? materials.highlightRing : warmCoveMaterial
                      }
                    >
                      <boxGeometry args={[balconyWidth - 0.3, 0.03, 0.04]} />
                    </mesh>

                    <mesh
                      position={[
                        0,
                        0.25,
                        balconySign * (balconyDepth / 2 - 0.04),
                      ]}
                      material={materials.balconyGlass}
                    >
                      <boxGeometry args={[balconyWidth - 0.08, 0.34, 0.035]} />
                    </mesh>
                    <mesh
                      position={[-balconyWidth / 2 + 0.04, 0.25, 0]}
                      material={materials.balconyGlass}
                    >
                      <boxGeometry args={[0.035, 0.34, balconyDepth - 0.06]} />
                    </mesh>
                    <mesh
                      position={[balconyWidth / 2 - 0.04, 0.25, 0]}
                      material={materials.balconyGlass}
                    >
                      <boxGeometry args={[0.035, 0.34, balconyDepth - 0.06]} />
                    </mesh>

                    <mesh
                      position={[
                        0,
                        0.43,
                        balconySign * (balconyDepth / 2 - 0.04),
                      ]}
                      material={
                        isSelected
                          ? materials.highlightRing
                          : materials.champagneBronze
                      }
                    >
                      <boxGeometry args={[balconyWidth, 0.045, 0.065]} />
                    </mesh>

                    {[-0.45, -0.22, 0, 0.22, 0.45].map((ratio, stIdx) => (
                      <mesh
                        key={`stanchion-${stIdx}`}
                        position={[
                          balconyWidth * ratio,
                          0.25,
                          balconySign * (balconyDepth / 2 - 0.04),
                        ]}
                        material={materials.darkBronze}
                      >
                        <boxGeometry args={[0.04, 0.36, 0.05]} />
                      </mesh>
                    ))}
                  </group>

                  {/* Penthouse Setback Wrap-Around Terrace Gardens */}
                  {floorIdx === tower.floors - 3 && (
                    <group position={[0, 0.22, 0]}>
                      <mesh
                        position={[-width * 0.57, 0, 0]}
                        material={materials.greenery}
                      >
                        <boxGeometry args={[0.52, 0.24, depth * 0.85]} />
                      </mesh>
                      <mesh
                        position={[width * 0.57, 0, 0]}
                        material={materials.greenery}
                      >
                        <boxGeometry args={[0.52, 0.24, depth * 0.85]} />
                      </mesh>
                    </group>
                  )}
                </group>
              );
            })}

            {/* Rooftop Penthouse Sky Pavilion, Pergola & Illuminated Crown */}
            <group position={[0, crownY, 0]}>
              <mesh
                position={[0, 0.16, 0]}
                castShadow
                receiveShadow
                material={
                  hasSelection ? materials.dimmedTravertine : materials.travertine
                }
              >
                <boxGeometry
                  args={[tower.baseWidth * 0.88, 0.32, tower.baseDepth * 0.88]}
                />
              </mesh>

              <mesh position={[0, 0.94, 0]} material={atriumGlassMaterial}>
                <boxGeometry
                  args={[tower.baseWidth * 0.58, 1.32, tower.baseDepth * 0.58]}
                />
              </mesh>

              <mesh
                position={[0, 1.68, 0]}
                castShadow
                material={materials.obsidianStone}
              >
                <boxGeometry
                  args={[tower.baseWidth * 0.82, 0.24, tower.baseDepth * 0.82]}
                />
              </mesh>

              <mesh position={[0, 1.82, 0]} material={warmCoveMaterial}>
                <boxGeometry
                  args={[tower.baseWidth * 0.83, 0.06, tower.baseDepth * 0.83]}
                />
              </mesh>

              {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((cx) => (
                <mesh
                  key={`crown-louver-${cx}`}
                  position={[cx, 2.08, 0]}
                  castShadow
                  material={materials.champagneBronze}
                >
                  <boxGeometry args={[0.1, 0.48, tower.baseDepth * 0.72]} />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
    </group>
  );
});
