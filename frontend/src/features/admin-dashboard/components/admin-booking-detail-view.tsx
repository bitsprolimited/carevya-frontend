"use client";

import { Check, Info, LayoutGrid, Phone } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  MarkCompletedModal,
  RefundCareseekerModal,
} from "@/features/admin-dashboard/components/booking-detail-modals";
import {
  AdminDetailError,
  AdminDetailLoading,
} from "@/features/admin-dashboard/components/admin-detail-state";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import type { AdminBookingDetail } from "@/features/admin-dashboard/data/bookings-mock";
import { useAdminAction } from "@/features/admin-dashboard/hooks/use-admin-action";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { mapBookingDetail } from "@/features/admin-dashboard/services/admin-detail-mappers";
import {
  completeAdminBooking,
  getAdminBooking,
  postAdminBookingMessage,
} from "@/features/admin-dashboard/services/admin-bookings-service";
import { refundBookingPayment } from "@/features/payments/services/payments-service";
import { cn } from "@/lib/utils";

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 border-t border-[#EEF2F7] py-3.5 first:border-t-0 first:pt-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-navy/50">{label}</dt>
      <dd className="text-sm text-navy">{children}</dd>
    </div>
  );
}

function PaymentBadge({
  tone,
  label,
}: {
  tone: "held" | "released" | "refunded";
  label: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
        tone === "held" && "bg-sky-50 text-sky-700 ring-sky-200",
        tone === "released" && "bg-emerald-50 text-emerald-700 ring-emerald-200",
        tone === "refunded" && "bg-red-50 text-red-700 ring-red-200",
      )}
    >
      {label}
    </span>
  );
}

function MessageBookingModal({
  open,
  booking,
  onClose,
  onSend,
}: {
  open: boolean;
  booking: AdminBookingDetail;
  onClose: () => void;
  onSend: (body: string) => Promise<boolean>;
}) {
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <div className="border-b border-[#E8EEF5] px-5 py-4">
          <h2 className="text-lg font-bold tracking-tight text-navy">
            Message {booking.code}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-navy/55">
            Sent to the booking chat, visible to {booking.careseeker.name} and{" "}
            {booking.caregiver.name}.
          </p>
        </div>
        <div className="px-5 py-4">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            placeholder="Write a message"
            className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none placeholder:text-navy/40 focus:border-brand-blue"
          />
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={!body.trim() || sending}
            onClick={async () => {
              setSending(true);
              const ok = await onSend(body.trim());
              setSending(false);
              if (ok) setBody("");
            }}
            className="rounded-full"
          >
            Send message
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function AdminBookingDetailView({ id }: { id: string }) {
  const { data, error, loading, reload } = useAdminQuery(
    async () => mapBookingDetail(await getAdminBooking(id), id),
    [id],
  );
  const { run } = useAdminAction(reload);
  const booking = data;
  const [completeOpen, setCompleteOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);

  if (!booking) {
    if (loading) {
      return (
        <AdminDetailLoading title="Bookings" subtitle="Loading booking…" />
      );
    }
    return (
      <AdminDetailError
        title="Bookings"
        subtitle="We couldn't load this booking."
        message={error ?? "No booking for this id."}
        backHref="/admin/bookings"
        backLabel="Back to bookings"
        onRetry={reload}
      />
    );
  }

  const canAct = booking.lifecycle === "awaiting_confirmation";

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <AdminTopbar title={booking.title} subtitle={booking.subtitle} />
              <nav
                aria-label="Breadcrumb"
                className="mt-3 flex flex-wrap items-center gap-2 text-sm text-navy/45"
              >
                <Link href="/admin" className="inline-flex hover:text-navy">
                  <LayoutGrid className="size-4" aria-hidden />
                  <span className="sr-only">Dashboard</span>
                </Link>
                <span aria-hidden>/</span>
                <Link href="/admin/bookings" className="hover:text-navy">
                  Bookings
                </Link>
                <span aria-hidden>/</span>
                <span className="font-medium text-navy">{booking.code}</span>
              </nav>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-semibold",
                booking.headerStatusTone === "warning" &&
                  "bg-amber-50 text-amber-700",
                booking.headerStatusTone === "success" &&
                  "bg-emerald-50 text-emerald-700",
                booking.headerStatusTone === "danger" &&
                  "bg-red-50 text-red-700",
                booking.headerStatusTone === "info" &&
                  "bg-sky-50 text-sky-700",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  booking.headerStatusTone === "warning" && "bg-amber-500",
                  booking.headerStatusTone === "success" && "bg-emerald-500",
                  booking.headerStatusTone === "danger" && "bg-danger",
                  booking.headerStatusTone === "info" && "bg-sky-500",
                )}
              />
              {booking.headerStatusLabel}
            </span>
          </div>
        </div>

        <section className="overflow-x-auto rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <ol className="flex min-w-[52rem] items-start gap-0">
            {booking.steps.map((step, index) => {
              const isLast = index === booking.steps.length - 1;
              return (
                <li key={step.id} className="relative flex min-w-0 flex-1 flex-col items-center px-1 text-center">
                  {!isLast ? (
                    <span
                      className={cn(
                        "absolute top-3 left-1/2 h-0.5 w-full",
                        step.state === "done" ? "bg-emerald-400" : "bg-[#E8EEF5]",
                      )}
                      aria-hidden
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-10 inline-flex size-6 items-center justify-center rounded-full border-2 text-[0.625rem] font-bold",
                      step.state === "done" &&
                        "border-emerald-500 bg-emerald-500 text-white",
                      step.state === "current" &&
                        "border-brand-blue bg-white text-brand-blue",
                      step.state === "upcoming" &&
                        "border-[#D7E0EA] bg-white text-navy/30",
                    )}
                  >
                    {step.state === "done" ? (
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <p className="mt-2 text-xs font-semibold text-navy">
                    {step.label}
                  </p>
                  <p className="mt-0.5 text-[0.625rem] leading-snug text-navy/45">
                    {step.detail}
                  </p>
                  {step.warning ? (
                    <p className="mt-1 text-[0.625rem] font-medium text-amber-600">
                      {step.warning}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(17rem,0.85fr)]">
          <div className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-navy">
                Booking details
              </h3>
              <dl className="mt-4">
                <DetailRow label="Careseeker">
                  <PersonRow
                    initials={booking.careseeker.initials}
                    name={booking.careseeker.name}
                    detail={booking.careseeker.relation}
                    phone={booking.careseeker.phone}
                  />
                </DetailRow>
                <DetailRow label="Caregiver">
                  <PersonRow
                    initials={booking.caregiver.initials}
                    name={booking.caregiver.name}
                    detail={booking.caregiver.detail}
                    phone={booking.caregiver.phone}
                  />
                </DetailRow>
                <DetailRow label="Loved one">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">
                      {booking.lovedOne.name} ({booking.lovedOne.detail})
                    </span>
                    {booking.lovedOne.profileHref ? (
                      <Link
                        href={booking.lovedOne.profileHref}
                        className="text-sm font-medium text-brand-blue hover:underline"
                      >
                        View profile
                      </Link>
                    ) : null}
                  </div>
                </DetailRow>
                <DetailRow label="Care needed">{booking.careNeeded}</DetailRow>
                <DetailRow label="Arrangement">{booking.arrangement}</DetailRow>
                <DetailRow label="Home address">{booking.homeAddress}</DetailRow>
                <DetailRow label="Check in and out">
                  {booking.checkInOut}
                </DetailRow>
              </dl>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-navy">Timeline</h3>
              <ol className="mt-4 space-y-4">
                {booking.timeline.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <span
                      className={cn(
                        "mt-1.5 size-2.5 shrink-0 rounded-full",
                        item.tone === "success" && "bg-emerald-500",
                        item.tone === "warning" && "bg-amber-500",
                        item.tone === "danger" && "bg-danger",
                        item.tone === "info" && "bg-sky-500",
                        item.tone === "muted" && "bg-slate-400",
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-sm text-navy/60">{item.detail}</p>
                      <p className="mt-1 text-xs text-navy/40">
                        {item.timeLabel}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-navy">
                  Price & payment
                </h3>
                <PaymentBadge
                  tone={booking.payment.badgeTone}
                  label={booking.payment.badge}
                />
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <PayRow
                  label="Agreed price"
                  value={booking.payment.agreedPriceLabel}
                />
                <PayRow
                  label="CareVYA commission (10%)"
                  value={booking.payment.commissionLabel}
                />
                <PayRow
                  label={`${booking.caregiver.name.split(" ")[0]} gets`}
                  value={booking.payment.caregiverPayoutLabel}
                />
                <PayRow label="Paid by" value={booking.payment.paidByLabel} />
                {booking.payment.refundedLabel ? (
                  <PayRow
                    label="Refunded"
                    value={booking.payment.refundedLabel}
                  />
                ) : null}
              </dl>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-navy">
                Admin actions
              </h3>
              <div className="mt-4 space-y-2.5">
                {canAct ? (
                  <Button
                    onClick={() => setCompleteOpen(true)}
                    className="w-full rounded-full"
                  >
                    Mark completed
                  </Button>
                ) : null}

                <Button
                  variant="secondary"
                  onClick={() => setMessageOpen(true)}
                  className="w-full rounded-full"
                >
                  Message
                </Button>

                {canAct ? (
                  <Button
                    variant="secondary"
                    onClick={() => setRefundOpen(true)}
                    className="w-full rounded-full border-danger/20 bg-[#FEECEC] text-danger hover:bg-danger/10"
                  >
                    Refund careseeker
                  </Button>
                ) : null}
              </div>

              {canAct ? (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F5F7FB] px-3.5 py-3 text-xs leading-relaxed text-navy/55">
                  <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <p>
                    Only mark a booking completed when the careseeker hasn&apos;t
                    replied within 3 days and there&apos;s no open report. This
                    releases the money to the caregiver.
                  </p>
                </div>
              ) : null}

              {booking.refundedByNote ? (
                <div className="mt-4 rounded-xl bg-[#EAF2FF] px-3.5 py-3 text-xs leading-relaxed text-navy/70">
                  {booking.refundedByNote}
                </div>
              ) : null}
            </section>
          </div>
        </div>
      </div>

      <MarkCompletedModal
        open={completeOpen}
        booking={booking}
        onClose={() => setCompleteOpen(false)}
        onConfirm={async ({ reason, note, notify }) => {
          const ok = await run(
            () => completeAdminBooking(id, { reason, note, notify }),
            "Booking marked completed. Payment released.",
          );
          if (ok) setCompleteOpen(false);
        }}
      />
      <RefundCareseekerModal
        open={refundOpen}
        booking={booking}
        onClose={() => setRefundOpen(false)}
        onConfirm={async ({ amountKobo, reason }) => {
          const ok = await run(
            () => refundBookingPayment(id, { amountKobo, reason }),
            "Refund sent to the careseeker.",
          );
          if (ok) setRefundOpen(false);
        }}
      />
      <MessageBookingModal
        open={messageOpen}
        booking={booking}
        onClose={() => setMessageOpen(false)}
        onSend={async (body) => {
          const ok = await run(
            () => postAdminBookingMessage(id, { body }),
            "Message sent.",
          );
          if (ok) setMessageOpen(false);
          return ok;
        }}
      />
    </AdminShell>
  );
}

function PersonRow({
  initials,
  name,
  detail,
  phone,
}: {
  initials: string;
  name: string;
  detail: string;
  phone: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
        {initials}
      </span>
      <div className="min-w-0">
        <p className="font-semibold text-navy">
          {name}{" "}
          <span className="font-normal text-navy/50">({detail})</span>
        </p>
        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-navy/50">
          <Phone className="size-3" aria-hidden />
          {phone}
        </p>
      </div>
    </div>
  );
}

function PayRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-[#EEF2F7] pt-3 first:border-t-0 first:pt-0">
      <span className="text-navy/50">{label}</span>
      <span className="font-semibold text-navy">{value}</span>
    </div>
  );
}
