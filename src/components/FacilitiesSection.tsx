import { FileDown } from 'lucide-react';
import { FACILITY_HIGHLIGHTS } from '../data/luminaProject';

export function FacilitiesSection() {
  return (
    <section id="facilities" className="scroll-mt-20 border-b border-[#231F20]/10 bg-white">
      <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-[14px] font-semibold tracking-[0.14em] text-[#176D68] uppercase">
            Verified Facilities & Infrastructure
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#231F20] sm:text-[40px] sm:leading-[1.12] text-balance">
            Recreation & Shared Building Provisions
          </h2>
          <p className="mt-3 text-base font-medium leading-relaxed text-[#231F20]/85 sm:text-[17px]">
            Shared facilities shown below reflect only the spaces and capacities explicitly
            labelled across the Basement, Ground, First, 12th, and Terrace floor drawings.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {FACILITY_HIGHLIGHTS.map((facility, idx) => (
            <article
              key={facility.id}
              className="flex flex-col justify-between border border-[#231F20]/12 bg-[#F2EFE9]/40 p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] font-medium text-[#44403C]">
                  <span>
                    0{idx + 1}. {facility.levelLabel}
                  </span>
                  {facility.areaMetric && (
                    <span className="font-semibold text-[#176D68] tabular-nums">
                      {facility.areaMetric}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 font-serif text-[26px] font-bold text-[#231F20]">
                  {facility.title}
                </h3>

                <ul className="mt-4 space-y-2.5 text-[16px] font-medium leading-relaxed text-[#231F20]/85">
                  {facility.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="text-[#C5A36A]">—</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#231F20]/10 pt-4 text-[14px]">
                <span className="font-medium text-[#44403C]">{facility.drawingReference}</span>
                <a
                  href={facility.planPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold text-[#231F20] transition-colors hover:text-[#176D68]"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Floor Plan PDF</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
