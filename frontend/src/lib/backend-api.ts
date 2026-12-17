import { ApiError } from "@/lib/api";

export type ApiEnvelope<T> = {
  statusCode: number;
  message: string;
  data: T;
};

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Query string params (undefined values omitted). */
  query?: Record<string, string | number | boolean | undefined | null>;
};

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const normalized = path.startsWith("/") ? path.slice(1) : path;
  const url = new URL(
    `/api/backend/${normalized}`,
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  );
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return `${url.pathname}${url.search}`;
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return null;
  }
  const contentType = response.headers.get("content-type");
  const text = await response.text();
  if (!text) return null;
  const looksJson =
    contentType?.includes("application/json") ||
    /^[\[{]/.test(text.trim());
  if (looksJson) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      // Truncated proxy bodies used to parse as plain text and then
      // silently yield `undefined` ids on create. Fail loudly instead.
      throw new ApiError(
        "The server returned an incomplete response. Please try again.",
        response.status,
        text,
      );
    }
  }
  return text;
}

function messageFromBody(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;
  const record = body as Record<string, unknown>;
  if (typeof record.message === "string" && record.message) return record.message;
  if (Array.isArray(record.message) && record.message.length) {
    return record.message.map(String).join(", ");
  }
  if (typeof record.error === "string" && record.error) return record.error;
  return fallback;
}

/**
 * Authenticated Nest API call via the same-origin `/api/backend` proxy.
 * Unwraps `{ statusCode, message, data }` envelopes.
 */
export async function backendFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers, query, ...rest } = options;
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const response = await fetch(buildUrl(path, query), {
    ...rest,
    credentials: "include",
    headers: isFormData
      ? { ...headers }
      : {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...headers,
        },
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });

  const payload = await parseBody(response);

  if (!response.ok) {
    throw new ApiError(
      messageFromBody(
        payload,
        `Request failed with status ${String(response.status)}`,
      ),
      response.status,
      payload,
    );
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    ("statusCode" in payload || "message" in payload)
  ) {
    return (payload as ApiEnvelope<T>).data;
  }

  return payload as T;
}

function filenameFromDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const utf = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf?.[1]) {
    try {
      return decodeURIComponent(utf[1]);
    } catch {
      return utf[1];
    }
  }
  const plain = header.match(/filename="?([^"]+)"?/i);
  return plain?.[1]?.trim() || fallback;
}

/**
 * Authenticated file download via the same-origin `/api/backend` proxy.
 * Used for endpoints that return an attachment instead of a JSON envelope.
 */
export async function backendDownload(
  path: string,
  options: RequestOptions = {},
): Promise<{ blob: Blob; filename: string }> {
  const { headers, query, method, signal } = options;
  const response = await fetch(buildUrl(path, query), {
    method: method ?? "GET",
    signal,
    credentials: "include",
    headers: {
      Accept: "*/*",
      ...headers,
    },
  });

  if (!response.ok) {
    const payload = await parseBody(response);
    throw new ApiError(
      messageFromBody(
        payload,
        `Request failed with status ${String(response.status)}`,
      ),
      response.status,
      payload,
    );
  }

  const blob = await response.blob();
  return {
    blob,
    filename: filenameFromDisposition(
      response.headers.get("content-disposition"),
      "carevya-export.json",
    ),
  };
}
