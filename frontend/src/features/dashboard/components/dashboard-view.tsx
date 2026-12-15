"use client";

import {
  CalendarDays,
  Check,
  Clock3,
  MessageCircle,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  getDashboardAppointments,
  getDashboardHome,
  getDashboardRecommended,
} from "@/features/dashboard/services/dashboard-service";
import {
  EMPTY_DASHBOARD_STATS,
  mapAppointments,
  mapHomeStats,
  mapRecommendedCaregivers,
  mapWeekDays,
} from "@/features/dashboard/lib/map-dashboard-api";
import {
  dashboardFiltersToQuery,
  mapCaregiverCard,
} from "@/features/caregivers/lib/map-caregiver-api";
import { listCaregivers } from "@/features/caregivers/services/caregivers-service";
import { useCareRecipientsStore } from "@/features/care-recipients/hooks/use-care-recipients-store";
import { CaregiverCard } from "@/features/dashboard/components/caregiver-card";
import { CareseekerShell } from "@/features/dashboard/components/careseeker-shell";
import { CareseekerTopbar } from "@/features/dashboard/components/careseeker-topbar";
import { DashboardEmptyState } from "@/features/dashboard/components/dashboard-empty-state";
import { DashboardHomeSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { DashboardRightPanel } from "@/features/dashboard/components/dashboard-right-panel";
import { FiltersDrawer } from "@/features/dashboard/components/filters-drawer";
import { filterCaregivers } from "@/features/dashboard/lib/filter-caregivers";
import {
  CARE_CATEGORY_OPTIONS,
  defaultDashboardFilters,
  type CareCategory,
  type Caregiver,
  type DashboardFilters,
} from "@/features/dashboard/types";
import { useHydrated } from "@/hooks/use-hydrated";
import { useSession } from "@/lib/auth-client";
import { isCacheFresh } from "@/lib/page-cache";
import { cn } from "@/lib/utils";

function firstNameFrom(name: string | undefined | null): string {
  return name?.trim().split(/\s+/)[0] || "there";
}

const QUICK_CHIPS: { value: CareCategory | "live_in"; label: string }[] = [
  ...CARE_CATEGORY_OPTIONS.map((option) => ({
    value: option.value as CareCategory | "live_in",
    label: option.label,
  })),
  { value: "live_in", label: "Live-in" },
];

type DashboardPageCache = {
  at: number;
  recipientId: string | null;
  stats: typeof EMPTY_DASHBOARD_STATS;
  appointments: ReturnType<typeof mapAppointments>;
  weekDays: ReadonlyArray<{ label: string; day: number }>;
  caregivers: Caregiver[];
};

let dashboardPageCache: DashboardPageCache | null = null;

export function DashboardView() {
  const hydrated = useHydrated();
  const { data: session } = useSession();
  const loadRecipients = useCareRecipientsStore((state) => state.load);
  const recipients = useCareRecipientsStore((state) => state.items);

  const displayFirstName = firstNameFrom(
    hydrated ? session?.user?.name : null,
  );

  const [selectedRecipientId, setSelectedRecipientId] = useState<string | null>(
    () =>
      dashboardPageCache?.recipientId ??
      useCareRecipientsStore.getState().selectedId,
  );
  const [filters, setFilters] = useState<DashboardFilters>(() =>
    defaultDashboardFilters(
      dashboardPageCache?.recipientId ??
        useCareRecipientsStore.getState().selectedId,
    ),
  );
  const [liveInChip, setLiveInChip] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDay, setSelectedDay] = useState(0);
  const [caregivers, setCaregivers] = useState<Caregiver[]>(
    () => dashboardPageCache?.caregivers ?? [],
  );
  const [stats, setStats] = useState(
    () => dashboardPageCache?.stats ?? EMPTY_DASHBOARD_STATS,
  );
  const [appointments, setAppointments] = useState<
    ReturnType<typeof mapAppointments>
  >(() => dashboardPageCache?.appointments ?? []);
  const [weekDays, setWeekDays] = useState<
    ReadonlyArray<{ label: string; day: number }>
  >(() => dashboardPageCache?.weekDays ?? []);
  const [initialLoading, setInitialLoading] = useState(
    () => !dashboardPageCache,
  );

  useEffect(() => {
    if (!hydrated) return;
    void loadRecipients();
  }, [hydrated, loadRecipients]);

  useEffect(() => {
    if (!hydrated || !recipients[0]?.id || selectedRecipientId) return;
    const id = recipients[0].id;
    setSelectedRecipientId(id);
    setFilters((current) =>
      current.recipientId === id ? current : { ...current, recipientId: id },
    );
  }, [hydrated, recipients, selectedRecipientId]);

  useEffect(() => {
    if (!hydrated) return;
    const recipientId = selectedRecipientId ?? recipients[0]?.id ?? null;
    if (
      dashboardPageCache &&
      dashboardPageCache.recipientId === recipientId &&
      isCacheFresh(dashboardPageCache.at)
    ) {
      setInitialLoading(false);
      return;
    }
    if (!dashboardPageCache) setInitialLoading(true);
    let cancelled = false;
    void (async () => {
      try {
        const catalogQuery = dashboardFiltersToQuery(
          defaultDashboardFilters(recipientId),
          "all",
          1,
        );
        const [home, appts, catalog, recommended] = await Promise.all([
          getDashboardHome().catch(() => null),
          getDashboardAppointments().catch(() => null),
          listCaregivers(catalogQuery).catch(() => null),
          recipientId
            ? getDashboardRecommended({ recipientId }).catch(() => null)
            : Promise.resolve(null),
        ]);
        if (cancelled) return;
        const nextStats = home
          ? (mapHomeStats(home) ?? EMPTY_DASHBOARD_STATS)
          : EMPTY_DASHBOARD_STATS;
        const nextAppointments = appts ? mapAppointments(appts) : [];
        const nextWeekDays = appts ? (mapWeekDays(appts) ?? []) : [];
        const fromCatalog = (catalog?.results ?? []).map((card) =>
          mapCaregiverCard(card, recipientId),
        );
        const fromRecommended = recommended
          ? mapRecommendedCaregivers(recommended, recipientId ?? "")
          : [];
        // Prefer the Find Care catalog; fill gaps from recommended.
        const byId = new Map<string, Caregiver>();
        for (const item of [...fromCatalog, ...fromRecommended]) {
          if (!byId.has(item.id)) byId.set(item.id, item);
        }
        const nextCaregivers = Array.from(byId.values());
        setStats(nextStats);
        setAppointments(nextAppointments);
        setWeekDays(nextWeekDays);
        setCaregivers(nextCaregivers);
        dashboardPageCache = {
          at: Date.now(),
          recipientId,
          stats: nextStats,
          appointments: nextAppointments,
          weekDays: nextWeekDays,
          caregivers: nextCaregivers,
        };
      } catch {
        if (cancelled) return;
        setStats(EMPTY_DASHBOARD_STATS);
        setAppointments([]);
        setWeekDays([]);
        setCaregivers([]);
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, selectedRecipientId, recipients]);

  const selectedRecipient =
    recipients.find((item) => item.id === selectedRecipientId) ?? recipients[0];

  const filtered = useMemo(() => {
    let list = filterCaregivers(caregivers, filters, { liveInChip });
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.area.toLowerCase().includes(query) ||
          item.categoryLabel.toLowerCase().includes(query),
      );
    }
    return list;
  }, [caregivers, filters, liveInChip, searchQuery]);

  const recommendationsByRecipient = useMemo(() => {
    if (!selectedRecipient || filtered.length === 0) return [];
    // Show the current catalog for the selected loved one (not a per-recipient
    // exclusive match — Find Care caregivers are platform-wide).
    return [
      {
        recipient: selectedRecipient,
        caregivers: filtered.slice(0, 3),
      },
    ];
  }, [filtered, selectedRecipient]);

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.arrangements.length > 0 ||
    filters.languages.length > 0 ||
    filters.gender !== "any" ||
    liveInChip ||
    searchQuery.trim().length > 0;

  const isEmpty = filtered.length === 0;

  if (!hydrated || initialLoading) {
    return <DashboardHomeSkeleton />;
  }

  function toggleCategoryChip(value: CareCategory) {
    setFilters((current) => {
      const has = current.categories.includes(value);
      return {
        ...current,
        categories: has
          ? current.categories.filter((item) => item !== value)
          : [...current.categories, value],
      };
    });
  }

  function clearFilters() {
    setFilters(defaultDashboardFilters(selectedRecipientId));
    setLiveInChip(false);
    setSearchQuery("");
  }

  function toggleSave(id: string) {
    setCaregivers((current) =>
      current.map((item) =>
        item.id === id ? { ...item, saved: !item.saved } : item,
      ),
    );
  }

  function selectRecipient(id: string) {
    setSelectedRecipientId(id);
    useCareRecipientsStore.getState().setSelectedId(id);
    setFilters((current) => ({ ...current, recipientId: id }));
  }

  return (
    <CareseekerShell>
      <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
        <div className="min-w-0 flex-1 px-4 py-5 sm:px-5 lg:px-6">
          <CareseekerTopbar
            title={`Hello ${displayFirstName}`}
            subtitle="Your care journey starts here."
            recipientId={selectedRecipientId}
            onRecipientChange={selectRecipient}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {QUICK_CHIPS.map((chip) => {
              const selected =
                chip.value === "live_in"
                  ? liveInChip
                  : filters.categories.includes(chip.value);
              return (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => {
                    if (chip.value === "live_in") {
                      setLiveInChip((value) => !value);
                      return;
                    }
                    toggleCategoryChip(chip.value);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:py-2 sm:text-sm",
                    selected
                      ? "border-brand-blue bg-[#E8F0FE] text-brand-blue"
                      : "border-[#D7E0EA] bg-white text-navy/65 hover:border-navy/30",
                  )}
                >
                  {selected ? <Check className="size-3.5" aria-hidden /> : null}
                  {chip.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
            >
              <SlidersHorizontal className="size-4" aria-hidden />
              All filters
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <StatCard
              tone="blue"
              icon={<CalendarDays className="size-5" aria-hidden />}
              count={stats.appointments.count}
              label="Care Appointments"
              detail={stats.appointments.detail}
            />
            <StatCard
              tone="amber"
              icon={<Clock3 className="size-5" aria-hidden />}
              count={stats.pendingRequests.count}
              label="Pending requests"
              detail={stats.pendingRequests.detail}
            />
            <StatCard
              tone="green"
              icon={<MessageCircle className="size-5" aria-hidden />}
              count={stats.unreadMessages.count}
              label="Unread messages"
              detail={stats.unreadMessages.detail}
            />
          </div>

          {isEmpty ? (
            <DashboardEmptyState
              areaLabel={selectedRecipient?.area ?? "your area"}
              hasActiveFilters={hasActiveFilters}
              catalogEmpty={caregivers.length === 0}
              onEditFilters={() => setFiltersOpen(true)}
              onClearFilters={clearFilters}
            />
          ) : (
            <div className="mt-7 space-y-8">
              {recommendationsByRecipient.map(
                ({ recipient, caregivers: list }) => (
                  <section key={recipient.id}>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h2 className="text-base font-bold text-navy sm:text-lg">
                        Recommended for {recipient.firstName}
                      </h2>
                      <Link
                        href="/careseeker/caregivers"
                        className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
                      >
                        See all &gt;
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {list.map((caregiver) => (
                        <CaregiverCard
                          key={caregiver.id}
                          caregiver={caregiver}
                          onToggleSave={toggleSave}
                          className="w-full"
                        />
                      ))}
                    </div>
                  </section>
                ),
              )}
            </div>
          )}
        </div>

        <div className="border-t border-[#E8EEF5] bg-[#F8FAFC] px-4 py-5 sm:px-5 xl:w-[17.5rem] xl:shrink-0 xl:border-t-0 xl:border-l xl:px-4 2xl:w-[19.5rem] 2xl:px-5">
          <DashboardRightPanel
            recipients={recipients}
            appointments={appointments}
            weekDays={weekDays}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
          />
        </div>
      </div>

      <FiltersDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onChange={setFilters}
        recipients={recipients}
        resultCount={filtered.length}
        onClear={clearFilters}
      />
    </CareseekerShell>
  );
}

function StatCard({
  tone,
  icon,
  count,
  label,
  detail,
}: {
  tone: "blue" | "amber" | "green";
  icon: ReactNode;
  count: number;
  label: string;
  detail: string;
}) {
  const tones = {
    blue: {
      card: "bg-[#EAF2FF] border-[#D6E6FF]",
      icon: "bg-white text-brand-blue",
    },
    amber: {
      card: "bg-[#FFF6E5] border-[#F5E2B8]",
      icon: "bg-white text-amber-600",
    },
    green: {
      card: "bg-[#E9F9F1] border-[#C8EBD9]",
      icon: "bg-white text-emerald",
    },
  }[tone];

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-2 rounded-2xl border px-3.5 py-3 sm:px-4 sm:py-3.5",
        tones.card,
      )}
    >
      <div className="min-w-0">
        <p className="text-2xl font-bold tracking-tight text-navy">{count}</p>
        <p className="mt-0.5 text-sm font-semibold text-navy">{label}</p>
        <p className="mt-0.5 text-xs text-navy/55">{detail}</p>
      </div>
      <span
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-xl shadow-sm sm:size-10",
          tones.icon,
        )}
      >
        {icon}
      </span>
    </div>
  );
}
