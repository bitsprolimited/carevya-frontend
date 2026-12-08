"use client";

import { create } from "zustand";
import type { CaregiverBooking } from "@/features/caregiver-dashboard/data/mock-bookings";
import {
  mapCaregiverBookingListItem,
  mergeCaregiverBookingDetail,
} from "@/features/caregiver-dashboard/lib/map-caregiver-bookings";
import type { CheckInDto } from "@/features/caregiver-dashboard/services/caregiver-bookings-service";
import {
  cancelCaregiverBooking,
  checkInCaregiverBooking,
  completeCaregiverBooking,
  getCaregiverBooking,
  listCaregiverBookings,
} from "@/features/caregiver-dashboard/services/caregiver-bookings-service";
import type { CancelBookingDto } from "@/features/bookings/services/bookings-service";
import { isCacheFresh } from "@/lib/page-cache";

type CaregiverBookingsState = {
  items: CaregiverBooking[];
  activeBookingId: string | null;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  loadedAt: number | null;
  lastTab: "in_progress" | "completed" | "all";
  getById: (id: string) => CaregiverBooking | undefined;
  load: (tab?: "in_progress" | "completed" | "all") => Promise<void>;
  refresh: () => Promise<void>;
  loadDetail: (id: string) => Promise<CaregiverBooking | undefined>;
  checkIn: (id: string, body: CheckInDto) => Promise<void>;
  complete: (id: string) => Promise<void>;
  cancel: (id: string, body: CancelBookingDto) => Promise<void>;
};

export const useCaregiverBookingsStore = create<CaregiverBookingsState>(
  (set, get) => ({
    items: [],
    activeBookingId: null,
    loading: false,
    error: null,
    loaded: false,
    loadedAt: null,
    lastTab: "all",
    getById: (id) => get().items.find((item) => item.id === id),
    load: async (tab = "all") => {
      if (get().loading) return;
      if (
        get().loaded &&
        get().lastTab === tab &&
        isCacheFresh(get().loadedAt)
      ) {
        return;
      }
      set({ loading: true, error: null, lastTab: tab });
      try {
        const requests =
          tab === "all"
            ? [
                listCaregiverBookings({ tab: "in_progress", limit: 50 }),
                listCaregiverBookings({ tab: "completed", limit: 50 }),
              ]
            : [listCaregiverBookings({ tab, limit: 50 })];

        const results = await Promise.all(requests);
        const activeRaw = results[0]?.activeBooking;
        const featuredId =
          activeRaw && typeof activeRaw === "object"
            ? String((activeRaw as Record<string, unknown>).id ?? "")
            : null;

        const rawItems = results.flatMap((result) => result.bookings ?? []);
        const items = rawItems.map((raw, index) =>
          mapCaregiverBookingListItem(
            raw,
            index,
            featuredId || undefined,
          ),
        );

        set({
          items,
          activeBookingId: featuredId,
          loading: false,
          loaded: true,
          loadedAt: Date.now(),
          error: null,
        });
      } catch (err) {
        set({
          loading: false,
          loaded: true,
          loadedAt: Date.now(),
          error:
            err instanceof Error ? err.message : "Failed to load bookings",
          items: [],
          activeBookingId: null,
        });
      }
    },
    refresh: async () => {
      set({ loaded: false, loadedAt: null });
      await get().load(get().lastTab);
    },
    loadDetail: async (id) => {
      const existing = get().getById(id);
      try {
        const detail = await getCaregiverBooking(id);
        const merged = mergeCaregiverBookingDetail(
          existing ?? mapCaregiverBookingListItem({ id }, 0),
          detail,
        );
        set((state) => ({
          items: state.items.some((item) => item.id === id)
            ? state.items.map((item) => (item.id === id ? merged : item))
            : [...state.items, merged],
        }));
        return merged;
      } catch {
        return existing;
      }
    },
    checkIn: async (id, body) => {
      await checkInCaregiverBooking(id, body);
      await get().loadDetail(id);
      await get().refresh();
    },
    complete: async (id) => {
      await completeCaregiverBooking(id);
      await get().loadDetail(id);
      await get().refresh();
    },
    cancel: async (id, body) => {
      await cancelCaregiverBooking(id, body);
      await get().refresh();
    },
  }),
);

export function getCaregiverReportBookingOptionsFromStore(
  items: CaregiverBooking[],
) {
  return items
    .filter((booking) => booking.listStatus === "in_progress")
    .slice(0, 8)
    .map((booking) => ({
      id: booking.id,
      triggerLabel: `${booking.bookedByName} · ${booking.reference}`,
      name: booking.bookedByName,
      careLabel: booking.careLabel.replace(/ care$/i, ""),
      dateLabel: booking.startsLabel.split(" · ")[0] ?? booking.datesLabel,
      reference: booking.reference,
      avatarUrl: booking.patientAvatarUrl,
    }));
}