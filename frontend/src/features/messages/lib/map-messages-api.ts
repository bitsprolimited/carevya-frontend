import type { MessageThreadListItem } from "@/features/messages/services/messages-service";
import type { ChatMessage, MessageThread } from "@/features/dashboard/types/messages";
import { assets } from "@/lib/assets";

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

function formatTimeLabel(iso?: string | null): string {
  if (!iso) return "Recently";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export type MessagesViewerRole = "careseeker" | "caregiver";

function pickParticipant(
  raw: Record<string, unknown>,
  viewerRole: MessagesViewerRole,
) {
  const participant =
    viewerRole === "caregiver"
      ? (record(raw.participant) ??
          record(raw.careseeker) ??
          record(raw.user) ??
          record(raw.otherParticipant))
      : (record(raw.participant) ??
          record(raw.caregiver) ??
          record(raw.otherParticipant));
  const fallbackId = viewerRole === "caregiver" ? "careseeker" : "caregiver";
  const fallbackName = viewerRole === "caregiver" ? "Careseeker" : "Caregiver";
  return {
    id: str(
      participant?.id ??
        participant?.userId ??
        (viewerRole === "caregiver"
          ? (participant?.careseekerId ?? raw.careseekerId)
          : (participant?.caregiverId ?? raw.caregiverId)),
      fallbackId,
    ),
    name: str(
      participant?.name ??
        participant?.fullName ??
        (viewerRole === "caregiver" ? raw.careseekerName : raw.caregiverName),
      fallbackName,
    ),
    photoUrl: str(
      participant?.photoUrl ?? participant?.avatarUrl ?? raw.avatarUrl,
      assets.defaultAvatar,
    ),
    verified: Boolean(participant?.verified ?? raw.verified),
    online: Boolean(participant?.online ?? raw.online),
  };
}

export function mapThreadListItem(
  item: MessageThreadListItem,
  viewerRole: MessagesViewerRole = "careseeker",
): MessageThread {
  const raw = item as MessageThreadListItem & Record<string, unknown>;
  const participant = pickParticipant(raw, viewerRole);
  const last = record(item.lastMessage);
  const preview = str(last?.body ?? last?.preview ?? raw.preview, "No messages yet");
  const timeLabel = formatTimeLabel(
    item.lastMessageAt ?? str(last?.createdAt, undefined),
  );

  return {
    id: item.id,
    caregiverId: participant.id,
    caregiverName: participant.name,
    caregiverFirstName: firstName(participant.name),
    avatarUrl: participant.photoUrl,
    verified: participant.verified,
    online: participant.online,
    preview,
    timeLabel,
    unreadCount: Number(item.unreadCount) || 0,
    pinned: Boolean(item.pinned),
    messages: [],
  };
}

export type MapMessageOptions = {
  currentUserId?: string | null;
  viewerRole?: MessagesViewerRole;
};

export function mapApiMessage(
  raw: Record<string, unknown>,
  options?: MapMessageOptions,
): ChatMessage {
  const viewerRole = options?.viewerRole ?? "careseeker";
  const currentUserId = options?.currentUserId ?? null;
  const fromRaw = str(raw.from ?? raw.senderRole ?? raw.authorRole, "").toLowerCase();
  const senderId = str(raw.senderId ?? raw.userId, "");
  const isMine =
    currentUserId && senderId
      ? senderId === currentUserId
      : raw.isMine === true;
  const fromSeeker =
    fromRaw === "seeker" ||
    fromRaw === "careseeker" ||
    fromRaw === "user" ||
    (viewerRole === "careseeker" && isMine);
  const fromCaregiver =
    fromRaw === "caregiver" || (viewerRole === "caregiver" && isMine);

  let from: ChatMessage["from"];
  if (fromCaregiver && !fromSeeker) {
    from = "caregiver";
  } else if (fromSeeker) {
    from = "seeker";
  } else if (fromCaregiver) {
    from = "caregiver";
  } else {
    from = viewerRole === "caregiver" ? "seeker" : "caregiver";
  }

  const createdAt = str(raw.createdAt ?? raw.sentAt, "");
  return {
    id: str(raw.id, `msg-${Date.now()}`),
    from,
    body: str(raw.body ?? raw.text ?? raw.message, ""),
    timeLabel: formatTimeLabel(createdAt),
  };
}

export function attachMessagesToThread(
  thread: MessageThread,
  messages: Array<Record<string, unknown>>,
  options?: MapMessageOptions,
): MessageThread {
  const mapped = messages.map((message) => mapApiMessage(message, options));
  const last = mapped[mapped.length - 1];
  return {
    ...thread,
    messages: mapped,
    preview: last?.body ?? thread.preview,
    timeLabel: last?.timeLabel ?? thread.timeLabel,
  };
}