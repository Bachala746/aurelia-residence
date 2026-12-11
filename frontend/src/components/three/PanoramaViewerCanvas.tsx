"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export interface PanoramaViewerCanvasProps {
  panoramaUrl: string;
  initialYawRad: number;
  fov: number;
  autoRotate: boolean;
  resetVersion: number;
  onUserInteract?: () => void;
  onFovWheelChange?: (deltaFov: number) => void;
}

function PanoramaSphere({
  panoramaUrl,
  onLoaded,
  onError,
}: {
  panoramaUrl: string;
  onLoaded: (url: string) => void;
  onError: (url: string) => void;
}) {
  const [loadedEntry, setLoadedEntry] = useState<{
    url: string;
    texture: THREE.Texture;
  } | null>(null);
  const cacheRef = useRef<Map<string, THREE.Texture>>(new Map());

  useEffect(() => {
    let active = true;
    const cached = cacheRef.current.get(panoramaUrl);
    if (cached) {
      const id = window.requestAnimationFrame(() => {
        if (active) onLoaded(panoramaUrl);
      });
      return () => {
        active = false;
        window.cancelAnimationFrame(id);
      };
    }

    const loader = new THREE.TextureLoader();
    loader.load(
      panoramaUrl,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.mapping = THREE.EquirectangularReflectionMapping;
        loaded.minFilter = THREE.LinearMipmapLinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        loaded.needsUpdate = true;
        cacheRef.current.set(panoramaUrl, loaded);
        if (active) {
          setLoadedEntry({ url: panoramaUrl, texture: loaded });
          onLoaded(panoramaUrl);
        }
      },
      undefined,
      () => {
        if (active) {
          onError(panoramaUrl);
        }
      }
    );

    return () => {
      active = false;
    };
  }, [panoramaUrl, onLoaded, onError]);

  useEffect(() => {
    const map = cacheRef.current;
    return () => {
      map.forEach((tex) => tex.dispose());
      map.clear();
    };
  }, []);

  const activeTexture =
    loadedEntry?.url === panoramaUrl ? loadedEntry.texture : null;

  if (!activeTexture) return null;

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 64, 48]} />
      <meshBasicMaterial
        map={activeTexture}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

function PanoramaCameraRig({
  initialYawRad,
  fov,
  autoRotate,
  resetVersion,
  onUserInteract,
}: {
  initialYawRad: number;
  fov: number;
  autoRotate: boolean;
  resetVersion: number;
  onUserInteract?: () => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  useEffect(() => {
    const radius = 0.1;
    camera.position.set(
      Math.sin(initialYawRad) * radius,
      0,
      Math.cos(initialYawRad) * radius
    );
    controlsRef.current?.target.set(0, 0, 0);
    controlsRef.current?.update();
  }, [camera, initialYawRad, resetVersion]);

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={fov}
        near={0.1}
        far={120}
        position={[0, 0, 0.1]}
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={-0.42}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI - 0.25}
        autoRotate={autoRotate}
        autoRotateSpeed={0.35}
        onStart={() => onUserInteract?.()}
      />
    </>
  );
}

export default function PanoramaViewerCanvas({
  panoramaUrl,
  initialYawRad,
  fov,
  autoRotate,
  resetVersion,
  onUserInteract,
  onFovWheelChange,
}: PanoramaViewerCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [errorUrl, setErrorUrl] = useState<string | null>(null);

  const loading = loadedUrl !== panoramaUrl && errorUrl !== panoramaUrl;
  const loadError = errorUrl === panoramaUrl;

  const handleLoaded = useCallback((url: string) => {
    setErrorUrl((prev) => (prev === url ? null : prev));
    setLoadedUrl(url);
  }, []);

  const handleError = useCallback((url: string) => {
    setErrorUrl(url);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !onFovWheelChange) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      onFovWheelChange(e.deltaY * 0.045);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [onFovWheelChange]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-grab bg-[#09090B] active:cursor-grabbing"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: 72, near: 0.1, far: 120, position: [0, 0, 0.1] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#09090B", 1);
        }}
        className="h-full w-full touch-none"
      >
        <PanoramaSphere
          panoramaUrl={panoramaUrl}
          onLoaded={handleLoaded}
          onError={handleError}
        />
        <PanoramaCameraRig
          initialYawRad={initialYawRad}
          fov={fov}
          autoRotate={autoRotate}
          resetVersion={resetVersion}
          onUserInteract={onUserInteract}
        />
      </Canvas>

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#09090B]/70 backdrop-blur-sm">
          <div className="border border-[#C9A96E]/40 bg-[#101014]/90 px-5 py-3 text-center">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
              Loading 360° Panorama
            </p>
          </div>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#09090B]/90 p-6 text-center">
          <div className="max-w-sm border border-[#C9A96E]/35 bg-[#121216] p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-[#C9A96E]">
              Panorama Unavailable
            </p>
            <p className="mt-2 text-xs text-[#A69E91]">
              Unable to load the equirectangular room texture. Please try
              switching rooms or refreshing the page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
