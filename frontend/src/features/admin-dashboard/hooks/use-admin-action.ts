"use client";

import { useCallback, useState } from "react";
import { ApiError } from "@/lib/api";
import { appToast } from "@/lib/toast";

export function adminErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Something went wrong.";
}

/**
 * Runs a mutation, toasts the outcome, and calls `onDone` (usually the
 * query's `reload`) after a success. Resolves `true` on success so callers
 * can close their modal.
 */
export function useAdminAction(onDone?: () => void) {
  const [pending, setPending] = useState(false);

  const run = useCallback(
    async (
      action: () => Promise<unknown>,
      successMessage?: string,
    ): Promise<boolean> => {
      setPending(true);
      try {
        await action();
        if (successMessage) appToast.success(successMessage);
        onDone?.();
        return true;
      } catch (err) {
        appToast.error(adminErrorMessage(err));
        return false;
      } finally {
        setPending(false);
      }
    },
    [onDone],
  );

  return { pending, run };
}
