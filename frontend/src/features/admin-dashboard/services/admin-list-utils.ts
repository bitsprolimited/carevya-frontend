import type { LooseRecord } from "@/features/admin-dashboard/services/admin-types";
import { num } from "@/features/admin-dashboard/services/admin-mappers";

export type PageResult = {
  rows: LooseRecord[];
  totalPages?: number;
};

/**
 * Walks every page of a paginated admin list so the existing client-side
 * tabs / filters / pager keep working against live data.
 */
export async function fetchAllPages(
  fetchPage: (page: number, pageSize: number) => Promise<PageResult>,
  pageSize = 100,
  maxPages = 25,
): Promise<LooseRecord[]> {
  const all: LooseRecord[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await fetchPage(page, pageSize);
    all.push(...result.rows);
    const totalPages = result.totalPages ?? 0;
    if (result.rows.length === 0) break;
    if (totalPages > 0 && page >= totalPages) break;
    if (totalPages === 0 && result.rows.length < pageSize) break;
  }
  return all;
}

export function totalPagesOf(meta: unknown): number | undefined {
  if (!meta || typeof meta !== "object") return undefined;
  const record = meta as LooseRecord;
  const value = num(record.totalPages ?? record.pages ?? record.lastPage, 0);
  return value > 0 ? value : undefined;
}
