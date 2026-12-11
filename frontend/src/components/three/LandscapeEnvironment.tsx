"use client";

import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getSharedProceduralTextures } from "@/components/three/proceduralMaterials";
import type { LightingMode } from "@/types/building";

interface LandscapeEnvironmentProps {
  lightingMode: LightingMode;
}

type TreeVariety = "raintree" | "gulmohar" | "jacaranda";

interface TreePlacement {
  pos: [number, number, number];
  scale: number;
  seed: number;
  variety: TreeVariety;
}

const ESTATE_TREES: TreePlacement[] = [
  // Courtyard & Garden Trees around both towers
  { pos: [-19.4, 0.1, 11.2], scale: 1.24, seed: 1, variety: "raintree" },
  { pos: [-21.0, 0.1, 3.4], scale: 1.38, seed: 2, variety: "gulmohar" },
  { pos: [-19.4, 0.1, -5.8], scale: 1.2, seed: 3, variety: "raintree" },
  { pos: [-16.8, 0.1, -13.2], scale: 1.28, seed: 4, variety: "jacaranda" },
  { pos: [-9.2, 0.1, -14.8], scale: 1.15, seed: 5, variety: "raintree" },
  { pos: [0.2, 0.1, -15.4], scale: 1.32, seed: 6, variety: "raintree" },
  { pos: [9.5, 0.1, -14.5], scale: 1.18, seed: 7, variety: "gulmohar" },
  { pos: [17.4, 0.1, -11.8], scale: 1.32, seed: 8, variety: "raintree" },
  { pos: [20.4, 0.1, -3.2], scale: 1.26, seed: 9, variety: "jacaranda" },
  { pos: [19.8, 0.1, 6.0], scale: 1.3, seed: 10, variety: "raintree" },
  { pos: [18.8, 0.1, 13.4], scale: 1.18, seed: 11, variety: "gulmohar" },
  { pos: [-18.4, 0.1, 15.0], scale: 1.18, seed: 12, variety: "raintree" },
  // Lavelle Road Boulevard Avenue Trees
  { pos: [-29.0, 0, 22.0], scale: 1.38, seed: 13, variety: "raintree" },
  { pos: [-17.5, 0, 22.2], scale: 1.28, seed: 14, variety: "gulmohar" },
  { pos: [17.5, 0, 22.2], scale: 1.28, seed: 15, variety: "jacaranda" },
  { pos: [29.0, 0, 22.0], scale: 1.38, seed: 16, variety: "raintree" },
  { pos: [-32.0, 0, 35.5], scale: 1.42, seed: 17, variety: "raintree" },
  { pos: [-15.0, 0, 35.5], scale: 1.32, seed: 18, variety: "raintree" },
  { pos: [0.0, 0, 35.5], scale: 1.35, seed: 19, variety: "gulmohar" },
  { pos: [15.0, 0, 35.5], scale: 1.3, seed: 20, variety: "raintree" },
  { pos: [32.0, 0, 35.5], scale: 1.42, seed: 21, variety: "jacaranda" },
  // Surrounding Bangalore Parkland Belt
  { pos: [-34.0, 0.2, 8.0], scale: 1.45, seed: 22, variety: "raintree" },
  { pos: [-36.0, 0.3, -8.0], scale: 1.5, seed: 23, variety: "raintree" },
  { pos: [-31.0, 0.2, -24.0], scale: 1.4, seed: 24, variety: "gulmohar" },
  { pos: [-16.0, 0.3, -29.0], scale: 1.45, seed: 25, variety: "raintree" },
  { pos: [0.0, 0.4, -32.0], scale: 1.55, seed: 26, variety: "raintree" },
  { pos: [16.0, 0.3, -28.0], scale: 1.42, seed: 27, variety: "jacaranda" },
  { pos: [31.0, 0.2, -22.0], scale: 1.48, seed: 28, variety: "raintree" },
  { pos: [36.0, 0.3, -5.0], scale: 1.44, seed: 29, variety: "raintree" },
  { pos: [34.0, 0.2, 11.0], scale: 1.36, seed: 30, variety: "gulmohar" },
  { pos: [-44.0, 0.4, -18.0], scale: 1.6, seed: 31, variety: "raintree" },
  { pos: [44.0, 0.4, -16.0], scale: 1.58, seed: 32, variety: "raintree" },
  { pos: [-24.0, 0.2, -39.0], scale: 1.52, seed: 33, variety: "raintree" },
  { pos: [24.0, 0.2, -39.0], scale: 1.52, seed: 34, variety: "raintree" },
];

const PALM_TREES: [number, number, number, number][] = [
  [-9.8, 0.12, 13.6, 1.08],
  [9.8, 0.12, 13.6, 1.08],
  [-12.0, 0.12, 17.8, 0.96],
  [12.0, 0.12, 17.8, 0.96],
  [-7.2, 0.12, 19.6, 0.92],
  [7.2, 0.12, 19.6, 0.92],
];

const BAMBOO_GROVES: [number, number, number][] = [
  [-14.6, 0.15, -4.5],
  [-14.6, 0.15, -7.8],
  [14.6, 0.15, -4.5],
  [14.6, 0.15, -7.8],
];

const CYPRESS_POSITIONS: [number, number, number][] = [
  [-6.4, 0.15, 11.8],
  [6.4, 0.15, 11.8],
  [-15.2, 0.15, 13.2],
  [15.2, 0.15, 13.2],
  [-6.2, 0.15, -10.8],
  [6.2, 0.15, -10.8],
];

const BOLLARD_POSITIONS: [number, number, number][] = [
  [-8.6, 0.42, 12.6],
  [-4.4, 0.42, 12.6],
  [4.4, 0.42, 12.6],
  [8.6, 0.42, 12.6],
  [-11.8, 0.42, 15.4],
  [-7.2, 0.42, 18.8],
  [7.2, 0.42, 18.8],
  [11.8, 0.42, 15.4],
  [-16.2, 0.42, 8.2],
  [-16.2, 0.42, 0.0],
  [-16.2, 0.42, -8.2],
  [16.2, 0.42, 8.2],
  [16.2, 0.42, 0.0],
  [16.2, 0.42, -8.2],
  [-5.2, 0.42, -11.8],
  [5.2, 0.42, -11.8],
];

const TREE_UPLIGHT_POSITIONS: [number, number, number][] = [
  [-19.4, 0.16, 11.2],
  [-21.0, 0.16, 3.4],
  [-16.8, 0.16, -13.2],
  [17.4, 0.16, -11.8],
  [19.8, 0.16, 6.0],
  [18.8, 0.16, 13.4],
];

const STREETLAMP_POSITIONS: [number, number, number][] = [
  [-24.0, 0, 23.2],
  [-8.5, 0, 23.2],
  [8.5, 0, 23.2],
  [24.0, 0, 23.2],
];

const STEPPING_PAVERS: [number, number, number][] = [
  [-16.2, 0.15, 11.2],
  [-16.2, 0.15, 9.6],
  [-16.2, 0.15, 8.0],
  [-16.2, 0.15, 6.4],
  [-16.2, 0.15, 4.8],
  [-16.2, 0.15, 3.2],
  [-16.2, 0.15, 1.6],
  [-16.2, 0.15, -1.6],
  [-16.2, 0.15, -3.2],
  [-16.2, 0.15, -6.4],
  [-16.2, 0.15, -9.6],
  [16.2, 0.15, 11.2],
  [16.2, 0.15, 9.6],
  [16.2, 0.15, 8.0],
  [16.2, 0.15, 6.4],
  [16.2, 0.15, 4.8],
  [16.2, 0.15, 3.2],
  [16.2, 0.15, 1.6],
  [16.2, 0.15, -1.6],
  [16.2, 0.15, -3.2],
  [16.2, 0.15, -6.4],
  [16.2, 0.15, -9.6],
];

const FLOWER_BED_POSITIONS: [number, number, number][] = [
  [-15.2, 0.2, 10.2],
  [-15.2, 0.2, 5.6],
  [-15.2, 0.2, 0.8],
  [15.2, 0.2, 10.2],
  [15.2, 0.2, 5.6],
  [15.2, 0.2, 0.8],
  [-4.8, 0.2, -11.4],
  [0.0, 0.2, -11.4],
  [4.8, 0.2, -11.4],
  [-9.5, 0.2, 11.8],
  [9.5, 0.2, 11.8],
];

// Grounded distant Bangalore city blocks with realistic low/mid-rise skyline proportions
const DISTANT_CITY_BLOCKS: {
  pos: [number, number, number];
  size: [number, number, number];
  crown?: [number, number, number];
  rotY?: number;
}[] = [
  { pos: [-78, 0, -58], size: [14, 18, 12], crown: [10, 4, 9], rotY: 0.15 },
  { pos: [-54, 0, -72], size: [16, 24, 14], crown: [12, 3.5, 10], rotY: -0.08 },
  { pos: [-24, 0, -78], size: [15, 15, 12], rotY: 0.05 },
  { pos: [14, 0, -82], size: [18, 28, 14], crown: [13, 5, 10], rotY: 0.1 },
  { pos: [48, 0, -74], size: [15, 20, 12], crown: [11, 3, 9], rotY: -0.14 },
  { pos: [76, 0, -56], size: [14, 16, 12], rotY: 0.2 },
  { pos: [-84, 0, -14], size: [13, 14, 14], rotY: 0.08 },
  { pos: [86, 0, -10], size: [14, 17, 13], crown: [10, 3, 9], rotY: -0.12 },
  { pos: [-82, 0, 36], size: [14, 12, 12], rotY: -0.18 },
  { pos: [84, 0, 38], size: [13, 13, 12], rotY: 0.12 },
];

const FROND_COUNT = 10;

function seeded(n: number): number {
  const s = Math.sin(n * 91.3458) * 47453.5453;
  return s - Math.floor(s);
}

export const LandscapeEnvironment = memo(function LandscapeEnvironment({
  lightingMode,
}: LandscapeEnvironmentProps) {
  const waterRef = useRef<THREE.Mesh>(null);
  const deepLeafRef = useRef<THREE.InstancedMesh>(null);
  const midLeafRef = useRef<THREE.InstancedMesh>(null);
  const gulmoharLeafRef = useRef<THREE.InstancedMesh>(null);
  const jacarandaLeafRef = useRef<THREE.InstancedMesh>(null);

  const isWarmLit = lightingMode === "sunset" || lightingMode === "night";

  const textures = useMemo(() => getSharedProceduralTextures(), []);

  const materials = useMemo(() => {
    const groundParkland = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#0C120E" : "#222E23",
      roughness: 0.96,
      metalness: 0.0,
    });

    const parkBerm = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#111B14" : "#293D2B",
      roughness: 0.94,
    });

    const granitePlaza = new THREE.MeshStandardMaterial({
      color: "#1B1C20",
      roughness: 0.56,
      metalness: 0.16,
    });

    const avenueAsphalt = new THREE.MeshStandardMaterial({
      color: "#141519",
      roughness: 0.82,
      metalness: 0.05,
    });

    const travertineStone = new THREE.MeshStandardMaterial({
      color: "#EAE2D3",
      map: textures.travertineMap,
      bumpMap: textures.travertineBumpMap,
      bumpScale: 0.022,
      roughnessMap: textures.travertineRoughnessMap,
      roughness: 0.56,
      metalness: 0.05,
    });

    const teakDeck = new THREE.MeshStandardMaterial({
      color: "#875C3B",
      map: textures.teakMap,
      roughness: 0.64,
      metalness: 0.05,
    });

    const lawn = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#1B3322" : "#38603E",
      map: textures.grassMap,
      roughness: 0.9,
    });

    const hedge = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#122317" : "#22422A",
      roughness: 0.88,
    });

    const trunk = new THREE.MeshStandardMaterial({
      color: "#574435",
      map: textures.barkMap,
      roughness: 0.92,
    });

    const palmTrunk = new THREE.MeshStandardMaterial({
      color: "#6C5D4F",
      map: textures.barkMap,
      roughness: 0.86,
    });

    const bambooStem = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#2E452A" : "#678548",
      roughness: 0.65,
    });

    const deepCanopyCore = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#112416" : "#1D3E24",
      roughness: 0.9,
    });

    const deepLeafCard = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#1B3B24" : "#285330",
      map: textures.leafSprayMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.78,
    });

    const midLeafCard = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#244D2F" : "#3E7043",
      map: textures.leafSprayMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.75,
    });

    const gulmoharLeafCard = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#5A3327" : "#D16944",
      map: textures.leafSprayMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.75,
    });

    const jacarandaLeafCard = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#3B3352" : "#8E7AB8",
      map: textures.leafSprayMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.75,
    });

    const palmFrondMat = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#1E4229" : "#3E6B40",
      map: textures.palmFrondMap,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.72,
    });

    const blossomIvory = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#6C6658" : "#EBE3D0",
      roughness: 0.75,
    });

    const blossomCoral = new THREE.MeshStandardMaterial({
      color: lightingMode === "night" ? "#5A3A36" : "#C97B63",
      roughness: 0.75,
    });

    const bronzeTrim = new THREE.MeshStandardMaterial({
      color: "#D3AD6E",
      map: textures.bronzeMap,
      roughness: 0.22,
      metalness: 0.88,
      envMapIntensity: 1.45,
    });

    const bollardGlow = new THREE.MeshStandardMaterial({
      color: "#FFE7BA",
      emissive: new THREE.Color("#FFBC66"),
      emissiveIntensity: isWarmLit ? 2.6 : 0.14,
      roughness: 0.25,
    });

    const poolWater = new THREE.MeshPhysicalMaterial({
      color: lightingMode === "night" ? "#104A5B" : "#177B91",
      roughness: 0.03,
      metalness: 0.16,
      ior: 1.33,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      envMapIntensity: 1.75,
      bumpMap: textures.waterBumpMap,
      bumpScale: 0.042,
      emissive: new THREE.Color("#1E8BA1"),
      emissiveIntensity: lightingMode === "night" ? 0.58 : isWarmLit ? 0.22 : 0.05,
    });

    const poolCoveLight = new THREE.MeshStandardMaterial({
      color: "#7EE0F2",
      emissive: new THREE.Color("#52C7DE"),
      emissiveIntensity: isWarmLit ? 1.9 : 0.15,
    });

    const cabanaFabric = new THREE.MeshStandardMaterial({
      color: "#F2ECE1",
      roughness: 0.85,
    });

    const cushionStone = new THREE.MeshStandardMaterial({
      color: "#DDD5C6",
      roughness: 0.82,
    });

    const distantCity = new THREE.MeshStandardMaterial({
      color: lightingMode === "day" ? "#9AA3AB" : lightingMode === "sunset" ? "#4F464D" : "#181D26",
      map: textures.cityFacadeMap,
      roughness: 0.78,
      metalness: 0.15,
      emissive: new THREE.Color("#FFCA7A"),
      emissiveMap: textures.cityFacadeMap,
      emissiveIntensity: lightingMode === "night" ? 0.62 : lightingMode === "sunset" ? 0.24 : 0.02,
    });

    return {
      groundParkland,
      parkBerm,
      granitePlaza,
      avenueAsphalt,
      travertineStone,
      teakDeck,
      lawn,
      hedge,
      trunk,
      palmTrunk,
      bambooStem,
      deepCanopyCore,
      deepLeafCard,
      midLeafCard,
      gulmoharLeafCard,
      jacarandaLeafCard,
      palmFrondMat,
      blossomIvory,
      blossomCoral,
      bronzeTrim,
      bollardGlow,
      poolWater,
      poolCoveLight,
      cabanaFabric,
      cushionStone,
      distantCity,
    };
  }, [lightingMode, isWarmLit, textures]);

  // Precompute botanical crossed leaf-spray cards across all 34 trees
  const leafInstances = useMemo(() => {
    const deep: THREE.Matrix4[] = [];
    const mid: THREE.Matrix4[] = [];
    const gulmohar: THREE.Matrix4[] = [];
    const jacaranda: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    ESTATE_TREES.forEach((tree) => {
      const [tx, ty, tz] = tree.pos;
      const s = tree.scale;

      // 16 crossed-pair botanical sprays per tree = rich leafy volume
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2 + seeded(tree.seed * 31 + i) * 0.55;
        const radius =
          i < 4
            ? (0.18 + seeded(tree.seed + i) * 0.35) * s
            : (0.72 + seeded(tree.seed * 17 + i) * 0.92) * s;
        const heightOffset =
          i < 4
            ? (3.55 + seeded(tree.seed + i) * 0.52) * s
            : (2.55 + seeded(tree.seed * 13 + i) * 0.95) * s;

        const cx = tx + Math.cos(angle) * radius;
        const cy = ty + heightOffset;
        const cz = tz + Math.sin(angle) * radius;
        const cardScale = (1.35 + seeded(tree.seed * 7 + i) * 0.65) * s;

        // Place two crossed cards at each spray position for 360-degree depth
        for (let pair = 0; pair < 2; pair++) {
          dummy.position.set(cx, cy, cz);
          dummy.rotation.set(
            (seeded(tree.seed + i + pair) - 0.5) * 0.7,
            angle + pair * (Math.PI / 2) + seeded(i) * 0.4,
            (seeded(i + pair) - 0.5) * 0.6
          );
          dummy.scale.set(cardScale, cardScale * 0.9, cardScale);
          dummy.updateMatrix();

          const mat = dummy.matrix.clone();
          if (tree.variety === "gulmohar" && i % 3 === 2) {
            gulmohar.push(mat);
          } else if (tree.variety === "jacaranda" && i % 3 === 2) {
            jacaranda.push(mat);
          } else if (i % 2 === 0) {
            deep.push(mat);
          } else {
            mid.push(mat);
          }
        }
      }
    });

    return { deep, mid, gulmohar, jacaranda };
  }, []);

  useLayoutEffect(() => {
    if (deepLeafRef.current) {
      leafInstances.deep.forEach((m, i) => deepLeafRef.current!.setMatrixAt(i, m));
      deepLeafRef.current.instanceMatrix.needsUpdate = true;
    }
    if (midLeafRef.current) {
      leafInstances.mid.forEach((m, i) => midLeafRef.current!.setMatrixAt(i, m));
      midLeafRef.current.instanceMatrix.needsUpdate = true;
    }
    if (gulmoharLeafRef.current) {
      leafInstances.gulmohar.forEach((m, i) =>
        gulmoharLeafRef.current!.setMatrixAt(i, m)
      );
      gulmoharLeafRef.current.instanceMatrix.needsUpdate = true;
    }
    if (jacarandaLeafRef.current) {
      leafInstances.jacaranda.forEach((m, i) =>
        jacarandaLeafRef.current!.setMatrixAt(i, m)
      );
      jacarandaLeafRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [leafInstances]);

  useFrame(({ clock }, delta) => {
    if (!waterRef.current) return;
    waterRef.current.position.y =
      0.34 + Math.sin(clock.getElapsedTime() * 1.3) * 0.01;
    const mat = waterRef.current.material as THREE.MeshPhysicalMaterial;
    if (mat.bumpMap) {
      mat.bumpMap.offset.x += delta * 0.032;
      mat.bumpMap.offset.y += delta * 0.02;
    }
  });

  return (
    <group name="aurelia-estate-landscape">
      {/* Continuous Grounded Horizon Terrain */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
        receiveShadow
        material={materials.groundParkland}
      >
        <circleGeometry args={[185, 64]} />
      </mesh>

      {/* Gently Sculpted Surrounding Parkland Berms */}
      {[
        { pos: [-42, -0.8, -14] as [number, number, number], scale: [18, 2.2, 26] as [number, number, number] },
        { pos: [42, -0.8, -12] as [number, number, number], scale: [18, 2.2, 26] as [number, number, number] },
        { pos: [0, -0.9, -38] as [number, number, number], scale: [38, 2.4, 16] as [number, number, number] },
      ].map((berm, idx) => (
        <mesh
          key={`park-berm-${idx}`}
          position={berm.pos}
          scale={berm.scale}
          receiveShadow
          material={materials.parkBerm}
        >
          <sphereGeometry args={[1, 24, 12]} />
        </mesh>
      ))}

      {/* Subtle Grounded Distant Bangalore-Inspired City Context */}
      {DISTANT_CITY_BLOCKS.map((b, idx) => (
        <group
          key={`blr-ctx-${idx}`}
          position={b.pos}
          rotation={[0, b.rotY ?? 0, 0]}
        >
          <mesh
            position={[0, b.size[1] / 2, 0]}
            material={materials.distantCity}
          >
            <boxGeometry args={b.size} />
          </mesh>
          {b.crown && (
            <mesh
              position={[0, b.size[1] + b.crown[1] / 2, 0]}
              material={materials.distantCity}
            >
              <boxGeometry args={b.crown} />
            </mesh>
          )}
        </group>
      ))}

      {/* Lavelle Road Dual-Lane Tree-Lined Boulevard */}
      <group position={[0, 0, 27.2]}>
        <mesh position={[0, 0.01, 0]} receiveShadow material={materials.avenueAsphalt}>
          <boxGeometry args={[145, 0.04, 11.4]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} receiveShadow material={materials.travertineStone}>
          <boxGeometry args={[115, 0.08, 1.1]} />
        </mesh>
        <mesh position={[0, 0.18, 0]} receiveShadow material={materials.hedge}>
          <boxGeometry args={[95, 0.2, 0.65]} />
        </mesh>
        <mesh position={[0, 0.04, -6.1]} receiveShadow material={materials.travertineStone}>
          <boxGeometry args={[115, 0.07, 1.4]} />
        </mesh>
        <mesh position={[0, 0.04, 6.1]} receiveShadow material={materials.travertineStone}>
          <boxGeometry args={[115, 0.07, 1.4]} />
        </mesh>
      </group>

      {/* Main Masterplan Granite Estate Platform */}
      <mesh position={[0, 0.05, 1.5]} receiveShadow material={materials.granitePlaza}>
        <boxGeometry args={[48, 0.14, 39]} />
      </mesh>

      {/* Architectural Estate Perimeter Walls + Gatehouse Piers */}
      <mesh
        position={[-23.6, 0.55, 1.5]}
        castShadow
        receiveShadow
        material={materials.travertineStone}
      >
        <boxGeometry args={[0.45, 0.95, 38.5]} />
      </mesh>
      <mesh
        position={[23.6, 0.55, 1.5]}
        castShadow
        receiveShadow
        material={materials.travertineStone}
      >
        <boxGeometry args={[0.45, 0.95, 38.5]} />
      </mesh>
      <mesh
        position={[0, 0.55, -17.6]}
        castShadow
        receiveShadow
        material={materials.travertineStone}
      >
        <boxGeometry args={[47.6, 0.95, 0.45]} />
      </mesh>
      <mesh
        position={[-18.2, 0.55, 20.6]}
        castShadow
        receiveShadow
        material={materials.travertineStone}
      >
        <boxGeometry args={[11.2, 0.95, 0.45]} />
      </mesh>
      <mesh
        position={[18.2, 0.55, 20.6]}
        castShadow
        receiveShadow
        material={materials.travertineStone}
      >
        <boxGeometry args={[11.2, 0.95, 0.45]} />
      </mesh>

      {[-12.6, -7.8, 7.8, 12.6].map((gx, idx) => (
        <group key={`gate-pier-${idx}`} position={[gx, 0.78, 20.6]}>
          <mesh castShadow material={materials.travertineStone}>
            <boxGeometry args={[0.75, 1.45, 0.75]} />
          </mesh>
          <mesh position={[0, 0.76, 0]} material={materials.bronzeTrim}>
            <boxGeometry args={[0.82, 0.08, 0.82]} />
          </mesh>
        </group>
      ))}

      {/* Arrival Motor Court & Travertine Drop-Off Boulevard */}
      <mesh position={[0, 0.125, 12.2]} receiveShadow material={materials.granitePlaza}>
        <boxGeometry args={[28, 0.04, 4.6]} />
      </mesh>
      <mesh position={[0, 0.13, 10.6]} receiveShadow material={materials.travertineStone}>
        <boxGeometry args={[14.5, 0.04, 2.2]} />
      </mesh>
      {[-10.2, 10.2].map((dx) => (
        <mesh
          key={`drive-${dx}`}
          position={[dx, 0.11, 18.2]}
          receiveShadow
          material={materials.granitePlaza}
        >
          <boxGeometry args={[4.2, 0.06, 8.6]} />
        </mesh>
      ))}

      {/* Arrival Reflection Water Courts Flanking Porte-Cochere */}
      {[-7.8, 7.8].map((wx) => (
        <group key={`arrival-water-${wx}`} position={[wx, 0.14, 10.1]}>
          <mesh receiveShadow material={materials.travertineStone}>
            <boxGeometry args={[3.4, 0.12, 1.9]} />
          </mesh>
          <mesh position={[0, 0.07, 0]} material={materials.poolWater}>
            <boxGeometry args={[3.0, 0.04, 1.5]} />
          </mesh>
        </group>
      ))}

      {/* Manicured Lawns & Boxwood Hedges */}
      <mesh position={[-18.0, 0.12, 2.0]} receiveShadow material={materials.lawn}>
        <boxGeometry args={[8.5, 0.06, 29.5]} />
      </mesh>
      <mesh position={[18.0, 0.12, 2.0]} receiveShadow material={materials.lawn}>
        <boxGeometry args={[8.5, 0.06, 29.5]} />
      </mesh>
      <mesh position={[0, 0.12, -13.2]} receiveShadow material={materials.lawn}>
        <boxGeometry args={[34, 0.06, 6.8]} />
      </mesh>
      <mesh position={[0, 0.12, 17.6]} receiveShadow material={materials.lawn}>
        <boxGeometry args={[15.5, 0.06, 5.2]} />
      </mesh>

      {[-14.2, 14.2].map((hx) => (
        <mesh
          key={`hedge-${hx}`}
          position={[hx, 0.28, 3.0]}
          castShadow
          receiveShadow
          material={materials.hedge}
        >
          <boxGeometry args={[0.55, 0.34, 21.5]} />
        </mesh>
      ))}

      {/* Rear Courtyard Pergola Pavilion & Lounge */}
      <group position={[0, 0.14, -12.6]}>
        <mesh receiveShadow material={materials.travertineStone}>
          <boxGeometry args={[11.2, 0.12, 4.0]} />
        </mesh>
        <mesh position={[0, 1.85, 0]} castShadow material={materials.bronzeTrim}>
          <boxGeometry args={[8.2, 0.1, 3.0]} />
        </mesh>
        {[-3.6, 3.6].map((px) =>
          [-1.2, 1.2].map((pz) => (
            <mesh
              key={`pergola-post-${px}-${pz}`}
              position={[px, 0.95, pz]}
              castShadow
              material={materials.bronzeTrim}
            >
              <boxGeometry args={[0.12, 1.8, 0.12]} />
            </mesh>
          ))
        )}
      </group>

      {/* Travertine Stepping Pathways */}
      {STEPPING_PAVERS.map(([px, py, pz], idx) => (
        <mesh
          key={`paver-${idx}`}
          position={[px, py, pz]}
          receiveShadow
          material={materials.travertineStone}
        >
          <boxGeometry args={[1.45, 0.05, 0.95]} />
        </mesh>
      ))}

      {/* Ornamental Bamboo Groves along Side Gardens */}
      {BAMBOO_GROVES.map(([bx, by, bz], idx) => (
        <group key={`bamboo-${idx}`} position={[bx, by, bz]}>
          {[
            [-0.22, -0.15, 2.8],
            [0.08, 0.12, 3.2],
            [0.24, -0.08, 2.5],
            [-0.08, 0.24, 2.9],
          ].map(([ox, oz, h], sIdx) => (
            <group key={`culm-${sIdx}`} position={[ox, 0, oz]}>
              <mesh position={[0, h / 2, 0]} castShadow material={materials.bambooStem}>
                <cylinderGeometry args={[0.035, 0.045, h, 8]} />
              </mesh>
              <mesh position={[0, h, 0]} material={materials.midLeafCard}>
                <planeGeometry args={[0.9, 0.9]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Flowering Tropical Garden Beds */}
      {FLOWER_BED_POSITIONS.map(([fx, fy, fz], idx) => (
        <group key={`flower-bed-${idx}`} position={[fx, fy, fz]}>
          <mesh castShadow material={materials.hedge}>
            <icosahedronGeometry args={[0.42, 1]} />
          </mesh>
          <mesh
            position={[0.32, 0.06, 0.18]}
            material={idx % 2 === 0 ? materials.blossomIvory : materials.blossomCoral}
          >
            <icosahedronGeometry args={[0.24, 1]} />
          </mesh>
          <mesh
            position={[-0.28, 0.04, -0.18]}
            material={idx % 2 === 0 ? materials.blossomCoral : materials.blossomIvory}
          >
            <icosahedronGeometry args={[0.22, 1]} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Cypress Topiaries */}
      {CYPRESS_POSITIONS.map(([cx, cy, cz], idx) => (
        <group key={`cypress-${idx}`} position={[cx, cy, cz]}>
          <mesh position={[0, 0.18, 0]} material={materials.travertineStone}>
            <cylinderGeometry args={[0.38, 0.42, 0.36, 12]} />
          </mesh>
          <mesh position={[0, 1.25, 0]} castShadow material={materials.deepCanopyCore}>
            <coneGeometry args={[0.38, 1.9, 12]} />
          </mesh>
        </group>
      ))}

      {/* ================================================================= */}
      {/* RESORT INFINITY SWIMMING POOL, CABANAS & LOUNGE SEATING           */}
      {/* ================================================================= */}
      <group position={[0, 0.12, 16.2]}>
        {/* Extended Oiled Teak Sun Deck */}
        <mesh position={[0, 0.04, 0]} receiveShadow material={materials.teakDeck}>
          <boxGeometry args={[18.8, 0.1, 6.8]} />
        </mesh>

        {/* Raised Honed Travertine Pool Basin */}
        <mesh
          position={[0, 0.18, 0.15]}
          castShadow
          receiveShadow
          material={materials.travertineStone}
        >
          <boxGeometry args={[13.6, 0.26, 4.1]} />
        </mesh>
        <mesh position={[0, 0.29, 0.15]} material={materials.poolCoveLight}>
          <boxGeometry args={[12.85, 0.03, 3.35]} />
        </mesh>
        <mesh ref={waterRef} position={[0, 0.34, 0.15]} material={materials.poolWater}>
          <boxGeometry args={[12.7, 0.05, 3.25]} />
        </mesh>

        {/* Poolside Sun Loungers with Angled Headrests */}
        {[-4.8, -2.4, 2.4, 4.8].map((lx) => (
          <group key={`lounger-${lx}`} position={[lx, 0.12, -2.5]}>
            <mesh castShadow material={materials.teakDeck}>
              <boxGeometry args={[0.85, 0.12, 1.55]} />
            </mesh>
            <mesh position={[0, 0.1, 0.1]} material={materials.cabanaFabric}>
              <boxGeometry args={[0.72, 0.08, 1.15]} />
            </mesh>
            <mesh
              position={[0, 0.22, -0.52]}
              rotation={[-0.45, 0, 0]}
              material={materials.cabanaFabric}
            >
              <boxGeometry args={[0.72, 0.08, 0.45]} />
            </mesh>
          </group>
        ))}

        {/* Architectural Lounge Sofas & Cabana Pergolas Flanking Pool */}
        {[-7.9, 7.9].map((cx) => (
          <group key={`pool-cabana-${cx}`} position={[cx, 0.12, 0.2]}>
            {/* Pergola posts */}
            {[-0.9, 0.9].map((ox) =>
              [-1.1, 1.1].map((oz) => (
                <mesh
                  key={`cpost-${ox}-${oz}`}
                  position={[ox, 1.05, oz]}
                  castShadow
                  material={materials.bronzeTrim}
                >
                  <boxGeometry args={[0.08, 2.1, 0.08]} />
                </mesh>
              ))
            )}
            {/* Canopy roof & fabric drape */}
            <mesh position={[0, 2.12, 0]} castShadow material={materials.bronzeTrim}>
              <boxGeometry args={[2.0, 0.08, 2.4]} />
            </mesh>
            <mesh position={[0, 2.06, 0]} material={materials.cabanaFabric}>
              <boxGeometry args={[1.82, 0.04, 2.22]} />
            </mesh>
            {/* Outdoor teak sofa & ivory cushions */}
            <mesh position={[0, 0.18, 0]} castShadow material={materials.teakDeck}>
              <boxGeometry args={[1.5, 0.22, 1.8]} />
            </mesh>
            <mesh position={[0, 0.34, 0]} material={materials.cushionStone}>
              <boxGeometry args={[1.38, 0.14, 1.68]} />
            </mesh>
          </group>
        ))}

        {/* Parasols */}
        {[-6.2, 6.2].map((ux) => (
          <group key={`parasol-${ux}`} position={[ux, 0.1, -2.35]}>
            <mesh position={[0, 0.95, 0]} material={materials.bronzeTrim}>
              <cylinderGeometry args={[0.04, 0.04, 1.9, 8]} />
            </mesh>
            <mesh position={[0, 1.85, 0]} castShadow material={materials.cabanaFabric}>
              <coneGeometry args={[1.22, 0.35, 10]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* BOTANICAL 3D TREES (ALPHA LEAF-SPRAY INSTANCING + BARK TRUNKS)    */}
      {/* ================================================================= */}
      <instancedMesh
        ref={deepLeafRef}
        args={[undefined, undefined, Math.max(1, leafInstances.deep.length)]}
        material={materials.deepLeafCard}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={midLeafRef}
        args={[undefined, undefined, Math.max(1, leafInstances.mid.length)]}
        material={materials.midLeafCard}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={gulmoharLeafRef}
        args={[undefined, undefined, Math.max(1, leafInstances.gulmohar.length)]}
        material={materials.gulmoharLeafCard}
        castShadow
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={jacarandaLeafRef}
        args={[undefined, undefined, Math.max(1, leafInstances.jacaranda.length)]}
        material={materials.jacarandaLeafCard}
        castShadow
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>

      {/* Forked Bark Trunks + Shaded Inner Foliage Core */}
      {ESTATE_TREES.map((tree, idx) => (
        <group
          key={`tree-trunk-${idx}`}
          position={tree.pos}
          scale={tree.scale}
          rotation={[0, seeded(tree.seed) * Math.PI * 2, 0]}
        >
          <mesh position={[0, 1.4, 0]} castShadow material={materials.trunk}>
            <cylinderGeometry args={[0.13, 0.25, 2.8, 10]} />
          </mesh>
          <mesh
            position={[0.42, 2.25, 0.18]}
            rotation={[0.25, 0, -0.52]}
            castShadow
            material={materials.trunk}
          >
            <cylinderGeometry args={[0.05, 0.11, 1.35, 8]} />
          </mesh>
          <mesh
            position={[-0.4, 2.18, -0.22]}
            rotation={[-0.28, 0, 0.5]}
            castShadow
            material={materials.trunk}
          >
            <cylinderGeometry args={[0.05, 0.11, 1.25, 8]} />
          </mesh>
          <mesh
            position={[0.12, 2.35, -0.35]}
            rotation={[-0.45, 0, -0.15]}
            castShadow
            material={materials.trunk}
          >
            <cylinderGeometry args={[0.04, 0.09, 1.15, 8]} />
          </mesh>
          {/* Subtle inner core shadow mass beneath leaf sprays */}
          <mesh position={[0, 3.0, 0]} castShadow material={materials.deepCanopyCore}>
            <sphereGeometry args={[0.88, 10, 8]} />
          </mesh>
        </group>
      ))}

      {/* Realistic Arching Royal Palms with Pinnate Leaf Blades */}
      {PALM_TREES.map(([px, py, pz, scale], idx) => (
        <group key={`palm-${idx}`} position={[px, py, pz]} scale={scale}>
          <mesh position={[0, 1.15, 0]} castShadow material={materials.palmTrunk}>
            <cylinderGeometry args={[0.13, 0.19, 2.3, 10]} />
          </mesh>
          <mesh
            position={[0.06, 3.3, 0.04]}
            rotation={[0.03, 0, -0.05]}
            castShadow
            material={materials.palmTrunk}
          >
            <cylinderGeometry args={[0.09, 0.13, 2.1, 10]} />
          </mesh>
          <mesh position={[0.1, 4.45, 0.06]} material={materials.deepCanopyCore}>
            <cylinderGeometry args={[0.1, 0.11, 0.55, 10]} />
          </mesh>

          <group position={[0.1, 4.68, 0.06]}>
            {Array.from({ length: FROND_COUNT }).map((_, fIdx) => {
              const yaw = (fIdx / FROND_COUNT) * Math.PI * 2 + (idx % 2) * 0.25;
              const pitch = fIdx % 2 === 0 ? 0.32 : 0.08;
              return (
                <group key={`frond-${fIdx}`} rotation={[0, yaw, pitch]}>
                  <mesh
                    position={[0.7, 0.18, 0]}
                    rotation={[-Math.PI / 2 + 0.18, 0.22, 0]}
                    castShadow
                    material={materials.palmFrondMat}
                  >
                    <planeGeometry args={[1.5, 0.72]} />
                  </mesh>
                  <mesh
                    position={[1.55, -0.02, 0]}
                    rotation={[-Math.PI / 2 - 0.35, -0.45, 0]}
                    castShadow
                    material={materials.palmFrondMat}
                  >
                    <planeGeometry args={[1.05, 0.54]} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </group>
      ))}

      {/* Garden Tree Uplights & Pathway Bollards */}
      {TREE_UPLIGHT_POSITIONS.map(([ux, uy, uz], idx) => (
        <mesh key={`uplight-${idx}`} position={[ux, uy, uz]} material={materials.bollardGlow}>
          <cylinderGeometry args={[0.26, 0.32, 0.05, 12]} />
        </mesh>
      ))}

      {BOLLARD_POSITIONS.map(([bx, by, bz], idx) => (
        <group key={`bollard-${idx}`} position={[bx, by, bz]}>
          <mesh castShadow material={materials.granitePlaza}>
            <cylinderGeometry args={[0.075, 0.095, 0.62, 10]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} material={materials.bollardGlow}>
            <cylinderGeometry args={[0.068, 0.068, 0.12, 10]} />
          </mesh>
          <mesh position={[0, 0.42, 0]} material={materials.bronzeTrim}>
            <cylinderGeometry args={[0.085, 0.085, 0.04, 10]} />
          </mesh>
        </group>
      ))}

      {/* Lavelle Road Architectural Avenue Streetlamps */}
      {STREETLAMP_POSITIONS.map(([sx, sy, sz], idx) => (
        <group key={`streetlamp-${idx}`} position={[sx, sy, sz]}>
          <mesh position={[0, 2.4, 0]} castShadow material={materials.granitePlaza}>
            <cylinderGeometry args={[0.07, 0.11, 4.8, 10]} />
          </mesh>
          <mesh position={[0, 4.75, 0.45]} material={materials.bronzeTrim}>
            <boxGeometry args={[0.14, 0.08, 0.95]} />
          </mesh>
          <mesh position={[0, 4.68, 0.78]} material={materials.bollardGlow}>
            <boxGeometry args={[0.18, 0.06, 0.32]} />
          </mesh>
        </group>
      ))}
    </group>
  );
});
