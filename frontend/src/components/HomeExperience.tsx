"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ResidencesSection } from "@/components/sections/ResidencesSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { ViewingConciergeModal } from "@/components/ui/ViewingConciergeModal";
import { ApartmentExplorerModal } from "@/components/ui/ApartmentExplorerModal";
import { DetailedFloorPlanModal } from "@/components/ui/DetailedFloorPlanModal";
import { RoomTourModal } from "@/components/ui/RoomTourModal";
import { CAMERA_PRESETS } from "@/data/residence-overview";
import { getFloorCameraView } from "@/data/floors";
import { getApartmentBySlot } from "@/data/apartments";
import type {
  ApartmentSlot,
  CameraPresetId,
  CameraTargetView,
  LightingMode,
  TowerId,
} from "@/types/building";

export function HomeExperience() {
  const [sceneReady, setSceneReady] = useState(false);
  const [lightingMode, setLightingMode] = useState<LightingMode>("sunset");
  const [activePresetId, setActivePresetId] =
    useState<CameraPresetId>("overview");
  const [viewVersion, setViewVersion] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewingModalOpen, setViewingModalOpen] = useState(false);
  const [viewingResidence, setViewingResidence] = useState<string | null>(null);

  // Stage 2: Interactive Floor Picker State
  const [selectedTower, setSelectedTower] = useState<TowerId>("north");
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [hoveredFloor, setHoveredFloor] = useState<{
    tower: TowerId;
    level: number;
  } | null>(null);

  // Stage 3 & Stage 4: Interactive Apartment Explorer + Detailed Floor Plan State
  const [explorerState, setExplorerState] = useState<{
    open: boolean;
    tower: TowerId;
    level: number;
    slot: ApartmentSlot;
  }>({ open: false, tower: "north", level: 1, slot: "A" });
  const [detailedPlanOpen, setDetailedPlanOpen] = useState(false);

  // Stage 5: Interactive 360° Room Tour State
  const [roomTourState, setRoomTourState] = useState<{
    open: boolean;
    context: string | null;
    backLabel: string;
  }>({ open: false, context: null, backLabel: "Back to Building" });

  // Fallback so loading overlay never blocks if WebGL takes longer
  useEffect(() => {
    const fallback = window.setTimeout(() => setSceneReady(true), 2400);
    return () => window.clearTimeout(fallback);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const cameraView: CameraTargetView = useMemo(() => {
    if (selectedFloor !== null) {
      return getFloorCameraView(selectedTower, selectedFloor);
    }
    return (
      CAMERA_PRESETS.find((p) => p.id === activePresetId) ?? CAMERA_PRESETS[0]
    );
  }, [selectedFloor, selectedTower, activePresetId]);

  const activeApartment = useMemo(
    () =>
      getApartmentBySlot(
        explorerState.tower,
        explorerState.level,
        explorerState.slot
      ),
    [explorerState.tower, explorerState.level, explorerState.slot]
  );

  const handleSelectPreset = useCallback((id: CameraPresetId) => {
    setSelectedFloor(null);
    setActivePresetId(id);
    setViewVersion((v) => v + 1);
  }, []);

  const handleSelectTower = useCallback(
    (tower: TowerId) => {
      setSelectedTower(tower);
      setAutoRotate(false);
      if (selectedFloor === null) {
        setActivePresetId(tower === "north" ? "north-tower" : "south-tower");
      }
      setViewVersion((v) => v + 1);
    },
    [selectedFloor]
  );

  const handleSelectFloor = useCallback((tower: TowerId, level: number) => {
    setSelectedTower(tower);
    setSelectedFloor(level);
    setAutoRotate(false);
    setViewVersion((v) => v + 1);
  }, []);

  const handleClearFloorSelection = useCallback(() => {
    setSelectedFloor(null);
    setActivePresetId("overview");
    setViewVersion((v) => v + 1);
  }, []);

  const handleViewFloorPlan = useCallback((tower: TowerId, level: number) => {
    setSelectedTower(tower);
    setSelectedFloor(level);
    setAutoRotate(false);
    setViewVersion((v) => v + 1);
    setDetailedPlanOpen(false);
    setExplorerState((prev) => ({
      open: true,
      tower,
      level,
      slot: prev.slot,
    }));
  }, []);

  const handleFocusTowerFromCard = useCallback((id: CameraPresetId) => {
    setSelectedFloor(null);
    if (id === "north-tower") setSelectedTower("north");
    if (id === "south-tower") setSelectedTower("south");
    setActivePresetId(id);
    setViewVersion((v) => v + 1);
    setAutoRotate(false);
    document.querySelector("#hero")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleUserInteract = useCallback(() => {
    setAutoRotate(false);
  }, []);

  const openGeneralViewing = useCallback(() => {
    setViewingResidence(null);
    setViewingModalOpen(true);
  }, []);

  const openRoomTourFromPage = useCallback(() => {
    setRoomTourState({
      open: true,
      context: null,
      backLabel: "Back to Building",
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F6F2EA]">
      <LoadingScreen ready={sceneReady} />
      <Navbar
        onBookViewing={openGeneralViewing}
        onOpenRoomTour={openRoomTourFromPage}
      />

      <main>
        <HeroSection
          lightingMode={lightingMode}
          onLightingChange={setLightingMode}
          activePresetId={activePresetId}
          cameraView={cameraView}
          viewVersion={viewVersion}
          onSelectPreset={handleSelectPreset}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate((prev) => !prev)}
          onUserInteract={handleUserInteract}
          onSceneReady={handleSceneReady}
          onBookViewing={openGeneralViewing}
          selectedTower={selectedTower}
          selectedFloor={selectedFloor}
          hoveredFloor={hoveredFloor}
          onSelectTower={handleSelectTower}
          onSelectFloor={handleSelectFloor}
          onHoverFloor={setHoveredFloor}
          onClearFloorSelection={handleClearFloorSelection}
          onViewFloorPlan={handleViewFloorPlan}
        />
        <AboutSection />
        <ResidencesSection
          onFocusTower={handleFocusTowerFromCard}
          onBookViewing={openGeneralViewing}
          onOpenRoomTour={openRoomTourFromPage}
        />
      </main>

      <ContactSection onBookViewing={openGeneralViewing} />

      <ApartmentExplorerModal
        open={explorerState.open && !detailedPlanOpen && !roomTourState.open}
        tower={explorerState.tower}
        level={explorerState.level}
        selectedSlot={explorerState.slot}
        onSelectSlot={(slot) =>
          setExplorerState((prev) => ({ ...prev, slot }))
        }
        onChangeTower={(tower) => {
          setSelectedTower(tower);
          setSelectedFloor(explorerState.level);
          setViewVersion((v) => v + 1);
          setExplorerState((prev) => ({ ...prev, tower }));
        }}
        onChangeLevel={(level) => {
          setSelectedFloor(level);
          setViewVersion((v) => v + 1);
          setExplorerState((prev) => ({ ...prev, level }));
        }}
        onBackToFloorSelection={() => {
          setDetailedPlanOpen(false);
          setExplorerState((prev) => ({ ...prev, open: false }));
        }}
        onBackToBuilding={() => {
          setDetailedPlanOpen(false);
          setExplorerState((prev) => ({ ...prev, open: false }));
          handleClearFloorSelection();
        }}
        onOpenDetailedFloorPlan={() => setDetailedPlanOpen(true)}
        onOpenRoomTour={(residenceLabel) =>
          setRoomTourState({
            open: true,
            context: residenceLabel,
            backLabel: "Back to Apartments",
          })
        }
        onBookViewing={(residenceLabel) => {
          setViewingResidence(residenceLabel);
          setViewingModalOpen(true);
        }}
      />

      <DetailedFloorPlanModal
        open={detailedPlanOpen && !roomTourState.open}
        apartment={activeApartment}
        onBackToApartments={() => setDetailedPlanOpen(false)}
        onOpenRoomTour={(residenceLabel) =>
          setRoomTourState({
            open: true,
            context: residenceLabel,
            backLabel: "Back to Floor Plan",
          })
        }
        onBookViewing={(residenceLabel) => {
          setViewingResidence(residenceLabel);
          setViewingModalOpen(true);
        }}
      />

      <RoomTourModal
        open={roomTourState.open}
        residenceContext={roomTourState.context}
        backLabel={roomTourState.backLabel}
        onClose={() => setRoomTourState((prev) => ({ ...prev, open: false }))}
        onBookViewing={(residenceLabel) => {
          setViewingResidence(residenceLabel);
          setViewingModalOpen(true);
        }}
      />

      <ViewingConciergeModal
        open={viewingModalOpen}
        onClose={() => setViewingModalOpen(false)}
        selectedResidence={viewingResidence}
      />
    </div>
  );
}
