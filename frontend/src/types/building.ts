export type LightingMode = "day" | "sunset" | "night";

export type TowerId = "north" | "south";

export type CameraPresetId =
  | "overview"
  | "north-tower"
  | "south-tower"
  | "podium";

export interface CameraTargetView {
  position: [number, number, number];
  target: [number, number, number];
}

export interface CameraPreset extends CameraTargetView {
  id: CameraPresetId;
  label: string;
  subtitle: string;
}

export interface LightingConfig {
  id: LightingMode;
  label: string;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  ambientIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  sunPosition: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  fillColor: string;
  fillIntensity: number;
  windowGlowColor: string;
  windowGlowIntensity: number;
  accentLightIntensity: number;
  showStars: boolean;
}

export interface TowerOverview {
  id: TowerId;
  name: string;
  wingLabel: string;
  storeys: number;
  heightMeters: number;
  typology: string;
  highlights: string[];
  cameraPreset: CameraPresetId;
}

export interface ArchitecturalMetric {
  value: string;
  label: string;
  detail: string;
}

export type FloorTier =
  | "Garden Collection"
  | "Skybridge Collection"
  | "Signature Residences"
  | "Penthouse Collection";

export interface FloorInfo {
  tower: TowerId;
  level: number;
  label: string;
  tier: FloorTier;
  elevationMeters: number;
  ceilingHeightMeters: number;
  unitCount: number;
  typologySummary: string;
  areaRangeSqFt: string;
  orientation: string;
  highlights: string[];
  availability: "Available" | "Limited" | "Last Unit";
}

export type ApartmentSlot = "A" | "B" | "C" | "D";

export type ApartmentType =
  | "2 BHK"
  | "3 BHK"
  | "3 BHK Corner"
  | "4 BHK Premium";

export type ApartmentAvailability = "Available" | "Reserved" | "Sold";

export interface ApartmentInfo {
  id: string;
  unitNumber: string;
  slot: ApartmentSlot;
  tower: TowerId;
  level: number;
  type: ApartmentType;
  wingName: string;
  totalAreaSqFt: number;
  carpetAreaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  facing: string;
  availability: ApartmentAvailability;
  priceCrores: number;
  priceFormatted: string;
  highlights: string[];
  roomsSummary: { name: string; dimensions: string }[];
}

export type TourRoomId = "living-room" | "master-bedroom" | "spa-bathroom";

export interface PanoramaRoom {
  id: TourRoomId;
  name: string;
  subtitle: string;
  description: string;
  panoramaUrl: string;
  highlights: string[];
  initialYawRad: number;
  attribution: string;
  license: string;
}
