"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { isCacheFresh } from "@/lib/page-cache";

type QueryState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
};

type CacheEntry = {
  at: number;
  data: unknown;
};

/** Module cache so leaving an admin page and returning within 60s reuses data. */
const adminQueryCache = new Map<string, CacheEntry>();

function buildCacheKey(pathname: string, deps: unknown[]) {
  return `${pathname}::${JSON.stringify(deps)}`;
}

export function useAdminQuery<T>(
  loader: () => Promise<T>,
  deps: unknown[] = [],
): QueryState<T> {
  const pathname = usePathname() || "";
  const key = buildCacheKey(pathname, deps);
  const cached = adminQueryCache.get(key);

  const [data, setData] = useState<T | null>(
    () => (cached?.data as T | undefined) ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(
    () => !(cached && isCacheFresh(cached.at)),
  );
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);
  const forceRef = useRef(false);

  loaderRef.current = loader;

  const reload = useCallback(() => {
    forceRef.current = true;
    setTick((value) => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const force = forceRef.current;
    forceRef.current = false;

    const entry = adminQueryCache.get(key);
    if (!force && entry && isCacheFresh(entry.at)) {
      setData(entry.data as T);
      setError(null);
      setLoading(false);
      return;
    }

    if (entry) {
      setData(entry.data as T);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);

    void loaderRef
      .current()
      .then((result) => {
        if (cancelled) return;
        adminQueryCache.set(key, { at: Date.now(), data: result });
        setData(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : "Something went wrong.";
        setError(message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, key, ...deps]);

  return { data, error, loading, reload };
}
