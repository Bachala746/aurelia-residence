"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { PanoramaViewerCanvasProps } from "@/components/three/PanoramaViewerCanvas";

const PanoramaViewerCanvas = dynamic(
  () => import("@/components/three/PanoramaViewerCanvas"),
  { ssr: false }
);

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
    if (gl && "getExtension" in gl) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function PanoramaViewport(props: PanoramaViewerCanvasProps) {
  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    checkWebGLSupport,
    () => true
  );

  if (!webglSupported) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#09090B] p-8 text-center">
        <div className="max-w-md border border-[#C9A96E]/30 bg-[#121216] p-7">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C9A96E]">
            WebGL Required
          </p>
          <p className="mt-2 text-sm text-[#A69E91]">
            Please enable WebGL hardware acceleration to explore the interactive
            360° panoramic room tour.
          </p>
        </div>
      </div>
    );
  }

  return <PanoramaViewerCanvas {...props} />;
}
