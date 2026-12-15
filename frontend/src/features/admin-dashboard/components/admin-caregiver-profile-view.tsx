"use client";

import { FileText, LayoutGrid, Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AdminDetailError,
  AdminDetailLoading,
} from "@/features/admin-dashboard/components/admin-detail-state";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  DeleteCaregiverModal,
  ResetLinkSentModal,
  ResetPasswordModal,
  SuspendCaregiverModal,
} from "@/features/admin-dashboard/components/caregiver-profile-modals";
import {
  caregiverStatusStyles,
  type AdminCaregiverProfile,
} from "@/features/admin-dashboard/data/caregivers-mock";
import { useAdminAction } from "@/features/admin-dashboard/hooks/use-admin-action";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { mapCaregiverProfile } from "@/features/admin-dashboard/services/admin-detail-mappers";
import {
  deleteAdminCaregiver,
  getAdminCaregiver,
  getAdminCaregiverBookings,
  getAdminCaregiverEarnings,
  getAdminCaregiverReviews,
  reinstateAdminCaregiver,
  resetAdminCaregiverPassword,
  suspendAdminCaregiver,
} from "@/features/admin-dashboard/services/admin-users-service";
import { cn } from "@/lib/utils";

type ProfileTab =
  | "overview"
  | "qualifications"
  | "bookings"
  | "reviews";

const TABS: { id: ProfileTab; label: string; crumb: string }[] = [
  { id: "overview", label: "Overview", crumb: "Overview" },
  {
    id: "qualifications",
    label: "Qualifications & checks",
    crumb: "Qualifications & checks",
  },
  {
    id: "bookings",
    label: "Bookings & earnings",
    crumb: "Bookings & earnings",
  },
  { id: "reviews", label: "Reviews", crumb: "Reviews" },
];

function TagBlock({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-medium text-navy">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex rounded-full bg-[#EAF2FF] px-3 py-1 text-xs font-medium text-brand-blue"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-t border-[#EEF2F7] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-navy/50">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-medium text-navy">
        {value}
      </dd>
    </div>
  );
}

function StatusPill({
  label,
  className,
  dot,
}: {
  label: string;
  className: string;
  dot: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

const bookingStatusStyles = {
  held: {
    label: "Held",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
} as const;

const qualStatusStyles = {
  checked: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  reference_checked: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  expired: "bg-red-50 text-red-700 ring-red-200",
} as const;

export function AdminCaregiverProfileView({ id }: { id: string }) {
  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [detail, bookings, reviews, earnings] = await Promise.all([
      getAdminCaregiver(id),
      getAdminCaregiverBookings(id).catch(() => null),
      getAdminCaregiverReviews(id).catch(() => null),
      getAdminCaregiverEarnings(id).catch(() => null),
    ]);
    return mapCaregiverProfile(detail, { bookings, reviews, earnings }, id);
  }, [id]);
  const { run } = useAdminAction(reload);
  const profile = data;
  const [tab, setTab] = useState<ProfileTab>("overview");
  const [resetOpen, setResetOpen] = useState(false);
  const [resetSentOpen, setResetSentOpen] = useState(false);
  const [signedOutAll, setSignedOutAll] = useState(true);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const crumb = useMemo(
    () => TABS.find((item) => item.id === tab)?.crumb ?? "Overview",
    [tab],
  );

  if (!profile) {
    if (loading) {
      return (
        <AdminDetailLoading
          title="Caregiver profile"
          subtitle="Loading profile…"
        />
      );
    }
    return (
      <AdminDetailError
        title="Caregiver profile"
        subtitle="We couldn't load this profile."
        message={error ?? "No caregiver for this id."}
        backHref="/admin/caregivers"
        backLabel="Back to caregivers"
        onRetry={reload}
      />
    );
  }

  const status = caregiverStatusStyles[profile.status];
  const pronoun =
    profile.gender.toLowerCase() === "female" ? "Her" : "His";

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4">
          <AdminTopbar
            title="Caregiver profile"
            subtitle={`${pronoun} profile, bookings, earnings and checks.`}
          />
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-navy/45"
          >
            <Link href="/admin" className="inline-flex hover:text-navy">
              <LayoutGrid className="size-4" aria-hidden />
              <span className="sr-only">Dashboard</span>
            </Link>
            <span aria-hidden>/</span>
            <Link href="/admin/caregivers" className="hover:text-navy">
              Caregivers
            </Link>
            <span aria-hidden>/</span>
            <span className="text-navy/70">{profile.name}</span>
            <span aria-hidden>/</span>
            <span className="font-medium text-navy">{crumb}</span>
          </nav>
        </div>

        <section className="rounded-2xl border border-[#E8EEF5] bg-[#F3F7FD] p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white text-base font-bold text-brand-blue shadow-sm">
                {profile.initials}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-navy">
                    {profile.name}
                  </h2>
                  {profile.idVerified ? (
                    <StatusPill
                      label="ID verified"
                      className="bg-emerald-50 text-emerald-700 ring-emerald-200"
                      dot="bg-emerald-500"
                    />
                  ) : null}
                  <StatusPill
                    label={profile.statusLabel}
                    className={status.className}
                    dot={status.dot}
                  />
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-navy/60">
                  <Star
                    className="size-3.5 fill-amber-400 text-amber-400"
                    aria-hidden
                  />
                  {profile.rating} ({profile.reviewCount} reviews)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" className="rounded-full">
                Message
              </Button>
              <Button
                variant="secondary"
                onClick={() => setResetOpen(true)}
                className="rounded-full"
              >
                Reset password
              </Button>
              {profile.status === "suspended" ? (
                <Button
                  variant="secondary"
                  onClick={() =>
                    void run(
                      () => reinstateAdminCaregiver(id),
                      `${profile.name} reinstated.`,
                    )
                  }
                  className="rounded-full"
                >
                  Reinstate
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setSuspendOpen(true)}
                  disabled={profile.status === "deactivated"}
                  className="rounded-full text-danger hover:bg-danger/5 hover:text-danger"
                >
                  Suspend
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={() => setDeleteOpen(true)}
                className="rounded-full border-danger/30 text-danger hover:bg-danger/5"
              >
                Delete account
              </Button>
            </div>
          </div>
        </section>

        <div className="flex gap-1 overflow-x-auto border-b border-[#E8EEF5]">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative shrink-0 px-3 pb-3 text-sm font-medium transition-colors",
                  active ? "text-brand-blue" : "text-navy/50 hover:text-navy",
                )}
              >
                {item.label}
                {active ? (
                  <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-blue" />
                ) : null}
              </button>
            );
          })}
        </div>

        {tab === "overview" ? <OverviewTab profile={profile} /> : null}
        {tab === "qualifications" ? (
          <QualificationsTab profile={profile} />
        ) : null}
        {tab === "bookings" ? <BookingsTab profile={profile} /> : null}
        {tab === "reviews" ? <ReviewsTab profile={profile} /> : null}
      </div>

      <ResetPasswordModal
        open={resetOpen}
        firstName={profile.firstName}
        email={profile.email}
        phone={profile.phone}
        onClose={() => setResetOpen(false)}
        onSend={async ({ channels, reason, signOutAll }) => {
          const ok = await run(() =>
            resetAdminCaregiverPassword(id, { channels, reason, signOutAll }),
          );
          if (ok) {
            setSignedOutAll(signOutAll);
            setResetOpen(false);
            setResetSentOpen(true);
          }
        }}
      />
      <ResetLinkSentModal
        open={resetSentOpen}
        email={profile.email}
        signedOut={signedOutAll}
        onClose={() => setResetSentOpen(false)}
      />
      <SuspendCaregiverModal
        open={suspendOpen}
        name={profile.name}
        firstName={profile.firstName}
        onClose={() => setSuspendOpen(false)}
        onSuspend={async (payload) => {
          const ok = await run(
            () => suspendAdminCaregiver(id, payload),
            `${profile.name} suspended.`,
          );
          if (ok) setSuspendOpen(false);
        }}
      />
      <DeleteCaregiverModal
        open={deleteOpen}
        firstName={profile.firstName}
        activeBookingCode={profile.activeBookingCode}
        availableBalance={profile.earnings.availableLabel}
        onClose={() => setDeleteOpen(false)}
        onDelete={async () => {
          const ok = await run(
            () => deleteAdminCaregiver(id),
            "Account marked for deletion.",
          );
          if (ok) setDeleteOpen(false);
        }}
      />
    </AdminShell>
  );
}

function OverviewTab({ profile }: { profile: AdminCaregiverProfile }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.85fr)]">
      <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-navy">
          What careseekers see
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-navy/70">{profile.bio}</p>
        <dl className="mt-5">
          <InfoRow label="Caregiving experience" value={profile.experience} />
          <InfoRow label="Care type" value={profile.careType} />
          <InfoRow
            label="Primary care setting"
            value={profile.primaryCareSetting}
          />
          <InfoRow label="Gender" value={profile.gender} />
          <InfoRow label="Longest live-in" value={profile.longestLiveIn} />
          <InfoRow label="Travel distance" value={profile.travelDistance} />
        </dl>
        <div className="mt-5 space-y-5">
          <TagBlock label="Specializations" items={profile.specializations} />
          <TagBlock label="Caregiving skills" items={profile.skills} />
          <TagBlock label="Arrangements" items={profile.arrangements} />
          <TagBlock label="Languages" items={profile.languages} />
          <TagBlock label="Areas" items={profile.areas} />
        </div>
      </section>

      <div className="space-y-4">
        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-navy">Personal details</h3>
          <dl className="mt-4">
            <InfoRow label="Full name" value={profile.fullName} />
            <InfoRow label="Email" value={profile.email} />
            <InfoRow label="Phone number" value={profile.phone} />
            <InfoRow label="Date of birth" value={profile.dateOfBirth} />
            <InfoRow label="Address" value={profile.address} />
            <InfoRow label="State" value={profile.state} />
            <InfoRow label="LGA" value={profile.lga} />
          </dl>
        </section>

        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-navy">Account</h3>
          <dl className="mt-4">
            <InfoRow label="Joined" value={profile.joinedLabel} />
            <InfoRow label="Last active" value={profile.lastActiveLabel} />
            <InfoRow label="Open reports" value={profile.openReports} />
            <InfoRow label="Response rate" value={profile.responseRate} />
            {profile.passwordResetLabel ? (
              <InfoRow
                label="Password reset"
                value={profile.passwordResetLabel}
              />
            ) : null}
          </dl>
        </section>
      </div>

      <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-navy">Rates</h3>
        <dl className="mt-4">
          {profile.rates.map((item) => (
            <InfoRow key={item.label} label={item.label} value={item.value} />
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-navy">Availability</h3>
        <dl className="mt-4">
          {profile.availability.map((item) => (
            <InfoRow key={item.label} label={item.label} value={item.value} />
          ))}
        </dl>
      </section>
    </div>
  );
}

function QualificationsTab({ profile }: { profile: AdminCaregiverProfile }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.9fr)]">
      <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-navy">
            Experience & qualifications
          </h3>
          {profile.expiredQualifications > 0 ? (
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[0.6875rem] font-semibold text-danger">
              {profile.expiredQualifications} expired
            </span>
          ) : null}
        </div>
        <ul className="mt-4 space-y-3">
          {profile.qualifications.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#EEF2F7] px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy">{item.title}</p>
                <p className="mt-0.5 text-xs text-navy/50">{item.detail}</p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                  qualStatusStyles[item.status],
                )}
              >
                {item.statusLabel}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-4">
        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-navy">Verification</h3>
            {profile.verificationIssues > 0 ? (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[0.6875rem] font-semibold text-amber-700">
                {profile.verificationIssues} issue
              </span>
            ) : null}
          </div>
          <ul className="mt-4 space-y-3">
            {profile.checks.map((check) => (
              <li key={check.id} className="rounded-xl border border-[#EEF2F7] px-3.5 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy">
                      {check.label}
                    </p>
                    {check.note ? (
                      <p className="mt-0.5 text-xs text-navy/50">{check.note}</p>
                    ) : null}
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                      check.tone === "danger"
                        ? "bg-red-50 text-red-700 ring-red-200"
                        : check.tone === "warning"
                          ? "bg-amber-50 text-amber-700 ring-amber-200"
                          : "bg-emerald-50 text-emerald-700 ring-emerald-200",
                    )}
                  >
                    {check.statusLabel}
                  </span>
                </div>
                {check.children?.length ? (
                  <ul className="mt-3 space-y-2 border-t border-[#EEF2F7] pt-3">
                    {check.children.map((child) => (
                      <li
                        key={child.name}
                        className="flex items-start justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-medium text-navy">{child.name}</p>
                          <p className="text-navy/45">{child.detail}</p>
                        </div>
                        <span className="text-emerald-600">
                          {child.statusLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-navy">Documents</h3>
          <ul className="mt-4 space-y-3">
            {profile.documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-start gap-3 rounded-xl border border-[#EEF2F7] px-3 py-3"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F3F5F8] text-navy/45">
                  <FileText className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy">
                    {doc.fileName}
                  </p>
                  <p className="mt-0.5 text-xs text-navy/45">
                    {doc.sizeLabel} · {doc.uploadedLabel}
                  </p>
                </div>
                <button
                  type="button"
                  className="shrink-0 text-sm font-medium text-brand-blue hover:underline"
                >
                  View
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function BookingsTab({ profile }: { profile: AdminCaregiverProfile }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.75fr)]">
      <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
        <div className="border-b border-[#E8EEF5] px-5 py-4">
          <h3 className="text-base font-semibold text-navy">Bookings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Booking</th>
                <th className="px-5 py-3 font-semibold">Dates</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {profile.bookings.map((booking) => {
                const status = bookingStatusStyles[booking.status];
                return (
                  <tr
                    key={booking.id}
                    className="border-t border-[#EEF2F7] text-navy/80"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy">
                        {booking.code}, {booking.title}
                      </p>
                      <p className="text-xs text-navy/45">{booking.subtitle}</p>
                    </td>
                    <td className="px-5 py-4">{booking.dates}</td>
                    <td className="px-5 py-4 font-medium text-navy">
                      {booking.priceLabel}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                          status.className,
                        )}
                      >
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-navy">Earnings</h3>
          <Link
            href="/admin/transactions"
            className="text-sm font-medium text-brand-blue hover:underline"
          >
            Payments →
          </Link>
        </div>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <p className="text-navy/50">Total earned</p>
            <p className="mt-1 text-xl font-bold text-navy">
              {profile.earnings.totalEarnedLabel}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-[#EEF2F7] pt-3">
            <span className="text-navy/50">Payment on hold</span>
            <span className="font-semibold text-navy">
              {profile.earnings.onHoldLabel}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-[#EEF2F7] pt-3">
            <span className="text-navy/50">Available to withdraw</span>
            <span className="font-semibold text-navy">
              {profile.earnings.availableLabel}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-[#EEF2F7] pt-3">
            <span className="text-navy/50">Payout account</span>
            <span className="font-semibold text-navy">
              {profile.earnings.payoutAccount}
            </span>
          </div>
        </dl>
      </section>
    </div>
  );
}

function ReviewsTab({ profile }: { profile: AdminCaregiverProfile }) {
  return (
    <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-navy">Recent reviews</h3>
          <p className="mt-1 text-sm text-navy/50">
            {profile.rating} average from {profile.reviewCount} reviews.
          </p>
        </div>
      </div>
      <ul className="mt-5 space-y-4">
        {profile.reviews.map((review) => (
          <li
            key={review.id}
            className="rounded-xl border border-[#EEF2F7] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy">{review.author}</p>
              <p className="text-sm text-navy/45">
                <span className="font-semibold text-navy">{review.rating}</span>{" "}
                · {review.dateLabel}
              </p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              {review.body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
