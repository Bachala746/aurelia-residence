"use client";

import { useCallback, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Check,
  Compass,
  Move,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { TOUR_ROOMS } from "@/data/panoramas";
import { PanoramaViewport } from "@/components/three/PanoramaViewport";
import type { TourRoomId } from "@/types/building";

interface RoomTourModalProps {
  open: boolean;
  residenceContext?: string | null;
  backLabel?: string;
  onClose: () => void;
  onBookViewing: (residenceLabel: string) => void;
}

const DEFAULT_FOV = 72;
const MIN_FOV = 36;
const MAX_FOV = 94;

export function RoomTourModal({
  open,
  residenceContext,
  backLabel = "Back",
  onClose,
  onBookViewing,
}: RoomTourModalProps) {
  const [activeRoomId, setActiveRoomId] = useState<TourRoomId>("living-room");
  const [fov, setFov] = useState(DEFAULT_FOV);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetVersion, setResetVersion] = useState(0);

  const handleFovWheelChange = useCallback((deltaFov: number) => {
    setFov((prev) =>
      Math.max(MIN_FOV, Math.min(MAX_FOV, Number((prev + deltaFov).toFixed(1))))
    );
  }, []);

  if (!open) return null;

  const activeRoom =
    TOUR_ROOMS.find((r) => r.id === activeRoomId) ?? TOUR_ROOMS[0];

  const zoomMultiplier = Number((DEFAULT_FOV / fov).toFixed(1));

  const handleRoomSwitch = (id: TourRoomId) => {
    setActiveRoomId(id);
    setFov(DEFAULT_FOV);
    setResetVersion((v) => v + 1);
  };

  const handleResetView = () => {
    setFov(DEFAULT_FOV);
    setResetVersion((v) => v + 1);
  };

  const bookingLabel = residenceContext
    ? `${residenceContext} — 360° Tour (${activeRoom.name})`
    : `Aurelia Residences — 360° Virtual Tour (${activeRoom.name})`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-tour-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#060608]/95 backdrop-blur-lg"
    >
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-4 sm:px-8 sm:py-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#C9A96E]/35 bg-[#0D0D11] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A96E]/45 bg-[#C9A96E]/10 px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E] hover:text-[#09090B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {backLabel}
            </button>

            <div>
              <p className="text-[9px] uppercase tracking-[0.28em] text-[#C9A96E]">
                {residenceContext || "Aurelia Residences · Show Residence"}
              </p>
              <h2
                id="room-tour-title"
                className="font-serif text-xl font-light text-[#F6F2EA] sm:text-2xl"
              >
                Interactive 360° Room Tour
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onBookViewing(bookingLabel)}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#C9A96E] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
            >
              <Calendar className="h-3.5 w-3.5" />
              Book a Viewing
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close 360 room tour"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-[#A69E91] transition-colors hover:border-[#C9A96E] hover:text-[#F6F2EA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Room Selection Tabs */}
        <div
          role="tablist"
          aria-label="Select room for 360 tour"
          className="mt-4 grid gap-2 sm:grid-cols-3"
        >
          {TOUR_ROOMS.map((room, idx) => {
            const active = room.id === activeRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleRoomSwitch(room.id)}
                className={`flex cursor-pointer items-center justify-between border px-4 py-3 text-left transition-all ${
                  active
                    ? "border-[#DFC18A] bg-[#C9A96E]/16 shadow-[0_0_18px_rgba(201,169,110,0.18)]"
                    : "border-white/10 bg-[#0E0E13] hover:border-[#C9A96E]/50 hover:bg-[#14141A]"
                }`}
              >
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.26em] text-[#C9A96E]">
                    0{idx + 1} · 360° Panorama
                  </span>
                  <span className="mt-0.5 block font-serif text-xl text-[#F6F2EA]">
                    {room.name}
                  </span>
                </div>
                <Compass
                  className={`h-4 w-4 transition-colors ${
                    active ? "text-[#DFC18A]" : "text-[#787166]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Main 360° Panorama Viewport + Room Details Sidebar */}
        <div className="mt-4 grid flex-1 gap-5 lg:grid-cols-12">
          {/* Interactive 360° Sphere Canvas */}
          <div className="relative flex min-h-[400px] flex-col overflow-hidden border border-[#C9A96E]/35 bg-[#09090B] sm:min-h-[500px] lg:col-span-8">
            <div className="relative flex-1">
              <PanoramaViewport
                panoramaUrl={activeRoom.panoramaUrl}
                initialYawRad={activeRoom.initialYawRad}
                fov={fov}
                autoRotate={autoRotate}
                resetVersion={resetVersion}
                onUserInteract={() => setAutoRotate(false)}
                onFovWheelChange={handleFovWheelChange}
              />

              {/* Top-left Drag Hint */}
              <div className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 border border-white/15 bg-[#09090B]/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-[#EAE4D7] backdrop-blur-md">
                <Move className="h-3 w-3 text-[#C9A96E]" />
                Drag to look 360° · Scroll to zoom
              </div>

              {/* Bottom Controls Overlay */}
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
                <div className="pointer-events-auto flex items-center gap-1 border border-white/15 bg-[#09090B]/78 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() =>
                      setFov((prev) => Math.min(MAX_FOV, prev + 8))
                    }
                    disabled={fov >= MAX_FOV}
                    aria-label="Zoom out 360 view"
                    title="Zoom Out"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#EAE4D7] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[44px] text-center font-mono text-[11px] text-[#DFC18A]">
                    {zoomMultiplier}×
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFov((prev) => Math.max(MIN_FOV, prev - 8))
                    }
                    disabled={fov <= MIN_FOV}
                    aria-label="Zoom in 360 view"
                    title="Zoom In"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#EAE4D7] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="pointer-events-auto flex items-center gap-1 border border-white/15 bg-[#09090B]/78 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    className={`inline-flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                      autoRotate
                        ? "text-[#C9A96E]"
                        : "text-[#A69E91] hover:text-[#F6F2EA]"
                    }`}
                  >
                    {autoRotate ? (
                      <Pause className="h-3 w-3" />
                    ) : (
                      <Play className="h-3 w-3" />
                    )}
                    Auto-Pan
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 border-l border-white/10 px-2.5 text-[10px] uppercase tracking-[0.18em] text-[#A69E91] hover:text-[#F6F2EA]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Room Description & Architectural Highlights Card */}
          <div className="flex flex-col justify-between border border-[#C9A96E]/30 bg-[#0E0E12] p-6 lg:col-span-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
                Interior Walkthrough
              </p>
              <h3 className="mt-2 font-serif text-3xl font-light text-[#F6F2EA]">
                {activeRoom.name}
              </h3>
              <p className="mt-1 text-sm text-[#DFC18A]">{activeRoom.subtitle}</p>

              <p className="mt-4 text-sm leading-relaxed text-[#A69E91]">
                {activeRoom.description}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]">
                  Interior Finishes & Highlights
                </p>
                <ul className="mt-3 space-y-2.5">
                  {activeRoom.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#D8D1C4]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A96E]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 space-y-4 border-t border-white/10 pt-4">
              <div className="border border-white/10 bg-[#131318] p-3 text-[11px] text-[#8E867B]">
                <span className="block text-[9px] uppercase tracking-[0.2em] text-[#C9A96E]">
                  Panorama Asset Licence
                </span>
                <span className="mt-1 block text-[#EAE4D7]">
                  {activeRoom.attribution}
                </span>
                <span className="mt-0.5 block">{activeRoom.license}</span>
              </div>

              <button
                type="button"
                onClick={() => onBookViewing(bookingLabel)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-[#C9A96E] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
              >
                <Calendar className="h-3.5 w-3.5" />
                Schedule Private Tour
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
