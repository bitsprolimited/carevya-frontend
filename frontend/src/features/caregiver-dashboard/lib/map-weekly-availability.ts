import type {
  AvailabilityBandDto,
  TimeBand,
  Weekday,
} from "@/features/caregiver-dashboard/services/caregiver-availability-service";
import type {
  ScheduleDayPart,
  ScheduleWeekday,
  WeeklyVisitRow,
} from "@/features/caregiver-dashboard/types/schedule";

const WEEKDAY_SHORT_TO_FULL: Record<ScheduleWeekday, Weekday> = {
  Mon: "monday",
  Tue: "tuesday",
  Wed: "wednesday",
  Thu: "thursday",
  Fri: "friday",
  Sat: "saturday",
  Sun: "sunday",
};

const FULL_TO_SHORT: Record<Weekday, ScheduleWeekday> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const DAY_PART_TO_BAND: Record<ScheduleDayPart, TimeBand> = {
  Morning: "morning",
  Afternoon: "afternoon",
  Evening: "evening",
  Night: "night",
};

const BAND_TO_DAY_PART: Record<TimeBand, ScheduleDayPart> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
};

const BAND_ORDER: TimeBand[] = ["morning", "afternoon", "evening", "night"];

const WEEKDAY_ORDER: ScheduleWeekday[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

export function weeklyRowsToBands(rows: WeeklyVisitRow[]): AvailabilityBandDto[] {
  const bands: AvailabilityBandDto[] = [];
  for (const row of rows) {
    const weekday = WEEKDAY_SHORT_TO_FULL[row.day];
    if (!weekday) continue;
    for (const slot of row.slots) {
      const timeBand = DAY_PART_TO_BAND[slot];
      if (!timeBand) continue;
      bands.push({ weekday, timeBand });
    }
  }
  return bands;
}

export function bandsToWeeklyRows(
  bands: AvailabilityBandDto[],
): WeeklyVisitRow[] {
  const byDay = new Map<ScheduleWeekday, Set<TimeBand>>();
  for (const day of WEEKDAY_ORDER) {
    byDay.set(day, new Set());
  }
  for (const band of bands) {
    const short = FULL_TO_SHORT[band.weekday];
    if (!short) continue;
    byDay.get(short)?.add(band.timeBand);
  }
  return WEEKDAY_ORDER.map((day) => {
    const enabled = byDay.get(day) ?? new Set<TimeBand>();
    const slots = BAND_ORDER.filter((band) => enabled.has(band)).map(
      (band) => BAND_TO_DAY_PART[band],
    );
    return { day, slots };
  });
}

export { BAND_ORDER, BAND_TO_DAY_PART, DAY_PART_TO_BAND };