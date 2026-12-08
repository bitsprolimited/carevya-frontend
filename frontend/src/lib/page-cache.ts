/** Matches route `revalidate = 60` so returning visits can reuse recent data. */
export const PAGE_REVALIDATE_SECONDS = 60;
export const PAGE_REVALIDATE_MS = PAGE_REVALIDATE_SECONDS * 1000;

export function isCacheFresh(loadedAt: number | null | undefined): boolean {
  return typeof loadedAt === "number" && Date.now() - loadedAt < PAGE_REVALIDATE_MS;
}
