"use client";

import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { requestAccountDataExport } from "@/features/account/services/account-service";
import {
  getAppearanceSettings,
  getContactPreferences,
  getSettings,
  updateAppearanceSettings,
  updateContactPreferences,
  updateNotificationSettings,
  updatePrivacySettings,
  type ChannelTogglesDto,
  type ContactPreferenceMethod,
  type UpdateNotificationSettingsDto,
} from "@/features/settings/services/settings-service";
import { signOutUser } from "@/features/auth/services/auth-service";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { AccountSecuritySection } from "@/features/dashboard/components/account-security-section";
import { CareseekerShell } from "@/features/dashboard/components/careseeker-shell";
import { CareseekerTopbar } from "@/features/dashboard/components/careseeker-topbar";
import { DeleteAccountModal } from "@/features/dashboard/components/delete-account-modal";
import { appToast } from "@/lib/toast";

type Channel = "inApp" | "email" | "sms";

type NotificationRow = {
  id: string;
  label: string;
  channels: Record<Channel, boolean>;
};

const ROW_TO_API: Record<string, keyof UpdateNotificationSettingsDto> = {
  booking: "booking_updates",
  messages: "new_messages",
  reminders: "carevya_reminders",
  payments: "payments_receipts",
  tips: "tips_product_news",
  missed: "missed_call_alerts",
};

const INITIAL_ROWS: NotificationRow[] = [
  {
    id: "booking",
    label: "Booking updates",
    channels: { inApp: true, email: true, sms: true },
  },
  {
    id: "messages",
    label: "New messages",
    channels: { inApp: true, email: false, sms: true },
  },
  {
    id: "reminders",
    label: "Care / Visit reminders",
    channels: { inApp: true, email: true, sms: false },
  },
  {
    id: "payments",
    label: "Payments & Receipts",
    channels: { inApp: true, email: true, sms: false },
  },
  {
    id: "tips",
    label: "Tips & product news",
    channels: { inApp: false, email: false, sms: false },
  },
  {
    id: "missed",
    label: "Missed Call Alerts",
    channels: { inApp: false, email: false, sms: false },
  },
];

export function SettingsView() {
  const router = useRouter();
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [shareHealth, setShareHealth] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [contactPrefs, setContactPrefs] = useState({
    email: true,
    phoneCalls: true,
    whatsapp: false,
    sms: false,
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [settings, appearance, contact] = await Promise.all([
          getSettings(),
          getAppearanceSettings(),
          getContactPreferences().catch(() => null),
        ]);
        if (cancelled) return;
        if (settings.notifications) {
          setRows((current) =>
            current.map((row) => {
              const key = ROW_TO_API[row.id];
              const toggles = key
                ? (settings.notifications?.[key] as ChannelTogglesDto | undefined)
                : undefined;
              if (!toggles) return row;
              return {
                ...row,
                channels: {
                  inApp: Boolean(toggles.inApp),
                  email: Boolean(toggles.email),
                  sms: Boolean(toggles.sms || toggles.whatsapp),
                },
              };
            }),
          );
        }
        if (settings.privacy?.shareHealthDetailsAfterRequest !== undefined) {
          setShareHealth(Boolean(settings.privacy.shareHealthDetailsAfterRequest));
        }
        if (appearance.appearance?.darkModeAfter8pm !== undefined) {
          setDarkMode(Boolean(appearance.appearance.darkModeAfter8pm));
        }
        if (contact?.contactPreferences) {
          setContactPrefs({
            email: Boolean(contact.contactPreferences.email),
            phoneCalls: Boolean(contact.contactPreferences.phoneCalls),
            whatsapp: Boolean(contact.contactPreferences.whatsapp),
            sms: Boolean(contact.contactPreferences.sms),
          });
        }
      } catch {
        if (!cancelled) setSettingsError("Could not load settings");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function persistNotifications(nextRows: NotificationRow[]) {
    const payload: UpdateNotificationSettingsDto = {};
    for (const row of nextRows) {
      const key = ROW_TO_API[row.id];
      if (!key) continue;
      payload[key] = {
        inApp: row.channels.inApp,
        email: row.channels.email,
        sms: row.channels.sms,
        whatsapp: row.channels.sms,
      };
    }
    try {
      await updateNotificationSettings(payload);
    } catch {
      appToast.error("Could not save notification settings");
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
      return next;
    });
  }

  async function handleShareHealth(next: boolean) {
    setShareHealth(next);
    try {
      await updatePrivacySettings({
        shareHealthDetailsAfterRequest: next,
      });
    } catch {
      setShareHealth(!next);
      appToast.error("Could not save privacy settings");
    }
  }

  async function handleDarkMode(next: boolean) {
    setDarkMode(next);
    try {
      await updateAppearanceSettings({
        darkModeAfter8pm: next,
        lightModeAfter8pm: !next,
      });
    } catch {
      setDarkMode(!next);
      appToast.error("Could not save appearance");
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      await requestAccountDataExport();
      appToast.success("Download requested — we’ll email you when it’s ready");
    } catch {
      appToast.error("Could not request data export");
    } finally {
      setExporting(false);
    }
  }

  async function handleContactPref(
    key: keyof typeof contactPrefs,
    next: boolean,
  ) {
    const previous = contactPrefs;
    const updated = { ...previous, [key]: next };
    setContactPrefs(updated);
    const preferredMethod: ContactPreferenceMethod | undefined = next
      ? key === "phoneCalls"
        ? "phone_call"
        : key === "email"
          ? "email"
          : key === "whatsapp"
            ? "whatsapp"
            : "sms"
      : undefined;
    try {
      await updateContactPreferences({
        ...updated,
        ...(preferredMethod ? { preferredMethod } : {}),
      });
    } catch {
      setContactPrefs(previous);
      appToast.error("Could not save contact preferences");
    }
  }

  return (
    <CareseekerShell>
      <div className="flex min-h-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
        <CareseekerTopbar
          title="Settings"
          subtitle="Manage notifications, appearance, privacy and your account."
          showSearch={false}
        />

        {settingsError ? (
          <p className="mt-4 rounded-2xl border border-danger/20 bg-[#FEECEC] px-4 py-3 text-sm text-danger">
            {settingsError}
          </p>
        ) : null}

        <section className="mt-6 rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-navy">Notification settings</h2>
          <p className="mt-1 text-sm text-navy/55">
            Choose how CareVYA keeps you updated about bookings and messages.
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
                {rows.map((row) => (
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
          <h2 className="text-base font-bold text-navy">How we reach you</h2>
          <p className="mt-1 text-sm text-navy/55">
            Choose which channels CareVYA can use for account updates.
          </p>
          <div className="mt-4 space-y-3">
            {(
              [
                { key: "email" as const, label: "Email" },
                { key: "phoneCalls" as const, label: "Phone calls" },
                { key: "whatsapp" as const, label: "WhatsApp" },
                { key: "sms" as const, label: "SMS" },
              ] as const
            ).map((channel) => (
              <div
                key={channel.key}
                className="rounded-2xl border border-[#E8EEF5] px-4 py-3"
              >
                <Toggle
                  checked={contactPrefs[channel.key]}
                  onChange={(next) => void handleContactPref(channel.key, next)}
                  label={channel.label}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-navy">Appearance</h2>
          <p className="mt-1 text-sm text-navy/55">
            Choose how CareVYA looks on this device.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8EEF5] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#EAF2FF] text-brand-blue">
                  <Sun className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy">Light mode</p>
                  <p className="text-xs text-navy/50">Default look</p>
                </div>
              </div>
              <Toggle
                checked={!darkMode}
                onChange={(next) => {
                  if (next) setDarkMode(false);
                }}
                aria-label="Light mode"
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8EEF5] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#EEF1F6] text-navy">
                  <Moon className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy">Dark mode</p>
                  <p className="text-xs text-navy/50">Coming soon</p>
                </div>
              </div>
              <Toggle
                checked={darkMode}
                onChange={(next) => void handleDarkMode(next)}
                aria-label="Dark mode"
              />
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-navy">Privacy &amp; data</h2>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-[#E8EEF5] px-4 py-3">
              <Toggle
                checked={shareHealth}
                onChange={(next) => void handleShareHealth(next)}
                label="Share health details only after I send a request"
                description="Caregivers won’t see health notes until you message or book them."
              />
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-[#E8EEF5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy">
                  Download my data
                </p>
                <p className="mt-0.5 text-xs text-navy/55">
                  Get a copy of your account, care profiles and bookings.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                className="h-9 rounded-full px-4 text-xs"
                disabled={exporting}
                onClick={() => void handleExport()}
              >
                {exporting ? "Requesting…" : "Request download"}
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
                className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
              >
                → View
              </Link>
            </div>
          </div>
        </section>

        <AccountSecuritySection />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-[#C8EBD9] bg-[#E9F9F1] p-5">
            <p className="text-sm font-semibold text-navy">
              Need help or want to report a problem?
            </p>
            <Link
              href="/careseeker/help"
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-navy shadow-sm hover:bg-surface-soft"
            >
              Contact support
            </Link>
          </section>

          <section className="rounded-2xl border border-[#F5C2C2] bg-[#FEECEC] p-5">
            <p className="text-sm font-bold text-danger">Delete account</p>
            <p className="mt-1 text-xs leading-relaxed text-navy/65">
              Permanently delete your account, and all care records. Active
              bookings must be completed or cancelled first.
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

      <DeleteAccountModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={async () => {
          await signOutUser();
          router.push("/");
          router.refresh();
        }}
      />

    </CareseekerShell>
  );
}
