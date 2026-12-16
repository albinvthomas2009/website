import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { APARTMENT_VARIANTS, type ApartmentVariant } from './data/luminaProject';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProjectOverviewSection } from './components/ProjectOverviewSection';
import { ApartmentConfigurationsSection } from './components/ApartmentConfigurationsSection';
import { FloorPlanExplorerSection } from './components/FloorPlanExplorerSection';
import { ApartmentComparisonSection } from './components/ApartmentComparisonSection';
import { SpacePlannerSection } from './components/SpacePlannerSection';
import { BookingSimulationSection } from './components/BookingSimulationSection';
import { BuildingOverviewSection } from './components/BuildingOverviewSection';
import { FacilitiesSection } from './components/FacilitiesSection';
import { Footer } from './components/Footer';

export default function App() {
  const [activeVariantId, setActiveVariantId] = useState<string>(APARTMENT_VARIANTS[0].id);
  const [plannerRoomId, setPlannerRoomId] = useState<string>(
    APARTMENT_VARIANTS[0].rooms[0]?.id ?? ''
  );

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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#231F20]">
        <Navbar />
        <main>
          <HeroSection />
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
          />
          <BuildingOverviewSection />
          <FacilitiesSection />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
