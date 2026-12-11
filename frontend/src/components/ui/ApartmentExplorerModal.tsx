"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Info,
  Layers,
  Maximize2,
  Sun,
  X,
} from "lucide-react";
import { TOTAL_FLOORS_PER_TOWER, getFloorInfo } from "@/data/floors";
import { getFloorApartments } from "@/data/apartments";
import {
  AVAILABILITY_STYLES,
  ArchitecturalFloorPlan2D,
} from "@/components/ui/ArchitecturalFloorPlan2D";
import type { ApartmentInfo, ApartmentSlot, TowerId } from "@/types/building";

interface ApartmentExplorerModalProps {
  open: boolean;
  tower: TowerId;
  level: number;
  selectedSlot: ApartmentSlot;
  onSelectSlot: (slot: ApartmentSlot) => void;
  onChangeTower: (tower: TowerId) => void;
  onChangeLevel: (level: number) => void;
  onBackToFloorSelection: () => void;
  onBackToBuilding: () => void;
  onOpenDetailedFloorPlan: (apartment: ApartmentInfo) => void;
  onOpenRoomTour: (residenceLabel: string) => void;
  onBookViewing: (residenceLabel: string) => void;
}

export function ApartmentExplorerModal({
  open,
  tower,
  level,
  selectedSlot,
  onSelectSlot,
  onChangeTower,
  onChangeLevel,
  onBackToFloorSelection,
  onBackToBuilding,
  onOpenDetailedFloorPlan,
  onOpenRoomTour,
  onBookViewing,
}: ApartmentExplorerModalProps) {
  const [hoveredSlot, setHoveredSlot] = useState<ApartmentSlot | null>(null);
  const detailCardRef = useRef<HTMLDivElement>(null);

  const floorInfo = useMemo(() => getFloorInfo(tower, level), [tower, level]);
  const apartments = useMemo(
    () => getFloorApartments(tower, level),
    [tower, level]
  );

  if (!open) return null;

  const selectedApt =
    apartments.find((a) => a.slot === selectedSlot) ?? apartments[0];
  const towerName = tower === "north" ? "Aurelia North" : "Aurelia South";
  const statusStyle = AVAILABILITY_STYLES[selectedApt.availability];

  const handleViewApartmentDetails = () => {
    detailCardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleViewUnitFloorPlan = () => {
    onOpenDetailedFloorPlan(selectedApt);
  };

  const residenceLabel = `${towerName} · ${floorInfo.label} · ${selectedApt.unitNumber} (${selectedApt.type})`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apartment-explorer-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#060608]/92 backdrop-blur-lg"
    >
      <div className="mx-auto min-h-screen max-w-7xl px-4 py-5 sm:px-8 sm:py-7">
        {/* Top Navigation & Context Bar */}
        <div className="flex flex-col gap-3 border border-[#C9A96E]/30 bg-[#0D0D11] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToBuilding}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 bg-[#141419] px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#EAE4D7] transition-colors hover:border-[#C9A96E] hover:text-[#DFC18A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Building
            </button>
            <button
              type="button"
              onClick={onBackToFloorSelection}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A96E]/40 bg-[#C9A96E]/10 px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E] hover:text-[#09090B]"
            >
              <Layers className="h-3.5 w-3.5" />
              Back to Floor Selection
            </button>
          </div>

          {/* Selected Tower + Selected Floor Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Tower Switcher */}
            <div
              role="tablist"
              aria-label="Selected Tower"
              className="flex border border-white/10 bg-[#141419] p-0.5"
            >
              {(
                [
                  { id: "north", label: "North Tower" },
                  { id: "south", label: "South Tower" },
                ] as const
              ).map((tab) => {
                const active = tower === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeTower(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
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

            {/* Selected Floor Stepper */}
            <div className="flex items-center gap-1 border border-white/10 bg-[#141419] p-0.5">
              <button
                type="button"
                disabled={level <= 1}
                onClick={() => onChangeLevel(Math.max(1, level - 1))}
                aria-label="Previous floor"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-[#EAE4D7] hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A96E]">
                {floorInfo.label} / {TOTAL_FLOORS_PER_TOWER}
              </span>
              <button
                type="button"
                disabled={level >= TOTAL_FLOORS_PER_TOWER}
                onClick={() =>
                  onChangeLevel(Math.min(TOTAL_FLOORS_PER_TOWER, level + 1))
                }
                aria-label="Next floor"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-[#EAE4D7] hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onBackToFloorSelection}
              aria-label="Close apartment explorer"
              className="hidden h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-[#A69E91] transition-colors hover:border-[#C9A96E] hover:text-[#F6F2EA] sm:inline-flex"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Title Summary Strip */}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#C9A96E]">
              {towerName} · {floorInfo.tier} · Elevation +{floorInfo.elevationMeters} m
            </p>
            <h2
              id="apartment-explorer-title"
              className="mt-1 font-serif text-3xl font-light text-[#F6F2EA] sm:text-4xl"
            >
              {floorInfo.label} — Residence Explorer
            </h2>
          </div>

          <p className="text-xs text-[#A69E91]">
            Ceiling Height:{" "}
            <span className="text-[#F6F2EA]">{floorInfo.ceilingHeightMeters} m</span>{" "}
            · 4 Signature Residences per Level
          </p>
        </div>

        {/* Main Interactive Content Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left Column: 2D Architectural Floor Plan + 4 Quick Unit Tabs */}
          <div className="space-y-4 lg:col-span-7">
            <ArchitecturalFloorPlan2D
              apartments={apartments}
              selectedSlot={selectedSlot}
              hoveredSlot={hoveredSlot}
              onSelectApartment={onSelectSlot}
              onHoverApartment={setHoveredSlot}
            />

            {/* 4-Unit Selector Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {apartments.map((apt) => {
                const isSelected = apt.slot === selectedSlot;
                const aptStatus = AVAILABILITY_STYLES[apt.availability];
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => onSelectSlot(apt.slot)}
                    onMouseEnter={() => setHoveredSlot(apt.slot)}
                    onMouseLeave={() => setHoveredSlot(null)}
                    aria-pressed={isSelected}
                    className={`cursor-pointer border p-3 text-left transition-all ${
                      isSelected
                        ? "border-[#DFC18A] bg-[#C9A96E]/15 shadow-[0_0_18px_rgba(201,169,110,0.18)]"
                        : "border-white/10 bg-[#0F0F13] hover:border-[#C9A96E]/50 hover:bg-[#15151B]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold tracking-wider text-[#F6F2EA]">
                        {apt.unitNumber}
                      </span>
                      <span className={`h-2 w-2 rounded-full ${aptStatus.dotClass}`} />
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-[#DFC18A]">
                      Apt {apt.slot} · {apt.type}
                    </p>
                    <p className="mt-1 text-[10px] text-[#A69E91]">
                      {apt.totalAreaSqFt.toLocaleString()} sq.ft ·{" "}
                      <span className="text-[#EAE4D7]">{apt.priceFormatted}</span>
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Apartment Information Card */}
          <div
            ref={detailCardRef}
            className="flex flex-col justify-between border border-[#C9A96E]/35 bg-[#0E0E12] p-6 sm:p-7 lg:col-span-5"
          >
            <div>
              {/* Card Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
                    {towerName} · {floorInfo.label} · {selectedApt.wingName}
                  </p>
                  <h3 className="mt-1.5 font-serif text-3xl font-light text-[#F6F2EA]">
                    Apartment {selectedApt.slot} — {selectedApt.unitNumber}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#DFC18A]">
                    {selectedApt.type}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] ${statusStyle.badgeClass}`}
                >
                  <span className={`h-2 w-2 rounded-full ${statusStyle.dotClass}`} />
                  {selectedApt.availability}
                </span>
              </div>

              {/* Price & Area Highlight */}
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.24em] text-[#8E867B]">
                    Indicative Price
                  </span>
                  <span className="mt-0.5 block font-serif text-3xl text-[#F6F2EA]">
                    {selectedApt.priceFormatted}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] uppercase tracking-[0.24em] text-[#8E867B]">
                    Total Area
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1.5 font-serif text-2xl text-[#DFC18A]">
                    <Maximize2 className="h-3.5 w-3.5 text-[#C9A96E]" />
                    {selectedApt.totalAreaSqFt.toLocaleString()} sq.ft
                  </span>
                </div>
              </div>

              {/* Core Apartment Metrics */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="border border-white/10 bg-[#141419] p-3">
                  <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] text-[#8E867B]">
                    <BedDouble className="h-3 w-3 text-[#C9A96E]" />
                    Bedrooms
                  </span>
                  <span className="mt-1 block font-serif text-xl text-[#F6F2EA]">
                    {selectedApt.bedrooms}
                  </span>
                </div>
                <div className="border border-white/10 bg-[#141419] p-3">
                  <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] text-[#8E867B]">
                    <Bath className="h-3 w-3 text-[#C9A96E]" />
                    Bathrooms
                  </span>
                  <span className="mt-1 block font-serif text-xl text-[#F6F2EA]">
                    {selectedApt.bathrooms}
                  </span>
                </div>
                <div className="border border-white/10 bg-[#141419] p-3">
                  <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] text-[#8E867B]">
                    <Sun className="h-3 w-3 text-[#C9A96E]" />
                    Balconies
                  </span>
                  <span className="mt-1 block font-serif text-xl text-[#F6F2EA]">
                    {selectedApt.balconies}
                  </span>
                </div>
              </div>

              {/* Navigation Actions inside Card: View Apartment Details / View Floor Plan / 360° Room Tour */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleViewApartmentDetails}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-white/15 bg-[#141419] px-3 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#EAE4D7] transition-colors hover:border-[#C9A96E] hover:text-[#DFC18A]"
                >
                  <Info className="h-3.5 w-3.5 text-[#C9A96E]" />
                  View Details
                </button>
                <button
                  type="button"
                  onClick={handleViewUnitFloorPlan}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[#C9A96E] bg-[#C9A96E]/15 px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E] hover:text-[#09090B]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  View Floor Plan
                </button>
                <button
                  type="button"
                  onClick={() => onOpenRoomTour(residenceLabel)}
                  className="col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 border border-[#C9A96E]/55 bg-[#161512] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:border-[#DFC18A] hover:bg-[#C9A96E]/20"
                >
                  <Compass className="h-3.5 w-3.5 text-[#C9A96E]" />
                  360° Virtual Room Tour
                </button>
              </div>

              {/* Apartment Specifications & Highlights */}
              <div className="mt-4 space-y-3.5">
                <div className="grid grid-cols-2 gap-3 border border-white/10 bg-[#121216] p-3.5 text-xs">
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.2em] text-[#8E867B]">
                      Carpet Area
                    </span>
                    <span className="mt-0.5 block font-medium text-[#EAE4D7]">
                      {selectedApt.carpetAreaSqFt.toLocaleString()} sq.ft
                    </span>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 text-[9px] uppercase tracking-[0.2em] text-[#8E867B]">
                      <Compass className="h-3 w-3 text-[#C9A96E]" />
                      Orientation
                    </span>
                    <span className="mt-0.5 block font-medium text-[#EAE4D7]">
                      {selectedApt.facing}
                    </span>
                  </div>
                </div>

                <ul className="space-y-2">
                  {selectedApt.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#A69E91]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A96E]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom Primary CTA */}
            <div className="mt-6 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => onBookViewing(residenceLabel)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-[#C9A96E] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
              >
                <Calendar className="h-3.5 w-3.5" />
                {selectedApt.availability === "Sold"
                  ? "Inquire About Similar Units"
                  : `Book Viewing · ${selectedApt.unitNumber}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
