"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Compass,
  Layers,
  Maximize2,
  Ruler,
  Sun,
} from "lucide-react";
import { DETAILED_FLOOR_PLANS } from "@/data/floorPlans";
import { getFloorInfo } from "@/data/floors";
import { AVAILABILITY_STYLES } from "@/components/ui/ArchitecturalFloorPlan2D";
import { InteractiveFloorPlanBlueprint } from "@/components/ui/InteractiveFloorPlanBlueprint";
import type { ApartmentInfo } from "@/types/building";

interface DetailedFloorPlanModalProps {
  open: boolean;
  apartment: ApartmentInfo;
  onBackToApartments: () => void;
  onOpenRoomTour: (residenceLabel: string) => void;
  onBookViewing: (residenceLabel: string) => void;
}

export function DetailedFloorPlanModal({
  open,
  apartment,
  onBackToApartments,
  onOpenRoomTour,
  onBookViewing,
}: DetailedFloorPlanModalProps) {
  const spec = DETAILED_FLOOR_PLANS[apartment.type];
  const floorInfo = useMemo(
    () => getFloorInfo(apartment.tower, apartment.level),
    [apartment.tower, apartment.level]
  );

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(
    spec.rooms[2]?.id ?? spec.rooms[0]?.id ?? null
  );
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);

  if (!open) return null;

  const towerName =
    apartment.tower === "north" ? "Aurelia North" : "Aurelia South";
  const statusStyle = AVAILABILITY_STYLES[apartment.availability];
  const residenceLabel = `${towerName} · ${floorInfo.label} · ${apartment.unitNumber} (${apartment.type})`;

  // Ensure selectedRoomId belongs to current apartment type if user switched unit
  const activeSelectedRoomId = spec.rooms.some((r) => r.id === selectedRoomId)
    ? selectedRoomId
    : (spec.rooms[2]?.id ?? spec.rooms[0]?.id ?? null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailed-floorplan-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#060608]/95 backdrop-blur-lg"
    >
      <div className="mx-auto min-h-screen max-w-7xl px-4 py-5 sm:px-8 sm:py-7">
        {/* Top Navigation Bar */}
        <div className="flex flex-col gap-3 border border-[#C9A96E]/35 bg-[#0D0D11] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToApartments}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A96E]/45 bg-[#C9A96E]/10 px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E] hover:text-[#09090B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Apartments
            </button>

            {/* Preserved Context Pills */}
            <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em]">
              <span className="inline-flex items-center gap-1.5 border border-white/10 bg-[#141419] px-2.5 py-1.5 text-[#EAE4D7]">
                <Building2 className="h-3 w-3 text-[#C9A96E]" />
                {towerName}
              </span>
              <span className="inline-flex items-center gap-1.5 border border-white/10 bg-[#141419] px-2.5 py-1.5 text-[#EAE4D7]">
                <Layers className="h-3 w-3 text-[#C9A96E]" />
                {floorInfo.label}
              </span>
              <span className="inline-flex items-center gap-1.5 border border-[#C9A96E]/45 bg-[#191612] px-2.5 py-1.5 font-semibold text-[#DFC18A]">
                {apartment.unitNumber} · {apartment.type}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenRoomTour(residenceLabel)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#C9A96E]/60 bg-[#141419] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E]/20"
            >
              <Compass className="h-3.5 w-3.5 text-[#C9A96E]" />
              360° Room Tour
            </button>
            <button
              type="button"
              onClick={() => onBookViewing(residenceLabel)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#C9A96E] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
            >
              <Calendar className="h-3.5 w-3.5" />
              Book a Viewing
            </button>
          </div>
        </div>

        {/* Title Header */}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#C9A96E]">
              {towerName} · {floorInfo.label} · {apartment.wingName}
            </p>
            <h2
              id="detailed-floorplan-title"
              className="mt-1 font-serif text-3xl font-light text-[#F6F2EA] sm:text-4xl"
            >
              {apartment.unitNumber} — {apartment.type} Detailed Floor Plan
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] ${statusStyle.badgeClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusStyle.dotClass}`} />
            {apartment.availability}
          </span>
        </div>

        {/* Main Content Grid: Ivory Blueprint Left + Specifications & Room List Right */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <InteractiveFloorPlanBlueprint
              spec={spec}
              unitNumber={apartment.unitNumber}
              selectedRoomId={activeSelectedRoomId}
              hoveredRoomId={hoveredRoomId}
              onSelectRoom={(id) => setSelectedRoomId(id)}
              onHoverRoom={setHoveredRoomId}
            />
          </div>

          {/* Right Column: Specifications + Interactive Room Directory */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            {/* Apartment Specifications Card */}
            <div className="border border-[#C9A96E]/35 bg-[#0E0E12] p-5">
              <div className="flex items-baseline justify-between border-b border-white/10 pb-3.5">
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.24em] text-[#8E867B]">
                    Indicative Price
                  </span>
                  <span className="mt-0.5 block font-serif text-3xl text-[#F6F2EA]">
                    {apartment.priceFormatted}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] uppercase tracking-[0.24em] text-[#8E867B]">
                    Apartment No.
                  </span>
                  <span className="mt-0.5 block font-serif text-2xl text-[#DFC18A]">
                    {apartment.unitNumber}
                  </span>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-3 text-xs">
                <div className="border border-white/10 bg-[#141419] p-3">
                  <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-[#8E867B]">
                    <Maximize2 className="h-3 w-3 text-[#C9A96E]" />
                    Total Built-Up
                  </span>
                  <span className="mt-1 block font-serif text-lg text-[#F6F2EA]">
                    {apartment.totalAreaSqFt.toLocaleString()} sq.ft
                  </span>
                </div>
                <div className="border border-white/10 bg-[#141419] p-3">
                  <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-[#8E867B]">
                    <Ruler className="h-3 w-3 text-[#C9A96E]" />
                    Carpet Area
                  </span>
                  <span className="mt-1 block font-serif text-lg text-[#DFC18A]">
                    {apartment.carpetAreaSqFt.toLocaleString()} sq.ft
                  </span>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
                <div className="border border-white/10 bg-[#141419] p-2.5">
                  <span className="flex items-center gap-1 text-[9px] uppercase tracking-[0.16em] text-[#8E867B]">
                    <BedDouble className="h-3 w-3 text-[#C9A96E]" />
                    Beds
                  </span>
                  <span className="mt-0.5 block font-serif text-lg text-[#F6F2EA]">
                    {apartment.bedrooms}
                  </span>
                </div>
                <div className="border border-white/10 bg-[#141419] p-2.5">
                  <span className="flex items-center gap-1 text-[9px] uppercase tracking-[0.16em] text-[#8E867B]">
                    <Bath className="h-3 w-3 text-[#C9A96E]" />
                    Baths
                  </span>
                  <span className="mt-0.5 block font-serif text-lg text-[#F6F2EA]">
                    {apartment.bathrooms}
                  </span>
                </div>
                <div className="border border-white/10 bg-[#141419] p-2.5">
                  <span className="flex items-center gap-1 text-[9px] uppercase tracking-[0.16em] text-[#8E867B]">
                    <Sun className="h-3 w-3 text-[#C9A96E]" />
                    Decks
                  </span>
                  <span className="mt-0.5 block font-serif text-lg text-[#F6F2EA]">
                    {apartment.balconies}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-xs text-[#A69E91]">
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#C9A96E]" />
                <span>{apartment.facing}</span>
              </div>
            </div>

            {/* Interactive Room Schedule */}
            <div className="flex flex-1 flex-col border border-white/10 bg-[#0E0E12] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C9A96E]">
                  Room Schedule ({spec.rooms.length} Spaces)
                </span>
                <span className="text-[10px] text-[#8E867B]">
                  Click to highlight
                </span>
              </div>

              <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {spec.rooms.map((room) => {
                  const isSelected = activeSelectedRoomId === room.id;
                  const isHovered = hoveredRoomId === room.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      onMouseEnter={() => setHoveredRoomId(room.id)}
                      onMouseLeave={() => setHoveredRoomId(null)}
                      aria-pressed={isSelected}
                      className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2 text-left text-xs transition-all ${
                        isSelected
                          ? "border-[#C9A96E] bg-[#C9A96E]/15 text-[#F6F2EA]"
                          : isHovered
                            ? "border-[#C9A96E]/55 bg-[#16161C] text-[#F6F2EA]"
                            : "border-white/10 bg-[#121216] text-[#D8D1C4] hover:border-white/25"
                      }`}
                    >
                      <span className="font-medium">{room.name}</span>
                      <span className="font-mono text-[11px] text-[#DFC18A]">
                        {room.dimensions}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onBookViewing(residenceLabel)}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-[#C9A96E] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
              >
                <Calendar className="h-3.5 w-3.5" />
                Book a Viewing · {apartment.unitNumber}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
