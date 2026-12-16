import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Layers, Pause, Play } from 'lucide-react';
import {
  LUMINA_BRAND,
  LUMINA_MEDIA,
  LUMINA_PROJECT_OVERVIEW,
} from '../data/luminaProject';

interface HeroSectionProps {
  onEnterResidence: () => void;
}

export function HeroSection({ onEnterResidence }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  return (
    <section id="top" className="border-b border-[#231F20]/10 bg-white">
      <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10 lg:py-16">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial introduction column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col justify-between lg:col-span-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-semibold tracking-[0.14em] text-[#44403C] uppercase">
                <span>{LUMINA_BRAND.companyName}</span>
                <span aria-hidden="true" className="text-[#C5A36A]">·</span>
                <span>Residential Tower</span>
              </div>

              <h1 className="mt-4 font-serif text-[clamp(2.85rem,4.8vw,4.65rem)] font-bold leading-[1.02] tracking-tight text-[#231F20] text-balance">
                {LUMINA_BRAND.projectName}
              </h1>

              <p className="mt-3 font-serif text-[22px] font-medium italic text-[#176D68] sm:text-2xl">
                {LUMINA_PROJECT_OVERVIEW.headline}
              </p>

              <div className="my-6 h-px w-16 bg-[#C5A36A]" aria-hidden="true" />

              <p className="max-w-prose text-base font-medium leading-[1.7] text-[#231F20]/85 sm:text-[17px]">
                {LUMINA_PROJECT_OVERVIEW.introduction}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#simulator"
                onClick={(e) => {
                  e.preventDefault();
                  onEnterResidence();
                }}
                className="inline-flex min-h-[48px] items-center gap-2.5 whitespace-nowrap bg-[#ED1C2E] px-6 py-3 text-[16px] font-semibold text-white transition-colors duration-150 hover:bg-[#C81424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231F20]"
              >
                <span>Explore 3D Residence</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#configurations"
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap border border-[#231F20]/25 bg-white px-6 py-3 text-[16px] font-semibold text-[#231F20] transition-colors duration-150 hover:border-[#176D68] hover:text-[#176D68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176D68]"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Residence Plans</span>
              </a>
            </div>
          </motion.div>

          {/* Architectural exterior video showcase */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col lg:col-span-7"
          >
            <div className="flex flex-1 flex-col overflow-hidden border border-[#231F20]/10 bg-[#F2EFE9]">
              <video
                ref={videoRef}
                src={LUMINA_MEDIA.exteriorVideoUrl}
                poster={LUMINA_MEDIA.aerialPosterUrl}
                autoPlay
                muted
                loop
                playsInline
                aria-label="Architectural exterior video of THE LUMINA residential tower"
                className="aspect-[16/9] w-full flex-1 object-cover"
              />

              <div className="flex min-w-0 shrink-0 items-center justify-between gap-4 border-t border-[#231F20]/10 bg-[#F2EFE9] px-4 py-2.5 text-[14px] font-medium text-[#231F20]/85">
                <span className="min-w-0 truncate">
                  Architectural Exterior Visualization · {LUMINA_PROJECT_OVERVIEW.buildingStructure}
                </span>
                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={isPlaying ? 'Pause exterior walkthrough video' : 'Play exterior walkthrough video'}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#231F20]/20 bg-white px-3 py-1 text-[14px] font-semibold text-[#231F20] transition-colors hover:border-[#176D68] hover:text-[#176D68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176D68]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-width verified architectural summary strip */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-[#231F20]/10 border border-[#231F20]/10 bg-[#F2EFE9]/55 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          <div className="p-5">
            <p className="text-[14px] font-medium text-[#44403C]">Building Profile</p>
            <p className="mt-1.5 text-[16px] font-semibold text-[#231F20] tabular-nums">
              {LUMINA_PROJECT_OVERVIEW.buildingStructure}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[14px] font-medium text-[#44403C]">Residences</p>
            <p className="mt-1.5 text-[16px] font-semibold text-[#231F20]">
              THE LUMINA — A(1) & Type B (3 BHK) · Type C (2 BHK)
            </p>
          </div>
          <div className="p-5">
            <p className="text-[14px] font-medium text-[#44403C]">Parking Documented</p>
            <p className="mt-1.5 text-[16px] font-semibold text-[#231F20] tabular-nums">
              {LUMINA_PROJECT_OVERVIEW.totalParkingDocumented}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[14px] font-medium text-[#44403C]">Vertical Circulation</p>
            <p className="mt-1.5 text-[16px] font-semibold text-[#231F20] tabular-nums">
              {LUMINA_PROJECT_OVERVIEW.verticalCirculation}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
