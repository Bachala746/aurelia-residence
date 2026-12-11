"use client";

import { Suspense, useEffect } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { LightingRig } from "@/components/three/LightingRig";
import { LuxuryTowers } from "@/components/three/LuxuryTowers";
import { LandscapeEnvironment } from "@/components/three/LandscapeEnvironment";
import { CameraRig } from "@/components/three/CameraRig";
import type { CameraTargetView, LightingMode, TowerId } from "@/types/building";

export interface SceneCanvasProps {
  lightingMode: LightingMode;
  cameraView: CameraTargetView;
  viewVersion: number;
  autoRotate: boolean;
  selectedTower: TowerId;
  selectedFloor: number | null;
  hoveredFloor: { tower: TowerId; level: number } | null;
  onSelectFloor?: (tower: TowerId, level: number) => void;
  onHoverFloor?: (hover: { tower: TowerId; level: number } | null) => void;
  onUserInteract?: () => void;
  onReady?: () => void;
}

function SceneContent({
  lightingMode,
  cameraView,
  viewVersion,
  autoRotate,
  selectedTower,
  selectedFloor,
  hoveredFloor,
  onSelectFloor,
  onHoverFloor,
  onUserInteract,
  onReady,
}: SceneCanvasProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onReady?.();
    }, 300);
    return () => window.clearTimeout(timer);
  }, [onReady]);

  return (
    <>
      <LightingRig mode={lightingMode} />
      <LuxuryTowers
        lightingMode={lightingMode}
        selectedTower={selectedTower}
        selectedFloor={selectedFloor}
        hoveredFloor={hoveredFloor}
        onSelectFloor={onSelectFloor}
        onHoverFloor={onHoverFloor}
      />
      <LandscapeEnvironment lightingMode={lightingMode} />
      <CameraRig
        cameraView={cameraView}
        viewVersion={viewVersion}
        autoRotate={autoRotate}
        onUserInteract={onUserInteract}
      />
    </>
  );
}

export default function SceneCanvas(props: SceneCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{
        position: props.cameraView.position,
        fov: 42,
        near: 0.5,
        far: 280,
      }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#09090B", 1);
      }}
      className="h-full w-full bg-[#09090B] touch-none"
    >
      <Suspense fallback={null}>
        <SceneContent {...props} />
      </Suspense>
    </Canvas>
  );
}
