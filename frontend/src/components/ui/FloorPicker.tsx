"use client";

import { useState } from "react";
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Layers,
  RotateCcw,
  X,
} from "lucide-react";
import { FLOOR_DATA, getFloorInfo } from "@/data/floors";
import type { TowerId } from "@/types/building";

interface FloorPickerProps {
  selectedTower: TowerId;
  selectedFloor: number | null;
  hoveredFloor: { tower: TowerId; level: number } | null;
  onSelectTower: (tower: TowerId) => void;
  onSelectFloor: (tower: TowerId, level: number) => void;
  onHoverFloor: (hover: { tower: TowerId; level: number } | null) => void;
  onClearSelection: () => void;
  onViewFloorPlan: (tower: TowerId, level: number) => void;
  onClose?: () => void;
}

export function FloorPicker({
  selectedTower,
  selectedFloor,
  hoveredFloor,
  onSelectTower,
  onSelectFloor,
  onHoverFloor,
  onClearSelection,
  onViewFloorPlan,
  onClose,
}: FloorPickerProps) {
  const [collapsed, setCollapsed] = useState(false);

  const floorsDesc = [...FLOOR_DATA[selectedTower]].reverse();
  const previewLevel =
    selectedFloor ??
    (hoveredFloor?.tower === selectedTower ? hoveredFloor.level : null);
  const activeInfo =
    previewLevel !== null ? getFloorInfo(selectedTower, previewLevel) : null;

  return (
    <aside
      aria-label="Interactive Floor Picker"
      className="pointer-events-auto w-full border border-[#C9A96E]/30 bg-[#09090B]/82 text-[#F6F2EA] shadow-2xl backdrop-blur-xl lg:w-[332px] xl:w-[350px]"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-[#C9A96E]" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C9A96E]">
            Floor Explorer · L1–L15
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {selectedFloor !== null && (
            <button
              type="button"
              onClick={onClearSelection}
              title="Show full building"
              className="inline-flex cursor-pointer items-center gap-1 border border-white/15 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#EAE4D7] transition-colors hover:border-[#C9A96E] hover:text-[#DFC18A]"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              All
            </button>
          )}
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close floor picker"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-[#121216] text-[#EAE4D7] transition-colors hover:border-[#C9A96E] hover:text-[#F6F2EA]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand floor picker" : "Collapse floor picker"}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-white/10 text-[#A69E91] transition-colors hover:border-[#C9A96E]/50 hover:text-[#F6F2EA]"
            >
              {collapsed ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {!collapsed && (
        <div className="p-4">
          {/* Tower Switcher */}
          <div
            role="tablist"
            aria-label="Select residential tower"
            className="grid grid-cols-2 gap-1.5 border border-white/10 bg-[#111115] p-1"
          >
            {(
              [
                { id: "north", label: "North Tower" },
                { id: "south", label: "South Tower" },
              ] as const
            ).map((tab) => {
              const active = selectedTower === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectTower(tab.id)}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition-all ${
                    active
                      ? "bg-[#C9A96E] font-semibold text-[#09090B]"
                      : "text-[#A69E91] hover:text-[#F6F2EA]"
                  }`}
                >
                  <Building2 className="h-3 w-3" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 15-Level Architectural Matrix (Level 15 down to Level 1) */}
          <div className="mt-3.5">
            <div className="mb-2 flex items-center justify-between text-[9px] uppercase tracking-[0.22em] text-[#A69E91]">
              <span>Select Level</span>
              <span>Top (15) → Base (1)</span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {floorsDesc.map((floor) => {
                const isSelected = selectedFloor === floor.level;
                const isHovered =
                  hoveredFloor?.tower === selectedTower &&
                  hoveredFloor?.level === floor.level;

                return (
                  <button
                    key={`${selectedTower}-btn-${floor.level}`}
                    type="button"
                    onClick={() => onSelectFloor(selectedTower, floor.level)}
                    onMouseEnter={() =>
                      onHoverFloor({ tower: selectedTower, level: floor.level })
                    }
                    onMouseLeave={() => onHoverFloor(null)}
                    aria-pressed={isSelected}
                    title={`${floor.label} — ${floor.tier}`}
                    className={`group relative cursor-pointer border py-2 text-center transition-all duration-200 ${
                      isSelected
                        ? "border-[#DFC18A] bg-[#C9A96E] font-semibold text-[#09090B] shadow-[0_0_16px_rgba(201,169,110,0.35)]"
                        : isHovered
                          ? "border-[#C9A96E]/75 bg-[#C9A96E]/20 text-[#F6F2EA]"
                          : "border-white/10 bg-[#141418]/90 text-[#D8D1C4] hover:border-[#C9A96E]/45 hover:bg-[#1B1A1E]"
                    }`}
                  >
                    <span className="block text-[11px] tracking-wider">
                      L{floor.level}
                    </span>
                    <span
                      className={`mt-0.5 block text-[8px] uppercase tracking-wider ${
                        isSelected
                          ? "text-[#09090B]/75"
                          : floor.level >= 13
                            ? "text-[#C9A96E]"
                            : "text-[#7D766B]"
                      }`}
                    >
                      {floor.level >= 13
                        ? "PH"
                        : floor.level === 7 || floor.level === 8
                          ? "SKY"
                          : "RES"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected / Previewed Floor Information Panel */}
          {activeInfo ? (
            <div className="mt-4 border border-[#C9A96E]/30 bg-[#111115]/95 p-3.5 transition-all">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.26em] text-[#C9A96E]">
                    {selectedTower === "north" ? "Aurelia North" : "Aurelia South"} ·{" "}
                    {activeInfo.tier}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-light text-[#F6F2EA]">
                    {activeInfo.label}
                  </h3>
                </div>
                <span
                  className={`border px-2 py-0.5 text-[9px] uppercase tracking-[0.16em] ${
                    activeInfo.availability === "Last Unit"
                      ? "border-amber-400/50 bg-amber-400/10 text-amber-200"
                      : activeInfo.availability === "Limited"
                        ? "border-[#C9A96E]/50 bg-[#C9A96E]/15 text-[#DFC18A]"
                        : "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                  }`}
                >
                  {activeInfo.availability}
                </span>
              </div>

              <p className="mt-1.5 text-xs text-[#DFC18A]">
                {activeInfo.typologySummary}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 border-y border-white/10 py-2.5 text-left">
                <div>
                  <span className="block text-[8px] uppercase tracking-[0.2em] text-[#8E867B]">
                    Elevation
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-[#F6F2EA]">
                    +{activeInfo.elevationMeters} m
                  </span>
                </div>
                <div>
                  <span className="block text-[8px] uppercase tracking-[0.2em] text-[#8E867B]">
                    Ceiling
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-[#F6F2EA]">
                    {activeInfo.ceilingHeightMeters} m
                  </span>
                </div>
                <div>
                  <span className="block text-[8px] uppercase tracking-[0.2em] text-[#8E867B]">
                    Residences
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-[#F6F2EA]">
                    {activeInfo.unitCount}{" "}
                    {activeInfo.unitCount === 1 ? "Mansion" : "Suites"}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#A69E91]">
                <span>Area Range</span>
                <span className="font-medium text-[#EAE4D7]">
                  {activeInfo.areaRangeSqFt}
                </span>
              </div>

              <div className="mt-3.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => onViewFloorPlan(selectedTower, activeInfo.level)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 bg-[#C9A96E] px-3.5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  View Floor Plan
                </button>
                {selectedFloor !== null && (
                  <button
                    type="button"
                    onClick={onClearSelection}
                    title="Return to full tower view"
                    className="inline-flex cursor-pointer items-center justify-center gap-1 border border-white/15 px-3 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#EAE4D7] transition-colors hover:border-[#C9A96E] hover:text-[#DFC18A]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Full
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4 border border-white/10 bg-[#111115]/85 p-3.5">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]">
                {selectedTower === "north" ? "Aurelia North" : "Aurelia South"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A69E91]">
                Select any floor <span className="text-[#F6F2EA]">Level 1–15</span>{" "}
                above or click directly on the 3D building to isolate it and
                inspect its specifications.
              </p>
              <button
                type="button"
                onClick={() => onViewFloorPlan(selectedTower, 1)}
                className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 border border-[#C9A96E]/45 bg-[#C9A96E]/10 px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E] hover:text-[#09090B]"
              >
                <FileText className="h-3.5 w-3.5" />
                View Floor Plan (Level 1)
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
