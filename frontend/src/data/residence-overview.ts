import type {
  ArchitecturalMetric,
  CameraPreset,
  LightingConfig,
  LightingMode,
  TowerOverview,
} from "@/types/building";

export const PROJECT_INFO = {
  name: "AURELIA RESIDENCES",
  shortName: "AURELIA",
  tagline: "Beyond Living. Beyond Luxury.",
  developer: "Olentra Technologies",
  location: "Lavelle Road · Bangalore, India",
  address: "18/2 Lavelle Road, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001",
  galleryHours: "Daily · 10:00 AM – 7:30 PM IST (By Private Appointment)",
  phone: "+91 80 4192 8800",
  email: "concierge@aureliaresidences.in",
  reraNote: "Architectural Showcase · Technical Assignment for Olentra Technologies",
} as const;

export const LIGHTING_CONFIGS: Record<LightingMode, LightingConfig> = {
  day: {
    id: "day",
    label: "Day",
    skyTop: "#6A8EAE",
    skyHorizon: "#EAE3D5",
    fogColor: "#DCD5C7",
    ambientIntensity: 0.55,
    hemiSkyColor: "#DCE9F5",
    hemiGroundColor: "#8C7D6B",
    hemiIntensity: 0.7,
    sunPosition: [36, 48, 28],
    sunColor: "#FFF6E6",
    sunIntensity: 2.4,
    fillColor: "#B7D0E8",
    fillIntensity: 0.65,
    windowGlowColor: "#FFE8B8",
    windowGlowIntensity: 0.12,
    accentLightIntensity: 0.25,
    showStars: false,
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    skyTop: "#1F243D",
    skyHorizon: "#D98A56",
    fogColor: "#8C5846",
    ambientIntensity: 0.4,
    hemiSkyColor: "#F2A879",
    hemiGroundColor: "#2C2229",
    hemiIntensity: 0.65,
    sunPosition: [-42, 14, 24],
    sunColor: "#FF9452",
    sunIntensity: 2.7,
    fillColor: "#7E6BA8",
    fillIntensity: 0.55,
    windowGlowColor: "#FFC670",
    windowGlowIntensity: 1.15,
    accentLightIntensity: 1.6,
    showStars: false,
  },
  night: {
    id: "night",
    label: "Night",
    skyTop: "#05070D",
    skyHorizon: "#131926",
    fogColor: "#0B0E17",
    ambientIntensity: 0.28,
    hemiSkyColor: "#334766",
    hemiGroundColor: "#141210",
    hemiIntensity: 0.45,
    sunPosition: [-26, 42, -28],
    sunColor: "#9DBAE8",
    sunIntensity: 1.05,
    fillColor: "#C9A96E",
    fillIntensity: 0.4,
    windowGlowColor: "#FFD185",
    windowGlowIntensity: 1.85,
    accentLightIntensity: 2.6,
    showStars: true,
  },
};

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: "overview",
    label: "Aerial",
    subtitle: "Dual Tower Masterplan",
    position: [38, 22, 42],
    target: [0, 10, 2],
  },
  {
    id: "north-tower",
    label: "North Tower",
    subtitle: "Aurelia North · 24 Storeys",
    position: [-24, 21, 25],
    target: [-7.5, 14, -1.2],
  },
  {
    id: "south-tower",
    label: "South Tower",
    subtitle: "Aurelia South · 20 Storeys",
    position: [24, 18, 26],
    target: [7.5, 11.5, 1.2],
  },
  {
    id: "podium",
    label: "Pool & Podium",
    subtitle: "Arrival Courtyard & Skybridge",
    position: [15, 7.2, 26],
    target: [0, 3.2, 7.5],
  },
];

export const TOWER_OVERVIEWS: TowerOverview[] = [
  {
    id: "north",
    name: "Aurelia North",
    wingLabel: "Tower I · Signature Sky Residences",
    storeys: 15,
    heightMeters: 78,
    typology: "4 & 5 BHK Full-Floor Mansions",
    highlights: [
      "15 elevated residential levels (Levels 1–15)",
      "Double-height wrap-around travertine decks",
      "Direct access to rooftop sky observatory lounge",
    ],
    cameraPreset: "north-tower",
  },
  {
    id: "south",
    name: "Aurelia South",
    wingLabel: "Tower II · Garden & Park Suites",
    storeys: 15,
    heightMeters: 71,
    typology: "3 & 4 BHK Corner Suites",
    highlights: [
      "15 panoramic residential levels (Levels 1–15)",
      "Cantilevered champagne-bronze sun louvres",
      "Skybridge link to the Residents' Sky Club",
    ],
    cameraPreset: "south-tower",
  },
];

export const ARCHITECTURAL_METRICS: ArchitecturalMetric[] = [
  {
    value: "02",
    label: "Sculpted Towers",
    detail: "Connected via an elevated glass skybridge & triple-height arrival podium",
  },
  {
    value: "15",
    label: "Levels Per Tower",
    detail: "Private low-density residential levels rising above Lavelle Road",
  },
  {
    value: "78%",
    label: "Open Landscape",
    detail: "Botanical courtyards, reflective water courts & shaded rain-tree walks",
  },
  {
    value: "360°",
    label: "Curated Views",
    detail: "Dual-aspect floorplates engineered for cross-ventilation & natural light",
  },
];

export const MATERIAL_PALETTE = [
  {
    name: "Honed Roman Travertine",
    swatch: "#EAE4D7",
    description: "Warm ivory stone facade bands framing every cantilevered floor slab.",
  },
  {
    name: "Champagne Anodized Bronze",
    swatch: "#C9A96E",
    description: "Precision-extruded vertical fins and soffit trims catching the Bangalore sun.",
  },
  {
    name: "Acoustic Low-E Curtain Glass",
    swatch: "#26333D",
    description: "Floor-to-ceiling double glazing filtering heat while preserving skyline clarity.",
  },
] as const;
