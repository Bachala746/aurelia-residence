"use client";

import dynamic from "next/dynamic";
import { useEffect, useSyncExternalStore } from "react";
import type { SceneCanvasProps } from "@/components/three/SceneCanvas";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), {
  ssr: false,
});

const subscribeNoop = () => () => {};

let cachedWebGLSupport: boolean | null = null;

function checkWebGLSupport(): boolean {
  if (typeof document === "undefined") return true;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    cachedWebGLSupport = Boolean(gl);
    // Explicitly release temporary detection context immediately
    if (gl && "getExtension" in gl) {
      const loseExt = gl.getExtension("WEBGL_lose_context");
      loseExt?.loseContext();
    }
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function SceneViewport(props: SceneCanvasProps) {
  const { onReady } = props;
  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    checkWebGLSupport,
    () => true
  );

  useEffect(() => {
    if (!webglSupported) {
      onReady?.();
    }
  }, [webglSupported, onReady]);

  if (!webglSupported) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#111216] to-[#09090B] p-8 text-center">
        <div className="max-w-md border border-[#C9A96E]/30 bg-[#121216]/90 p-8">
          <p className="text-xs uppercase tracking-[0.3em] text-[#C9A96E]">
            3D Viewport Unavailable
          </p>
          <p className="mt-3 font-serif text-2xl text-[#F6F2EA]">
            WebGL Acceleration Required
          </p>
          <p className="mt-2 text-sm text-[#A69E91]">
            Please enable hardware acceleration in your browser to explore the
            interactive twin-tower 3D masterplan.
          </p>
        </div>
      </div>
    );
  }

  return <SceneCanvas {...props} />;
}
