import { backendFetch } from "@/lib/backend-api";

export type SendMessageDto = {
  body: string;
};

export type ListThreadsQueryDto = {
  filter?: "all" | "unread";
  q?: string;
  page?: number;
  limit?: number;
};

export type GetThreadQueryDto = {
  after?: string;
};

export type ReportThreadCategory =
  | "caregiver_late"
  | "caregiver_no_show"
  | "safety_concern"
  | "price_disagreement"
  | "unprofessional_behaviour"
  | "other";

export type ReportThreadDto = {
  category?: ReportThreadCategory;
  details?: string;
};

export type RequestCallDto = {
  note?: string;
};

export type MessageThreadListItem = {
  id: string;
  participant?: Record<string, unknown> | null;
  lastMessage?: Record<string, unknown> | null;
  lastMessageAt?: string | null;
  unreadCount?: number;
  pinned?: boolean;
  blocked?: boolean;
};

export type ThreadsListResult = {
  threads: MessageThreadListItem[];
  totalUnread?: number;
  meta?: Record<string, unknown>;
};

export type CreateThreadDto = {
  caregiverId: string;
  message: string;
  requestCall?: boolean;
};

export type CreateThreadResult = {
  thread?: {
    id: string;
    created?: boolean;
  };
  message?: Record<string, unknown>;
  callRequest?: Record<string, unknown>;
};

/** GET /messages/threads */
export function listMessageThreads(query?: ListThreadsQueryDto) {
  return backendFetch<ThreadsListResult>("/messages/threads", { query });
}

/** POST /messages/threads */
export function createMessageThread(body: CreateThreadDto) {
  return backendFetch<CreateThreadResult>("/messages/threads", {
    method: "POST",
    body,
  });
}

/** GET /messages/threads/{id} */
export function getMessageThread(id: string, query?: GetThreadQueryDto) {
  return backendFetch<{
    thread?: Record<string, unknown>;
    messages: Array<Record<string, unknown>>;
  }>(`/messages/threads/${id}`, { query });
}

/** GET /messages/threads/{id}/participant */
export function getMessageThreadParticipant(id: string) {
  return backendFetch<{ participant: Record<string, unknown> | null }>(
    `/messages/threads/${id}/participant`,
  );
}

/** POST /messages/threads/{id}/messages */
export function sendThreadMessage(id: string, body: SendMessageDto) {
  return backendFetch<{ message?: Record<string, unknown> }>(
    `/messages/threads/${id}/messages`,
    { method: "POST", body },
  );
}

/** POST /messages/threads/{id}/read */
export function markThreadRead(id: string) {
  return backendFetch<Record<string, unknown>>(`/messages/threads/${id}/read`, {
    method: "POST",
  });
}

/** POST /messages/threads/{id}/pin */
export function pinThread(id: string) {
  return backendFetch<Record<string, unknown>>(`/messages/threads/${id}/pin`, {
    method: "POST",
  });
}

/** DELETE /messages/threads/{id}/pin */
export function unpinThread(id: string) {
  return backendFetch<Record<string, unknown>>(`/messages/threads/${id}/pin`, {
    method: "DELETE",
  });
}

/** POST /messages/threads/{id}/block */
export function blockThread(id: string) {
  return backendFetch<Record<string, unknown>>(
    `/messages/threads/${id}/block`,
    { method: "POST" },
  );
}

/** POST /messages/threads/{id}/report */
export function reportThread(id: string, body: ReportThreadDto) {
  return backendFetch<{
    reportId?: string;
    participant?: Record<string, unknown> | null;
  }>(`/messages/threads/${id}/report`, { method: "POST", body });
}

/** POST /messages/threads/{id}/call-request */
export function requestThreadCall(id: string, body?: RequestCallDto) {
  return backendFetch<{ message?: Record<string, unknown> }>(
    `/messages/threads/${id}/call-request`,
    { method: "POST", body: body ?? {} },
  );
}

/** DELETE /messages/threads/{id} */
export function deleteThread(id: string) {
  return backendFetch<Record<string, unknown>>(`/messages/threads/${id}`, {
    method: "DELETE",
  });
}