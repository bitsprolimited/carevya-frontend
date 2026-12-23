"use client";

import { create } from "zustand";
import {
  mapApiBooking,
  mergeBookingDetail,
} from "@/features/bookings/lib/map-booking-api";
import {
  acceptBookingTime,
  agreeBookingPrice,
  cancelBooking,
  completeBooking,
  confirmBooking as confirmBookingApi,
  getBooking,
  listBookings,
  type CancelBookingDto,
  type CancelBookingReason,
  type ListBookingsQueryDto,
} from "@/features/bookings/services/bookings-service";
import {
  confirmedTimeline,
  type Booking,
} from "@/features/dashboard/types/bookings";
import { isCacheFresh } from "@/lib/page-cache";

type BookingsState = {
  bookings: Booking[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  loadedAt: number | null;
  lastQueryKey: string | null;
  counts: Record<string, number>;
  load: (query?: ListBookingsQueryDto) => Promise<void>;
  refresh: () => Promise<void>;
  ensureBooking: (id: string) => Promise<Booking | undefined>;
  /** Refetch one booking from the detail endpoint (proposals, permissions, progress). */
  refreshBooking: (id: string) => Promise<void>;
  getById: (id: string) => Booking | undefined;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  upsertBooking: (booking: Booking) => void;
  removeBooking: (id: string) => void;
  confirmBooking: (id: string) => Promise<Booking | undefined>;
  confirmBookingLocal: (id: string) => Booking | undefined;
  cancelBooking: (
    id: string,
    reason?: CancelBookingReason,
    details?: string,
  ) => Promise<void>;
  completeBooking: (id: string) => Promise<void>;
  acceptBookingTime: (id: string) => Promise<void>;
  agreeBookingPrice: (id: string, agreedPriceKobo: number) => Promise<void>;
};

function mapCounts(raw: Record<string, unknown> | undefined): Record<string, number> {
  if (!raw) return {};
  const next: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw)) {
    const n = typeof value === "number" ? value : Number(value);
    if (Number.isFinite(n)) next[key] = n;
  }
  return next;
}

function applyBookingList(
  bookings: Array<Record<string, unknown>>,
): Booking[] {
  return bookings
    .map((item) => mapApiBooking(item))
    .filter((item) => Boolean(item.id));
}

export const useBookingsStore = create<BookingsState>((set, get) => ({
  bookings: [],
  loading: false,
  error: null,
  loaded: false,
  loadedAt: null,
  lastQueryKey: null,
  counts: {},
  load: async (query) => {
    const queryKey = JSON.stringify(query ?? {});
    if (get().loading) return;
    if (
      get().loaded &&
      get().lastQueryKey === queryKey &&
      isCacheFresh(get().loadedAt)
    ) {
      return;
    }
    set({ loading: true, error: null, lastQueryKey: queryKey });
    try {
      const result = await listBookings(query);
      const list = result.bookings ?? [];
      set({
        bookings: applyBookingList(list),
        counts: mapCounts(result.counts),
        loaded: true,
        loadedAt: Date.now(),
        loading: false,
      });
    } catch (error) {
      set({
        loading: false,
        error:
          error instanceof Error ? error.message : "Could not load bookings",
      });
    }
  },
  refresh: async () => {
    set({ loaded: false, loadedAt: null });
    await get().load(JSON.parse(get().lastQueryKey || "{}") as ListBookingsQueryDto);
  },
  ensureBooking: async (id) => {
    const existing = get().getById(id);
    if (existing) return existing;
    try {
      const detail = await getBooking(id);
      if (!detail.booking) return undefined;
      const mapped = mapApiBooking(detail.booking, {
        progress: detail.progress,
      });
      const merged = mergeBookingDetail(mapped, detail);
      get().upsertBooking(merged);
      return merged;
    } catch {
      return undefined;
    }
  },
  refreshBooking: async (id) => {
    try {
      const detail = await getBooking(id);
      if (!detail.booking) return;
      const existing = get().getById(id);
      const mapped = mapApiBooking(
        { ...(detail.permissions ? { permissions: detail.permissions } : {}), ...detail.booking },
        { progress: detail.progress },
      );
      get().upsertBooking(
        existing ? { ...existing, ...mapped, timeProposal: mapped.timeProposal } : mapped,
      );
    } catch {
      // Keep the list version if the detail call fails.
    }
  },
  getById: (id) => get().bookings.find((item) => item.id === id),
  updateBooking: (id, patch) =>
    set((state) => ({
      bookings: state.bookings.map((item) =>
        item.id === id
          ? {
              ...item,
              ...(patch.status && !("statusLabel" in patch)
                ? { statusLabel: undefined }
                : {}),
              ...patch,
            }
          : item,
      ),
    })),
  upsertBooking: (booking) =>
    set((state) => {
      const index = state.bookings.findIndex((item) => item.id === booking.id);
      if (index === -1) {
        return { bookings: [booking, ...state.bookings] };
      }
      const bookings = [...state.bookings];
      bookings[index] = booking;
      return { bookings };
    }),
  removeBooking: (id) =>
    set((state) => ({
      bookings: state.bookings.filter((item) => item.id !== id),
    })),
  confirmBookingLocal: (id) => {
    const booking = get().getById(id);
    if (!booking) return undefined;
    const next: Booking = {
      ...booking,
      status: "confirmed",
      statusLabel: undefined,
      timeProposal: undefined,
      paymentNote: "Paid through CareVYA and held until care is completed.",
      timeline: confirmedTimeline(booking),
    };
    set((state) => ({
      bookings: state.bookings.map((item) => (item.id === id ? next : item)),
    }));
    return next;
  },
  confirmBooking: async (id) => {
    try {
      const result = await confirmBookingApi(id, { paymentAcknowledged: true });
      const raw = result.booking;
      if (raw) {
        const mapped = mapApiBooking(raw);
        const next: Booking = {
          ...mapped,
          status: "confirmed",
          timeProposal: undefined,
          paymentNote: "Paid through CareVYA and held until care is completed.",
          timeline: confirmedTimeline(mapped),
        };
        get().upsertBooking(next);
        return next;
      }
      return get().confirmBookingLocal(id);
    } catch {
      throw new Error("Could not confirm booking");
    }
  },
  cancelBooking: async (id, reason = "other", details) => {
    const body: CancelBookingDto = { reason, ...(details ? { details } : {}) };
    try {
      await cancelBooking(id, body);
      get().removeBooking(id);
    } catch {
      throw new Error("Could not cancel booking");
    }
  },
  completeBooking: async (id) => {
    try {
      const result = await completeBooking(id);
      if (result.booking) {
        get().upsertBooking(mapApiBooking(result.booking));
      }
    } catch {
      throw new Error("Could not complete booking");
    }
  },
  acceptBookingTime: async (id) => {
    try {
      const result = await acceptBookingTime(id);
      if (result.booking) {
        const mapped = mapApiBooking(result.booking);
        get().upsertBooking(mapped);
        return;
      }
      const booking = get().getById(id);
      if (!booking?.timeProposal) return;
      const suggested = booking.timeProposal.suggestedRange;
      get().updateBooking(id, {
        status: "accepted",
        dateTimeLabel: suggested.includes("–")
          ? `${suggested.split("–")[0]?.trim()} · 10:00 AM`
          : suggested,
        timeProposal: undefined,
      });
    } catch {
      throw new Error("Could not accept proposed time");
    }
  },
  agreeBookingPrice: async (id, agreedPriceKobo) => {
    try {
      const result = await agreeBookingPrice(id, { agreedPrice: agreedPriceKobo });
      if (result.booking) {
        get().upsertBooking(mapApiBooking(result.booking));
      }
    } catch {
      throw new Error("Could not save agreed price");
    }
  },
}));