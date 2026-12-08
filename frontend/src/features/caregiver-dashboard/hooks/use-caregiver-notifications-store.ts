"use client";

import { create } from "zustand";
import {
  loadReadNotificationIds,
  saveReadNotificationIds,
} from "@/features/caregiver-dashboard/lib/map-caregiver-notifications";
import { listCaregiverNotifications } from "@/features/caregiver-dashboard/services/caregiver-notifications-service";
import type { CaregiverNotification } from "@/features/caregiver-dashboard/types/notifications";
import { isCacheFresh } from "@/lib/page-cache";

type CaregiverNotificationsState = {
  items: CaregiverNotification[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  loadedAt: number | null;
  load: (opts?: { force?: boolean }) => Promise<void>;
  markRead: (id: string) => void;
  markAllRead: () => void;
  unreadCount: () => number;
};

export const useCaregiverNotificationsStore =
  create<CaregiverNotificationsState>((set, get) => ({
    items: [],
    loading: false,
    error: null,
    loaded: false,
    loadedAt: null,
    unreadCount: () => get().items.filter((item) => item.unread).length,
    load: async (opts) => {
      if (get().loading) return;
      if (
        !opts?.force &&
        get().loaded &&
        isCacheFresh(get().loadedAt)
      ) {
        return;
      }
      set({ loading: true, error: null });
      try {
        const result = await listCaregiverNotifications();
        set({
          items: result.notifications,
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
            err instanceof Error
              ? err.message
              : "Could not load notifications",
        });
      }
    },
    markRead: (id) => {
      const readIds = loadReadNotificationIds();
      readIds.add(id);
      saveReadNotificationIds(readIds);
      set((state) => ({
        items: state.items.map((item) =>
          item.id === id ? { ...item, unread: false } : item,
        ),
      }));
    },
    markAllRead: () => {
      const readIds = loadReadNotificationIds();
      for (const item of get().items) readIds.add(item.id);
      saveReadNotificationIds(readIds);
      set((state) => ({
        items: state.items.map((item) => ({ ...item, unread: false })),
      }));
    },
  }));
