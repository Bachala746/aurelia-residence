"use client";

import { ArrowUpRight, Building2, Check, Compass, Eye } from "lucide-react";
import { TOWER_OVERVIEWS } from "@/data/residence-overview";
import type { CameraPresetId } from "@/types/building";

interface ResidencesSectionProps {
  onFocusTower: (presetId: CameraPresetId) => void;
  onBookViewing: () => void;
  onOpenRoomTour: () => void;
}

export function ResidencesSection({
  onFocusTower,
  onBookViewing,
  onOpenRoomTour,
}: ResidencesSectionProps) {
  return (
    <section
      id="residences"
      className="border-t border-[#C9A96E]/15 bg-[#0D0D10] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              The Twin Towers
            </p>
            <h2 className="mt-3 font-serif text-4xl font-light text-[#F6F2EA] sm:text-5xl">
              Two Wings. One Private Sanctuary.
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#A69E91] md:text-right">
              Select either wing below to inspect its architectural profile in
              the interactive 3D masterplan above, or step inside our 360° room tour.
            </p>
            <button
              type="button"
              onClick={onOpenRoomTour}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A96E]/55 bg-[#C9A96E]/10 px-4 py-2.5 text-[11px] uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E] hover:text-[#09090B]"
            >
              <Compass className="h-3.5 w-3.5" />
              360° Room Tour
            </button>
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {TOWER_OVERVIEWS.map((tower) => (
            <article
              key={tower.id}
              className="group flex flex-col justify-between border border-[#C9A96E]/25 bg-[#121216] p-8 transition-colors hover:border-[#C9A96E]/60 sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-[#C9A96E]">
                    {tower.wingLabel}
                  </span>
                  <Building2 className="h-4 w-4 text-[#C9A96E]/80" />
                </div>

                <h3 className="mt-4 font-serif text-3xl font-light text-[#F6F2EA] sm:text-4xl">
                  {tower.name}
                </h3>
                <p className="mt-1.5 text-sm text-[#DFC18A]">{tower.typology}</p>

                <div className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#A69E91]">
                      Elevation
                    </p>
                    <p className="mt-1 font-serif text-2xl text-[#F6F2EA]">
                      {tower.storeys} Storeys
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#A69E91]">
                      Architectural Height
                    </p>
                    <p className="mt-1 font-serif text-2xl text-[#F6F2EA]">
                      {tower.heightMeters} Meters
                    </p>
                  </div>
                </div>

                <ul className="mt-6 space-y-3">
                  {tower.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#D8D1C4] sm:text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A96E]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onFocusTower(tower.cameraPreset)}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#C9A96E] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Focus in 3D
                </button>
                <button
                  type="button"
                  onClick={onBookViewing}
                  className="inline-flex cursor-pointer items-center gap-2 border border-white/20 px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-[#F6F2EA] transition-colors hover:border-[#C9A96E] hover:text-[#DFC18A]"
                >
                  Arrange Viewing
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
