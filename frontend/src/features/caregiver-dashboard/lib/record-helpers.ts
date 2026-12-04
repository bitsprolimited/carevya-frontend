export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function str(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

export function num(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

/** Read the first matching key from an object (supports snake_case / camelCase). */
export function pick(
  obj: Record<string, unknown> | null | undefined,
  ...keys: string[]
): unknown {
  if (!obj) return undefined;
  for (const key of keys) {
    const value = obj[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

export function recordAt(
  root: Record<string, unknown> | null | undefined,
  ...path: string[]
): Record<string, unknown> | undefined {
  let current: unknown = root;
  for (const segment of path) {
    if (!isRecord(current)) return undefined;
    current = current[segment];
  }
  return isRecord(current) ? current : undefined;
}

export function koboToNaira(kobo: unknown): number {
  const amount = num(kobo, 0);
  return Math.round(amount) / 100;
}

export function formatNairaFromKobo(kobo: unknown): string {
  return formatNaira(koboToNaira(kobo));
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export function maskAccountNumber(accountNumber: string): string {
  const digits = accountNumber.replace(/\D/g, "");
  const last4 = digits.slice(-4) || "----";
  return `•••• ${last4}`;
}

export function formatIsoDateLabel(iso: string | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

export function careTypeApiToFilter(
  value: unknown,
): "Clinical care" | "Non-clinical care" | "Personal & specialized care" {
  const raw = str(value, "non_clinical").toLowerCase();
  if (raw.includes("clinical") && !raw.includes("non")) return "Clinical care";
  if (raw.includes("personal") || raw.includes("specialized")) {
    return "Personal & specialized care";
  }
  return "Non-clinical care";
}

export function careTypeFilterToApi(
  value: "Clinical care" | "Non-clinical care" | "Personal & specialized care",
): "clinical" | "non_clinical" | "personal_specialized" {
  if (value === "Clinical care") return "clinical";
  if (value === "Personal & specialized care") return "personal_specialized";
  return "non_clinical";
}

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}