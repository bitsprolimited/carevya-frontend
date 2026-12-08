"use client";

import { useEffect, useState } from "react";
import { CareseekerShell } from "@/features/dashboard/components/careseeker-shell";
import { LovedOneProfileSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { LovedOneProfileView } from "@/features/dashboard/components/loved-one-profile-view";
import { fetchLovedOneProfile } from "@/features/dashboard/lib/map-loved-one-from-api";
import type { LovedOneProfile } from "@/features/dashboard/types/loved-one";
import { ApiError } from "@/lib/api";
import { isCacheFresh } from "@/lib/page-cache";

const lovedOneCache = new Map<
  string,
  { at: number; profile: LovedOneProfile }
>();

export function LovedOneProfileLoader({ id }: { id: string }) {
  const cached = id ? lovedOneCache.get(id) : undefined;
  const [profile, setProfile] = useState<LovedOneProfile | null>(
    () => cached?.profile ?? null,
  );
  const [loading, setLoading] = useState(() => !cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);

    if (!id || id === "undefined" || id === "null") {
      setError("Profile not found");
      setLoading(false);
      return;
    }

    const cachedProfile = lovedOneCache.get(id);
    if (cachedProfile && isCacheFresh(cachedProfile.at)) {
      setProfile(cachedProfile.profile);
      setLoading(false);
      return;
    }

    if (!cachedProfile) setLoading(true);

    void (async () => {
      try {
        const result = await fetchLovedOneProfile(id);
        if (cancelled) return;
        if (result) {
          setProfile(result);
          lovedOneCache.set(id, { at: Date.now(), profile: result });
        } else setError("Profile not found");
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setError("Profile not found");
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load this care profile.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <LovedOneProfileSkeleton />;
  }

  if (error || !profile) {
    return (
      <CareseekerShell>
        <div className="flex flex-1 items-center justify-center px-4 py-16 text-sm text-red-600">
          {error ?? "Profile not found"}
        </div>
      </CareseekerShell>
    );
  }

  return <LovedOneProfileView profile={profile} recipientId={id} />;
}
