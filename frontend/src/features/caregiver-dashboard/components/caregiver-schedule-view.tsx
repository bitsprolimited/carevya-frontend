"use client";

import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
} from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { SafeImage } from "@/components/ui/safe-image";
import { Skeleton } from "@/components/ui/skeleton";
import { AddTimeOffModal } from "@/features/caregiver-dashboard/components/add-time-off-modal";
import { EditWeeklyVisitsModal } from "@/features/caregiver-dashboard/components/edit-weekly-visits-modal";
import { CaregiverShell } from "@/features/caregiver-dashboard/components/caregiver-shell";
import { CaregiverTopbar } from "@/features/caregiver-dashboard/components/caregiver-topbar";
import {
  createCaregiverTimeOff,
  getCaregiverAvailability,
  listCaregiverTimeOff,
  replaceCaregiverAvailability,
  setCaregiverAcceptingRequests,
  type TimeBand,
} from "@/features/caregiver-dashboard/services/caregiver-availability-service";
import {
  getCaregiverSchedule,
  getCaregiverScheduleContexts,
} from "@/features/caregiver-dashboard/services/caregiver-schedule-service";
import {
  bookingsFromScheduleDays,
  mapScheduleContexts,
  mapScheduleDays,
  mapScheduleTimeOff,
  mapScheduleWeeklyVisits,
  type ScheduleDayCell,
} from "@/features/caregiver-dashboard/lib/map-caregiver-schedule";
import { pick, str } from "@/features/caregiver-dashboard/lib/record-helpers";
import {
  bookingPreferences as bookingPreferencesFallback,
  buildMonthCells,
  formatScheduleDateKey,
  formatScheduleRangeLabel,
  weeklyVisitRows as weeklyVisitRowsFallback,
} from "@/features/caregiver-dashboard/data/mock-schedule";
import type {
  BookingPreferences,
  ScheduleBookingBlock,
  ScheduleDayPart,
  SchedulePatient,
  ScheduleWeekday,
  TimeOffEntry,
  WeeklyVisitRow,
} from "@/features/caregiver-dashboard/types/schedule";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const WEEKDAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const WEEKDAY_SHORT: Record<(typeof WEEKDAY_KEYS)[number], string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const TRAVEL_LABELS: Record<string, string> = {
  "5": "Up to 5 km",
  "10": "Up to 10 km",
  "20": "Up to 20 km",
  anywhere: "Anywhere in Lagos",
};

const ARRANGEMENT_LABELS: Record<string, string> = {
  live_in: "Live-in",
  full_day: "Full day",
  part_time: "Part-time",
  overnight: "Overnight",
  weekends_only: "Weekends only",
};

const BAND_LABELS: Record<TimeBand, ScheduleDayPart> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
};

function mapWeeklyVisits(
  weeklyVisits: Record<string, TimeBand[] | "off"> | undefined,
): WeeklyVisitRow[] {
  if (!weeklyVisits) return weeklyVisitRowsFallback;
  return WEEKDAY_KEYS.map((key) => {
    const value = weeklyVisits[key];
    const slots: ScheduleDayPart[] =
      !value || value === "off"
        ? []
        : Array.isArray(value)
          ? value
              .map((band) => BAND_LABELS[band])
              .filter((band): band is ScheduleDayPart => Boolean(band))
          : [];
    return {
      day: WEEKDAY_SHORT[key] as ScheduleWeekday,
      slots,
    };
  });
}

function mapBookingPreferences(
  raw: Record<string, unknown> | undefined,
): BookingPreferences {
  if (!raw) return bookingPreferencesFallback;
  const areas = Array.isArray(raw.areas)
    ? raw.areas.filter((item): item is string => typeof item === "string")
    : bookingPreferencesFallback.areas;
  const travelKm = str(raw.travelKm, "");
  const travel =
    TRAVEL_LABELS[travelKm] ??
    (travelKm ? travelKm : bookingPreferencesFallback.travel);
  const maxLiveIn = Number(raw.maxLiveInMonths);
  const liveIn = Number.isFinite(maxLiveIn) && maxLiveIn > 0
    ? `Up to ${String(maxLiveIn)} months at a time`
    : bookingPreferencesFallback.liveIn;
  const arrangements = Array.isArray(raw.arrangements)
    ? raw.arrangements
        .filter((item): item is string => typeof item === "string")
        .map((item) => ARRANGEMENT_LABELS[item] ?? item)
    : bookingPreferencesFallback.arrangements;
  return { areas, travel, liveIn, arrangements };
}

function todayKey(): string {
  return formatScheduleDateKey(new Date());
}

const accentStyles = {
  pink: {
    cell: "bg-[#FCE7F3] text-[#9D174D]",
    chip: "bg-[#FBCFE8] text-[#9D174D]",
  },
  green: {
    cell: "bg-[#DCFCE7] text-[#166534]",
    chip: "bg-[#BBF7D0] text-[#166534]",
  },
} as const;

function patientFor(
  id: string,
  patients: SchedulePatient[],
): SchedulePatient | undefined {
  return patients.find((patient) => patient.id === id);
}

function AcceptingToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label="Accepting new requests"
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          checked ? "bg-emerald" : "bg-[#D7E0EA]",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform",
            checked && "translate-x-5",
          )}
          aria-hidden
        />
      </button>
      <span className="text-sm font-medium text-navy">
        Accepting new requests
      </span>
    </label>
  );
}

function ScheduleFilter({
  selectedId,
  patients,
  onChange,
}: {
  selectedId: string;
  patients: SchedulePatient[];
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const selectedPatient =
    selectedId === "all" ? null : patientFor(selectedId, patients);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D7E0EA] bg-white px-3 text-sm font-semibold text-navy shadow-sm hover:bg-surface-soft"
      >
        <span className="relative size-6 overflow-hidden rounded-full bg-surface-soft">
          {selectedPatient ? (
            <SafeImage
              src={selectedPatient.avatarUrl}
              alt=""
              fill
              sizes="24px"
              className="object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center text-[0.625rem] font-bold text-navy/50">
              All
            </span>
          )}
        </span>
        {selectedPatient ? selectedPatient.firstName : "All Schedules"}
        <ChevronDown className="size-4 text-navy/45" aria-hidden />
      </button>

      {open ? (
        <div
          id={menuId}
          role="listbox"
          aria-label="Schedule filter"
          className="absolute left-0 z-20 mt-2 w-72 overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white py-2 shadow-lg"
        >
          <p className="px-4 pb-1.5 pt-1 text-xs font-semibold uppercase tracking-wide text-navy/40">
            Caring for
          </p>
          <button
            type="button"
            role="option"
            aria-selected={selectedId === "all"}
            onClick={() => {
              onChange("all");
              setOpen(false);
            }}
            className={cn(
              "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-[#F8FAFC]",
              selectedId === "all" && "bg-[#EAF2FF]",
            )}
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-[#EEF2F7] text-xs font-bold text-navy/55">
              All
            </span>
            <span className="min-w-0 flex-1 font-semibold text-navy">
              All Schedules
            </span>
            {selectedId === "all" ? (
              <Check className="size-4 text-brand-blue" aria-hidden />
            ) : null}
          </button>
          {patients.map((patient) => {
            const selected = selectedId === patient.id;
            return (
              <button
                key={patient.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(patient.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-[#F8FAFC]",
                  selected && "bg-[#EAF2FF]",
                )}
              >
                <span className="relative size-9 overflow-hidden rounded-full bg-surface-soft">
                  <SafeImage
                    src={patient.avatarUrl}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-navy">
                    {patient.fullName}
                  </span>
                  <span className="block text-xs text-navy/45">
                    {patient.relation}
                  </span>
                </span>
                {selected ? (
                  <Check className="size-4 text-brand-blue" aria-hidden />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function dayBookings(
  dateKey: string,
  filterId: string,
  bookings: ScheduleBookingBlock[],
) {
  return bookings.filter((booking) => {
    if (filterId !== "all" && booking.patientId !== filterId) return false;
    return booking.startDate <= dateKey && dateKey <= booking.endDate;
  });
}

function startChipForDay(
  dateKey: string,
  filterId: string,
  bookings: ScheduleBookingBlock[],
) {
  return bookings.find((booking) => {
    if (filterId !== "all" && booking.patientId !== filterId) return false;
    return booking.startDate === dateKey;
  });
}

export function CaregiverScheduleView() {
  const today = todayKey();
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [filterId, setFilterId] = useState("all");
  const [patients, setPatients] = useState<SchedulePatient[]>([]);
  const [scheduleDays, setScheduleDays] = useState<ScheduleDayCell[]>([]);
  const [accepting, setAccepting] = useState(true);
  const [timeOff, setTimeOff] = useState<TimeOffEntry[]>([]);
  const [weeklyVisitRows, setWeeklyVisitRows] = useState<WeeklyVisitRow[]>(
    weeklyVisitRowsFallback,
  );
  const [bookingPreferences, setBookingPreferences] =
    useState<BookingPreferences>(bookingPreferencesFallback);
  const [addOpen, setAddOpen] = useState(false);
  const [editWeeklyOpen, setEditWeeklyOpen] = useState(false);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const monthQuery = `${monthCursor.getFullYear()}-${String(monthCursor.getMonth() + 1).padStart(2, "0")}`;

  const refreshSchedule = useCallback(async () => {
    setScheduleLoading(true);
    setScheduleError(null);
    try {
      const [availability, timeOffRes, contexts, schedule] = await Promise.all([
        getCaregiverAvailability(),
        listCaregiverTimeOff(),
        getCaregiverScheduleContexts(),
        getCaregiverSchedule({
          month: monthQuery,
          context: filterId === "all" ? "all" : filterId,
        }),
      ]);
      const block = availability.availability;
      setAccepting(Boolean(block?.acceptingNewRequests ?? true));
      const weeklyFromSchedule = mapScheduleWeeklyVisits(schedule.weeklyVisits);
      const scheduleHasSlots = Boolean(
        weeklyFromSchedule?.some((row) => row.slots.length > 0),
      );
      setWeeklyVisitRows(
        scheduleHasSlots && weeklyFromSchedule
          ? weeklyFromSchedule
          : mapWeeklyVisits(block?.weeklyVisits),
      );
      setBookingPreferences(
        mapBookingPreferences(
          (schedule.bookingPreferences as Record<string, unknown> | undefined) ??
            (block?.bookingPreferences as Record<string, unknown> | undefined),
        ),
      );
      const mappedTimeOff = mapScheduleTimeOff(
        schedule.timeOff?.length ? schedule.timeOff : timeOffRes.timeOff,
      );
      if (mappedTimeOff.length) {
        setTimeOff(mappedTimeOff);
      } else {
        const mapped = (timeOffRes.timeOff ?? []).map((entry, index) => ({
          id: str(pick(entry, "id"), `toff-${index}`),
          reason: str(pick(entry, "reason"), "Time off"),
          startDate: str(pick(entry, "startsOn", "startDate"), ""),
          endDate: str(pick(entry, "endsOn", "endDate"), ""),
        }));
        setTimeOff(mapped.filter((entry) => entry.startDate && entry.endDate));
      }
      const mappedPatients = mapScheduleContexts(contexts);
      setPatients(mappedPatients);
      if (
        filterId !== "all" &&
        !mappedPatients.some((patient) => patient.id === filterId)
      ) {
        setFilterId("all");
      }
      setScheduleDays(
        mapScheduleDays(schedule, filterId === "all" ? "all" : filterId),
      );
    } catch (err) {
      setScheduleError(
        err instanceof Error ? err.message : "Failed to load schedule",
      );
    } finally {
      setScheduleLoading(false);
    }
  }, [filterId, monthQuery]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await refreshSchedule();
      } finally {
        if (cancelled) return;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshSchedule]);

  const calendarBookings = useMemo(
    () => bookingsFromScheduleDays(scheduleDays),
    [scheduleDays],
  );
  const dayMap = useMemo(() => {
    const map = new Map<string, ScheduleDayCell>();
    for (const day of scheduleDays) map.set(day.date, day);
    return map;
  }, [scheduleDays]);

  const monthLabel = monthCursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const cells = useMemo(
    () => buildMonthCells(monthCursor.getFullYear(), monthCursor.getMonth()),
    [monthCursor],
  );

  const visibleBookings = useMemo(
    () =>
      filterId === "all"
        ? calendarBookings
        : calendarBookings.filter(
            (booking) => booking.patientId === filterId,
          ),
    [filterId, calendarBookings],
  );

  const primaryLiveIn =
    visibleBookings.find((booking) => booking.arrangement === "Live-in") ??
    visibleBookings[0] ??
    null;

  const weeklyPaused = Boolean(primaryLiveIn);

  return (
    <CaregiverShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <CaregiverTopbar
          title="Schedule & Availability"
          subtitle="Careseekers see your availability. Live-in bookings block dates."
          showSearch={false}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <ScheduleFilter
            selectedId={filterId}
            patients={patients}
            onChange={setFilterId}
          />
          <AcceptingToggle
            checked={accepting}
            onChange={(next) => {
              setAccepting(next);
              void (async () => {
                try {
                  await setCaregiverAcceptingRequests({
                    acceptingNewRequests: next,
                  });
                } catch (err) {
                  setAccepting(!next);
                  appToast.error(
                    err instanceof Error
                      ? err.message
                      : "Could not update availability",
                  );
                }
              })();
            }}
          />
        </div>

        {scheduleError ? (
          <div
            role="alert"
            className="rounded-2xl border border-danger/20 bg-[#FEECEC] px-4 py-3 text-sm text-danger"
          >
            {scheduleError}
          </div>
        ) : null}
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20.5rem]">
          <section className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-navy">{monthLabel}</h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setMonthCursor(
                      (current) =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth() - 1,
                          1,
                        ),
                    )
                  }
                  className="inline-flex size-9 items-center justify-center rounded-full text-navy/55 hover:bg-surface-soft hover:text-navy"
                >
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setMonthCursor(
                      (current) =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth() + 1,
                          1,
                        ),
                    )
                  }
                  className="inline-flex size-9 items-center justify-center rounded-full text-navy/55 hover:bg-surface-soft hover:text-navy"
                >
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="px-1 pb-1 text-center text-[0.6875rem] font-semibold uppercase tracking-wide text-navy/40"
                >
                  {day}
                </div>
              ))}

              {cells.map((date, index) => {
                if (!date) {
                  return <div key={`empty-${index}`} className="min-h-20" />;
                }

                const dateKey = formatScheduleDateKey(date);
                if (scheduleLoading) {
                  return (
                    <Skeleton
                      key={dateKey}
                      className="min-h-20 rounded-xl sm:min-h-[5.5rem]"
                    />
                  );
                }
                const isToday = dateKey === today;
                const day = dayMap.get(dateKey);
                const covering =
                  day?.covering ??
                  dayBookings(dateKey, filterId, calendarBookings);
                const startBooking =
                  day?.startBooking ??
                  startChipForDay(dateKey, filterId, calendarBookings);
                const isFree = day ? day.free : covering.length === 0;
                const startPatient = startBooking
                  ? patientFor(startBooking.patientId, patients) ?? {
                      id: startBooking.patientId,
                      firstName: startBooking.arrangement,
                      fullName: startBooking.arrangement,
                      relation: "",
                      avatarUrl: "",
                      accent: "pink" as const,
                    }
                  : null;
                const blocked = covering.length > 0 && !startBooking;
                const timeOffHit =
                  Boolean(day?.timeOff) ||
                  timeOff.some(
                    (entry) =>
                      entry.startDate <= dateKey && dateKey <= entry.endDate,
                  );

                return (
                  <div
                    key={dateKey}
                    className={cn(
                      "flex min-h-20 flex-col rounded-xl border px-1.5 py-1.5 sm:min-h-[5.5rem] sm:px-2 sm:py-2",
                      isToday
                        ? "border-brand-blue bg-white"
                        : startBooking && startPatient
                          ? cn(
                              "border-transparent",
                              accentStyles[startPatient.accent].cell,
                            )
                          : blocked
                            ? "border-transparent bg-[#EAF2FF]"
                            : timeOffHit
                              ? "border-transparent bg-[#F3F4F6]"
                              : "border-[#E8EEF5] bg-white",
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          isToday ? "text-brand-blue" : "text-navy",
                        )}
                      >
                        {date.getDate()}
                      </span>
                      {isFree ? (
                        <span className="size-1.5 rounded-full bg-emerald" />
                      ) : null}
                    </div>

                    {isToday ? (
                      <p className="mt-1 text-[0.625rem] font-semibold text-brand-blue">
                        Today
                      </p>
                    ) : null}

                    {isFree ? (
                      <p className="mt-auto text-[0.625rem] font-semibold text-emerald">
                        Free
                      </p>
                    ) : null}

                    {startBooking && startPatient ? (
                      <p
                        className={cn(
                          "mt-auto line-clamp-2 rounded-md px-1 py-0.5 text-[0.625rem] font-semibold leading-tight",
                          accentStyles[startPatient.accent].chip,
                        )}
                      >
                        {startPatient.firstName}, {startBooking.arrangement} ·{" "}
                        {startBooking.startTimeLabel}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E8EEF5] pt-4 text-xs text-navy/55">
              {primaryLiveIn ? (
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-sm bg-[#EAF2FF] ring-1 ring-[#D7E0EA]" />
                  Booked (live-in {primaryLiveIn.reference},{" "}
                  {formatScheduleRangeLabel(
                    primaryLiveIn.startDate,
                    primaryLiveIn.endDate,
                  )}
                  )
                </span>
              ) : null}
              <span className="inline-flex items-center gap-2">
                <span className="relative size-3 rounded-sm bg-white ring-1 ring-[#D7E0EA]">
                  <span className="absolute top-0.5 right-0.5 size-1 rounded-full bg-emerald" />
                </span>
                Free for visits
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="size-3 rounded-sm bg-white ring-2 ring-brand-blue" />
                Today
              </span>
            </div>
          </section>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-navy">Weekly visits</h3>
                <button
                  type="button"
                  disabled={weeklyPaused}
                  onClick={() => setEditWeeklyOpen(true)}
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-semibold",
                    weeklyPaused
                      ? "cursor-not-allowed text-navy/35"
                      : "text-brand-blue hover:text-brand-blue-hover",
                  )}
                >
                  <Pencil className="size-3.5" aria-hidden />
                  Edit
                </button>
              </div>

              {weeklyPaused && primaryLiveIn ? (
                <div className="mt-3 rounded-xl bg-[#FFF7ED] px-3 py-2.5 text-xs leading-relaxed text-[#9A3412]">
                  Paused during your live-in booking (
                  {formatScheduleRangeLabel(
                    primaryLiveIn.startDate,
                    primaryLiveIn.endDate,
                  )}
                  ).
                </div>
              ) : null}

              <ul className="mt-3 space-y-2" aria-busy={scheduleLoading}>
                {scheduleLoading
                  ? WEEKDAYS.map((day) => (
                      <li key={day} className="flex items-center justify-between gap-3">
                        <Skeleton className="h-4 w-10" />
                        <Skeleton className="h-4 w-32" />
                      </li>
                    ))
                  : null}
                {!scheduleLoading && weeklyVisitRows.map((row) => (
                  <li
                    key={row.day}
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    <span className="w-10 shrink-0 font-semibold text-navy">
                      {row.day}
                    </span>
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-right text-navy/60",
                        row.slots.length === 0 && "text-navy/35",
                      )}
                    >
                      {row.slots.length === 0
                        ? "Off"
                        : row.slots.join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm sm:p-5">
              <h3 className="text-sm font-bold text-navy">Booking preferences</h3>
              {scheduleLoading ? (
                <div className="mt-3 space-y-4" aria-busy="true">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="space-y-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-4 w-40 max-w-full" />
                    </div>
                  ))}
                </div>
              ) : (
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy/40">
                    Areas
                  </dt>
                  <dd className="mt-1 text-navy/70">
                    {bookingPreferences.areas.join(", ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy/40">
                    Travel
                  </dt>
                  <dd className="mt-1 text-navy/70">{bookingPreferences.travel}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy/40">
                    Live-in
                  </dt>
                  <dd className="mt-1 text-navy/70">{bookingPreferences.liveIn}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy/40">
                    Arrangements
                  </dt>
                  <dd className="mt-1 text-navy/70">
                    {bookingPreferences.arrangements.join(", ")}
                  </dd>
                </div>
              </dl>
              )}
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-navy">Time off</h3>
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:text-brand-blue-hover"
                >
                  <Plus className="size-3.5" aria-hidden />
                  Add
                </button>
              </div>

              <ul className="mt-3 space-y-2.5">
                {scheduleLoading ? (
                  Array.from({ length: 2 }).map((_, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFC] px-3 py-2.5"
                      aria-busy="true"
                    >
                      <Skeleton className="size-4 shrink-0 rounded" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-3.5 w-28" />
                        <Skeleton className="h-3 w-36" />
                      </div>
                    </li>
                  ))
                ) : timeOff.length === 0 ? (
                  <li className="text-sm text-navy/45">No time off scheduled.</li>
                ) : (
                  timeOff.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFC] px-3 py-2.5"
                    >
                      <CalendarDays
                        className="mt-0.5 size-4 shrink-0 text-brand-blue"
                        aria-hidden
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy">
                          {entry.reason}
                        </p>
                        <p className="text-xs text-navy/50">
                          {formatScheduleRangeLabel(
                            entry.startDate,
                            entry.endDate,
                          )}
                        </p>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </section>
          </aside>
        </div>
      </div>

      <EditWeeklyVisitsModal
        key={editWeeklyOpen ? "weekly-open" : "weekly-closed"}
        open={editWeeklyOpen}
        weeklyPaused={weeklyPaused}
        initialRows={weeklyVisitRows}
        onClose={() => setEditWeeklyOpen(false)}
        onSave={(bands) => {
          void (async () => {
            try {
              await replaceCaregiverAvailability({ bands });
              await refreshSchedule();
              setEditWeeklyOpen(false);
              appToast.success("Weekly visit availability updated");
            } catch (err) {
              appToast.error(
                err instanceof Error
                  ? err.message
                  : "Could not update weekly visits",
              );
            }
          })();
        }}
      />

      <AddTimeOffModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        bookings={calendarBookings}
        onAdd={({ reason, startDate, endDate }) => {
          void (async () => {
            try {
              const result = await createCaregiverTimeOff({
                startsOn: startDate,
                endsOn: endDate,
                reason,
              });
              const entry = result.timeOff;
              const mapped: TimeOffEntry = {
                id: entry?.id ?? `time-off-${Date.now()}`,
                reason: entry?.reason ?? reason,
                startDate: entry?.startsOn ?? startDate,
                endDate: entry?.endsOn ?? endDate,
              };
              setTimeOff((current) => [mapped, ...current]);
              setAddOpen(false);
              appToast.success(
                `Time off added · careseekers can’t book you ${formatScheduleRangeLabel(startDate, endDate)}`,
              );
            } catch (err) {
              appToast.error(
                err instanceof Error ? err.message : "Could not add time off",
              );
            }
          })();
        }}
      />
    </CaregiverShell>
  );
}
