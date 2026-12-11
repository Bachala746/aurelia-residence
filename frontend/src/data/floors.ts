import type {
  CameraTargetView,
  FloorInfo,
  FloorTier,
  TowerId,
} from "@/types/building";

export const PODIUM_TOP_Y = 3.4;
export const TOTAL_FLOORS_PER_TOWER = 15;

export interface TowerGeometrySpec {
  id: TowerId;
  name: string;
  position: [number, number, number];
  rotationY: number;
  floors: number;
  floorHeight: number;
  baseWidth: number;
  baseDepth: number;
  amenityLevel: number; // 1-indexed floor connected to skybridge
}

export const TOWER_GEOMETRY: Record<TowerId, TowerGeometrySpec> = {
  north: {
    id: "north",
    name: "Aurelia North",
    position: [-7.5, 0, -1.2],
    rotationY: 0.04,
    floors: TOTAL_FLOORS_PER_TOWER,
    floorHeight: 1.06,
    baseWidth: 9.2,
    baseDepth: 7.8,
    amenityLevel: 7,
  },
  south: {
    id: "south",
    name: "Aurelia South",
    position: [7.5, 0, 1.2],
    rotationY: -0.04,
    floors: TOTAL_FLOORS_PER_TOWER,
    floorHeight: 0.96,
    baseWidth: 8.8,
    baseDepth: 7.4,
    amenityLevel: 7,
  },
};

export function getFloorCenterY(tower: TowerId, level: number): number {
  const spec = TOWER_GEOMETRY[tower];
  const clamped = Math.max(1, Math.min(spec.floors, level));
  return PODIUM_TOP_Y + (clamped - 1) * spec.floorHeight + spec.floorHeight * 0.5;
}

/**
 * Computes a flattering 3/4 architectural camera framing for any selected floor
 * in North or South tower so transitions feel smooth and unoccluded.
 */
export function getFloorCameraView(
  tower: TowerId,
  level: number
): CameraTargetView {
  const spec = TOWER_GEOMETRY[tower];
  const y = getFloorCenterY(tower, level);
  const [tx, , tz] = spec.position;

  const offsetX = tower === "north" ? -15.5 : 15.5;
  const offsetZ = 19.5;
  const offsetY = level >= 13 ? 2.4 : level <= 3 ? 3.6 : 2.8;

  return {
    position: [tx + offsetX, y + offsetY, tz + offsetZ],
    target: [tx, y, tz],
  };
}

function getFloorTier(level: number): FloorTier {
  if (level <= 5) return "Garden Collection";
  if (level <= 8) return "Skybridge Collection";
  if (level <= 12) return "Signature Residences";
  return "Penthouse Collection";
}

function buildTowerFloors(tower: TowerId): FloorInfo[] {
  const isNorth = tower === "north";

  return Array.from({ length: TOTAL_FLOORS_PER_TOWER }, (_, idx) => {
    const level = idx + 1;
    const tier = getFloorTier(level);
    const baseElevation = isNorth ? 12.5 : 11.8;
    const stepMeters = isNorth ? 4.2 : 3.9;
    const elevationMeters = Number(
      (baseElevation + idx * stepMeters).toFixed(1)
    );

    const isPenthouse = level >= 13;
    const isSkybridge = level === 7 || level === 8;

    const unitCount = 4;

    const typologySummary = isPenthouse
      ? "2 BHK · 3 BHK · 3 BHK Corner · 4 BHK Sky Suites"
      : isSkybridge
        ? "2 BHK · 3 BHK · 3 BHK Corner · 4 BHK Club Wing"
        : "2 BHK · 3 BHK · 3 BHK Corner · 4 BHK Premium";

    const areaRangeSqFt = isPenthouse
      ? isNorth
        ? "1,820 – 4,260 sq.ft"
        : "1,760 – 4,040 sq.ft"
      : isNorth
        ? "1,740 – 4,180 sq.ft"
        : "1,680 – 3,960 sq.ft";

    const ceilingHeightMeters = isPenthouse ? 4.4 : isNorth ? 3.8 : 3.6;

    const orientation = isNorth
      ? "North-West Cubbon Canopy & Central Court"
      : "South-East Lavelle Boulevard & Pool Court";

    const highlights: string[] = isPenthouse
      ? [
          "Private keyed elevator lobby & wrap-around sky deck",
          "Setback travertine terrace garden with unobstructed skyline",
          "Double-glazed acoustic Low-E curtain wall",
        ]
      : isSkybridge
        ? [
            "Direct private level access to the Elevated Residents' Skybridge",
            "Cantilevered champagne-bronze balcony deck",
            "Cross-ventilated dual-aspect living salon",
          ]
        : level <= 5
          ? [
              "Elevated rain-tree canopy & infinity pool views",
              "Deep oiled-teak soffit balcony & travertine deck",
              "Separate staff entrance & utility suite",
            ]
          : [
              "Panoramic Bangalore garden-district horizon views",
              "Private foyer with floor-to-ceiling Low-E glazing",
              "Smart home automation & VRV climate zoning",
            ];

    let availability: FloorInfo["availability"] = "Available";
    if (level === 15 || (isNorth && level === 14)) {
      availability = "Last Unit";
    } else if (level >= 11 || level === 7) {
      availability = "Limited";
    }

    return {
      tower,
      level,
      label: `Level ${level}`,
      tier,
      elevationMeters,
      ceilingHeightMeters,
      unitCount,
      typologySummary,
      areaRangeSqFt,
      orientation,
      highlights,
      availability,
    };
  });
}

export const FLOOR_DATA: Record<TowerId, FloorInfo[]> = {
  north: buildTowerFloors("north"),
  south: buildTowerFloors("south"),
};

export function getFloorInfo(tower: TowerId, level: number): FloorInfo {
  const list = FLOOR_DATA[tower];
  return list[Math.max(0, Math.min(list.length - 1, level - 1))];
}
