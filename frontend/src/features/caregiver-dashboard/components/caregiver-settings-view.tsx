"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Toggle } from "@/components/ui/toggle";
import { DeleteCaregiverAccountModal } from "@/features/caregiver-dashboard/components/delete-caregiver-account-modal";
import { CaregiverShell } from "@/features/caregiver-dashboard/components/caregiver-shell";
import { CaregiverTopbar } from "@/features/caregiver-dashboard/components/caregiver-topbar";
import {
  downloadAccountDataExport,
  isAccountExportReady,
  requestAccountDataExport,
  triggerBrowserDownload,
  waitForAccountDataExport,
} from "@/features/account/services/account-service";
import {
  getSettings,
  type ChannelTogglesDto,
  updateNotificationSettings,
  updatePrivacySettings,
} from "@/features/settings/services/settings-service";
import { signOutUser } from "@/features/auth/services/auth-service";
import { isCacheFresh } from "@/lib/page-cache";
import { appToast } from "@/lib/toast";

type Channel = "inApp" | "email" | "sms";

type NotificationRow = {
  id: string;
  label: string;
  channels: Record<Channel, boolean>;
};

const ROW_META: Array<{
  id: string;
  label: string;
  apiKey: keyof Parameters<typeof updateNotificationSettings>[0];
}> = [
  { id: "requests", label: "Request updates", apiKey: "request_updates" },
  { id: "messages", label: "New messages", apiKey: "new_messages" },
  { id: "reminders", label: "Care/Visit reminders", apiKey: "carevya_reminders" },
  { id: "payments", label: "Payments & Receipts", apiKey: "payments_receipts" },
  { id: "tips", label: "Tips & product news", apiKey: "tips_product_news" },
  { id: "missed", label: "Missed Call Alerts", apiKey: "missed_call_alerts" },
];

const DEFAULT_CHANNELS: ChannelTogglesDto = {
  inApp: true,
  email: false,
  sms: false,
  whatsapp: false,
};

let settingsPageCache: {
  at: number;
  rows: NotificationRow[];
  shareAfterRequest: boolean;
} | null = null;

export function CaregiverSettingsView() {
  const router = useRouter();
  const [rows, setRows] = useState<NotificationRow[]>(
    () =>
      settingsPageCache?.rows ??
      ROW_META.map((row) => ({
        id: row.id,
        label: row.label,
        channels: { ...DEFAULT_CHANNELS, inApp: true },
      })),
  );
  const [shareAfterRequest, setShareAfterRequest] = useState(
    () => settingsPageCache?.shareAfterRequest ?? true,
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(() => !settingsPageCache);

  useEffect(() => {
    if (settingsPageCache && isCacheFresh(settingsPageCache.at)) {
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const data = await getSettings();
        if (cancelled) return;
        const notifications = data.notifications ?? {};
        const nextRows = ROW_META.map((row) => ({
          id: row.id,
          label: row.label,
          channels: {
            ...DEFAULT_CHANNELS,
            ...(notifications[row.apiKey as string] as
              | ChannelTogglesDto
              | undefined),
          },
        }));
        const nextShare = Boolean(
          data.privacy?.shareHealthDetailsAfterRequest ?? shareAfterRequest,
        );
        setRows(nextRows);
        setShareAfterRequest(nextShare);
        settingsPageCache = {
          at: Date.now(),
          rows: nextRows,
          shareAfterRequest: nextShare,
        };
      } catch {
        // keep defaults
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function persistNotifications(nextRows: NotificationRow[]) {
    const body: Record<string, ChannelTogglesDto> = {};
    for (const row of nextRows) {
      const meta = ROW_META.find((item) => item.id === row.id);
      if (!meta) continue;
      body[meta.apiKey as string] = {
        ...row.channels,
        whatsapp: row.channels.sms,
      };
    }
    try {
      await updateNotificationSettings(body as never);
    } catch (err) {
      appToast.error(
        err instanceof Error ? err.message : "Could not save notification settings",
      );
    }
  }

  function setChannel(rowId: string, channel: Channel, value: boolean) {
    setRows((current) => {
      const next = current.map((row) =>
        row.id === rowId
          ? { ...row, channels: { ...row.channels, [channel]: value } }
          : row,
      );
      void persistNotifications(next);
      if (settingsPageCache) {
        settingsPageCache = { ...settingsPageCache, at: Date.now(), rows: next };
      }
      return next;
    });
  }

  return (
    <CaregiverShell>
      <div className="flex min-h-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
        <CaregiverTopbar
          title="Settings"
          subtitle="Manage notifications, privacy and your account."
          showSearch={false}
        />

        <section className="mt-6 rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-navy">Notification settings</h2>
          <p className="mt-1 text-sm text-navy/55">
            Choose how CareVYA keeps you updated about requests and messages.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8EEF5] text-[0.6875rem] font-semibold tracking-wide text-navy/45 uppercase">
                  <th className="pb-3 pr-4 font-semibold">Notify me about</th>
                  <th className="px-3 pb-3 text-center font-semibold">In-app</th>
                  <th className="px-3 pb-3 text-center font-semibold">Email</th>
                  <th className="px-3 pb-3 text-center font-semibold">
                    SMS / WhatsApp
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? ROW_META.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-[#E8EEF5] last:border-b-0"
                        aria-busy="true"
                      >
                        <td className="py-3.5 pr-4">
                          <Skeleton className="h-4 w-36" />
                        </td>
                        {(["inApp", "email", "sms"] as const).map((channel) => (
                          <td key={channel} className="px-3 py-3.5">
                            <div className="flex justify-center">
                              <Skeleton className="h-6 w-11 rounded-full" />
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))
                  : null}
                {!loading && rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[#E8EEF5] last:border-b-0"
                  >
                    <td className="py-3.5 pr-4 font-medium text-navy">
                      {row.label}
                    </td>
                    {(["inApp", "email", "sms"] as const).map((channel) => (
                      <td key={channel} className="px-3 py-3.5">
                        <div className="flex justify-center">
                          <Toggle
                            checked={row.channels[channel]}
                            onChange={(next) =>
                              setChannel(row.id, channel, next)
                            }
                            aria-label={`${row.label} ${channel}`}
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-navy">Privacy &amp; data</h2>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-[#E8EEF5] px-4 py-3">
              {loading ? (
                <div className="flex items-center justify-between gap-4" aria-busy="true">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-72 max-w-full" />
                    <Skeleton className="h-3 w-56 max-w-full" />
                  </div>
                  <Skeleton className="h-6 w-11 shrink-0 rounded-full" />
                </div>
              ) : (
              <Toggle
                checked={shareAfterRequest}
                onChange={(next) => {
                  setShareAfterRequest(next);
                  if (settingsPageCache) {
                    settingsPageCache = {
                      ...settingsPageCache,
                      at: Date.now(),
                      shareAfterRequest: next,
                    };
                  }
                  void updatePrivacySettings({
                    shareHealthDetailsAfterRequest: next,
                  }).catch((err) =>
                    appToast.error(
                      err instanceof Error
                        ? err.message
                        : "Could not save privacy settings",
                    ),
                  );
                }}
                label="Share my personal details only after I accept a request"
                description="Careseekers won’t see your private details until you accept their request."
              />
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-[#E8EEF5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy">
                  Download my data
                </p>
                <p className="mt-0.5 text-xs text-navy/55">
                  Get a copy of your account, profiles and requests.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                className="h-9 rounded-full px-4 text-xs"
                onClick={() => {
                  void (async () => {
                    try {
                      const created = await requestAccountDataExport();
                      const requestId =
                        created.request?.id ??
                        (typeof created.export?.id === "string"
                          ? created.export.id
                          : "");
                      if (!requestId) {
                        appToast.success(
                          "Data export requested — we'll email you when it's ready.",
                        );
                        return;
                      }
                      const status = isAccountExportReady(created.request)
                        ? created.request
                        : await waitForAccountDataExport(requestId);
                      if (
                        status?.downloadUrl &&
                        /^https?:\/\//i.test(status.downloadUrl) &&
                        !status.downloadUrl.includes("/account/export/")
                      ) {
                        window.open(
                          status.downloadUrl,
                          "_blank",
                          "noopener,noreferrer",
                        );
                        appToast.success("Your data export is ready.");
                        return;
                      }
                      try {
                        const file = await downloadAccountDataExport(
                          requestId,
                          status?.downloadUrl ?? created.request?.downloadUrl,
                        );
                        triggerBrowserDownload(file.blob, file.filename);
                        appToast.success("Your data export downloaded.");
                      } catch {
                        appToast.success(
                          "Data export requested — we'll email you when it's ready.",
                        );
                      }
                    } catch (err) {
                      appToast.error(
                        err instanceof Error
                          ? err.message
                          : "Could not request data export",
                      );
                    }
                  })();
                }}
              >
                Request download
              </Button>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-[#E8EEF5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy">
                  Terms &amp; Privacy Policy
                </p>
                <p className="mt-0.5 text-xs text-navy/55">
                  Accepted on 10 Oct 2026.
                </p>
              </div>
              <Link
                href="/terms"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
              >
                View
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-[#C8EBD9] bg-[#E9F9F1] p-5">
            <p className="text-sm font-semibold text-navy">
              Need help or want to report a problem?
            </p>
            <Link
              href="/caregiver/help"
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-navy shadow-sm hover:bg-surface-soft"
            >
              Contact support
            </Link>
          </section>

          <section className="rounded-2xl border border-[#F5C2C2] bg-[#FEECEC] p-5">
            <p className="text-sm font-bold text-danger">Delete account</p>
            <p className="mt-1 text-xs leading-relaxed text-navy/65">
              Permanently delete your profile, verification documents and
              messages. Active bookings and available earnings must be cleared
              first.
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDeleteOpen(true)}
              className="mt-4 h-11 w-full rounded-full border-danger/20 text-danger hover:bg-white"
            >
              Delete account
            </Button>
          </section>
        </div>
      </div>

      <DeleteCaregiverAccountModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={async () => {
          appToast.success("Account deleted");
          await signOutUser();
          router.push("/");
          router.refresh();
        }}
      />
    </CaregiverShell>
  );
}
