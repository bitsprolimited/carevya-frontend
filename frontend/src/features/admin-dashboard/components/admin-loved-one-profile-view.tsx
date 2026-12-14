"use client";

import { LayoutGrid, Lock, Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AdminDetailError,
  AdminDetailLoading,
} from "@/features/admin-dashboard/components/admin-detail-state";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import type { AdminLovedOneProfile } from "@/features/admin-dashboard/data/careseekers-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { mapLovedOneProfile } from "@/features/admin-dashboard/services/admin-detail-mappers";
import {
  getAdminCareseeker,
  getAdminCareseekerRecipient,
} from "@/features/admin-dashboard/services/admin-users-service";
import { cn } from "@/lib/utils";

type LovedOneTab =
  | "overview"
  | "health"
  | "care_plan"
  | "care_history"
  | "contacts";

const TABS: { id: LovedOneTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "health", label: "Health" },
  { id: "care_plan", label: "Care plan" },
  { id: "care_history", label: "Care history" },
  { id: "contacts", label: "Contacts & documents" },
];

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-t border-[#EEF2F7] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-navy/50">{label}</dt>
      <dd className="text-sm font-medium text-navy">{value}</dd>
    </div>
  );
}

export function AdminLovedOneProfileView({
  careseekerId,
  lovedOneId,
}: {
  careseekerId: string;
  lovedOneId: string;
}) {
  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [recipient, careseeker] = await Promise.all([
      getAdminCareseekerRecipient(careseekerId, lovedOneId),
      getAdminCareseeker(careseekerId).catch(() => null),
    ]);
    return mapLovedOneProfile(recipient, careseeker, {
      careseekerId,
      lovedOneId,
    });
  }, [careseekerId, lovedOneId]);
  const profile = data;
  const [tab, setTab] = useState<LovedOneTab>("overview");

  if (!profile) {
    if (loading) {
      return (
        <AdminDetailLoading
          title="Careseekers"
          subtitle="Loading loved one profile…"
        />
      );
    }
    return (
      <AdminDetailError
        title="Careseekers"
        subtitle="We couldn't load this loved one."
        message={error ?? "Loved one profile not found."}
        backHref={`/admin/careseekers/${careseekerId}`}
        backLabel="Back to family account"
        onRetry={reload}
      />
    );
  }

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
            <Link
              href={`/admin/careseekers/${profile.managedById}`}
              className="hover:text-navy"
            >
              {profile.managedByName}
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-navy">{profile.name}</span>
          </nav>
        </div>

        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-base font-bold text-brand-blue">
                {profile.initials}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-navy">
                    {profile.name}
                  </h2>
                  {profile.profileComplete ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.6875rem] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      Profile complete
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-navy/55">
                  Managed by {profile.managedByName} ({profile.managedByRelation}
                  ). {profile.updatedLabel}.
                </p>
              </div>
            </div>
            <Link
              href={`/admin/careseekers/${profile.managedById}`}
              className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-navy transition-colors hover:bg-surface-soft"
            >
              Open {profile.managedByName.split(" ")[0]}&apos;s account
            </Link>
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

        {tab === "overview" ? (
          <OverviewTab profile={profile} />
        ) : (
          <PlaceholderTab label={TABS.find((item) => item.id === tab)?.label ?? tab} />
        )}
      </div>
    </AdminShell>
  );
}

function OverviewTab({ profile }: { profile: AdminLovedOneProfile }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(17rem,0.85fr)]">
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Age"
            value={`${profile.age} years`}
            note={profile.bornLabel}
          />
          <StatCard
            label="Lives in"
            value={profile.livesIn}
            note={profile.lga}
          />
          <StatCard
            label="Speaks"
            value={profile.speaks}
            note={profile.prefers}
          />
          <StatCard
            label="Care type"
            value={profile.careType}
            note={profile.careTypeDetail}
          />
        </div>

        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-navy">
            About {profile.firstName}
          </h3>
          <dl className="mt-4">
            <InfoRow label="Full name" value={profile.fullName} />
            <InfoRow
              label={`Relationship to ${profile.managedByName.split(" ")[0]}`}
              value={profile.relationship}
            />
            <InfoRow label="Date of birth" value={profile.dateOfBirth} />
            <InfoRow label="Gender" value={profile.gender} />
            <InfoRow label="Home address" value={profile.homeAddress} />
          </dl>
        </section>

        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-navy">
            Health at a glance
          </h3>
          <div className="mt-4 space-y-4">
            <div>
              <p className="text-sm text-navy/50">Conditions</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {profile.conditions.map((condition) => (
                  <span
                    key={condition.label}
                    className={cn(
                      "inline-flex rounded-full px-3 py-1 text-xs font-medium",
                      condition.tone === "purple"
                        ? "bg-violet-50 text-violet-700"
                        : "bg-[#EAF2FF] text-brand-blue",
                    )}
                  >
                    {condition.label}
                  </span>
                ))}
              </div>
            </div>
            <InfoRow label="Mobility" value={profile.mobility} />
            <InfoRow label="Allergies" value={profile.allergies} />
            <InfoRow label="Medicines" value={profile.medicines} />
          </div>
        </section>
      </div>

      <div className="space-y-4">
        {profile.currentBooking ? (
          <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-[0.6875rem] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
                <span className="size-1.5 rounded-full bg-sky-500" />
                {profile.currentBooking.statusLabel}
              </span>
              <Link
                href="/admin/bookings"
                className="text-sm font-medium text-brand-blue hover:underline"
              >
                {profile.currentBooking.code}
              </Link>
            </div>
            <p className="mt-3 text-sm font-semibold text-navy">
              {profile.currentBooking.title}
            </p>
            <p className="mt-1 text-xs text-navy/50">
              {profile.currentBooking.detail}
            </p>
            <Button className="mt-4 w-full rounded-full">View booking</Button>
          </section>
        ) : null}

        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-navy">Care team</h3>
            <span className="text-sm text-navy/45">
              {profile.careTeam.length} caregivers
            </span>
          </div>
          <ul className="mt-4 space-y-3">
            {profile.careTeam.map((member) => (
              <li key={member.id} className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-xs font-bold text-brand-blue">
                  {member.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy">
                    {member.name}
                  </p>
                  <p className="text-xs text-navy/50">{member.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-navy">
            Emergency contact
          </h3>
          <div className="mt-4 flex items-center gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-xs font-bold text-brand-blue">
              {profile.emergencyContact.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy">
                {profile.emergencyContact.name}
              </p>
              <p className="text-xs text-navy/50">
                {profile.emergencyContact.relation},{" "}
                {profile.emergencyContact.phone}
              </p>
            </div>
            <a
              href={`tel:${profile.emergencyContact.phone.replace(/\s+/g, "")}`}
              className="inline-flex size-9 items-center justify-center rounded-full border border-[#E8EEF5] text-navy/55 hover:bg-surface-soft"
              aria-label="Call emergency contact"
            >
              <Phone className="size-4" aria-hidden />
            </a>
          </div>
        </section>

        <div className="flex items-start gap-2.5 rounded-xl bg-[#F3F5F8] px-4 py-3 text-xs leading-relaxed text-navy/55">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <p>
            Health details are visible to admins for safety and dispute reviews
            only.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <article className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm">
      <p className="text-xs text-navy/45">{label}</p>
      <p className="mt-1 text-sm font-semibold text-navy">{value}</p>
      <p className="mt-0.5 text-xs text-navy/45">{note}</p>
    </article>
  );
}

function PlaceholderTab({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D7E0EA] bg-white px-6 py-16 text-center">
      <p className="text-base font-semibold text-navy">{label}</p>
      <p className="mt-2 text-sm text-navy/50">
        More detail for this tab can be added from the next design pass.
      </p>
    </div>
  );
}
