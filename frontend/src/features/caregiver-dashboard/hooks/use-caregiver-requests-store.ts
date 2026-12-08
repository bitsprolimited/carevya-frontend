"use client";

import { create } from "zustand";
import type {
  CaregiverCareTypeFilter,
  CaregiverRequest,
  CaregiverRequestStatus,
} from "@/features/caregiver-dashboard/data/mock-requests";
import { declineReasonFromLabel } from "@/features/caregiver-dashboard/lib/decline-reasons";
import {
  mapCaregiverRequestListItem,
  mapRequestCounts,
  mergeCaregiverRequestDetail,
} from "@/features/caregiver-dashboard/lib/map-caregiver-requests";
import { careTypeFilterToApi } from "@/features/caregiver-dashboard/lib/record-helpers";
import type { ListRequestsQueryDto } from "@/features/caregiver-dashboard/services/caregiver-requests-service";
import {
  acceptCaregiverRequest,
  declineCaregiverRequest,
  getCaregiverRequest,
  getCaregiverRequestCounts,
  listCaregiverRequests,
  proposeCaregiverRequestTime,
} from "@/features/caregiver-dashboard/services/caregiver-requests-service";
import { isCacheFresh } from "@/lib/page-cache";

export type CaregiverRequestsCounts = Record<
  "all" | CaregiverRequestStatus,
  number
>;

type LoadRequestsParams = {
  tab?: ListRequestsQueryDto["tab"];
  careType?: "all" | CaregiverCareTypeFilter;
  period?: ListRequestsQueryDto["period"];
};

type CaregiverRequestsState = {
  items: CaregiverRequest[];
  counts: CaregiverRequestsCounts;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  loadedAt: number | null;
  getById: (id: string) => CaregiverRequest | undefined;
  load: (params?: LoadRequestsParams) => Promise<void>;
  refresh: () => Promise<void>;
  lastQuery: LoadRequestsParams;
  loadDetail: (id: string) => Promise<CaregiverRequest | undefined>;
  accept: (id: string) => Promise<{ reference?: string } | undefined>;
  decline: (
    id: string,
    payload: {
      reasonLabel: string;
      details?: string;
      isSafetyConcern?: boolean;
      attachmentUrls?: string[];
    },
  ) => Promise<void>;
  proposeTime: (
    id: string,
    body: Parameters<typeof proposeCaregiverRequestTime>[1],
  ) => Promise<void>;
};

const EMPTY_COUNTS: CaregiverRequestsCounts = {
  all: 0,
  pending: 0,
  accepted: 0,
  declined: 0,
};

export const useCaregiverRequestsStore = create<CaregiverRequestsState>(
  (set, get) => ({
    items: [],
    counts: EMPTY_COUNTS,
    loading: false,
    error: null,
    loaded: false,
    loadedAt: null,
    lastQuery: {},
    getById: (id) => get().items.find((item) => item.id === id),
    load: async (params = {}) => {
      if (get().loading) return;
      if (
        get().loaded &&
        JSON.stringify(get().lastQuery) === JSON.stringify(params) &&
        isCacheFresh(get().loadedAt)
      ) {
        return;
      }
      set({ loading: true, error: null, lastQuery: params });
      try {
        const query: ListRequestsQueryDto = {
          tab: params.tab && params.tab !== "all" ? params.tab : undefined,
          period: params.period,
          page: 1,
          limit: 50,
        };
        if (params.careType && params.careType !== "all") {
          query.careType = careTypeFilterToApi(params.careType);
        }

        const [listResult, countsResult] = await Promise.all([
          listCaregiverRequests(query),
          getCaregiverRequestCounts().catch(() => ({ counts: undefined })),
        ]);

        const items = (listResult.requests ?? []).map((raw, index) =>
          mapCaregiverRequestListItem(raw, index),
        );
        const counts = mapRequestCounts(
          countsResult.counts ?? listResult.counts,
          items,
        );

        set({
          items,
          counts,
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
            err instanceof Error ? err.message : "Failed to load care requests",
          items: [],
          counts: EMPTY_COUNTS,
        });
      }
    },
    refresh: async () => {
      set({ loaded: false, loadedAt: null });
      await get().load(get().lastQuery);
    },
    loadDetail: async (id) => {
      const existing = get().getById(id);
      try {
        const detail = await getCaregiverRequest(id);
        const merged = mergeCaregiverRequestDetail(
          existing ?? mapCaregiverRequestListItem({ id }, 0),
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
    accept: async (id) => {
      const result = await acceptCaregiverRequest(id);
      set((state) => ({
        items: state.items.map((item) =>
          item.id === id ? { ...item, status: "accepted" } : item,
        ),
      }));
      await get().refresh();
      return { reference: result.reference };
    },
    decline: async (id, payload) => {
      await declineCaregiverRequest(id, {
        reason: declineReasonFromLabel(payload.reasonLabel),
        details: payload.details,
        attachmentUrls: payload.attachmentUrls,
        isSafetyConcern: payload.isSafetyConcern,
      });
      set((state) => ({
        items: state.items.map((item) =>
          item.id === id ? { ...item, status: "declined" } : item,
        ),
      }));
      await get().refresh();
    },
    proposeTime: async (id, body) => {
      await proposeCaregiverRequestTime(id, body);
      await get().loadDetail(id);
      await get().refresh();
    },
  }),
);