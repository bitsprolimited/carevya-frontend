import { mapCaregiverDetailToProfile } from "@/features/caregivers/lib/map-caregiver-api";
import { getCaregiver } from "@/features/caregivers/services/caregivers-service";
import type { CaregiverProfile } from "@/features/dashboard/types/caregiver-profile";

const profileCache = new Map<string, CaregiverProfile>();
const inflight = new Map<string, Promise<CaregiverProfile | null>>();

/**
 * Returns a cached caregiver profile when one has been fetched this session.
 */
export function getCaregiverProfile(id: string): CaregiverProfile | null {
  return profileCache.get(id) ?? null;
}

export function getCaregiverProfileIds(): string[] {
  return [...profileCache.keys()];
}

export function cacheCaregiverProfile(profile: CaregiverProfile): void {
  profileCache.set(profile.id, profile);
}

/** Loads caregiver detail from GET /caregivers/{id} and caches it for sync reads. */
export async function fetchCaregiverProfile(
  id: string,
): Promise<CaregiverProfile | null> {
  const cached = profileCache.get(id);
  if (cached) return cached;

  const existing = inflight.get(id);
  if (existing) return existing;

  const request = (async () => {
    try {
      const result = await getCaregiver(id);
      const raw = {
        ...(result.caregiver ?? {}),
        id: (result.caregiver?.id as string | undefined) ?? id,
      };
      const mapped = mapCaregiverDetailToProfile(raw);
      if (mapped) profileCache.set(id, mapped);
      return mapped;
    } catch {
      return null;
    } finally {
      inflight.delete(id);
    }
  })();

  inflight.set(id, request);
  return request;
}