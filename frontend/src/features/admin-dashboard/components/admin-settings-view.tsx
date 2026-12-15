"use client";

import { Plus, X } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  commissionOptions,
  confirmationWindowOptions,
  defaultAdminSettings,
  minimumBookingNoticeOptions,
  onCallSafetyLeadOptions,
  payoutTimeOptions,
  requestResponseWindowOptions,
  urgentReportResponseOptions,
  withdrawalFeeOptions,
  type AdminSettingsState,
} from "@/features/admin-dashboard/data/settings-mock";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminSettingsFormSkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  asRecord,
  formatDateLabel,
  num,
} from "@/features/admin-dashboard/services/admin-mappers";
import {
  getAdminSettings,
  updateAdminSettings,
} from "@/features/admin-dashboard/services/admin-misc-service";
import type {
  AdminSettingsData,
  AdminSettingsPatch,
} from "@/features/admin-dashboard/services/admin-types";
import { pickText } from "@/features/admin-dashboard/services/admin-view-mappers";
import { ApiError } from "@/lib/api";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function dayLabel(days: number) {
  return `${days} day${days === 1 ? "" : "s"}`;
}

function settingsFromApi(data: AdminSettingsData): AdminSettingsState {
  const source = asRecord(data.settings ?? data);
  const fallback = defaultAdminSettings;
  const text = (key: keyof AdminSettingsState, fallbackValue: string) =>
    pickText(source, [key], fallbackValue);
  const flag = (key: keyof AdminSettingsState, fallbackValue: boolean) =>
    typeof source[key] === "boolean" ? (source[key] as boolean) : fallbackValue;
  const areas = Array.isArray(source.serviceAreas)
    ? source.serviceAreas
        .map((item: unknown) =>
          typeof item === "string"
            ? item
            : pickText(asRecord(item), ["name", "label"]),
        )
        .filter(Boolean)
    : fallback.serviceAreas;
  return {
    commission:
      source.commissionPercent !== undefined && source.commissionPercent !== null
        ? `${num(source.commissionPercent)}%`
        : fallback.commission,
    confirmationWindow:
      source.confirmationWindowDays !== undefined &&
      source.confirmationWindowDays !== null
        ? dayLabel(num(source.confirmationWindowDays))
        : fallback.confirmationWindow,
    requestResponseWindow: text(
      "requestResponseWindow",
      fallback.requestResponseWindow,
    ),
    minimumBookingNotice: text(
      "minimumBookingNotice",
      fallback.minimumBookingNotice,
    ),
    withdrawalFee: text("withdrawalFee", fallback.withdrawalFee),
    payoutTime: text("payoutTime", fallback.payoutTime),
    holdNameMismatches: flag("holdNameMismatches", fallback.holdNameMismatches),
    approveEveryWithdrawal: flag(
      "approveEveryWithdrawal",
      fallback.approveEveryWithdrawal,
    ),
    serviceAreas: areas,
    urgentReportResponse: text(
      "urgentReportResponse",
      fallback.urgentReportResponse,
    ),
    onCallSafetyLead: text("onCallSafetyLead", fallback.onCallSafetyLead),
    emailUrgentReports: flag("emailUrgentReports", fallback.emailUrgentReports),
    emailOverdueVerifications: flag(
      "emailOverdueVerifications",
      fallback.emailOverdueVerifications,
    ),
    emailFlaggedWithdrawals: flag(
      "emailFlaggedWithdrawals",
      fallback.emailFlaggedWithdrawals,
    ),
    emailWeeklySummary: flag("emailWeeklySummary", fallback.emailWeeklySummary),
  };
}

function leadingNumber(value: string): number | undefined {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Only fields the admin API accepts are sent; the rest stay UI-only. */
function patchFromChanges(
  saved: AdminSettingsState,
  draft: AdminSettingsState,
): AdminSettingsPatch {
  const body: AdminSettingsPatch = {};
  if (draft.commission !== saved.commission) {
    const value = leadingNumber(draft.commission);
    if (value !== undefined) body.commissionPercent = value;
  }
  if (draft.confirmationWindow !== saved.confirmationWindow) {
    const value = leadingNumber(draft.confirmationWindow);
    if (value !== undefined) body.confirmationWindowDays = value;
  }
  return body;
}

function withCurrent(options: readonly string[], current: string) {
  return options.includes(current) ? options : [current, ...options];
}

function SettingsCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-navy">{title}</h2>
        {subtitle ? (
          <p className="mt-0.5 text-sm text-navy/45">{subtitle}</p>
        ) : null}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function SettingSelect({
  label,
  description,
  value,
  options,
  onChange,
}: {
  label: string;
  description: string;
  value: string;
  options: readonly string[];
  onChange: (next: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 sm:max-w-[60%]">
        <p className="text-sm font-semibold text-navy">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-navy/55">
          {description}
        </p>
      </div>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full shrink-0 rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue sm:w-36"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function AdminSettingsView() {
  const { data, error, loading, reload } = useAdminQuery(
    () => getAdminSettings(),
    [],
  );
  const [savedOverride, setSavedOverride] = useState<AdminSettingsState | null>(
    null,
  );
  const [edits, setEdits] = useState<Partial<AdminSettingsState>>({});
  const [saving, setSaving] = useState(false);
  const [areaDraft, setAreaDraft] = useState("");
  const [addingArea, setAddingArea] = useState(false);

  const loaded = useMemo(() => (data ? settingsFromApi(data) : null), [data]);
  const saved: AdminSettingsState =
    savedOverride ?? loaded ?? defaultAdminSettings;
  const draft: AdminSettingsState = useMemo(
    () => ({ ...saved, ...edits }),
    [saved, edits],
  );

  const lastChangedLabel = useMemo(() => {
    const source = asRecord(asRecord(data).settings ?? data);
    const when = source.updatedAt ?? source.lastChangedAt;
    if (!when) return "";
    const who = pickText(source, ["updatedByName", "updatedBy", "lastChangedBy"]);
    return `Last changed${who ? ` by ${who}` : ""} on ${formatDateLabel(when)}`;
  }, [data]);

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(saved),
    [draft, saved],
  );

  function patch<K extends keyof AdminSettingsState>(
    key: K,
    value: AdminSettingsState[K],
  ) {
    setEdits((current) => ({ ...current, [key]: value }));
  }

  function discard() {
    setEdits({});
    setAddingArea(false);
    setAreaDraft("");
  }

  async function save() {
    setSaving(true);
    try {
      const body = patchFromChanges(saved, draft);
      if (Object.keys(body).length > 0) {
        await updateAdminSettings(body);
      }
      setSavedOverride(draft);
      setEdits({});
      setAddingArea(false);
      setAreaDraft("");
      appToast.success("Settings saved");
    } catch (err) {
      appToast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Could not save settings.",
      );
    } finally {
      setSaving(false);
    }
  }

  function addArea() {
    const next = areaDraft.trim();
    if (!next) return;
    if (draft.serviceAreas.some((area) => area.toLowerCase() === next.toLowerCase())) {
      setAreaDraft("");
      setAddingArea(false);
      return;
    }
    patch("serviceAreas", [...draft.serviceAreas, next]);
    setAreaDraft("");
    setAddingArea(false);
  }

  function removeArea(area: string) {
    patch(
      "serviceAreas",
      draft.serviceAreas.filter((item) => item !== area),
    );
  }

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <AdminTopbar
              title="Settings"
              subtitle="Rules for how the marketplace works"
            />
            {lastChangedLabel ? (
              <p className="mt-2 text-sm text-navy/45">{lastChangedLabel}</p>
            ) : loading ? (
              <Skeleton className="mt-2 h-4 w-56" />
            ) : null}
            <div className="mt-2">
              <AdminInlineError message={error} onRetry={reload} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={discard}
              disabled={!dirty}
              className="rounded-full"
            >
              Discard
            </Button>
            <Button
              onClick={() => void save()}
              disabled={!dirty || saving || !loaded}
              className="rounded-full"
            >
              Save changes
            </Button>
          </div>
        </div>

        {loading && !loaded ? (
          <AdminSettingsFormSkeleton />
        ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="space-y-4">
            <SettingsCard
              title="Bookings and payments"
              subtitle="Applies to new bookings only"
            >
              <SettingSelect
                label="CareVYA commission"
                description="Kept from the agreed price when care is confirmed."
                value={draft.commission}
                options={withCurrent(commissionOptions, draft.commission)}
                onChange={(value) => patch("commission", value)}
              />
              <SettingSelect
                label="Confirmation window"
                description="Days a careseeker has to confirm care or raise an issue."
                value={draft.confirmationWindow}
                options={withCurrent(confirmationWindowOptions, draft.confirmationWindow)}
                onChange={(value) => patch("confirmationWindow", value)}
              />
              <SettingSelect
                label="Request response window"
                description="Time a caregiver has to accept or decline a request."
                value={draft.requestResponseWindow}
                options={withCurrent(requestResponseWindowOptions, draft.requestResponseWindow)}
                onChange={(value) => patch("requestResponseWindow", value)}
              />
              <SettingSelect
                label="Minimum booking notice"
                description="How soon care can start after a request."
                value={draft.minimumBookingNotice}
                options={withCurrent(minimumBookingNoticeOptions, draft.minimumBookingNotice)}
                onChange={(value) => patch("minimumBookingNotice", value)}
              />
            </SettingsCard>

            <SettingsCard title="Payouts">
              <SettingSelect
                label="Withdrawal fee"
                description="What caregivers pay to withdraw their balance."
                value={draft.withdrawalFee}
                options={withCurrent(withdrawalFeeOptions, draft.withdrawalFee)}
                onChange={(value) => patch("withdrawalFee", value)}
              />
              <SettingSelect
                label="Payout time"
                description="When approved withdrawals reach the bank."
                value={draft.payoutTime}
                options={withCurrent(payoutTimeOptions, draft.payoutTime)}
                onChange={(value) => patch("payoutTime", value)}
              />
              <Toggle
                label="Hold name mismatches"
                description="Hold withdrawals when the bank account name doesn't match the verified ID."
                checked={draft.holdNameMismatches}
                onChange={(value) => patch("holdNameMismatches", value)}
              />
              <Toggle
                label="Approve every withdrawal"
                description="Turn off to pay withdrawals under ₦50,000 automatically."
                checked={draft.approveEveryWithdrawal}
                onChange={(value) => patch("approveEveryWithdrawal", value)}
              />
            </SettingsCard>
          </div>

          <div className="space-y-4">
            <SettingsCard
              title="Service areas"
              subtitle="Where careseekers can book care"
            >
              <div className="flex flex-wrap gap-2">
                {draft.serviceAreas.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] px-3 py-1.5 text-sm font-medium text-brand-blue"
                  >
                    {area}
                    <button
                      type="button"
                      aria-label={`Remove ${area}`}
                      onClick={() => removeArea(area)}
                      className="inline-flex size-4 items-center justify-center rounded-full hover:bg-brand-blue/10"
                    >
                      <X className="size-3" aria-hidden />
                    </button>
                  </span>
                ))}
                {addingArea ? (
                  <form
                    className="inline-flex items-center gap-1"
                    onSubmit={(event) => {
                      event.preventDefault();
                      addArea();
                    }}
                  >
                    <input
                      autoFocus
                      value={areaDraft}
                      onChange={(event) => setAreaDraft(event.target.value)}
                      placeholder="Area name"
                      className="h-9 w-32 rounded-full border border-[#D7E0EA] px-3 text-sm text-navy outline-none focus:border-brand-blue"
                    />
                    <button
                      type="submit"
                      className="h-9 rounded-full bg-brand-blue px-3 text-sm font-semibold text-white"
                    >
                      Add
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingArea(true)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border border-dashed border-brand-blue/40 bg-[#F3F8FF] px-3 py-1.5 text-sm font-medium text-brand-blue hover:bg-[#EAF2FF]",
                    )}
                  >
                    <Plus className="size-3.5" aria-hidden />
                    Add area
                  </button>
                )}
              </div>
            </SettingsCard>

            <SettingsCard title="Safety">
              <SettingSelect
                label="Urgent report response"
                description="Time to call the people involved."
                value={draft.urgentReportResponse}
                options={withCurrent(urgentReportResponseOptions, draft.urgentReportResponse)}
                onChange={(value) => patch("urgentReportResponse", value)}
              />
              <SettingSelect
                label="On-call safety lead"
                description="Gets a call for every urgent report."
                value={draft.onCallSafetyLead}
                options={withCurrent(onCallSafetyLeadOptions, draft.onCallSafetyLead)}
                onChange={(value) => patch("onCallSafetyLead", value)}
              />
            </SettingsCard>

            <SettingsCard title="Email the admin team about">
              <Toggle
                label="Urgent reports"
                description="Straight away"
                checked={draft.emailUrgentReports}
                onChange={(value) => patch("emailUrgentReports", value)}
              />
              <Toggle
                label="Overdue verifications"
                description="Daily at 9:00 AM"
                checked={draft.emailOverdueVerifications}
                onChange={(value) => patch("emailOverdueVerifications", value)}
              />
              <Toggle
                label="Flagged withdrawals"
                description="Straight away"
                checked={draft.emailFlaggedWithdrawals}
                onChange={(value) => patch("emailFlaggedWithdrawals", value)}
              />
              <Toggle
                label="Weekly summary"
                description="Mondays at 8:00 AM"
                checked={draft.emailWeeklySummary}
                onChange={(value) => patch("emailWeeklySummary", value)}
              />
            </SettingsCard>
          </div>
        </div>
        )}
      </div>
    </AdminShell>
  );
}
