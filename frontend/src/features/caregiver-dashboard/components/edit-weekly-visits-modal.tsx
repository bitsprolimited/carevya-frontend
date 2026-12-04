"use client";

import { CalendarClock, Check, X } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  BAND_ORDER,
  BAND_TO_DAY_PART,
  DAY_PART_TO_BAND,
  weeklyRowsToBands,
} from "@/features/caregiver-dashboard/lib/map-weekly-availability";
import type { AvailabilityBandDto, TimeBand } from "@/features/caregiver-dashboard/services/caregiver-availability-service";
import type {
  ScheduleDayPart,
  ScheduleWeekday,
  WeeklyVisitRow,
} from "@/features/caregiver-dashboard/types/schedule";
import { cn } from "@/lib/utils";

const WEEKDAY_ORDER: ScheduleWeekday[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

function cloneRows(rows: WeeklyVisitRow[]): WeeklyVisitRow[] {
  return rows.map((row) => ({ day: row.day, slots: [...row.slots] }));
}

function rowHasBand(row: WeeklyVisitRow, band: TimeBand): boolean {
  const part = BAND_TO_DAY_PART[band];
  return row.slots.includes(part);
}

function toggleBand(
  rows: WeeklyVisitRow[],
  day: ScheduleWeekday,
  band: TimeBand,
): WeeklyVisitRow[] {
  const part: ScheduleDayPart = BAND_TO_DAY_PART[band];
  return rows.map((row) => {
    if (row.day !== day) return row;
    const has = row.slots.includes(part);
    const nextSlots = has
      ? row.slots.filter((slot) => slot !== part)
      : [...row.slots, part].sort(
          (a, b) =>
            BAND_ORDER.indexOf(DAY_PART_TO_BAND[a]) -
            BAND_ORDER.indexOf(DAY_PART_TO_BAND[b]),
        );
    return { ...row, slots: nextSlots };
  });
}

export function EditWeeklyVisitsModal({
  open,
  onClose,
  initialRows,
  weeklyPaused = false,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  initialRows: WeeklyVisitRow[];
  weeklyPaused?: boolean;
  onSave: (bands: AvailabilityBandDto[]) => void;
}) {
  const titleId = useId();
  const [rows, setRows] = useState<WeeklyVisitRow[]>(() =>
    cloneRows(initialRows),
  );

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-lg"
    >
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2FF] text-brand-blue">
              <CalendarClock className="size-6" aria-hidden />
            </div>
            <div>
              <h2
                id={titleId}
                className="text-xl font-bold tracking-tight text-navy"
              >
                Weekly visits
              </h2>
              <p className="mt-1 text-sm text-navy/55">
                Choose which parts of the day you&apos;re open for visits each
                weekday.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-full text-navy/45 hover:bg-surface-soft"
          >
            <X className="size-5" />
          </button>
        </div>

        {weeklyPaused ? (
          <p className="mt-4 rounded-xl bg-[#FFF7ED] px-3.5 py-2.5 text-xs leading-relaxed text-[#9A3412]">
            You have an active live-in booking. You can still update your usual
            weekly pattern for when that booking ends.
          </p>
        ) : null}

        <ul className="mt-5 space-y-4">
          {WEEKDAY_ORDER.map((day) => {
            const row = rows.find((item) => item.day === day);
            if (!row) return null;
            return (
              <li key={day} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <span className="w-10 shrink-0 text-sm font-bold text-navy">
                  {day}
                </span>
                <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                  {BAND_ORDER.map((band) => {
                    const selected = rowHasBand(row, band);
                    const label = BAND_TO_DAY_PART[band];
                    return (
                      <button
                        key={band}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setRows((current) => toggleBand(current, day, band))
                        }
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                          selected
                            ? "border-brand-blue bg-[#E8F0FE] text-brand-blue"
                            : "border-[#D7E0EA] bg-white text-navy/60 hover:bg-surface-soft",
                        )}
                      >
                        {selected ? (
                          <Check className="size-3" strokeWidth={3} aria-hidden />
                        ) : null}
                        {label}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="h-11 flex-1 rounded-full"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => onSave(weeklyRowsToBands(rows))}
            className="h-11 flex-1 rounded-full"
          >
            Save availability
          </Button>
        </div>
      </div>
    </Modal>
  );
}