"use client";

import {
  Info,
  Paperclip,
  Search,
  SendHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AdminAccountControls } from "@/features/admin-dashboard/components/admin-account-controls";
import {
  AdminDetailError,
  AdminDetailLoading,
} from "@/features/admin-dashboard/components/admin-detail-state";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { TurnIntoReportModal } from "@/features/admin-dashboard/components/support-modals";
import { useAdminAction } from "@/features/admin-dashboard/hooks/use-admin-action";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { mapSupportConversation } from "@/features/admin-dashboard/services/admin-detail-mappers";
import { asArray } from "@/features/admin-dashboard/services/admin-mappers";
import {
  convertAdminSupportToReport,
  getAdminSupportConversation,
  getAdminSupportConversations,
  markAdminSupportRead,
  postAdminSupportMessage,
  resolveAdminSupportConversation,
} from "@/features/admin-dashboard/services/admin-support-service";
import { mapSupportRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { cn } from "@/lib/utils";

export function AdminSupportConversationView({ id }: { id: string }) {
  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [detail, list] = await Promise.all([
      getAdminSupportConversation(id),
      getAdminSupportConversations({ limit: 50 }).catch(() => null),
    ]);
    return {
      conversation: mapSupportConversation(detail, id),
      inbox: asArray(list?.items).map(mapSupportRow),
    };
  }, [id]);
  const { run } = useAdminAction(reload);
  const conversation = data?.conversation ?? null;
  const inbox = data?.inbox;
  const [listQuery, setListQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  const unread = conversation?.unread ?? false;
  useEffect(() => {
    if (unread) void markAdminSupportRead(id).catch(() => undefined);
  }, [id, unread]);

  const filteredList = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    return (inbox ?? []).filter((item) => {
      const open = item.status !== "closed" && item.status !== "solved";
      if (!open && item.id !== id) return false;
      if (!q) return true;
      return (
        item.fromName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    });
  }, [inbox, listQuery, id]);

  if (!conversation) {
    if (loading) {
      return (
        <AdminDetailLoading
          title="Support inbox"
          subtitle="Loading conversation…"
        />
      );
    }
    return (
      <AdminDetailError
        title="Support inbox"
        subtitle="We couldn't load this conversation."
        message={error ?? "No conversation for this id."}
        backHref="/admin/support"
        backLabel="Back to inbox"
        onRetry={reload}
      />
    );
  }

  async function sendReply() {
    const body = draft.trim();
    if (!body) return;
    const ok = await run(() => postAdminSupportMessage(id, { body }));
    if (ok) setDraft("");
  }

  function markSolved() {
    const current = conversation;
    if (!current) return;
    void run(
      () => resolveAdminSupportConversation(id),
      `Marked ${current.userFirstName}'s ticket as solved`,
    );
  }

  return (
    <AdminShell>
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-6 lg:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin/support"
                className="text-sm font-medium text-brand-blue hover:underline"
              >
                Support inbox
              </Link>
              <span className="text-navy/30">/</span>
              <span className="text-sm font-medium text-navy">
                {conversation.userName}
              </span>
            </div>
            <p className="mt-1 text-sm text-navy/55">
              Open conversations and reply in context.
            </p>
          </div>
          <div className="hidden shrink-0 lg:block">
            <AdminAccountControls showName />
          </div>
        </div>

        <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[17.5rem_minmax(0,1fr)_17.5rem]">
          <aside className="flex min-h-[24rem] flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
            <div className="border-b border-[#E8EEF5] px-4 py-3">
              <h2 className="text-sm font-semibold text-navy">
                Open conversations
              </h2>
              <div className="relative mt-3 flex h-10 items-center rounded-full border border-[#D7E0EA] bg-white px-3">
                <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
                <input
                  type="search"
                  value={listQuery}
                  onChange={(event) => setListQuery(event.target.value)}
                  placeholder="Search"
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm text-navy outline-none placeholder:text-navy/40"
                />
              </div>
            </div>
            <ul className="flex-1 overflow-y-auto">
              {filteredList.map((item) => {
                const active = item.id === conversation.id;
                return (
                  <li key={item.id}>
                    <Link
                      href={`/admin/support/${item.id}`}
                      className={cn(
                        "flex w-full items-start gap-3 border-b border-[#F1F5F9] px-4 py-3 text-left transition-colors",
                        active
                          ? "bg-[#EAF2FF]"
                          : "hover:bg-[#F8FAFC]",
                      )}
                    >
                      <span className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                        {item.fromInitials}
                        {item.unread ? (
                          <span className="absolute top-0 right-0 size-2 rounded-full bg-brand-blue ring-2 ring-white" />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-navy">
                            {item.fromName}
                          </span>
                          <span className="shrink-0 text-[0.6875rem] text-navy/40">
                            {item.receivedLabel}
                          </span>
                        </span>
                        <span className="mt-0.5 line-clamp-2 text-xs text-navy/50">
                          {item.subject}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>

          <section className="flex min-h-[28rem] flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8EEF5] px-5 py-4">
              <div className="min-w-0">
                <h2 className="text-lg font-bold tracking-tight text-navy">
                  {conversation.userName}
                </h2>
                <p className="mt-0.5 text-sm text-navy/55">
                  {conversation.subtitle}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold",
                    conversation.statusTone === "waiting" &&
                      "bg-amber-50 text-amber-700",
                    conversation.statusTone === "pending" &&
                      "bg-emerald-50 text-emerald-700",
                    conversation.statusTone === "solved" &&
                      "bg-sky-50 text-sky-700",
                  )}
                >
                  {conversation.statusLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[0.6875rem] font-semibold text-navy/65">
                  <span className="size-1.5 rounded-full bg-violet-500" />
                  {conversation.kindLabel}
                </span>
              </div>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <div className="flex justify-center">
                <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[0.6875rem] font-semibold text-navy/45">
                  Today
                </span>
              </div>
              {conversation.messages.map((message) => {
                const mine = message.from === "admin";
                return (
                  <div
                    key={message.id}
                    className={cn(
                      "flex",
                      mine ? "justify-end" : "justify-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[70%]",
                        mine
                          ? "rounded-br-md bg-brand-blue text-white"
                          : "rounded-bl-md bg-[#F5F7FB] text-navy",
                      )}
                    >
                      {!mine ? (
                        <p className="mb-1 text-xs font-semibold text-navy/50">
                          {message.authorName}
                        </p>
                      ) : (
                        <p className="mb-1 text-xs font-semibold text-white/75">
                          {message.authorName}
                        </p>
                      )}
                      <p>{message.body}</p>
                      <p
                        className={cn(
                          "mt-2 text-[0.6875rem]",
                          mine ? "text-white/70" : "text-navy/40",
                        )}
                      >
                        {message.timeLabel}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              className="border-t border-[#E8EEF5] px-4 py-3"
              onSubmit={(event) => {
                event.preventDefault();
                void sendReply();
              }}
            >
              <div className="flex items-center gap-2 rounded-full border border-[#D7E0EA] bg-white px-2 py-1.5">
                <button
                  type="button"
                  aria-label="Attach file"
                  className="inline-flex size-9 items-center justify-center rounded-full text-navy/40 hover:bg-surface-soft hover:text-navy"
                >
                  <Paperclip className="size-4" aria-hidden />
                </button>
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Write a reply"
                  className="min-w-0 flex-1 bg-transparent text-sm text-navy outline-none placeholder:text-navy/40"
                />
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={!draft.trim()}
                  className="inline-flex size-10 items-center justify-center rounded-full bg-brand-blue text-white hover:bg-brand-blue-hover disabled:opacity-40"
                >
                  <SendHorizontal className="size-4" aria-hidden />
                </button>
              </div>
            </form>
          </section>

          <aside className="flex min-h-[24rem] flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
            <div className="border-b border-[#E8EEF5] px-4 py-3">
              <h2 className="text-sm font-semibold text-navy">Details</h2>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
              <dl className="space-y-3 text-sm">
                <DetailRow
                  label="Booking"
                  value={
                    conversation.bookingId ? (
                      <Link
                        href={`/admin/bookings/${conversation.bookingId}`}
                        className="font-semibold text-brand-blue hover:underline"
                      >
                        {conversation.bookingCode}
                      </Link>
                    ) : (
                      conversation.bookingCode
                    )
                  }
                />
                <DetailRow label="Caregiver" value={conversation.caregiverName} />
                <DetailRow label="Care" value={conversation.careLabel} />
                <DetailRow label="Payment" value={conversation.paymentLabel} />
                <DetailRow
                  label="Past tickets"
                  value={conversation.pastTicketsLabel}
                />
              </dl>

              <div className="space-y-2.5">
                <Button
                  onClick={() => setReportOpen(true)}
                  className="w-full rounded-full"
                >
                  Turn into a report
                </Button>
                <Button
                  variant="secondary"
                  onClick={markSolved}
                  className="w-full rounded-full"
                >
                  Mark as solved
                </Button>
                <Link
                  href={conversation.accountHref}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-navy hover:bg-surface-soft"
                >
                  Open {conversation.userFirstName}&apos;s account
                </Link>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-[#F5F7FB] px-3 py-3 text-xs leading-relaxed text-navy/60">
                <Info
                  className="mt-0.5 size-3.5 shrink-0 text-brand-blue"
                  aria-hidden
                />
                <p>
                  Turning a conversation into a report moves it to Reports and
                  keeps these messages as evidence.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <TurnIntoReportModal
        open={reportOpen}
        conversation={conversation}
        onClose={() => setReportOpen(false)}
        onCreate={async ({ type, booking, priority, summary, holdPayment, notifyUser }) => {
          const linked = booking !== "No linked booking" && conversation.bookingId;
          const ok = await run(
            () =>
              convertAdminSupportToReport(id, {
                type,
                priority,
                summary,
                holdPayment,
                notifyUser,
                ...(linked ? { bookingId: conversation.bookingId } : {}),
              }),
            "Report created from this conversation",
          );
          if (ok) setReportOpen(false);
        }}
      />
    </AdminShell>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-navy/50">{label}</dt>
      <dd className="text-right font-medium text-navy">{value}</dd>
    </div>
  );
}
