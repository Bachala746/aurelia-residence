"use client";

import type {
  ApartmentAvailability,
  ApartmentInfo,
  ApartmentSlot,
} from "@/types/building";

interface ArchitecturalFloorPlan2DProps {
  apartments: ApartmentInfo[];
  selectedSlot: ApartmentSlot;
  hoveredSlot: ApartmentSlot | null;
  onSelectApartment: (slot: ApartmentSlot) => void;
  onHoverApartment: (slot: ApartmentSlot | null) => void;
}

export const AVAILABILITY_STYLES: Record<
  ApartmentAvailability,
  {
    dotClass: string;
    badgeClass: string;
    stroke: string;
    fillIdle: string;
    fillHover: string;
    fillSelected: string;
  }
> = {
  Available: {
    dotClass: "bg-emerald-400",
    badgeClass: "border-emerald-400/45 bg-emerald-500/12 text-emerald-300",
    stroke: "#34D399",
    fillIdle: "rgba(52, 211, 153, 0.06)",
    fillHover: "rgba(52, 211, 153, 0.16)",
    fillSelected: "rgba(201, 169, 110, 0.22)",
  },
  Reserved: {
    dotClass: "bg-[#C9A96E]",
    badgeClass: "border-[#C9A96E]/55 bg-[#C9A96E]/15 text-[#E8CE97]",
    stroke: "#C9A96E",
    fillIdle: "rgba(201, 169, 110, 0.08)",
    fillHover: "rgba(201, 169, 110, 0.18)",
    fillSelected: "rgba(201, 169, 110, 0.26)",
  },
  Sold: {
    dotClass: "bg-zinc-500",
    badgeClass: "border-zinc-500/45 bg-zinc-500/15 text-zinc-300",
    stroke: "#71717A",
    fillIdle: "rgba(113, 113, 122, 0.09)",
    fillHover: "rgba(113, 113, 122, 0.18)",
    fillSelected: "rgba(161, 161, 170, 0.22)",
  },
};

export function ArchitecturalFloorPlan2D({
  apartments,
  selectedSlot,
  hoveredSlot,
  onSelectApartment,
  onHoverApartment,
}: ArchitecturalFloorPlan2DProps) {
  const bySlot = Object.fromEntries(
    apartments.map((apt) => [apt.slot, apt])
  ) as Record<ApartmentSlot, ApartmentInfo>;

  const hoveredApt = hoveredSlot ? bySlot[hoveredSlot] : null;

  const getFill = (slot: ApartmentSlot) => {
    const style = AVAILABILITY_STYLES[bySlot[slot].availability];
    if (selectedSlot === slot) return style.fillSelected;
    if (hoveredSlot === slot) return style.fillHover;
    return style.fillIdle;
  };

  const getStroke = (slot: ApartmentSlot) => {
    if (selectedSlot === slot) return "#E5C687";
    if (hoveredSlot === slot) return "#F6F2EA";
    return AVAILABILITY_STYLES[bySlot[slot].availability].stroke;
  };

  const getStrokeWidth = (slot: ApartmentSlot) => {
    if (selectedSlot === slot) return 2.6;
    if (hoveredSlot === slot) return 2.0;
    return 1.25;
  };

  return (
    <div className="flex flex-col border border-[#C9A96E]/25 bg-[#0A0A0D] p-4 sm:p-5">
      {/* Blueprint Header & Hover Live Preview Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
            Top-Down Architectural Floor Plate
          </p>
          <p className="mt-0.5 text-xs text-[#A69E91]">
            Hover over a residence to preview · Click to inspect details
          </p>
        </div>

        {/* Live Hover Info Preview Pill */}
        <div className="min-h-[34px]">
          {hoveredApt ? (
            <div className="flex items-center gap-2.5 border border-[#C9A96E]/45 bg-[#141419] px-3 py-1.5 text-xs transition-all">
              <span
                className={`h-2 w-2 rounded-full ${
                  AVAILABILITY_STYLES[hoveredApt.availability].dotClass
                }`}
              />
              <span className="font-semibold text-[#F6F2EA]">
                {hoveredApt.unitNumber}
              </span>
              <span className="text-[#DFC18A]">{hoveredApt.type}</span>
              <span className="hidden text-[#A69E91] sm:inline">
                · {hoveredApt.totalAreaSqFt.toLocaleString()} sq.ft
              </span>
              <span className="font-medium text-[#F6F2EA]">
                · {hoveredApt.priceFormatted}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 border border-white/10 bg-[#111115] px-3 py-1.5 text-[11px] text-[#8E867B]">
              <span>4 Residences · Wing A–D</span>
            </div>
          )}
        </div>
      </div>

      {/* Architectural SVG Floor Plate */}
      <div className="relative w-full overflow-hidden border border-white/10 bg-[#0D0D11]">
        <svg
          viewBox="0 0 760 520"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Interactive top-down 2D architectural apartment floor plan"
        >
          <defs>
            <pattern
              id="archGrid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.035"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>

          {/* Architectural Blueprint Grid */}
          <rect x="0" y="0" width="760" height="520" fill="url(#archGrid)" />

          {/* Outer Balcony Cantilevered Deck Envelope */}
          <rect
            x="40"
            y="40"
            width="680"
            height="440"
            fill="#111116"
            stroke="#C9A96E"
            strokeOpacity="0.32"
            strokeDasharray="5 4"
            strokeWidth="1.2"
          />

          {/* Main Structural Building Footprint */}
          <rect
            x="72"
            y="72"
            width="616"
            height="376"
            fill="#141419"
            stroke="#EAE4D7"
            strokeOpacity="0.35"
            strokeWidth="2"
          />

          {/* ============================================================= */}
          {/* APARTMENT B – 3 BHK (NORTH-WEST WING)                         */}
          {/* ============================================================= */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Select ${bySlot.B.unitNumber} ${bySlot.B.type}`}
            onClick={() => onSelectApartment("B")}
            onMouseEnter={() => onHoverApartment("B")}
            onMouseLeave={() => onHoverApartment(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectApartment("B");
              }
            }}
            className="cursor-pointer transition-opacity focus:outline-none"
          >
            {/* Balconies for Apt B (North & West) */}
            <rect
              x="104"
              y="44"
              width="196"
              height="28"
              fill={getFill("B")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <rect
              x="44"
              y="98"
              width="28"
              height="122"
              fill={getFill("B")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />

            {/* Main Unit Slab */}
            <path
              d="M 72 72 L 374 72 L 374 202 L 320 202 L 320 256 L 72 256 Z"
              fill={getFill("B")}
              stroke={getStroke("B")}
              strokeWidth={getStrokeWidth("B")}
            />

            {/* Internal Room Partitions (3 BHK) */}
            <g stroke="#EAE4D7" strokeOpacity="0.26" strokeWidth="1" fill="none">
              <line x1="186" y1="72" x2="186" y2="174" />
              <line x1="72" y1="168" x2="186" y2="168" />
              <line x1="274" y1="72" x2="274" y2="154" />
              <line x1="186" y1="154" x2="320" y2="154" />
              <line x1="230" y1="154" x2="230" y2="256" />
              {/* Door swing */}
              <path d="M 320 218 A 20 20 0 0 0 300 238" strokeOpacity="0.4" />
            </g>

            {/* Room micro-labels */}
            <g fill="#A69E91" fontSize="8" textAnchor="middle">
              <text x="129" y="120">LIVING / DINING</text>
              <text x="129" y="216">MASTER SUITE</text>
              <text x="230" y="114">BED 2</text>
              <text x="324" y="114">KITCHEN</text>
              <text x="275" y="206">BED 3</text>
            </g>

            {/* Unit Badge */}
            <g transform="translate(86, 86)">
              <rect
                width="108"
                height="36"
                fill="#09090B"
                fillOpacity="0.88"
                stroke={getStroke("B")}
                strokeWidth="1"
              />
              <circle
                cx="13"
                cy="18"
                r="4"
                fill={AVAILABILITY_STYLES[bySlot.B.availability].stroke}
              />
              <text x="24" y="16" fill="#F6F2EA" fontSize="10.5" fontWeight="600">
                {bySlot.B.unitNumber}
              </text>
              <text x="24" y="29" fill="#DFC18A" fontSize="8.5">
                APT B · 3 BHK
              </text>
            </g>
          </g>

          {/* ============================================================= */}
          {/* APARTMENT D – 4 BHK PREMIUM (NORTH-EAST SIGNATURE WING)       */}
          {/* ============================================================= */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Select ${bySlot.D.unitNumber} ${bySlot.D.type}`}
            onClick={() => onSelectApartment("D")}
            onMouseEnter={() => onHoverApartment("D")}
            onMouseLeave={() => onHoverApartment(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectApartment("D");
              }
            }}
            className="cursor-pointer transition-opacity focus:outline-none"
          >
            {/* 4 Wrap-around Sky Decks (2 North, 2 East) */}
            <rect
              x="402"
              y="44"
              width="126"
              height="28"
              fill={getFill("D")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <rect
              x="546"
              y="44"
              width="126"
              height="28"
              fill={getFill("D")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <rect
              x="688"
              y="84"
              width="28"
              height="86"
              fill={getFill("D")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <rect
              x="688"
              y="184"
              width="28"
              height="84"
              fill={getFill("D")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />

            {/* Main Unit Slab */}
            <path
              d="M 378 72 L 688 72 L 688 276 L 440 276 L 440 202 L 378 202 Z"
              fill={getFill("D")}
              stroke={getStroke("D")}
              strokeWidth={getStrokeWidth("D")}
            />

            {/* Internal Room Partitions (4 BHK Premium) */}
            <g stroke="#EAE4D7" strokeOpacity="0.26" strokeWidth="1" fill="none">
              <line x1="518" y1="72" x2="518" y2="178" />
              <line x1="440" y1="178" x2="688" y2="178" />
              <line x1="600" y1="72" x2="600" y2="178" />
              <line x1="528" y1="178" x2="528" y2="276" />
              <line x1="610" y1="178" x2="610" y2="276" />
              <path d="M 440 218 A 20 20 0 0 1 460 238" strokeOpacity="0.4" />
            </g>

            {/* Room micro-labels */}
            <g fill="#A69E91" fontSize="8" textAnchor="middle">
              <text x="448" y="126">FORMAL SALON</text>
              <text x="559" y="126">MASTER SUITE</text>
              <text x="644" y="126">ISLAND KITCHEN</text>
              <text x="484" y="232">BED 2</text>
              <text x="569" y="232">BED 3</text>
              <text x="649" y="232">BED 4</text>
            </g>

            {/* Unit Badge */}
            <g transform="translate(546, 86)">
              <rect
                width="128"
                height="36"
                fill="#09090B"
                fillOpacity="0.88"
                stroke={getStroke("D")}
                strokeWidth="1"
              />
              <circle
                cx="13"
                cy="18"
                r="4"
                fill={AVAILABILITY_STYLES[bySlot.D.availability].stroke}
              />
              <text x="24" y="16" fill="#F6F2EA" fontSize="10.5" fontWeight="600">
                {bySlot.D.unitNumber}
              </text>
              <text x="24" y="29" fill="#DFC18A" fontSize="8.5">
                APT D · 4 BHK PREM
              </text>
            </g>
          </g>

          {/* ============================================================= */}
          {/* APARTMENT A – 2 BHK (SOUTH-WEST GARDEN WING)                  */}
          {/* ============================================================= */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Select ${bySlot.A.unitNumber} ${bySlot.A.type}`}
            onClick={() => onSelectApartment("A")}
            onMouseEnter={() => onHoverApartment("A")}
            onMouseLeave={() => onHoverApartment(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectApartment("A");
              }
            }}
            className="cursor-pointer transition-opacity focus:outline-none"
          >
            {/* 2 Balconies (South & West) */}
            <rect
              x="44"
              y="296"
              width="28"
              height="112"
              fill={getFill("A")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <rect
              x="104"
              y="448"
              width="174"
              height="28"
              fill={getFill("A")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />

            {/* Main Unit Slab */}
            <path
              d="M 72 260 L 320 260 L 320 448 L 72 448 Z"
              fill={getFill("A")}
              stroke={getStroke("A")}
              strokeWidth={getStrokeWidth("A")}
            />

            {/* Internal Room Partitions (2 BHK) */}
            <g stroke="#EAE4D7" strokeOpacity="0.26" strokeWidth="1" fill="none">
              <line x1="196" y1="260" x2="196" y2="448" />
              <line x1="72" y1="354" x2="196" y2="354" />
              <line x1="196" y1="354" x2="320" y2="354" />
              <path d="M 320 282 A 20 20 0 0 0 300 302" strokeOpacity="0.4" />
            </g>

            {/* Room micro-labels */}
            <g fill="#A69E91" fontSize="8" textAnchor="middle">
              <text x="134" y="310">LIVING & DINING</text>
              <text x="134" y="405">MASTER SUITE</text>
              <text x="258" y="310">KITCHEN</text>
              <text x="258" y="405">BEDROOM 2</text>
            </g>

            {/* Unit Badge */}
            <g transform="translate(86, 398)">
              <rect
                width="108"
                height="36"
                fill="#09090B"
                fillOpacity="0.88"
                stroke={getStroke("A")}
                strokeWidth="1"
              />
              <circle
                cx="13"
                cy="18"
                r="4"
                fill={AVAILABILITY_STYLES[bySlot.A.availability].stroke}
              />
              <text x="24" y="16" fill="#F6F2EA" fontSize="10.5" fontWeight="600">
                {bySlot.A.unitNumber}
              </text>
              <text x="24" y="29" fill="#DFC18A" fontSize="8.5">
                APT A · 2 BHK
              </text>
            </g>
          </g>

          {/* ============================================================= */}
          {/* APARTMENT C – 3 BHK CORNER (SOUTH-EAST CORNER WING)           */}
          {/* ============================================================= */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Select ${bySlot.C.unitNumber} ${bySlot.C.type}`}
            onClick={() => onSelectApartment("C")}
            onMouseEnter={() => onHoverApartment("C")}
            onMouseLeave={() => onHoverApartment(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectApartment("C");
              }
            }}
            className="cursor-pointer transition-opacity focus:outline-none"
          >
            {/* 3 Balconies (South & East Corner) */}
            <rect
              x="356"
              y="448"
              width="148"
              height="28"
              fill={getFill("C")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <rect
              x="524"
              y="448"
              width="148"
              height="28"
              fill={getFill("C")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <rect
              x="688"
              y="296"
              width="28"
              height="128"
              fill={getFill("C")}
              stroke="#C9A96E"
              strokeOpacity="0.55"
              strokeWidth="1"
            />

            {/* Main Unit Slab */}
            <path
              d="M 440 280 L 688 280 L 688 448 L 324 448 L 324 322 L 440 322 Z"
              fill={getFill("C")}
              stroke={getStroke("C")}
              strokeWidth={getStrokeWidth("C")}
            />

            {/* Internal Room Partitions (3 BHK Corner) */}
            <g stroke="#EAE4D7" strokeOpacity="0.26" strokeWidth="1" fill="none">
              <line x1="452" y1="322" x2="452" y2="448" />
              <line x1="566" y1="280" x2="566" y2="448" />
              <line x1="452" y1="364" x2="688" y2="364" />
              <path d="M 440 296 A 18 18 0 0 0 422 314" strokeOpacity="0.4" />
            </g>

            {/* Room micro-labels */}
            <g fill="#A69E91" fontSize="8" textAnchor="middle">
              <text x="388" y="390">KITCHEN</text>
              <text x="509" y="328">FAMILY LOUNGE</text>
              <text x="509" y="408">BED 2</text>
              <text x="627" y="328">CORNER SALON</text>
              <text x="627" y="408">MASTER + BED 3</text>
            </g>

            {/* Unit Badge */}
            <g transform="translate(550, 398)">
              <rect
                width="124"
                height="36"
                fill="#09090B"
                fillOpacity="0.88"
                stroke={getStroke("C")}
                strokeWidth="1"
              />
              <circle
                cx="13"
                cy="18"
                r="4"
                fill={AVAILABILITY_STYLES[bySlot.C.availability].stroke}
              />
              <text x="24" y="16" fill="#F6F2EA" fontSize="10.5" fontWeight="600">
                {bySlot.C.unitNumber}
              </text>
              <text x="24" y="29" fill="#DFC18A" fontSize="8.5">
                APT C · 3 BHK CNR
              </text>
            </g>
          </g>

          {/* ============================================================= */}
          {/* CENTRAL ELEVATOR CORE, STAIRCASE & PRIVATE FOYER LOBBY        */}
          {/* ============================================================= */}
          <g>
            <rect
              x="324"
              y="204"
              width="112"
              height="114"
              fill="#191815"
              stroke="#C9A96E"
              strokeWidth="1.5"
            />
            {/* Twin Lift Shafts */}
            <rect
              x="336"
              y="216"
              width="40"
              height="36"
              fill="#0E0E12"
              stroke="#C9A96E"
              strokeOpacity="0.5"
            />
            <line
              x1="336"
              y1="216"
              x2="376"
              y2="252"
              stroke="#C9A96E"
              strokeOpacity="0.35"
            />
            <rect
              x="384"
              y="216"
              width="40"
              height="36"
              fill="#0E0E12"
              stroke="#C9A96E"
              strokeOpacity="0.5"
            />
            <line
              x1="384"
              y1="216"
              x2="424"
              y2="252"
              stroke="#C9A96E"
              strokeOpacity="0.35"
            />
            <text
              x="380"
              y="274"
              textAnchor="middle"
              fill="#C9A96E"
              fontSize="8.5"
              fontWeight="600"
              letterSpacing="1.6"
            >
              LIFT CORE
            </text>
            <text
              x="380"
              y="289"
              textAnchor="middle"
              fill="#A69E91"
              fontSize="7.5"
              letterSpacing="1"
            >
              LOBBY & STAIR
            </text>
          </g>

          {/* Architectural Compass & Scale Bar */}
          <g transform="translate(696, 22)">
            <circle cx="0" cy="0" r="11" fill="#09090B" stroke="#C9A96E" strokeOpacity="0.5" />
            <text x="0" y="3.5" textAnchor="middle" fill="#C9A96E" fontSize="9" fontWeight="600">
              N↑
            </text>
          </g>

          <g transform="translate(40, 502)">
            <line x1="0" y1="0" x2="96" y2="0" stroke="#C9A96E" strokeWidth="1.5" />
            <line x1="0" y1="-4" x2="0" y2="4" stroke="#C9A96E" strokeWidth="1.5" />
            <line x1="48" y1="-3" x2="48" y2="3" stroke="#C9A96E" strokeWidth="1" />
            <line x1="96" y1="-4" x2="96" y2="4" stroke="#C9A96E" strokeWidth="1.5" />
            <text x="106" y="3" fill="#8E867B" fontSize="8" letterSpacing="1.4">
              ARCHITECTURAL SCALE · SKY BALCONY PERIMETER
            </text>
          </g>
        </svg>
      </div>

      {/* Clear Availability Status Legend */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#8E867B]">
            Availability Legend:
          </span>
          {(
            [
              { status: "Available", color: "bg-emerald-400", text: "Available" },
              { status: "Reserved", color: "bg-[#C9A96E]", text: "Reserved" },
              { status: "Sold", color: "bg-zinc-500", text: "Sold" },
            ] as const
          ).map((item) => (
            <span
              key={item.status}
              className="inline-flex items-center gap-1.5 text-[11px] text-[#EAE4D7]"
            >
              <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
              {item.text}
            </span>
          ))}
        </div>

        <span className="text-[10px] uppercase tracking-[0.2em] text-[#A69E91]">
          Click any unit (A–D)
        </span>
      </div>
    </div>
  );
}
