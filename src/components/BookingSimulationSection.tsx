import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  APARTMENT_VARIANTS,
  SAMPLE_BOOKING_UNITS,
} from '../data/luminaProject';
import { formatAreaSqFt } from '../utils/apartmentFilters';
import {
  addSampleUnitToShortlist,
  type DemoEnquiryFormValues,
  getSampleUnitsForVariant,
  removeSampleUnitFromShortlist,
  validateDemoEnquiry,
} from '../utils/bookingDemoLogic';

interface BookingSimulationSectionProps {
  selectedVariantId: string;
  onSelectVariantId: (variantId: string) => void;
}

const INITIAL_FORM: DemoEnquiryFormValues = {
  fullName: '',
  email: '',
  phone: '',
  notes: '',
};

export function BookingSimulationSection({
  selectedVariantId,
  onSelectVariantId,
}: BookingSimulationSectionProps) {
  const activeVariant =
    APARTMENT_VARIANTS.find((v) => v.id === selectedVariantId) ?? APARTMENT_VARIANTS[0];

  const sampleUnits = getSampleUnitsForVariant(SAMPLE_BOOKING_UNITS, activeVariant.id);

  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [formValues, setFormValues] = useState<DemoEnquiryFormValues>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof DemoEnquiryFormValues, string>> & { shortlist?: string }
  >({});
  const [submittedDemoRef, setSubmittedDemoRef] = useState<{
    referenceCode: string;
    submittedAt: string;
    applicantName: string;
    applicantEmail: string;
    unitLabels: string[];
  } | null>(null);

  const shortlistedUnits = SAMPLE_BOOKING_UNITS.filter((unit) =>
    shortlistIds.includes(unit.sampleId)
  );

  function handleAddUnit(sampleId: string) {
    setShortlistIds((prev) => addSampleUnitToShortlist(prev, sampleId));
    setFormErrors((prev) => ({ ...prev, shortlist: undefined }));
    setSubmittedDemoRef(null);
  }

  function handleRemoveUnit(sampleId: string) {
    setShortlistIds((prev) => removeSampleUnitFromShortlist(prev, sampleId));
  }

  function handleSubmitEnquiry(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validation = validateDemoEnquiry(formValues, shortlistIds.length);
    if (!validation.isValid) {
      setFormErrors({
        ...validation.errors,
        shortlist: validation.shortlistError,
      });
      return;
    }

    setFormErrors({});
    const referenceCode = `DEMO-LUM-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedDemoRef({
      referenceCode,
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      applicantName: formValues.fullName.trim(),
      applicantEmail: formValues.email.trim(),
      unitLabels: shortlistedUnits.map((u) => {
        const v = APARTMENT_VARIANTS.find((item) => item.id === u.variantId);
        return `${u.sampleLabel} (${v?.variantTitle ?? ''})`;
      }),
    });
    setFormValues(INITIAL_FORM);
    setShortlistIds([]);
  }

  return (
    <section
      id="booking-demo"
      className="scroll-mt-20 border-b border-[#231F20]/10 bg-white"
    >
      <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 lg:py-20">
        {/* Header & Demonstration Disclaimer */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#231F20]/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold tracking-[0.14em] text-[#ED1C2E] uppercase">
              Demonstration-Only Simulation
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#231F20] sm:text-[40px] sm:leading-[1.12] text-balance">
              Apartment Shortlist & Enquiry Simulation
            </h2>
            <p className="mt-3 text-base font-medium leading-relaxed text-[#231F20]/85 sm:text-[17px]">
              Select a configuration and explore sample unit identifiers to test the shortlist and
              enquiry workflow.
            </p>
          </div>

          <div className="flex items-start gap-2.5 border border-[#ED1C2E]/35 bg-[#F2EFE9]/60 px-4 py-3 text-[14px] font-medium text-[#231F20] lg:max-w-md">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#ED1C2E]" aria-hidden="true" />
            <span>
              <strong>Demonstration Only:</strong> This interactive demo does not reserve an actual
              apartment, accept payments, or send a real enquiry to PNR Homes. Sample identifiers and
              simulated statuses are illustrative only.
            </span>
          </div>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Configuration + Sample Units */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <div className="border border-[#231F20]/12 bg-[#F2EFE9]/45 p-6">
              <label
                htmlFor="booking-config-select"
                className="block text-[14px] font-semibold text-[#44403C]"
              >
                01. Choose Apartment Configuration
              </label>
              <select
                id="booking-config-select"
                value={activeVariant.id}
                onChange={(e) => onSelectVariantId(e.target.value)}
                className="mt-2 min-h-[44px] w-full border border-[#231F20]/20 bg-white px-3.5 py-2 text-[16px] font-semibold text-[#231F20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176D68]"
              >
                {APARTMENT_VARIANTS.map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {variant.variantTitle} · {variant.bhk} · Super Built-Up{' '}
                    {formatAreaSqFt(variant.superBuiltUpSqFt)}
                  </option>
                ))}
              </select>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[14px] font-medium text-[#44403C] tabular-nums">
                <span>RERA Carpet: {formatAreaSqFt(activeVariant.reraCarpetSqFt)}</span>
                <span>Balcony: {formatAreaSqFt(activeVariant.exclusiveBalconySqFt)}</span>
                <span>Plinth: {formatAreaSqFt(activeVariant.plinthSqFt)}</span>
                <span>Pricing: Not published (Demo)</span>
              </div>
            </div>

            <div className="border border-[#231F20]/12 bg-white p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-[26px] font-bold text-[#231F20]">
                  02. Sample Units (Demonstration Data)
                </h3>
                <span className="text-[14px] font-medium text-[#44403C]">
                  Illustrative identifiers only
                </span>
              </div>

              <div className="mt-4 divide-y divide-[#231F20]/10 border border-[#231F20]/10">
                {sampleUnits.map((unit) => {
                  const isShortlisted = shortlistIds.includes(unit.sampleId);
                  const isAvailable = unit.simulatedStatus === 'Simulated Available';
                  return (
                    <div
                      key={unit.sampleId}
                      className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 text-[14px]">
                          <span className="text-[16px] font-semibold text-[#231F20]">
                            {unit.sampleLabel}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[13px] font-semibold ${
                              isAvailable
                                ? 'border-[#176D68]/35 bg-[#176D68]/8 text-[#176D68]'
                                : 'border-[#C5A36A]/55 bg-[#F2EFE9] text-[#44403C]'
                            }`}
                          >
                            {isAvailable ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 text-[#C5A36A]" aria-hidden="true" />
                            )}
                            <span>{unit.simulatedStatus}</span>
                          </span>
                        </div>
                        <p className="mt-1 text-[14px] font-medium text-[#44403C]">
                          {unit.sampleFloorNote} · {activeVariant.drawingLabel}
                        </p>
                      </div>

                      {isShortlisted ? (
                        <button
                          type="button"
                          onClick={() => handleRemoveUnit(unit.sampleId)}
                          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#176D68] bg-[#176D68]/10 px-3.5 py-1.5 text-[14px] font-semibold text-[#176D68] transition-colors hover:bg-[#176D68] hover:text-white"
                        >
                          <span>In Shortlist · Remove</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddUnit(unit.sampleId)}
                          disabled={!isAvailable}
                          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#231F20] px-3.5 py-1.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#176D68] disabled:cursor-not-allowed disabled:bg-[#231F20]/25"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isAvailable ? 'Add to Demo Shortlist' : 'Simulated Hold'}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Shortlist Review + Demo Enquiry Form */}
          <div className="min-w-0 border border-[#231F20]/12 bg-[#F2EFE9]/45 p-6 lg:col-span-5">
            {submittedDemoRef ? (
              <div
                data-testid="demo-enquiry-confirmation"
                className="space-y-4 border border-[#176D68] bg-white p-6"
              >
                <div className="flex items-center gap-2 text-[#176D68]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-serif text-[26px] font-bold text-[#231F20]">
                    Demo Enquiry Recorded
                  </h3>
                </div>
                <p className="text-[16px] font-medium leading-relaxed text-[#231F20]/85">
                  Thank you, <strong>{submittedDemoRef.applicantName}</strong>. Your simulated
                  enquiry ({submittedDemoRef.referenceCode}) was logged locally for demonstration at{' '}
                  {submittedDemoRef.submittedAt}.
                </p>
                <div className="border-y border-[#231F20]/10 py-3 text-[14px]">
                  <p className="font-semibold text-[#44403C]">Shortlisted Sample Units:</p>
                  <ul className="mt-2 space-y-1 font-medium text-[#231F20]">
                    {submittedDemoRef.unitLabels.map((label) => (
                      <li key={label}>· {label}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-[13px] font-medium leading-relaxed text-[#44403C]">
                  Demonstration notice: This simulation does not reserve an actual apartment, accept
                  payments, or send a real enquiry to PNR Homes.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedDemoRef(null)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center bg-[#231F20] px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-[#176D68]"
                >
                  Start Another Demo Selection
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitEnquiry} noValidate className="space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-[26px] font-bold text-[#231F20]">
                      03. Shortlist & Demo Enquiry
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#176D68] tabular-nums">
                      <ClipboardList className="h-4 w-4" aria-hidden="true" />
                      <span>{shortlistedUnits.length} selected</span>
                    </span>
                  </div>

                  {shortlistedUnits.length === 0 ? (
                    <div className="mt-3 border border-dashed border-[#231F20]/25 bg-white p-4 text-[14px] font-medium text-[#44403C]">
                      No sample units shortlisted yet. Add a sample unit from the list to preview
                      your enquiry summary.
                    </div>
                  ) : (
                    <ul
                      aria-label="Shortlisted sample units"
                      className="mt-3 divide-y divide-[#231F20]/10 border border-[#231F20]/12 bg-white"
                    >
                      {shortlistedUnits.map((unit) => {
                        const unitVariant = APARTMENT_VARIANTS.find(
                          (v) => v.id === unit.variantId
                        );
                        return (
                          <li
                            key={unit.sampleId}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[14px]"
                          >
                            <div>
                              <p className="font-semibold text-[#231F20]">{unit.sampleLabel}</p>
                              <p className="font-medium text-[#44403C]">
                                {unitVariant?.variantTitle} · {unit.simulatedStatus}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveUnit(unit.sampleId)}
                              aria-label={`Remove ${unit.sampleLabel} from shortlist`}
                              className="inline-flex h-8 w-8 items-center justify-center text-[#44403C] hover:text-[#ED1C2E]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {formErrors.shortlist && (
                    <p role="alert" className="mt-2 text-[14px] font-semibold text-[#ED1C2E]">
                      {formErrors.shortlist}
                    </p>
                  )}
                </div>

                <div className="space-y-3 border-t border-[#231F20]/10 pt-4">
                  <div>
                    <label
                      htmlFor="demo-full-name"
                      className="block text-[14px] font-semibold text-[#231F20]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="demo-full-name"
                      type="text"
                      value={formValues.fullName}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, fullName: e.target.value }))
                      }
                      placeholder="Enter your name"
                      className="mt-1 min-h-[44px] w-full border border-[#231F20]/20 bg-white px-3 py-2 text-[16px] font-medium text-[#231F20] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#176D68]"
                    />
                    {formErrors.fullName && (
                      <p role="alert" className="mt-1 text-[14px] font-medium text-[#ED1C2E]">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="demo-email"
                      className="block text-[14px] font-semibold text-[#231F20]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="demo-email"
                      type="email"
                      value={formValues.email}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="name@example.com"
                      className="mt-1 min-h-[44px] w-full border border-[#231F20]/20 bg-white px-3 py-2 text-[16px] font-medium text-[#231F20] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#176D68]"
                    />
                    {formErrors.email && (
                      <p role="alert" className="mt-1 text-[14px] font-medium text-[#ED1C2E]">
                        {formErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="demo-phone"
                      className="block text-[14px] font-semibold text-[#231F20]"
                    >
                      Contact Number *
                    </label>
                    <input
                      id="demo-phone"
                      type="tel"
                      value={formValues.phone}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+91 98765 43210"
                      className="mt-1 min-h-[44px] w-full border border-[#231F20]/20 bg-white px-3 py-2 text-[16px] font-medium text-[#231F20] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#176D68]"
                    />
                    {formErrors.phone && (
                      <p role="alert" className="mt-1 text-[14px] font-medium text-[#ED1C2E]">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="demo-notes"
                      className="block text-[14px] font-semibold text-[#231F20]"
                    >
                      Optional Notes
                    </label>
                    <textarea
                      id="demo-notes"
                      rows={2}
                      value={formValues.notes}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="Preferred callback window or questions"
                      className="mt-1 w-full border border-[#231F20]/20 bg-white px-3 py-2 text-[16px] font-medium text-[#231F20] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#176D68]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] w-full items-center justify-center bg-[#ED1C2E] px-5 py-2.5 text-[16px] font-semibold text-white transition-colors hover:bg-[#C81424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231F20]"
                >
                  Submit Demo Enquiry
                </button>
                <p className="text-[13px] font-medium leading-relaxed text-[#44403C]">
                  Client preview only: submitting this form does not reserve an actual apartment,
                  accept payments, or send a real enquiry to PNR Homes.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
