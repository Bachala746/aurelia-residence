import type {
  ApartmentAvailability,
  ApartmentInfo,
  ApartmentSlot,
  ApartmentType,
  TowerId,
} from "@/types/building";

interface SlotTemplate {
  slot: ApartmentSlot;
  type: ApartmentType;
  wingName: string;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  baseAreaNorth: number;
  baseAreaSouth: number;
  basePriceNorthCr: number;
  basePriceSouthCr: number;
  facingNorth: string;
  facingSouth: string;
  highlights: string[];
  roomsSummary: { name: string; dimensions: string }[];
}

const SLOT_TEMPLATES: SlotTemplate[] = [
  {
    slot: "A",
    type: "2 BHK",
    wingName: "South-West Garden Wing",
    bedrooms: 2,
    bathrooms: 2,
    balconies: 2,
    baseAreaNorth: 1740,
    baseAreaSouth: 1680,
    basePriceNorthCr: 3.45,
    basePriceSouthCr: 3.25,
    facingNorth: "South-West Courtyard & Rain-Tree Canopy",
    facingSouth: "South-West Pool Deck & Lavelle Boulevard",
    highlights: [
      "Open-plan living & dining salon opening onto a teak-soffit balcony",
      "Modular chef's kitchen with separate utility loggia",
      "Dual-aspect master suite with walk-in wardrobe alcove",
    ],
    roomsSummary: [
      { name: "Living & Dining Salon", dimensions: "22'0\" × 14'6\"" },
      { name: "Gourmet Kitchen + Utility", dimensions: "13'0\" × 10'6\"" },
      { name: "Master Bedroom Suite", dimensions: "16'0\" × 13'0\"" },
      { name: "Guest Bedroom", dimensions: "13'6\" × 11'6\"" },
      { name: "Private Sky Balconies (×2)", dimensions: "195 sq.ft total" },
    ],
  },
  {
    slot: "B",
    type: "3 BHK",
    wingName: "North-West Boulevard Wing",
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    baseAreaNorth: 2440,
    baseAreaSouth: 2340,
    basePriceNorthCr: 4.85,
    basePriceSouthCr: 4.55,
    facingNorth: "North-West Cubbon Park Canopy",
    facingSouth: "North-West Central Atrium & Skybridge",
    highlights: [
      "Private entry foyer separating living pavilion from bedroom wing",
      "Floor-to-ceiling Low-E acoustic glazing across living and master",
      "Dedicated staff powder room & laundry service alcove",
    ],
    roomsSummary: [
      { name: "Grand Living & Dining", dimensions: "26'0\" × 16'0\"" },
      { name: "Chef's Kitchen", dimensions: "14'6\" × 11'0\"" },
      { name: "Master Suite", dimensions: "17'6\" × 13'6\"" },
      { name: "Bedroom 2 & Bedroom 3", dimensions: "14'0\" × 12'0\" each" },
      { name: "Travertine Balconies (×2)", dimensions: "260 sq.ft total" },
    ],
  },
  {
    slot: "C",
    type: "3 BHK Corner",
    wingName: "South-East Corner Wing",
    bedrooms: 3,
    bathrooms: 4,
    balconies: 3,
    baseAreaNorth: 2880,
    baseAreaSouth: 2780,
    basePriceNorthCr: 5.95,
    basePriceSouthCr: 5.65,
    facingNorth: "South-East Skybridge & Infinity Pool",
    facingSouth: "South-East Lavelle Skyline & Gardens",
    highlights: [
      "270-degree corner exposure with wrap-around L-shaped sky deck",
      "Separate family lounge / study convertible beside dining room",
      "En-suite spa baths in all 3 bedrooms plus guest powder room",
    ],
    roomsSummary: [
      { name: "Corner Living & Family Salon", dimensions: "28'6\" × 17'0\"" },
      { name: "Show & Wet Kitchen", dimensions: "16'0\" × 11'6\"" },
      { name: "Corner Master Suite", dimensions: "18'6\" × 14'6\"" },
      { name: "Bedrooms 2 & 3 (En-Suite)", dimensions: "14'6\" × 12'6\" each" },
      { name: "Wrap-Around Balconies (×3)", dimensions: "375 sq.ft total" },
    ],
  },
  {
    slot: "D",
    type: "4 BHK Premium",
    wingName: "North-East Signature Wing",
    bedrooms: 4,
    bathrooms: 5,
    balconies: 4,
    baseAreaNorth: 4180,
    baseAreaSouth: 3960,
    basePriceNorthCr: 8.65,
    basePriceSouthCr: 8.15,
    facingNorth: "North-East Panoramic Bangalore Horizon",
    facingSouth: "North-East Botanical Sanctuary & Parkland",
    highlights: [
      "Private elevator vestibule opening into a formal gallery corridor",
      "Expansive entertaining salon with 4 cantilevered champagne-bronze decks",
      "Dual-vanity master bath with freestanding soaking tub & dressing suite",
    ],
    roomsSummary: [
      { name: "Formal Salon & Dining", dimensions: "34'0\" × 19'0\"" },
      { name: "Island Kitchen + Staff Quarter", dimensions: "18'0\" × 12'6\"" },
      { name: "Signature Master Suite", dimensions: "20'0\" × 15'6\"" },
      { name: "Three En-Suite Guest Suites", dimensions: "15'0\" × 13'0\" avg" },
      { name: "Panoramic Sky Decks (×4)", dimensions: "540 sq.ft total" },
    ],
  },
];

function computeAvailability(
  tower: TowerId,
  level: number,
  slot: ApartmentSlot
): ApartmentAvailability {
  const slotIndex = slot.charCodeAt(0) - 65; // 0..3
  const hash =
    ((tower === "north" ? 13 : 29) * level + (slotIndex + 3) * 17) % 12;

  // Penthouse upper levels have higher Sold / Reserved ratio
  if (level >= 14) {
    if (slot === "D" && level === 15) return "Reserved";
    if (hash <= 4) return "Sold";
    if (hash <= 8) return "Reserved";
    return "Available";
  }

  // Ensure every floor has clear mix of statuses while keeping units purchasable
  if (hash === 0 || hash === 5 || hash === 10) return "Sold";
  if (hash === 2 || hash === 7 || hash === 11) return "Reserved";
  return "Available";
}

export function getFloorApartments(
  tower: TowerId,
  level: number
): ApartmentInfo[] {
  const clampedLevel = Math.max(1, Math.min(15, level));
  const isNorth = tower === "north";
  const towerPrefix = isNorth ? "N" : "S";
  const levelStr = String(clampedLevel).padStart(2, "0");

  // Subtle floor-rise premium for higher elevations (+~60 sq.ft penthouse bump on 13-15)
  const penthouseAreaBonus = clampedLevel >= 13 ? 80 : 0;
  const floorRiseCr = (clampedLevel - 1) * 0.08;

  return SLOT_TEMPLATES.map((tpl) => {
    const baseArea = isNorth ? tpl.baseAreaNorth : tpl.baseAreaSouth;
    const totalAreaSqFt = baseArea + penthouseAreaBonus;
    const carpetAreaSqFt = Math.round(totalAreaSqFt * 0.72);

    const basePrice = isNorth ? tpl.basePriceNorthCr : tpl.basePriceSouthCr;
    const priceMultiplier = tpl.slot === "D" ? 1.45 : tpl.slot === "C" ? 1.15 : 1.0;
    const priceCrores = Number(
      (basePrice + floorRiseCr * priceMultiplier).toFixed(2)
    );

    return {
      id: `${tower}-${clampedLevel}-${tpl.slot}`,
      unitNumber: `${towerPrefix}-${levelStr}${tpl.slot}`,
      slot: tpl.slot,
      tower,
      level: clampedLevel,
      type: tpl.type,
      wingName: tpl.wingName,
      totalAreaSqFt,
      carpetAreaSqFt,
      bedrooms: tpl.bedrooms,
      bathrooms: tpl.bathrooms,
      balconies: tpl.balconies,
      facing: isNorth ? tpl.facingNorth : tpl.facingSouth,
      availability: computeAvailability(tower, clampedLevel, tpl.slot),
      priceCrores,
      priceFormatted: `₹${priceCrores.toFixed(2)} Cr`,
      highlights: tpl.highlights,
      roomsSummary: tpl.roomsSummary,
    };
  });
}

export function getApartmentBySlot(
  tower: TowerId,
  level: number,
  slot: ApartmentSlot
): ApartmentInfo {
  const units = getFloorApartments(tower, level);
  return units.find((u) => u.slot === slot) ?? units[0];
}
