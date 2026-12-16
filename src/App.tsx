import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { APARTMENT_VARIANTS, type ApartmentVariant } from './data/luminaProject';
import type { LuminaA1FloorCode, SimulatorRoomHotspot } from './data/lumina3DArchitecture';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { Lumina3DSimulatorSection } from './components/Lumina3DSimulatorSection';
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
  const [bookingContext, setBookingContext] = useState<ViewingBookingContext | null>(null);

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleExploreVariant(variant: ApartmentVariant) {
    setActiveVariantId(variant.id);
    scrollToSection('floor-plan-explorer');
  }

  function handleExploreVariantById(variantId: string) {
    setActiveVariantId(variantId);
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#231F20]">
        <Navbar />
        <main>
          <HeroSection />
          <Lumina3DSimulatorSection
            selectedFloor={selectedFloor}
            onSelectFloor={setSelectedFloor}
            onBookViewing={handleBookViewingFromSimulator}
            onOpenIn2DPlanner={(roomId) =>
              handleOpenRoomInPlanner('type-a-floors-4-12', roomId)
            }
          />
          <ProjectOverviewSection />
          <ApartmentConfigurationsSection onSelectVariant={handleExploreVariant} />
          <FloorPlanExplorerSection
            selectedVariantId={activeVariantId}
            onSelectVariantId={setActiveVariantId}
            onOpenRoomInPlanner={handleOpenRoomInPlanner}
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
      </div>
    </MotionConfig>
  );
}
