"use client";

import { useState } from "react";
import {
  ArrowDown,
  Compass,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Sunset,
} from "lucide-react";
import {
  CAMERA_PRESETS,
  LIGHTING_CONFIGS,
  PROJECT_INFO,
} from "@/data/residence-overview";
import { SceneViewport } from "@/components/three/SceneViewport";
import { FloorPicker } from "@/components/ui/FloorPicker";
import type {
  CameraPresetId,
  CameraTargetView,
  LightingMode,
  TowerId,
} from "@/types/building";

interface HeroSectionProps {
  lightingMode: LightingMode;
  onLightingChange: (mode: LightingMode) => void;
  activePresetId: CameraPresetId;
  cameraView: CameraTargetView;
  viewVersion: number;
  onSelectPreset: (id: CameraPresetId) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onUserInteract: () => void;
  onSceneReady: () => void;
  onBookViewing: () => void;
  selectedTower: TowerId;
  selectedFloor: number | null;
  hoveredFloor: { tower: TowerId; level: number } | null;
  onSelectTower: (tower: TowerId) => void;
  onSelectFloor: (tower: TowerId, level: number) => void;
  onHoverFloor: (hover: { tower: TowerId; level: number } | null) => void;
  onClearFloorSelection: () => void;
  onViewFloorPlan: (tower: TowerId, level: number) => void;
}

const LIGHTING_OPTIONS: {
  id: LightingMode;
  label: string;
  Icon: typeof Sun;
}[] = [
  { id: "day", label: LIGHTING_CONFIGS.day.label, Icon: Sun },
  { id: "sunset", label: LIGHTING_CONFIGS.sunset.label, Icon: Sunset },
  { id: "night", label: LIGHTING_CONFIGS.night.label, Icon: Moon },
];

export function HeroSection({
  lightingMode,
  onLightingChange,
  activePresetId,
  cameraView,
  viewVersion,
  onSelectPreset,
  autoRotate,
  onToggleAutoRotate,
  onUserInteract,
  onSceneReady,
  onBookViewing,
  selectedTower,
  selectedFloor,
  hoveredFloor,
  onSelectTower,
  onSelectFloor,
  onHoverFloor,
  onClearFloorSelection,
  onViewFloorPlan,
}: HeroSectionProps) {
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);

  const scrollToResidences = () => {
    document.querySelector("#residences")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative h-screen min-h-[700px] w-full overflow-hidden bg-[#09090B]"
    >
      {/* Full-screen Interactive 3D Canvas */}
      <div className="absolute inset-0">
        <SceneViewport
          lightingMode={lightingMode}
          cameraView={cameraView}
          viewVersion={viewVersion}
          autoRotate={autoRotate}
          selectedTower={selectedTower}
          selectedFloor={selectedFloor}
          hoveredFloor={hoveredFloor}
          onSelectFloor={onSelectFloor}
          onHoverFloor={onHoverFloor}
          onUserInteract={onUserInteract}
          onReady={onSceneReady}
        />
      </div>

      {/* Subtle Edge Vignettes for Editorial Readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/78 via-[#09090B]/18 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-transparent" />

      {/* Foreground HUD */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pb-5 pt-22 sm:px-8 sm:pb-7 sm:pt-26">
        {/* Middle Grid: Hero Editorial Left + Desktop Floor Picker Right */}
        <div className="my-auto flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          {/* Left Hero Copy */}
          <div className="max-w-lg">
            <div className="pointer-events-auto inline-flex items-center gap-2.5 border border-[#C9A96E]/40 bg-[#09090B]/60 px-3.5 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C9A96E]" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#EAE4D7]">
                {PROJECT_INFO.location}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-5xl font-light leading-[0.95] tracking-[0.06em] text-[#F6F2EA] drop-shadow-sm sm:text-6xl lg:text-7xl">
              AURELIA
              <span className="mt-1 block text-3xl tracking-[0.22em] text-[#DFC18A] sm:text-4xl lg:text-5xl">
                RESIDENCES
              </span>
            </h1>

            <p className="mt-3.5 font-serif text-xl italic tracking-wide text-[#F6F2EA]/90 sm:text-2xl">
              {PROJECT_INFO.tagline}
            </p>

            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#D8D1C4]/90 sm:text-sm">
              Explore 15 private residential levels across twin travertine-and-bronze
              towers. Click any floor on the 3D facade or use the Floor Explorer.
            </p>

            <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onBookViewing}
                className="cursor-pointer border border-[#C9A96E] bg-[#C9A96E] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-all hover:bg-[#DFC18A] sm:px-6 sm:py-3"
              >
                Book a Viewing
              </button>
              <button
                type="button"
                onClick={scrollToResidences}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#F6F2EA]/30 bg-[#09090B]/55 px-4 py-2.5 text-[11px] uppercase tracking-[0.22em] text-[#F6F2EA] backdrop-blur-md transition-all hover:border-[#C9A96E] hover:text-[#DFC18A] sm:px-5 sm:py-3"
              >
                Explore Towers
                <ArrowDown className="h-3.5 w-3.5" />
              </button>

              {/* Mobile & Tablet Floor Picker Trigger */}
              <button
                type="button"
                onClick={() => setMobilePickerOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A96E]/60 bg-[#09090B]/80 px-4 py-2.5 text-[11px] uppercase tracking-[0.2em] text-[#DFC18A] backdrop-blur-md lg:hidden"
              >
                <Layers className="h-3.5 w-3.5" />
                {selectedFloor !== null
                  ? `${selectedTower === "north" ? "North" : "South"} · L${selectedFloor}`
                  : "Floor Picker"}
              </button>
            </div>
          </div>

          {/* Desktop Right-Docked Floor Picker */}
          <div className="hidden max-h-[calc(100vh-195px)] overflow-y-auto lg:block">
            <FloorPicker
              selectedTower={selectedTower}
              selectedFloor={selectedFloor}
              hoveredFloor={hoveredFloor}
              onSelectTower={onSelectTower}
              onSelectFloor={onSelectFloor}
              onHoverFloor={onHoverFloor}
              onClearSelection={onClearFloorSelection}
              onViewFloorPlan={onViewFloorPlan}
            />
          </div>
        </div>

        {/* Bottom Interactive 3D Controls Bar */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between">
          {/* Camera Focus Presets */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 border border-white/10 bg-[#09090B]/74 p-1.5 backdrop-blur-xl">
            <span className="hidden items-center gap-1.5 px-2.5 text-[10px] uppercase tracking-[0.24em] text-[#A69E91] sm:inline-flex">
              <Compass className="h-3 w-3 text-[#C9A96E]" />
              View
            </span>
            {CAMERA_PRESETS.map((preset) => {
              const active = selectedFloor === null && preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`cursor-pointer px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] transition-all ${
                    active
                      ? "bg-[#C9A96E] font-semibold text-[#09090B]"
                      : "text-[#EAE4D7]/80 hover:bg-white/5 hover:text-[#F6F2EA]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Lighting Modes + Orbit Controls */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-1 border border-white/10 bg-[#09090B]/74 p-1.5 backdrop-blur-xl">
              {LIGHTING_OPTIONS.map(({ id, label, Icon }) => {
                const active = lightingMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onLightingChange(id)}
                    aria-pressed={active}
                    className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] transition-all ${
                      active
                        ? "bg-[#F6F2EA] font-semibold text-[#09090B]"
                        : "text-[#EAE4D7]/80 hover:bg-white/5 hover:text-[#F6F2EA]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 border border-white/10 bg-[#09090B]/74 p-1.5 backdrop-blur-xl">
              <button
                type="button"
                onClick={onToggleAutoRotate}
                title={autoRotate ? "Pause Auto-Orbit" : "Resume Auto-Orbit"}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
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
                Orbit
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearFloorSelection();
                  onSelectPreset("overview");
                }}
                title="Reset 3D Camera & Clear Floor Selection"
                className="inline-flex cursor-pointer items-center gap-1 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#A69E91] transition-colors hover:text-[#F6F2EA]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Interaction Hint */}
      <div className="pointer-events-none absolute left-1/2 top-22 z-10 hidden -translate-x-1/2 border border-white/10 bg-[#09090B]/55 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#EAE4D7]/75 backdrop-blur-md xl:block">
        Drag to rotate · Scroll to zoom · Click any floor
      </div>

      {/* Mobile / Tablet Responsive Floor Picker Sheet */}
      {mobilePickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Floor Picker"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#050507]/70 p-3 backdrop-blur-sm lg:hidden"
        >
          <div className="relative max-h-[85vh] w-full max-w-md overflow-y-auto">
            <FloorPicker
              selectedTower={selectedTower}
              selectedFloor={selectedFloor}
              hoveredFloor={hoveredFloor}
              onSelectTower={(tower) => {
                onSelectTower(tower);
              }}
              onSelectFloor={(tower, level) => {
                onSelectFloor(tower, level);
                setMobilePickerOpen(false);
              }}
              onHoverFloor={onHoverFloor}
              onClearSelection={() => {
                onClearFloorSelection();
                setMobilePickerOpen(false);
              }}
              onViewFloorPlan={(tower, level) => {
                setMobilePickerOpen(false);
                onViewFloorPlan(tower, level);
              }}
              onClose={() => setMobilePickerOpen(false)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
