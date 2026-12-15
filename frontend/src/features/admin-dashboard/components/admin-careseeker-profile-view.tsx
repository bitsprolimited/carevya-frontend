"use client";

import { LayoutGrid, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AdminDetailError,
  AdminDetailLoading,
} from "@/features/admin-dashboard/components/admin-detail-state";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  CareseekerResetLinkSentModal,
  CareseekerResetPasswordModal,
  SuspendCareseekerModal,
} from "@/features/admin-dashboard/components/careseeker-profile-modals";
import {
  bookingStatusStyles,
  careseekerStatusStyles,
} from "@/features/admin-dashboard/data/careseekers-mock";
import { useAdminAction } from "@/features/admin-dashboard/hooks/use-admin-action";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { mapCareseekerProfile } from "@/features/admin-dashboard/services/admin-detail-mappers";
import {
  getAdminCareseeker,
  getAdminCareseekerBookings,
  getAdminCareseekerRecipients,
  resetAdminCareseekerPassword,
} from "@/features/admin-dashboard/services/admin-users-service";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function StatusPill({
  label,
  className,
  dot,
}: {
  label: string;
  className: string;
  dot?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
        className,
      )}
    >
      {dot ? <span className={cn("size-1.5 rounded-full", dot)} /> : null}
      {label}
    </span>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-t border-[#EEF2F7] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-3">
      <dt className="text-sm text-navy/50">{label}</dt>
      <dd className="text-sm font-medium text-navy">{value}</dd>
    </div>
  );
}

export function AdminCareseekerProfileView({ id }: { id: string }) {
  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [detail, recipients, bookings] = await Promise.all([
      getAdminCareseeker(id),
      getAdminCareseekerRecipients(id).catch(() => null),
      getAdminCareseekerBookings(id).catch(() => null),
    ]);
    return mapCareseekerProfile(detail, { recipients, bookings }, id);
  }, [id]);
  const { run } = useAdminAction(reload);
  const profile = data;
  const [resetOpen, setResetOpen] = useState(false);
  const [resetSentOpen, setResetSentOpen] = useState(false);
  const [signedOutAll, setSignedOutAll] = useState(true);
  const [suspendOpen, setSuspendOpen] = useState(false);

  if (!profile) {
    if (loading) {
      return (
        <AdminDetailLoading
          title="Careseekers"
          subtitle="Loading careseeker…"
        />
      );
    }
    return (
      <AdminDetailError
        title="Careseekers"
        subtitle="We couldn't load this careseeker."
        message={error ?? "Careseeker not found."}
        backHref="/admin/careseekers"
        backLabel="Back to list"
        onRetry={reload}
      />
    );
  }

  const status = careseekerStatusStyles[profile.status];

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4">
          <AdminTopbar
            title="Careseekers"
            subtitle="Families who book care on CareVYA."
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
            <Link href="/admin/careseekers" className="hover:text-navy">
              Careseekers
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-navy">{profile.name}</span>
          </nav>
        </div>

        <section className="rounded-2xl border border-[#E8EEF5] bg-white px-4 py-4 shadow-sm sm:px-5 sm:py-[1.125rem]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6">
            <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
              <span className="relative inline-flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EAF2FF] text-base font-bold text-brand-blue sm:size-[3.75rem]">
                {profile.avatarUrl ? (
                  <Image
                    src={profile.avatarUrl}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="60px"
                  />
                ) : (
                  profile.initials
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-navy sm:text-[1.375rem]">
                    {profile.name}
                  </h2>
                  <StatusPill
                    label={profile.accountType}
                    className="bg-[#EAF2FF] text-brand-blue ring-[#D6E6FF]"
                    dot="bg-brand-blue"
                  />
                  <StatusPill
                    label={profile.statusLabel}
                    className={status.className}
                    dot={status.dot}
                  />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-navy/55">
                  <span className="inline-flex max-w-full items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{profile.area}</span>
                  </span>
                  <span className="max-w-full truncate">{profile.email}</span>
                  <span className="shrink-0 whitespace-nowrap">{profile.phone}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-nowrap md:justify-end">
              <Button
                variant="secondary"
                className="h-10 shrink-0 rounded-full px-4"
              >
                Message
              </Button>
              <Button
                variant="secondary"
                onClick={() => setResetOpen(true)}
                className="h-10 shrink-0 rounded-full px-4"
              >
                Reset password
              </Button>
              <Button
                variant="secondary"
                onClick={() => setSuspendOpen(true)}
                disabled={profile.status === "suspended"}
                className="h-10 shrink-0 rounded-full border-transparent bg-danger/10 px-4 text-danger hover:bg-danger/15"
              >
                Suspend account
              </Button>
            </div>
          </div>
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)]">
          <div className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-navy">Loved ones</h3>
                <span className="text-sm text-navy/45">
                  {profile.lovedOnes.length}{" "}
                  {profile.lovedOnes.length === 1 ? "person" : "people"}
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {profile.lovedOnes.map((person) => (
                  <li
                    key={person.id}
                    className="flex flex-col gap-3 rounded-xl border border-[#EEF2F7] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-xs font-bold text-brand-blue">
                        {person.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-navy">{person.name}</p>
                          {person.profileComplete ? (
                            <StatusPill
                              label="Profile complete"
                              className="bg-emerald-50 text-emerald-700 ring-emerald-200"
                              dot="bg-emerald-500"
                            />
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-sm text-navy/55">
                          {person.detail}
                        </p>
                        <p className="mt-1 text-xs text-navy/45">
                          {person.careNote}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/admin/careseekers/${profile.id}/loved-ones/${person.id}`}
                      className="inline-flex h-9 shrink-0 items-center justify-center rounded-full border border-[#D7E0EA] bg-white px-4 text-sm font-semibold text-navy hover:bg-surface-soft"
                    >
                      View profile
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
              <div className="border-b border-[#E8EEF5] px-5 py-4">
                <h3 className="text-base font-semibold text-navy">Bookings</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Caregiver</th>
                      <th className="px-5 py-3 font-semibold">Care type</th>
                      <th className="px-5 py-3 font-semibold">Date</th>
                      <th className="px-5 py-3 font-semibold">Price</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.bookings.map((booking) => {
                      const bookingStatus = bookingStatusStyles[booking.status];
                      return (
                        <tr
                          key={booking.id}
                          className="border-t border-[#EEF2F7] text-navy/80"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2.5">
                              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                                {booking.caregiverInitials}
                              </span>
                              <div>
                                <p className="font-semibold text-navy">
                                  {booking.caregiverName}
                                </p>
                                <p className="text-xs text-navy/45">
                                  {booking.code}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">{booking.careType}</td>
                          <td className="px-5 py-4">{booking.dateLabel}</td>
                          <td className="px-5 py-4 font-medium text-navy">
                            {booking.priceLabel}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                                bookingStatus.className,
                              )}
                            >
                              {bookingStatus.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-navy">Account</h3>
              <dl className="mt-4">
                <InfoRow
                  label="Phone verified"
                  value={profile.account.phoneVerified}
                />
                <InfoRow
                  label="Last active"
                  value={profile.account.lastActive}
                />
                <InfoRow
                  label="Reports filed"
                  value={profile.account.reportsFiled}
                />
                <InfoRow
                  label="Reviews left"
                  value={profile.account.reviewsLeft}
                />
                {profile.account.passwordReset ? (
                  <InfoRow
                    label="Password reset"
                    value={profile.account.passwordReset}
                  />
                ) : null}
              </dl>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-navy">
                Recent activity
              </h3>
              <ul className="mt-4 space-y-3">
                {profile.recentActivity.map((item) => (
                  <li
                    key={item.id}
                    className="border-t border-[#EEF2F7] pt-3 first:border-t-0 first:pt-0"
                  >
                    <p className="text-sm font-medium text-navy">{item.text}</p>
                    <p className="mt-0.5 text-xs text-navy/45">
                      {item.timeLabel}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <CareseekerResetPasswordModal
        open={resetOpen}
        firstName={profile.firstName}
        email={profile.email}
        phone={profile.phone}
        onClose={() => setResetOpen(false)}
        onSend={async ({ channels, reason, signOutAll }) => {
          const ok = await run(() =>
            resetAdminCareseekerPassword(id, { channels, reason, signOutAll }),
          );
          if (ok) {
            setSignedOutAll(signOutAll);
            setResetOpen(false);
            setResetSentOpen(true);
          }
        }}
      />
      <CareseekerResetLinkSentModal
        open={resetSentOpen}
        email={profile.email}
        signedOut={signedOutAll}
        onClose={() => setResetSentOpen(false)}
      />
      <SuspendCareseekerModal
        open={suspendOpen}
        name={profile.name}
        onClose={() => setSuspendOpen(false)}
        onSuspend={() => {
          // The admin API exposes no careseeker suspend endpoint yet.
          appToast.error(
            "Suspending careseeker accounts isn't available from the admin API yet.",
          );
        }}
      />
    </AdminShell>
  );
}
