import { listCaregiverBookings } from "@/features/caregiver-dashboard/services/caregiver-bookings-service";
import {
  getCaregiverEarningsSummary,
  listCaregiverEarnings,
} from "@/features/caregiver-dashboard/services/caregiver-earnings-service";
import { listCaregiverRequests } from "@/features/caregiver-dashboard/services/caregiver-requests-service";
import {
  extractNotificationList,
  loadReadNotificationIds,
  mapCaregiverNotificationItem,
  mapHeldPaymentNotification,
  mapPendingRequestNotification,
  mapUpcomingCareNotification,
  mapWithdrawalReadyNotification,
  sortNotifications,
} from "@/features/caregiver-dashboard/lib/map-caregiver-notifications";
import { mapEarningsSummary } from "@/features/caregiver-dashboard/lib/map-caregiver-earnings";
import type { CaregiverNotification } from "@/features/caregiver-dashboard/types/notifications";
import { ApiError } from "@/lib/api";
import { backendFetch } from "@/lib/backend-api";

const DEDICATED_PATHS = [
  "/notifications",
  "/caregiver/notifications",
] as const;

async function tryDedicatedFeed(
  readIds: Set<string>,
): Promise<CaregiverNotification[] | null> {
  for (const path of DEDICATED_PATHS) {
    try {
      const payload = await backendFetch<unknown>(path, {
        query: { limit: 20 },
      });
      const rows = extractNotificationList(payload);
      if (rows.length === 0) {
        // Endpoint exists but empty — still a valid dedicated feed.
        return [];
      }
      return sortNotifications(
        rows.map((row, index) =>
          mapCaregiverNotificationItem(row, index, readIds),
        ),
      );
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 405)) {
        continue;
      }
      // Auth / server errors: fall through to composed feed.
      break;
    }
  }
  return null;
}

/**
 * Activity feed for the caregiver bell.
 * Prefers a dedicated notifications API when present; otherwise composes
 * from requests, bookings, and earnings (current Nest contract has no feed route).
 */
export async function listCaregiverNotifications(): Promise<{
  notifications: CaregiverNotification[];
  source: "api" | "composed";
}> {
  const readIds = loadReadNotificationIds();
  const dedicated = await tryDedicatedFeed(readIds);
  if (dedicated) {
    return { notifications: dedicated, source: "api" };
  }

  const [requestsRes, bookingsRes, earningsRes, summaryRes] =
    await Promise.all([
      listCaregiverRequests({ tab: "pending", limit: 8 }).catch(() => null),
      listCaregiverBookings({ tab: "in_progress", limit: 8 }).catch(() => null),
      listCaregiverEarnings().catch(() => null),
      getCaregiverEarningsSummary().catch(() => null),
    ]);

  const items: CaregiverNotification[] = [];

  for (const [index, raw] of (requestsRes?.requests ?? []).entries()) {
    items.push(mapPendingRequestNotification(raw, index, readIds));
  }

  const earningRows = earningsRes?.earnings ?? [];
  for (const [index, raw] of earningRows.slice(0, 5).entries()) {
    const paymentNote = mapHeldPaymentNotification(raw, index, readIds);
    if (paymentNote) items.push(paymentNote);
  }

  for (const [index, raw] of (bookingsRes?.bookings ?? []).slice(0, 5).entries()) {
    const reminder = mapUpcomingCareNotification(raw, index, readIds);
    if (reminder) items.push(reminder);
  }

  const summary = mapEarningsSummary(
    (summaryRes?.summary as Record<string, unknown> | undefined) ??
      (earningsRes?.summary as Record<string, unknown> | undefined),
  );
  const withdraw = mapWithdrawalReadyNotification(
    summary.availableToWithdraw || summary.available,
    readIds,
  );
  if (withdraw) items.push(withdraw);

  // If earnings rows were empty but summary still has on-hold, keep a generic payment cue.
  if (
    !items.some((item) => item.type === "payment") &&
    summary.onHold > 0
  ) {
    const key = `payment:on-hold:${Math.round(summary.onHold)}`;
    items.push({
      id: key,
      type: "payment",
      title: "Payment held for recent care",
      body: `${formatHold(summary.onHold)} is held until care is confirmed.`,
      timeLabel: "Recently",
      unread: !readIds.has(key),
      href: "/caregiver/earnings",
    });
  }

  return { notifications: sortNotifications(items).slice(0, 20), source: "composed" };
}

function formatHold(naira: number): string {
  return `₦${Math.round(naira).toLocaleString("en-NG")}`;
}

/** Optional badge count from caregiver dashboard home when available. */
export async function getCaregiverUnreadNotificationCount(): Promise<
  number | null
> {
  try {
    const home = await backendFetch<{
      unreadNotifications?: number;
      stats?: Record<string, unknown>;
    }>("/caregiver/dashboard");
    if (typeof home.unreadNotifications === "number") {
      return home.unreadNotifications;
    }
    const fromStats = home.stats?.unreadNotifications;
    if (typeof fromStats === "number") return fromStats;
    return null;
  } catch {
    return null;
  }
}