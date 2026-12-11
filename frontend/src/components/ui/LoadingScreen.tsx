"use client";

import { useEffect, useState } from "react";
import { PROJECT_INFO } from "@/data/residence-overview";

interface LoadingScreenProps {
  ready: boolean;
}

export function LoadingScreen({ ready }: LoadingScreenProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!ready) return;
    const timeout = window.setTimeout(() => setVisible(false), 650);
    return () => window.clearTimeout(timeout);
  }, [ready]);

  if (!visible) return null;

  return (
    <div
      aria-hidden={ready}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B] px-6 transition-opacity duration-700 ${
        ready ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div className="mb-6 flex h-14 w-14 items-center justify-center border border-[#C9A96E]/50">
          <span className="font-serif text-2xl tracking-[0.2em] text-[#C9A96E]">
            A
          </span>
        </div>

        <p className="text-[11px] uppercase tracking-[0.38em] text-[#C9A96E]">
          {PROJECT_INFO.location}
        </p>

        <h2 className="mt-3 font-serif text-3xl font-light tracking-[0.18em] text-[#F6F2EA] sm:text-4xl">
          {PROJECT_INFO.name}
        </h2>

        <p className="mt-2 text-xs uppercase tracking-[0.28em] text-[#A69E91]">
          {PROJECT_INFO.tagline}
        </p>

        <div className="relative mt-8 h-[1px] w-56 overflow-hidden bg-[#27272A]">
          <div className="animate-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#C9A96E] to-transparent" />
        </div>

        <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-[#787166]">
          Preparing Architectural 3D Experience
        </p>
      </div>
    </div>
  );
}
