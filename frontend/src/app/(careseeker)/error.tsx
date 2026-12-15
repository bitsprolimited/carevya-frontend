"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function CareseekerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-16 text-center">
      <AlertTriangle className="size-10 text-navy" aria-hidden />
      <h1 className="mt-4 text-xl font-bold text-navy">
        This page couldn&apos;t load
      </h1>
      <p className="mt-2 max-w-sm text-sm text-navy/55">
        Reload to try again, or go back.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center justify-center rounded-full bg-navy px-6 text-sm font-semibold text-white"
        >
          Reload
        </button>
        <Link
          href="/careseeker"
          className="inline-flex h-11 items-center justify-center rounded-full border border-[#D7E0EA] bg-white px-6 text-sm font-semibold text-navy"
        >
          Back
        </Link>
      </div>
    </div>
  );
}
