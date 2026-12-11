"use client";

import { memo, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { CameraTargetView } from "@/types/building";

interface CameraRigProps {
  cameraView: CameraTargetView;
  viewVersion: number;
  autoRotate: boolean;
  onUserInteract?: () => void;
}

export const CameraRig = memo(function CameraRig({
  cameraView,
  viewVersion,
  autoRotate,
  onUserInteract,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const isTransitioning = useRef(false);
  const desiredPosition = useRef(new THREE.Vector3(...cameraView.position));
  const desiredTarget = useRef(new THREE.Vector3(...cameraView.target));

  useEffect(() => {
    desiredPosition.current.set(...cameraView.position);
    desiredTarget.current.set(...cameraView.target);
    isTransitioning.current = true;
  }, [cameraView, viewVersion]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;

    const alpha = 1 - Math.exp(-3.6 * delta);
    camera.position.lerp(desiredPosition.current, alpha);
    controlsRef.current.target.lerp(desiredTarget.current, alpha);
    controlsRef.current.update();

    const posDist = camera.position.distanceTo(desiredPosition.current);
    const targetDist = controlsRef.current.target.distanceTo(desiredTarget.current);
    if (posDist < 0.08 && targetDist < 0.08) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      minDistance={13}
      maxDistance={82}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.04}
      autoRotate={autoRotate}
      autoRotateSpeed={0.42}
      rotateSpeed={0.72}
      zoomSpeed={0.85}
      onStart={() => {
        isTransitioning.current = false;
        onUserInteract?.();
      }}
    />
  );
});
