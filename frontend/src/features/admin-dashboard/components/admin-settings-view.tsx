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
  settingsLastChangedLabel,
  urgentReportResponseOptions,
  withdrawalFeeOptions,
  type AdminSettingsState,
} from "@/features/admin-dashboard/data/settings-mock";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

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
  const [saved, setSaved] = useState<AdminSettingsState>(defaultAdminSettings);
  const [draft, setDraft] = useState<AdminSettingsState>(defaultAdminSettings);
  const [areaDraft, setAreaDraft] = useState("");
  const [addingArea, setAddingArea] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(saved),
    [draft, saved],
  );

  function patch<K extends keyof AdminSettingsState>(
    key: K,
    value: AdminSettingsState[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function discard() {
    setDraft(saved);
    setAddingArea(false);
    setAreaDraft("");
  }

  function save() {
    setSaved(draft);
    setAddingArea(false);
    setAreaDraft("");
    appToast.success("Settings saved");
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
            <p className="mt-2 text-sm text-navy/45">{settingsLastChangedLabel}</p>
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
              onClick={save}
              disabled={!dirty}
              className="rounded-full"
            >
              Save changes
            </Button>
          </div>
        </div>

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
                options={commissionOptions}
                onChange={(value) => patch("commission", value)}
              />
              <SettingSelect
                label="Confirmation window"
                description="Days a careseeker has to confirm care or raise an issue."
                value={draft.confirmationWindow}
                options={confirmationWindowOptions}
                onChange={(value) => patch("confirmationWindow", value)}
              />
              <SettingSelect
                label="Request response window"
                description="Time a caregiver has to accept or decline a request."
                value={draft.requestResponseWindow}
                options={requestResponseWindowOptions}
                onChange={(value) => patch("requestResponseWindow", value)}
              />
              <SettingSelect
                label="Minimum booking notice"
                description="How soon care can start after a request."
                value={draft.minimumBookingNotice}
                options={minimumBookingNoticeOptions}
                onChange={(value) => patch("minimumBookingNotice", value)}
              />
            </SettingsCard>

            <SettingsCard title="Payouts">
              <SettingSelect
                label="Withdrawal fee"
                description="What caregivers pay to withdraw their balance."
                value={draft.withdrawalFee}
                options={withdrawalFeeOptions}
                onChange={(value) => patch("withdrawalFee", value)}
              />
              <SettingSelect
                label="Payout time"
                description="When approved withdrawals reach the bank."
                value={draft.payoutTime}
                options={payoutTimeOptions}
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
                options={urgentReportResponseOptions}
                onChange={(value) => patch("urgentReportResponse", value)}
              />
              <SettingSelect
                label="On-call safety lead"
                description="Gets a call for every urgent report."
                value={draft.onCallSafetyLead}
                options={onCallSafetyLeadOptions}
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
      </div>
    </AdminShell>
  );
}
