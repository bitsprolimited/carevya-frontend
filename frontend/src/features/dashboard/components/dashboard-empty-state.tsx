"use client";

import { MapPin, Search } from "lucide-react";
import Link from "next/link";

export function DashboardEmptyState({
  areaLabel,
  hasActiveFilters = false,
  catalogEmpty = false,
  onEditFilters,
  onClearFilters,
}: {
  areaLabel: string;
  hasActiveFilters?: boolean;
  catalogEmpty?: boolean;
  onEditFilters: () => void;
  onClearFilters: () => void;
}) {
  const noApprovedYet = catalogEmpty && !hasActiveFilters;

  return (
    <section className="mt-2">
      <p className="text-sm font-medium text-navy/60">
        {noApprovedYet
          ? "No caregivers available yet"
          : "0 caregivers match your filters"}
      </p>

      <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#E8EEF5] bg-white px-6 py-12 text-center shadow-sm">
        <div className="relative flex size-24 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-[#E8F0FE]" />
          <span className="absolute size-16 rounded-full border-2 border-dashed border-brand-blue/30" />
          <MapPin
            className="absolute size-5 text-brand-blue/50"
            style={{ top: "1.1rem", left: "1.35rem" }}
            aria-hidden
          />
          <MapPin
            className="absolute size-4 text-brand-blue/35"
            style={{ bottom: "1.35rem", right: "1.2rem" }}
            aria-hidden
          />
          <span className="relative z-10 inline-flex size-12 items-center justify-center rounded-full bg-brand-blue text-white shadow-md">
            <Search className="size-5" aria-hidden />
          </span>
        </div>

        <h2 className="mt-6 text-lg font-bold text-navy">
          {noApprovedYet
            ? "No approved caregivers to show"
            : "No caregivers match all your filters"}
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-navy/55">
          {noApprovedYet
            ? "Families only see caregivers who finished onboarding and were approved in Verifications. Active accounts in Admin without a care type are not listed yet."
            : `Try removing a filter or searching a wider area around ${areaLabel}.`}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {noApprovedYet ? (
            <Link
              href="/careseeker/caregivers"
              className="inline-flex h-11 items-center justify-center rounded-full bg-brand-blue px-6 text-sm font-semibold text-white hover:bg-brand-blue-hover"
            >
              Browse Find Care
            </Link>
          ) : (
            <>
              <button
                type="button"
                onClick={onEditFilters}
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#D7E0EA] bg-white px-6 text-sm font-semibold text-navy hover:bg-surface-soft"
              >
                Edit filters
              </button>
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex h-11 items-center justify-center rounded-full bg-brand-blue px-6 text-sm font-semibold text-white hover:bg-brand-blue-hover"
              >
                Clear all filters
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
