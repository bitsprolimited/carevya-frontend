"use client";

import { create } from "zustand";
import {
  getCaregiverApplicationStatus,
  type CaregiverApplicationStatus,
} from "@/features/caregiver-onboarding/services/caregiver-onboarding-service";
import { ApiError } from "@/lib/api";
import { isCacheFresh } from "@/lib/page-cache";

type CaregiverAccessState = {
  userId: string | null;
  status: "idle" | "loading" | "ready";
  application: CaregiverApplicationStatus | null;
  /** Only approved caregivers have a profile; other dashboard APIs 404 until then. */
  approved: boolean;
  loadedAt: number | null;
  load: (userId: string, opts?: { force?: boolean }) => Promise<void>;
  reset: () => void;
};

const initial = {
  userId: null,
  status: "idle" as const,
  application: null,
  approved: false,
  loadedAt: null,
};

export const useCaregiverAccessStore = create<CaregiverAccessState>(
  (set, get) => ({
    ...initial,
    reset: () => set(initial),
    load: async (userId, opts) => {
      const state = get();
      if (state.userId === userId) {
        if (state.status === "loading") return;
        if (
          !opts?.force &&
          state.status === "ready" &&
          isCacheFresh(state.loadedAt)
        ) {
          return;
        }
      }
      set({
        userId,
        status: "loading",
        ...(state.userId === userId ? {} : { application: null, approved: false }),
      });
      try {
        const application = await getCaregiverApplicationStatus();
        if (get().userId !== userId) return;
        set({
          status: "ready",
          application,
          approved: application.status === "approved",
          loadedAt: Date.now(),
        });
      } catch (err) {
        if (get().userId !== userId) return;
        const noApplication = err instanceof ApiError && err.status === 404;
        set({
          status: "ready",
          application: noApplication ? { status: "draft" } : null,
          // Fail open on transient errors so approved caregivers aren't locked out.
          approved: !noApplication,
          loadedAt: Date.now(),
        });
      }
    },
  }),
);
