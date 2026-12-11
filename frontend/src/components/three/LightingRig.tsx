"use client";

import { memo, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Stars } from "@react-three/drei";
import { LIGHTING_CONFIGS } from "@/data/residence-overview";
import type { LightingMode } from "@/types/building";

interface LightingRigProps {
  mode: LightingMode;
}

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDirection;
  uniform float uSunsetGlow;
  uniform float uNightFactor;
  varying vec3 vWorldPosition;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.52));

    // Soft atmospheric horizon mist
    float horizonBand = exp(-abs(dir.y) * 8.5);
    sky = mix(sky, uHorizonColor * 1.08, horizonBand * 0.48);

    // Subtle wispy clouds on upper sky dome (faded near horizon & at night)
    if (dir.y > 0.04) {
      vec2 cloudUV = dir.xz / (dir.y + 0.35) * 1.35;
      float cloud = smoothstep(0.48, 0.78, fbm(cloudUV));
      float cloudMask = smoothstep(0.04, 0.25, dir.y) * (1.0 - smoothstep(0.55, 0.95, dir.y));
      vec3 cloudColor = mix(vec3(0.96, 0.95, 0.93), vec3(1.0, 0.74, 0.52), uSunsetGlow);
      sky = mix(sky, cloudColor, cloud * cloudMask * (0.28 * (1.0 - uNightFactor * 0.85)));
    }

    // Subtle warm distant Bangalore city horizon glow at night
    sky += vec3(0.26, 0.17, 0.09) * exp(-abs(dir.y) * 14.0) * uNightFactor * 0.65;

    float sunAmt = max(dot(dir, normalize(uSunDirection)), 0.0);
    sky += vec3(1.0, 0.62, 0.30) * pow(sunAmt, 8.0) * 0.45 * uSunsetGlow;
    sky += vec3(1.0, 0.85, 0.60) * pow(sunAmt, 76.0) * 0.78 * uSunsetGlow;

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export const LightingRig = memo(function LightingRig({ mode }: LightingRigProps) {
  const config = LIGHTING_CONFIGS[mode];
  const skyMaterialRef = useRef<THREE.ShaderMaterial>(null);

  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(config.skyTop) },
      uHorizonColor: { value: new THREE.Color(config.skyHorizon) },
      uSunDirection: { value: new THREE.Vector3(...config.sunPosition) },
      uSunsetGlow: {
        value: mode === "sunset" ? 1.0 : mode === "day" ? 0.3 : 0.0,
      },
      uNightFactor: {
        value: mode === "night" ? 1.0 : 0.0,
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const targetTop = useMemo(() => new THREE.Color(config.skyTop), [config.skyTop]);
  const targetHorizon = useMemo(
    () => new THREE.Color(config.skyHorizon),
    [config.skyHorizon]
  );
  const targetSunVec = useMemo(
    () => new THREE.Vector3(...config.sunPosition),
    [config.sunPosition]
  );

  useFrame((_, delta) => {
    if (!skyMaterialRef.current) return;
    const step = Math.min(1, delta * 3.2);
    skyMaterialRef.current.uniforms.uTopColor.value.lerp(targetTop, step);
    skyMaterialRef.current.uniforms.uHorizonColor.value.lerp(
      targetHorizon,
      step
    );
    skyMaterialRef.current.uniforms.uSunDirection.value.lerp(targetSunVec, step);
    const desiredGlow = mode === "sunset" ? 1.0 : mode === "day" ? 0.3 : 0.0;
    const desiredNight = mode === "night" ? 1.0 : 0.0;
    skyMaterialRef.current.uniforms.uSunsetGlow.value = THREE.MathUtils.lerp(
      skyMaterialRef.current.uniforms.uSunsetGlow.value,
      desiredGlow,
      step
    );
    skyMaterialRef.current.uniforms.uNightFactor.value = THREE.MathUtils.lerp(
      skyMaterialRef.current.uniforms.uNightFactor.value,
      desiredNight,
      step
    );
  });

  const envIntensity =
    mode === "day" ? 1.12 : mode === "sunset" ? 0.92 : 0.52;

  return (
    <>
      <color attach="background" args={[config.fogColor]} />
      <fog attach="fog" args={[config.fogColor, 62, 168]} />

      {/* High-definition Procedural IBL Environment for crisp glass, bronze & water reflections */}
      <Environment
        key={mode}
        resolution={512}
        frames={1}
        environmentIntensity={envIntensity}
      >
        <color attach="background" args={[config.skyHorizon]} />
        <Lightformer
          form="rect"
          intensity={mode === "night" ? 1.0 : 2.8}
          color={config.skyTop}
          scale={[85, 34, 1]}
          position={[0, 34, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={mode === "night" ? 0.9 : 2.3}
          color={config.skyHorizon}
          scale={[95, 14, 1]}
          position={[0, 7, -45]}
          target={[0, 7, 0]}
        />
        <Lightformer
          form="rect"
          intensity={mode === "night" ? 0.85 : 2.1}
          color={config.skyHorizon}
          scale={[95, 14, 1]}
          position={[0, 7, 45]}
          target={[0, 7, 0]}
        />
        <Lightformer
          form="circle"
          intensity={mode === "night" ? 1.8 : 5.5}
          color={config.sunColor}
          scale={22}
          position={config.sunPosition}
          target={[0, 10, 0]}
        />
        <Lightformer
          form="rect"
          intensity={mode === "day" ? 1.6 : 2.5}
          color={mode === "sunset" ? "#FFA564" : "#E3C48C"}
          scale={[44, 14, 1]}
          position={[-32, 14, 24]}
          target={[0, 10, 0]}
        />
        <Lightformer
          form="rect"
          intensity={mode === "day" ? 1.4 : 1.8}
          color={mode === "night" ? "#5A7AB0" : "#EAE0CE"}
          scale={[44, 14, 1]}
          position={[34, 14, -22]}
          target={[0, 10, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color={mode === "night" ? "#101A14" : "#2D3D2E"}
          scale={[75, 75, 1]}
          position={[0, -12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Atmospheric gradient sky dome with clouds & horizon scatter */}
      <mesh scale={175}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          ref={skyMaterialRef}
          side={THREE.BackSide}
          depthWrite={false}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          uniforms={skyUniforms}
        />
      </mesh>

      {config.showStars && (
        <Stars
          radius={105}
          depth={40}
          count={2000}
          factor={2.8}
          saturation={0.18}
          fade
          speed={0.3}
        />
      )}

      <ambientLight intensity={config.ambientIntensity * 0.85} />
      <hemisphereLight
        args={[config.hemiSkyColor, config.hemiGroundColor, config.hemiIntensity]}
      />

      {/* Primary Sun / Moon directional light */}
      <directionalLight
        position={config.sunPosition}
        intensity={config.sunIntensity}
        color={config.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={5}
        shadow-camera-far={150}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={42}
        shadow-camera-bottom={-28}
        shadow-bias={-0.0004}
      />

      {/* Architectural rim / fill light */}
      <directionalLight
        position={[-28, 20, -24]}
        intensity={config.fillIntensity}
        color={config.fillColor}
      />

      {/* Warm arrival podium, skybridge, pool & garden accent lights */}
      <pointLight
        position={[0, 4.2, 11.5]}
        intensity={config.accentLightIntensity * 6.5}
        distance={28}
        decay={2}
        color="#FFCC80"
      />
      <pointLight
        position={[0, 11.2, 1.5]}
        intensity={config.accentLightIntensity * 4.5}
        distance={22}
        decay={2}
        color="#FFD592"
      />
      <pointLight
        position={[-7.5, 3.6, 5.2]}
        intensity={config.accentLightIntensity * 4}
        distance={18}
        decay={2}
        color="#FFD592"
      />
      <pointLight
        position={[7.5, 3.6, 5.2]}
        intensity={config.accentLightIntensity * 4}
        distance={18}
        decay={2}
        color="#FFD592"
      />
      <pointLight
        position={[0, 2.2, 16.4]}
        intensity={config.accentLightIntensity * 3.2}
        distance={18}
        decay={2}
        color="#6AD2E8"
      />
    </>
  );
});
