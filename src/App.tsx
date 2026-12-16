import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { APARTMENT_VARIANTS, type ApartmentVariant } from './data/luminaProject';
import type { LuminaA1FloorCode, SimulatorRoomHotspot } from './data/lumina3DArchitecture';
import type { Room3DRegistryEntry } from './three/rooms/types';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import {
  Lumina3DSimulatorSection,
  type ResidenceViewLevel,
} from './components/Lumina3DSimulatorSection';
import { LuminaRoom3DViewerModal } from './components/LuminaRoom3DViewerModal';
import { ProjectOverviewSection } from './components/ProjectOverviewSection';
import { ApartmentConfigurationsSection } from './components/ApartmentConfigurationsSection';
import { FloorPlanExplorerSection } from './components/FloorPlanExplorerSection';
import { ApartmentComparisonSection } from './components/ApartmentComparisonSection';
import { SpacePlannerSection } from './components/SpacePlannerSection';
import { BookingSimulationSection } from './components/BookingSimulationSection';
import { BuildingOverviewSection } from './components/BuildingOverviewSection';
import { FacilitiesSection } from './components/FacilitiesSection';
import { Footer } from './components/Footer';

export interface ViewingBookingContext {
  floor: LuminaA1FloorCode;
  roomNumber?: string;
  roomName?: string;
}

export default function App() {
  const [activeVariantId, setActiveVariantId] = useState<string>(APARTMENT_VARIANTS[0].id);
  const [plannerRoomId, setPlannerRoomId] = useState<string>(
    APARTMENT_VARIANTS[0].rooms[0]?.id ?? ''
  );
  const [selectedFloor, setSelectedFloor] = useState<LuminaA1FloorCode>('04');
  const [residenceViewLevel, setResidenceViewLevel] = useState<ResidenceViewLevel>('building');
  const [lightingT, setLightingT] = useState<number>(0.33); // Default Daylight
  const [bookingContext, setBookingContext] = useState<ViewingBookingContext | null>(null);
  const [active3DRoomId, setActive3DRoomId] = useState<string | null>(null);

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleNavigateResidence() {
    setActive3DRoomId(null);
    setResidenceViewLevel('building');
    scrollToSection('simulator');
  }

  function handleExploreVariant(variant: ApartmentVariant) {
    setActiveVariantId(variant.id);
    scrollToSection('floor-plan-explorer');
  }

  function handleExploreVariantById(variantId: string) {
    setActiveVariantId(variantId);
    scrollToSection('floor-plan-explorer');
  }

  function handleViewTechnicalPlanFrom3D() {
    setActiveVariantId('type-a-floors-4-12');
    scrollToSection('floor-plan-explorer');
  }

  function handleOpenRoomInPlanner(variantId: string, roomId: string) {
    setActiveVariantId(variantId);
    setPlannerRoomId(roomId);
    scrollToSection('space-planner');
  }

  function handleBookViewingFromSimulator(
    room: SimulatorRoomHotspot,
    floor: LuminaA1FloorCode
  ) {
    setActiveVariantId('type-a-floors-4-12');
    setSelectedFloor(floor);
    setBookingContext({
      floor,
      roomNumber: room.number,
      roomName: room.name,
    });
    scrollToSection('booking-demo');
  }

  function handleBookViewingFromRoom3D(
    entry: Room3DRegistryEntry,
    floor: LuminaA1FloorCode
  ) {
    setActiveVariantId('type-a-floors-4-12');
    setSelectedFloor(floor);
    setBookingContext({
      floor,
      roomNumber: entry.roomNumber,
      roomName: entry.name,
    });
    setActive3DRoomId(null);
    scrollToSection('booking-demo');
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-white text-[#231F20]">
        <Navbar onNavigateResidence={handleNavigateResidence} />
        <main>
          <HeroSection onEnterResidence={handleNavigateResidence} />
          <Lumina3DSimulatorSection
            viewLevel={residenceViewLevel}
            onChangeViewLevel={setResidenceViewLevel}
            selectedFloor={selectedFloor}
            onSelectFloor={setSelectedFloor}
            lightingT={lightingT}
            onChangeLightingT={setLightingT}
            onViewTechnicalPlan={handleViewTechnicalPlanFrom3D}
            onBookViewing={handleBookViewingFromSimulator}
            onOpenIn2DPlanner={(roomId) =>
              handleOpenRoomInPlanner('type-a-floors-4-12', roomId)
            }
            onOpenInteractiveRoom3D={setActive3DRoomId}
          />
          <ProjectOverviewSection />
          <ApartmentConfigurationsSection onSelectVariant={handleExploreVariant} />
          <FloorPlanExplorerSection
            selectedVariantId={activeVariantId}
            onSelectVariantId={setActiveVariantId}
            onOpenRoomInPlanner={handleOpenRoomInPlanner}
            onOpenInteractiveRoom3D={setActive3DRoomId}
          />
          <ApartmentComparisonSection onSelectForExplorer={handleExploreVariantById} />
          <SpacePlannerSection
            activeVariantId={activeVariantId}
            activeRoomId={plannerRoomId}
            onChangeVariantId={setActiveVariantId}
            onChangeRoomId={setPlannerRoomId}
          />
          <BookingSimulationSection
            selectedVariantId={activeVariantId}
            onSelectVariantId={setActiveVariantId}
            selectedFloor={selectedFloor}
            onSelectFloor={setSelectedFloor}
            bookingContext={bookingContext}
            onClearBookingContext={() => setBookingContext(null)}
          />
          <BuildingOverviewSection />
          <FacilitiesSection />
        </main>
        <Footer />
        {active3DRoomId && (
          <LuminaRoom3DViewerModal
            roomIdOrAlias={active3DRoomId}
            selectedFloor={selectedFloor}
            lightingT={lightingT}
            onChangeLightingT={setLightingT}
            onSelectRoom={(nextRoomId) => setActive3DRoomId(nextRoomId)}
            onClose={() => setActive3DRoomId(null)}
            onBookViewing={handleBookViewingFromRoom3D}
          />
        )}
      </div>
    </MotionConfig>
  );
}
