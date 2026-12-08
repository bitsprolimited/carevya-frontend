"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

/**
 * False during SSR and the hydration pass. After that, client navigations
 * read as hydrated immediately so returning pages skip the loading skeleton.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
