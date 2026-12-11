import type { PanoramaRoom } from "@/types/building";

export const TOUR_ROOMS: PanoramaRoom[] = [
  {
    id: "living-room",
    name: "Living Room",
    subtitle: "Grand Drawing Salon & Lounge",
    description:
      "Expansive sunlit living pavilion with warm timber parquetry, dual-aspect garden terrace doors, bespoke chandeliers, and intimate lounge seating.",
    panoramaUrl: "/panoramas/lythwood_lounge.jpg",
    highlights: [
      "Full-height sunlit garden terrace glazing",
      "Hand-laid parquet timber & plush salon flooring",
      "Warm architectural cove & chandelier illumination",
    ],
    initialYawRad: -0.45,
    attribution: "Poly Haven — Lythwood Lounge (Greg Zaal)",
    license: "CC0 1.0 Universal (Public Domain)",
  },
  {
    id: "master-bedroom",
    name: "Master Bedroom",
    subtitle: "Private Sky Suite & Balcony",
    description:
      "Serene primary bedroom sanctuary finished in honed ivory stone flooring, custom drapery, lounge chaise, and sliding glass doors opening onto a private balcony.",
    panoramaUrl: "/panoramas/relax_inn_seaview_suite.jpg",
    highlights: [
      "Direct sliding glass access to private sky balcony",
      "Dedicated reading chaise & dressing wardrobe wall",
      "Acoustic double glazing for tranquil rest",
    ],
    initialYawRad: 0.25,
    attribution:
      "Poly Haven — Relax Inn Seaview Suite (Dario Barresi & Jenelle van Heerden)",
    license: "CC0 1.0 Universal (Public Domain)",
  },
  {
    id: "spa-bathroom",
    name: "Master Spa Bath",
    subtitle: "Contemporary Stone Bath & Soaking Suite",
    description:
      "Tranquil en-suite spa retreat featuring natural slate-grey stone tiling, frameless glass rain shower, deep soaking tub, and overhead skylight.",
    panoramaUrl: "/panoramas/modern_bathroom.jpg",
    highlights: [
      "Frameless walk-in glass rain shower enclosure",
      "Deep sculpted soaking tub beneath natural skylight",
      "Warm oak cabinetry & honed stone surfaces",
    ],
    initialYawRad: 0.1,
    attribution: "Poly Haven — Modern Bathroom (Adrian Kubasa)",
    license: "CC0 1.0 Universal (Public Domain)",
  },
];
