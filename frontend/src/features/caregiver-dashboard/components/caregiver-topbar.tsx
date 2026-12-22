"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CaregiverAccountControls } from "@/features/caregiver-dashboard/components/caregiver-account-controls";
import {
  mapCaregiverSearchHits,
  type CaregiverSearchHit,
} from "@/features/caregiver-dashboard/lib/map-caregiver-home";
import { searchCaregiverHome } from "@/features/caregiver-dashboard/services/caregiver-home-service";
import { cn } from "@/lib/utils";

const KIND_LABEL: Record<CaregiverSearchHit["kind"], string> = {
  request: "Requests",
  careseeker: "Careseekers",
  booking: "Bookings",
};

export function CaregiverTopbar({
  title,
  subtitle,
  searchQuery,
  onSearchChange,
  showSearch = true,
}: {
  title: string;
  subtitle: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
}) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hits, setHits] = useState<CaregiverSearchHit[]>([]);
  const [resultQuery, setResultQuery] = useState("");
  const [internalQuery, setInternalQuery] = useState("");
  const query = searchQuery ?? internalQuery;
  const trimmed = query.trim();
  const canSearch = showSearch && trimmed.length >= 2;
  const visibleHits = canSearch && resultQuery === trimmed ? hits : [];
  const panelOpen = canSearch && open;

  useEffect(() => {
    const q = query.trim();
    if (!showSearch || q.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      void searchCaregiverHome(q)
        .then((result) => {
          if (cancelled) return;
          setHits(mapCaregiverSearchHits(result));
          setResultQuery(q);
          setOpen(true);
        })
        .catch(() => {
          if (cancelled) return;
          setHits([]);
          setResultQuery(q);
          setOpen(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, showSearch]);

  useEffect(() => {
    if (!panelOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [panelOpen]);

  const grouped = (["request", "careseeker", "booking"] as const)
    .map((kind) => ({
      kind,
      items: visibleHits.filter((hit) => hit.kind === kind),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-[1.75rem]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-navy/55">{subtitle}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:max-w-2xl lg:flex-1 lg:justify-end">
        {showSearch ? (
          <div className="relative min-w-0 flex-1" ref={rootRef}>
            <div className="relative flex h-11 min-w-0 items-center rounded-full border border-[#D7E0EA] bg-white px-4 shadow-sm">
              <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
              <input
                type="search"
                role="combobox"
                value={query}
                onChange={(event) => {
                  const next = event.target.value;
                  setInternalQuery(next);
                  onSearchChange?.(next);
                  if (next.trim().length >= 2) setOpen(true);
                  else setOpen(false);
                }}
                onFocus={() => {
                  if (query.trim().length >= 2) setOpen(true);
                }}
                placeholder="Search requests, careseekers, bookings"
                aria-autocomplete="list"
                aria-controls={listId}
                aria-expanded={panelOpen}
                className="min-w-0 flex-1 truncate bg-transparent px-3 text-sm text-navy outline-none placeholder:text-navy/40"
              />
            </div>
            {panelOpen ? (
              <div
                id={listId}
                role="listbox"
                className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-[#E8EEF5] bg-white py-2 shadow-lg"
              >
                {loading && resultQuery !== trimmed ? (
                  <div
                    className="space-y-3 px-4 py-3"
                    role="status"
                    aria-busy="true"
                    aria-label="Searching"
                  >
                    <Skeleton className="h-2.5 w-16" />
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="space-y-1.5">
                        <Skeleton className="h-3.5 w-44 max-w-full" />
                        <Skeleton className="h-3 w-28" />
                      </div>
                    ))}
                  </div>
                ) : grouped.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-navy/50">
                    No matching requests, careseekers or bookings.
                  </p>
                ) : (
                  grouped.map((group) => (
                    <div key={group.kind} className="py-1">
                      <p className="px-4 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wide text-navy/40">
                        {KIND_LABEL[group.kind]}
                      </p>
                      {group.items.map((hit) => (
                        <button
                          key={`${hit.kind}-${hit.id}`}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onClick={() => {
                            setOpen(false);
                            router.push(hit.href);
                          }}
                          className={cn(
                            "flex w-full flex-col px-4 py-2 text-left hover:bg-[#F8FAFC]",
                          )}
                        >
                          <span className="text-sm font-semibold text-navy">
                            {hit.title}
                          </span>
                          <span className="text-xs text-navy/50">
                            {hit.subtitle}
                          </span>
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="hidden shrink-0 lg:block">
          <CaregiverAccountControls showName />
        </div>
      </div>
    </header>
  );
}
