"use client";

export function AdminInlineError({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry?: () => void;
}) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-danger">
      {message}
      {onRetry ? (
        <>
          {" "}
          <button
            type="button"
            onClick={onRetry}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </>
      ) : null}
    </p>
  );
}
