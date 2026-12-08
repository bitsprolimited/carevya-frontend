"use client";

import {
  ArrowLeft,
  BadgeCheck,
  CheckCheck,
  Paperclip,
  Phone,
  Search,
  SendHorizontal,
  Smile,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChatThreadMenu } from "@/features/dashboard/components/chat-thread-menu";
import { MessagesEmptyState } from "@/features/dashboard/components/messages-empty-state";
import type { MessageThread } from "@/features/dashboard/types/messages";
import {
  attachMessagesToThread,
  mapThreadListItem,
  type MessagesViewerRole,
} from "@/features/messages/lib/map-messages-api";
import {
  blockThread,
  deleteThread as deleteThreadApi,
  getMessageThread,
  listMessageThreads,
  markThreadRead,
  pinThread,
  reportThread,
  sendThreadMessage,
  unpinThread,
} from "@/features/messages/services/messages-service";
import { useHydrated } from "@/hooks/use-hydrated";
import { useSession } from "@/lib/auth-client";
import { isCacheFresh } from "@/lib/page-cache";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type MessagesPageCache = {
  at: number;
  key: string;
  threads: MessageThread[];
  activeId: string | null;
};

const messagesPageCache = new Map<string, MessagesPageCache>();

function messagesCacheKey(
  variant: MessagesViewerRole,
  filter: "all" | "unread",
  query: string,
) {
  return `${variant}:${filter}:${query.trim()}`;
}

export type MessagesChatShellProps = {
  variant: MessagesViewerRole;
  initialEmpty?: boolean;
  initialThreadId?: string | null;
  onActiveThreadIdChange?: (threadId: string | null) => void;
  onActiveThreadChange?: (thread: MessageThread | null) => void;
  chatHeaderExtra?: (thread: MessageThread) => React.ReactNode;
  listHeading?: string;
  emptyState?: React.ReactNode;
};

export function MessagesChatShell({
  variant,
  initialEmpty = false,
  initialThreadId = null,
  onActiveThreadIdChange,
  onActiveThreadChange,
  chatHeaderExtra,
  listHeading = "My messages",
  emptyState,
}: MessagesChatShellProps) {
  const hydrated = useHydrated();
  const { data: session } = useSession();
  const currentUserId = session?.user?.id ?? null;
  const mapOptions = useMemo(
    () => ({ currentUserId, viewerRole: variant }),
    [currentUserId, variant],
  );

  const cachedMessages = messagesPageCache.get(
    messagesCacheKey(variant, "all", ""),
  );
  const [threads, setThreads] = useState<MessageThread[]>(
    () => cachedMessages?.threads ?? [],
  );
  const [activeId, setActiveId] = useState<string | null>(
    () => initialThreadId ?? cachedMessages?.activeId ?? null,
  );
  const [mobilePane, setMobilePane] = useState<"list" | "chat">(
    initialThreadId ? "chat" : "list",
  );
  const [listFilter, setListFilter] = useState<"all" | "unread">("all");
  const [listQuery, setListQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(
    () => !initialEmpty && !cachedMessages,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [threadIdFromUrl, setThreadIdFromUrl] = useState(initialThreadId);

  if (initialThreadId !== threadIdFromUrl) {
    setThreadIdFromUrl(initialThreadId);
    if (initialThreadId) {
      setActiveId(initialThreadId);
      setMobilePane("chat");
    }
  }

  const loadThreads = useCallback(async () => {
    if (initialEmpty) {
      setThreads([]);
      setLoading(false);
      return;
    }
    const cacheKey = messagesCacheKey(variant, listFilter, listQuery);
    const cached = messagesPageCache.get(cacheKey);
    if (cached && isCacheFresh(cached.at)) {
      setThreads(cached.threads);
      setActiveId((current) => {
        const preferred = initialThreadId ?? current ?? cached.activeId;
        if (preferred && cached.threads.some((thread) => thread.id === preferred)) {
          return preferred;
        }
        return cached.threads[0]?.id ?? null;
      });
      setLoading(false);
      return;
    }
    if (!cached) setLoading(true);
    setLoadError(null);
    try {
      const result = await listMessageThreads({
        filter: listFilter === "unread" ? "unread" : "all",
        q: listQuery.trim() || undefined,
      });
      const mapped = (result.threads ?? []).map((item) =>
        mapThreadListItem(item, variant),
      );
      setThreads(mapped);
      let nextActive: string | null = null;
      setActiveId((current) => {
        const preferred = initialThreadId ?? current;
        if (preferred && mapped.some((thread) => thread.id === preferred)) {
          nextActive = preferred;
          return preferred;
        }
        nextActive = mapped[0]?.id ?? null;
        return nextActive;
      });
      messagesPageCache.set(cacheKey, {
        at: Date.now(),
        key: cacheKey,
        threads: mapped,
        activeId: nextActive,
      });
    } catch {
      setThreads([]);
      setLoadError("Could not load messages");
    } finally {
      setLoading(false);
    }
  }, [initialEmpty, listFilter, listQuery, variant, initialThreadId]);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      await loadThreads();
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, loadThreads]);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      try {
        const detail = await getMessageThread(activeId);
        if (cancelled) return;
        setThreads((current) => {
          const thread = current.find((item) => item.id === activeId);
          if (!thread) return current;
          const withMessages = attachMessagesToThread(
            thread,
            detail.messages ?? [],
            mapOptions,
          );
          return current.map((item) =>
            item.id === activeId ? withMessages : item,
          );
        });
      } catch {
        if (!cancelled) appToast.error("Could not load conversation");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeId, mapOptions]);

  const unreadTotal = threads.reduce(
    (sum, thread) => sum + thread.unreadCount,
    0,
  );

  const visibleThreads = useMemo(() => {
    const query = listQuery.trim().toLowerCase();
    return threads
      .filter((thread) =>
        listFilter === "unread" ? thread.unreadCount > 0 : true,
      )
      .filter((thread) =>
        query
          ? thread.caregiverName.toLowerCase().includes(query) ||
            thread.preview.toLowerCase().includes(query)
          : true,
      )
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [threads, listFilter, listQuery]);

  const activeThread =
    threads.find((thread) => thread.id === activeId) ??
    visibleThreads[0] ??
    null;

  useEffect(() => {
    onActiveThreadChange?.(activeThread);
  }, [activeThread, onActiveThreadChange]);

  function selectThread(id: string) {
    setActiveId(id);
    setMobilePane("chat");
    onActiveThreadIdChange?.(id);
    setThreads((current) =>
      current.map((thread) =>
        thread.id === id ? { ...thread, unreadCount: 0 } : thread,
      ),
    );
    void markThreadRead(id).catch(() => {
      /* keep optimistic unread clear */
    });
  }

  function markAllRead() {
    const unread = threads.filter((thread) => thread.unreadCount > 0);
    setThreads((current) =>
      current.map((thread) => ({ ...thread, unreadCount: 0 })),
    );
    void Promise.all(unread.map((thread) => markThreadRead(thread.id))).catch(
      () => appToast.error("Could not mark all as read"),
    );
  }

  async function sendMessage() {
    const body = draft.trim();
    if (!body || !activeThread) return;
    setSending(true);
    const outgoingFrom = variant === "careseeker" ? "seeker" : "caregiver";
    try {
      await sendThreadMessage(activeThread.id, { body });
      const nextMessage = {
        id: `local-${Date.now()}`,
        from: outgoingFrom as "seeker" | "caregiver",
        body,
        timeLabel: new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      };
      setThreads((current) =>
        current.map((thread) =>
          thread.id === activeThread.id
            ? {
                ...thread,
                preview: body,
                timeLabel: "Just now",
                messages: [...thread.messages, nextMessage],
              }
            : thread,
        ),
      );
      setDraft("");
    } catch {
      appToast.error("Could not send message");
    } finally {
      setSending(false);
    }
  }

  function deleteThread(id: string) {
    void (async () => {
      try {
        await deleteThreadApi(id);
        setThreads((current) => {
          const next = current.filter((thread) => thread.id !== id);
          const nextActive = activeId === id ? (next[0]?.id ?? null) : activeId;
          if (activeId === id) {
            setActiveId(nextActive);
            setMobilePane("list");
            onActiveThreadIdChange?.(nextActive);
          }
          return next;
        });
        appToast.message("Chat deleted");
      } catch {
        appToast.error("Could not delete chat");
      }
    })();
  }

  const reportDetails =
    variant === "careseeker"
      ? "Reported from careseeker messages"
      : "Reported from caregiver messages";

  const messageOutgoing = (from: MessageThread["messages"][number]["from"]) =>
    variant === "careseeker" ? from === "seeker" : from === "caregiver";

  return (
  <>
      {loadError ? (
        <p className="mt-4 rounded-2xl border border-danger/20 bg-[#FEECEC] px-4 py-3 text-sm text-danger">
          {loadError}
        </p>
      ) : null}

      {loading ? (
        <div className="mt-6 flex min-h-[28rem] flex-1 items-center justify-center rounded-2xl border border-[#E8EEF5] bg-white text-sm text-navy/55 shadow-sm">
          Loading messages…
        </div>
      ) : threads.length === 0 ? (
        <div className="mt-6 flex min-h-[28rem] flex-1 rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
          {emptyState ?? <MessagesEmptyState />}
        </div>
      ) : (
        <div className="mt-6 grid min-h-0 flex-1 gap-4 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)]">
          <section
            className={cn(
              "min-h-[28rem] flex-col rounded-2xl border border-[#E8EEF5] bg-white shadow-sm",
              mobilePane === "list" ? "flex" : "hidden lg:flex",
            )}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E8EEF5] px-4 py-3.5">
              <h2 className="text-base font-bold text-navy">{listHeading}</h2>
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:text-brand-blue-hover"
              >
                <CheckCheck className="size-3.5" aria-hidden />
                Mark all as read
              </button>
            </div>

            <div className="space-y-3 px-4 py-3">
              <label className="flex h-10 items-center gap-2 rounded-full bg-[#F3F6FB] px-3">
                <Search
                  className="size-4 shrink-0 text-navy/40"
                  aria-hidden
                />
                <input
                  type="search"
                  value={listQuery}
                  onChange={(event) => setListQuery(event.target.value)}
                  placeholder="Search for your messages here"
                  className="min-w-0 flex-1 border-0 bg-transparent text-sm text-navy outline-none placeholder:text-navy/40"
                />
              </label>

              <div
                role="tablist"
                aria-label="Message filters"
                className="inline-flex rounded-full bg-[#F3F6FB] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={listFilter === "all"}
                  onClick={() => setListFilter("all")}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    listFilter === "all"
                      ? "bg-white text-navy shadow-sm"
                      : "text-navy/55 hover:text-navy",
                  )}
                >
                  All
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={listFilter === "unread"}
                  onClick={() => setListFilter("unread")}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    listFilter === "unread"
                      ? "bg-white text-navy shadow-sm"
                      : "text-navy/55 hover:text-navy",
                  )}
                >
                  Unread ({unreadTotal})
                </button>
              </div>
            </div>

            <ul className="flex-1 overflow-y-auto px-2 pb-3">
              {visibleThreads.length === 0 ? (
                <li className="px-3 py-8 text-center text-sm text-navy/50">
                  No conversations match your filters.
                </li>
              ) : (
                visibleThreads.map((thread) => {
                  const active = thread.id === activeThread?.id;
                  return (
                    <li key={thread.id}>
                      <button
                        type="button"
                        onClick={() => selectThread(thread.id)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition-colors",
                          active ? "bg-[#EAF2FF]" : "hover:bg-[#F8FAFC]",
                        )}
                      >
                        <span className="relative mt-0.5 size-11 shrink-0 overflow-hidden rounded-full bg-surface-soft">
                          <Image
                            src={thread.avatarUrl}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate text-sm font-bold text-navy">
                                {thread.caregiverName}
                              </span>
                              {thread.verified ? (
                                <BadgeCheck
                                  className="size-3.5 shrink-0 fill-emerald text-white"
                                  aria-label="Verified"
                                />
                              ) : null}
                              {thread.pinned ? (
                                <span className="text-[0.625rem] font-semibold text-brand-blue">
                                  Pinned
                                </span>
                              ) : null}
                            </span>
                            {thread.unreadCount > 0 ? (
                              <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald text-[0.625rem] font-bold text-white">
                                {thread.unreadCount}
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-navy/55">
                            {thread.preview}
                          </span>
                          <span className="mt-1 block text-[0.6875rem] text-navy/40">
                            {thread.timeLabel}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </section>

          <section
            className={cn(
              "min-h-[28rem] flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm",
              mobilePane === "chat" ? "flex" : "hidden lg:flex",
            )}
          >
            {activeThread ? (
              <>
                <div className="flex flex-wrap items-center gap-3 border-b border-[#E8EEF5] px-4 py-3">
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      aria-label="Back to conversations"
                      onClick={() => {
                        setMobilePane("list");
                        onActiveThreadIdChange?.(null);
                      }}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-navy/60 hover:bg-surface-soft hover:text-navy lg:hidden"
                    >
                      <ArrowLeft className="size-4" aria-hidden />
                    </button>
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-surface-soft">
                      <Image
                        src={activeThread.avatarUrl}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy">
                        {activeThread.caregiverName}
                      </p>
                      <p
                        className={cn(
                          "text-xs font-medium",
                          activeThread.online
                            ? "text-emerald"
                            : "text-navy/45",
                        )}
                      >
                        {activeThread.online ? "Online now" : "Offline"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Search conversation"
                      className="inline-flex size-9 items-center justify-center rounded-full text-navy/55 hover:bg-surface-soft hover:text-navy"
                    >
                      <Search className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label="Call"
                      className="inline-flex size-9 items-center justify-center rounded-full text-navy/55 hover:bg-surface-soft hover:text-navy"
                    >
                      <Phone className="size-4" aria-hidden />
                    </button>
                    <ChatThreadMenu
                      caregiverId={activeThread.caregiverId}
                      pinned={activeThread.pinned}
                      profileHref={variant === "caregiver" ? null : undefined}
                      onPin={() => {
                        void (async () => {
                          const nextPinned = !activeThread.pinned;
                          try {
                            if (nextPinned) await pinThread(activeThread.id);
                            else await unpinThread(activeThread.id);
                            setThreads((current) =>
                              current.map((thread) =>
                                thread.id === activeThread.id
                                  ? { ...thread, pinned: nextPinned }
                                  : thread,
                              ),
                            );
                            appToast.message(
                              nextPinned ? "Chat pinned" : "Chat unpinned",
                            );
                          } catch {
                            appToast.error("Could not update pin");
                          }
                        })();
                      }}
                      onBlock={() => {
                        void blockThread(activeThread.id)
                          .then(() =>
                            appToast.message(
                              `${activeThread.caregiverFirstName} blocked`,
                            ),
                          )
                          .catch(() => appToast.error("Could not block chat"));
                      }}
                      onReport={() => {
                        void reportThread(activeThread.id, {
                          category: "other",
                          details: reportDetails,
                        })
                          .then(() =>
                            appToast.message(
                              `Report submitted for ${activeThread.caregiverFirstName}`,
                            ),
                          )
                          .catch(() =>
                            appToast.error("Could not submit report"),
                          );
                      }}
                      onDelete={() => deleteThread(activeThread.id)}
                    />
                    {chatHeaderExtra?.(activeThread)}
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAFC] px-4 py-5 sm:px-6">
                  <div className="flex justify-center">
                    <span className="rounded-full bg-white px-3 py-1 text-[0.6875rem] font-semibold text-navy/45 shadow-sm">
                      Today
                    </span>
                  </div>
                  {activeThread.messages.map((message) => {
                    const outgoing = messageOutgoing(message.from);
                    return (
                      <div
                        key={message.id}
                        className={cn(
                          "flex",
                          outgoing ? "justify-end" : "justify-start",
                        )}
                      >
                        <div
                          className={cn(
                            "max-w-[min(100%,24rem)] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
                            outgoing
                              ? "rounded-br-md bg-brand-blue text-white"
                              : "rounded-bl-md bg-[#E8EEF5] text-navy",
                          )}
                        >
                          <p>{message.body}</p>
                          <p
                            className={cn(
                              "mt-1.5 text-[0.625rem]",
                              outgoing ? "text-white/75" : "text-navy/45",
                            )}
                          >
                            {message.timeLabel}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-[#E8EEF5] bg-white px-4 py-3">
                  <div className="flex items-center gap-2 rounded-full border border-[#D7E0EA] bg-[#F8FAFC] px-2 py-1.5">
                    <button
                      type="button"
                      aria-label="Emoji"
                      className="inline-flex size-9 items-center justify-center rounded-full text-navy/45 hover:bg-white hover:text-navy"
                    >
                      <Smile className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label="Attach file"
                      className="inline-flex size-9 items-center justify-center rounded-full text-navy/45 hover:bg-white hover:text-navy"
                    >
                      <Paperclip className="size-4" aria-hidden />
                    </button>
                    <input
                      type="text"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          void sendMessage();
                        }
                      }}
                      placeholder="Type your message here"
                      className="min-w-0 flex-1 border-0 bg-transparent px-1 text-sm text-navy outline-none placeholder:text-navy/40"
                    />
                    <button
                      type="button"
                      aria-label="Send message"
                      onClick={() => void sendMessage()}
                      disabled={!draft.trim() || sending}
                      className="inline-flex size-10 items-center justify-center rounded-full bg-brand-blue text-white transition-colors hover:bg-brand-blue-hover disabled:opacity-40"
                    >
                      <SendHorizontal className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-navy/50">
                Select a conversation to start chatting.
              </div>
            )}
          </section>
        </div>
      )}
  </>
  );
}