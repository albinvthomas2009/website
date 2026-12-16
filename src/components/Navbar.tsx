import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LUMINA_BRAND } from '../data/luminaProject';

interface NavbarProps {
  onNavigateResidence: () => void;
}

const NAV_LINKS = [
  { label: 'Residence', href: '#simulator', isResidence: true },
  { label: 'Configurations', href: '#configurations', isResidence: false },
  { label: 'Floor Plans', href: '#floor-plan-explorer', isResidence: false },
  { label: 'Space Planner', href: '#space-planner', isResidence: false },
  { label: 'Book Viewing', href: '#booking-demo', isResidence: false },
] as const;

export function Navbar({ onNavigateResidence }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#231F20]/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 xl:gap-6 xl:px-10">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          className="flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176D68]"
          aria-label="PNR Homes — THE LUMINA Home"
        >
          <img
            src={LUMINA_BRAND.logoUrl}
            alt={LUMINA_BRAND.companyName}
            className="h-9 w-auto object-contain xl:h-10"
          />
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={
                link.isResidence
                  ? (e) => {
                      e.preventDefault();
                      onNavigateResidence();
                    }
                  : undefined
              }
              className="shrink-0 whitespace-nowrap border-b border-transparent py-1 text-[16px] font-semibold text-[#231F20]/90 transition-colors duration-150 hover:border-[#C5A36A] hover:text-[#231F20] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176D68]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary RESIDENCE entry action + mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#simulator"
            data-testid="nav-residence-cta"
            onClick={(e) => {
              e.preventDefault();
              onNavigateResidence();
            }}
            className="hidden shrink-0 whitespace-nowrap bg-[#ED1C2E] px-4 py-2.5 text-[16px] font-semibold tracking-wide text-white transition-colors duration-150 hover:bg-[#C81424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231F20] sm:inline-flex xl:px-5"
          >
            RESIDENCE
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#231F20]/15 text-[#231F20] transition-colors hover:bg-[#F2EFE9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176D68] lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#231F20]/10 bg-white px-6 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  if (link.isResidence) {
                    e.preventDefault();
                    onNavigateResidence();
                  }
                }}
                className="flex min-h-[44px] items-center border-b border-[#231F20]/5 text-[16px] font-semibold text-[#231F20] transition-colors hover:text-[#ED1C2E]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#simulator"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigateResidence();
              }}
              className="mt-3 flex min-h-[44px] items-center justify-center bg-[#ED1C2E] px-5 py-2.5 text-[16px] font-semibold text-white transition-colors hover:bg-[#C81424]"
            >
              RESIDENCE
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
