import {
  bookingListStatusStyles,
  type AdminBookingDetail,
  type AdminBookingStep,
  type AdminBookingTimelineItem,
} from "@/features/admin-dashboard/data/bookings-mock";
import {
  caregiverStatusStyles,
  type AdminCaregiverBooking,
  type AdminCaregiverCheck,
  type AdminCaregiverDocument,
  type AdminCaregiverProfile,
  type AdminCaregiverQualification,
  type AdminCaregiverReview,
} from "@/features/admin-dashboard/data/caregivers-mock";
import {
  careseekerStatusStyles,
  type AdminCareseekerActivity,
  type AdminCareseekerBooking,
  type AdminCareseekerProfile,
  type AdminLovedOneProfile,
  type AdminLovedOneSummary,
} from "@/features/admin-dashboard/data/careseekers-mock";
import type {
  AdminLogDetail,
  AdminLogNote,
} from "@/features/admin-dashboard/data/logs-mock";
import type {
  AdminReportDetail,
  AdminReportNote,
} from "@/features/admin-dashboard/data/reports-mock";
import {
  supportReportTypes,
  supportTicketStatusStyles,
  type SupportConversation,
  type SupportMessage,
} from "@/features/admin-dashboard/data/support-mock";
import type {
  VerificationCheck,
  VerificationCheckStatus,
  VerificationDetail,
  VerificationDocument,
  VerificationReference,
} from "@/features/admin-dashboard/data/verifications-mock";
import {
  asArray,
  asRecord,
  bool,
  formatDateLabel,
  formatNaira,
  num,
  str,
} from "@/features/admin-dashboard/services/admin-mappers";
import type { LooseRecord } from "@/features/admin-dashboard/services/admin-types";
import {
  mapBookingStatus,
  mapCaregiverStatus,
  mapCareseekerStatus,
  mapPaymentStatus,
  mapReportStatus,
  mapSupportStatus,
  mapVerificationStatus,
  normStatus,
  personName,
  pickDeep,
  pickText,
  rowId,
  safeInitials,
  textOf,
} from "@/features/admin-dashboard/services/admin-view-mappers";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const PASSED = new Set([
  "verified",
  "passed",
  "clear",
  "confirmed",
  "checked",
  "approved",
  "done",
  "complete",
  "completed",
  "success",
  "accepted",
]);

const FAILED = new Set([
  "failed",
  "fail",
  "expired",
  "rejected",
  "declined",
  "flagged",
]);

function isRecord(value: unknown): value is LooseRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function firstDefined(...values: unknown[]): unknown {
  return values.find(
    (value) => value !== undefined && value !== null && value !== "",
  );
}

/** First non-empty text found across several records. */
function textFrom(
  records: LooseRecord[],
  keys: string[],
  fallback = "",
): string {
  for (const record of records) {
    const value = pickText(record, keys);
    if (value) return value;
  }
  return fallback;
}

function listOf(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => textOf(item)).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/[,;]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function listFrom(records: LooseRecord[], keys: string[]): string[] {
  for (const record of records) {
    for (const key of keys) {
      const list = listOf(record[key]);
      if (list.length) return list;
    }
  }
  return [];
}

function humanize(key: string): string {
  const spaced = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim();
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key;
}

function dateOnly(value: unknown, fallback = "—"): string {
  const raw = str(value);
  if (!raw) return fallback;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function moneyLabel(value: unknown, fallback = "—"): string {
  if (value === undefined || value === null || value === "") return fallback;
  return formatNaira(value);
}

function sizeLabelOf(record: LooseRecord): string {
  const explicit = pickText(record, ["sizeLabel", "readableSize"]);
  if (explicit) return explicit;
  const bytes = num(
    firstDefined(record.sizeBytes, record.size, record.fileSize),
    0,
  );
  if (bytes <= 0) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function statusText(value: unknown): string {
  return normStatus(
    isRecord(value) ? firstDefined(value.status, value.result, value.state) : value,
  );
}

function isPassed(value: unknown): boolean {
  return PASSED.has(statusText(value));
}

function roleOf(value: unknown): "Careseeker" | "Caregiver" {
  return normStatus(value).includes("caregiver") ? "Caregiver" : "Careseeker";
}

function firstWord(value: string, fallback = ""): string {
  return value.split(/\s+/).filter(Boolean)[0] ?? fallback;
}

/** Title-case ALL CAPS / all-lowercase API names for Figma-style display. */
function displayPersonName(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  const letters = trimmed.replace(/[^A-Za-z]/g, "");
  if (!letters) return trimmed;
  const uniform =
    letters === letters.toUpperCase() || letters === letters.toLowerCase();
  if (!uniform) return trimmed;
  return trimmed
    .toLowerCase()
    .replace(/\b([a-z])/g, (char) => char.toUpperCase());
}

/** `Label value, Label value` from the primitive entries of a record. */
function summarize(record: LooseRecord, money = false): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(record)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      const list = listOf(value);
      if (list.length) parts.push(`${humanize(key)} ${list.join("/")}`);
      continue;
    }
    if (typeof value === "object") continue;
    if (/(^id$|Id$|^_)/.test(key)) continue;
    if (typeof value === "boolean") {
      parts.push(`${humanize(key)}: ${value ? "yes" : "no"}`);
      continue;
    }
    parts.push(
      `${humanize(key)} ${money && typeof value === "number" ? formatNaira(value) : str(value)}`,
    );
  }
  return parts.join(", ");
}

function entryRows(
  record: LooseRecord,
  money = false,
): Array<{ label: string; value: string }> {
  const rows: Array<{ label: string; value: string }> = [];
  for (const [key, value] of Object.entries(record)) {
    if (value === undefined || value === null || value === "") continue;
    if (/(^id$|Id$|^_)/.test(key)) continue;
    if (Array.isArray(value)) {
      const list = listOf(value);
      if (list.length) rows.push({ label: humanize(key), value: list.join(", ") });
      continue;
    }
    if (typeof value === "object") continue;
    if (typeof value === "boolean") {
      rows.push({ label: humanize(key), value: value ? "Yes" : "No" });
      continue;
    }
    rows.push({
      label: humanize(key),
      value:
        money && typeof value === "number" ? formatNaira(value) : str(value),
    });
  }
  return rows;
}

function arrayOrEntries(value: unknown): LooseRecord[] {
  if (Array.isArray(value)) return asArray(value);
  if (isRecord(value)) {
    for (const key of ["items", "events", "list", "data", "documents"]) {
      if (Array.isArray(value[key])) return asArray(value[key]);
    }
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* Verification detail                                                 */
/* ------------------------------------------------------------------ */

function documentKind(text: string): VerificationDocument["kind"] {
  const lower = text.toLowerCase();
  if (/(nin|identity|\bid\b|passport|licen[cs]e|selfie|national)/.test(lower)) {
    return "identity";
  }
  if (/(address|utility|bill|bank statement)/.test(lower)) return "address";
  return "training";
}

/** OpenAPI documentId values for GET /admin/verifications/{id}/documents/{documentId}. */
const DOCUMENT_API_IDS = new Set([
  "nin_id_front",
  "nin_id_back",
  "id_selfie",
  "proof_of_address",
]);

const DOCUMENT_ID_ALIASES: Record<string, string> = {
  nin_id_front: "nin_id_front",
  ninidfront: "nin_id_front",
  ninidfronturl: "nin_id_front",
  nin_front: "nin_id_front",
  nin_id_back: "nin_id_back",
  ninidback: "nin_id_back",
  ninidbackurl: "nin_id_back",
  nin_back: "nin_id_back",
  id_selfie: "id_selfie",
  idselfie: "id_selfie",
  idselfieurl: "id_selfie",
  selfie: "id_selfie",
  proof_of_address: "proof_of_address",
  proofofaddress: "proof_of_address",
  proofofaddressurl: "proof_of_address",
  address_proof: "proof_of_address",
};

const DOCUMENT_TITLE_BY_ID: Record<string, string> = {
  nin_id_front: "NIN ID (front)",
  nin_id_back: "NIN ID (back)",
  id_selfie: "ID selfie",
  proof_of_address: "Proof of address",
};

function normalizeDocumentKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .replace(/_url$/, "")
    .replace(/[^a-z0-9_]/g, "");
}

function resolveDocumentApiId(
  typeKey: string,
  trainingIndex?: number,
): string | null {
  const trimmed = typeKey.trim();
  if (DOCUMENT_API_IDS.has(trimmed)) return trimmed;
  if (/^training:\d+$/.test(trimmed)) return trimmed;

  const normalized = normalizeDocumentKey(trimmed);
  if (DOCUMENT_ID_ALIASES[normalized]) return DOCUMENT_ID_ALIASES[normalized];
  if (/training/.test(normalized) && trainingIndex !== undefined) {
    return `training:${trainingIndex}`;
  }
  return null;
}

function documentEntries(value: unknown): LooseRecord[] {
  if (Array.isArray(value)) {
    return asArray(value).map((item, index) => {
      const typeKey = pickText(item, [
        "documentId",
        "type",
        "kind",
        "documentType",
        "category",
        "key",
      ]);
      const apiId =
        resolveDocumentApiId(typeKey, index) ||
        (DOCUMENT_API_IDS.has(rowId(item)) ? rowId(item) : null) ||
        (/training/.test(typeKey.toLowerCase()) ? `training:${index}` : "");
      return apiId ? { ...item, documentId: apiId } : item;
    });
  }
  if (!isRecord(value)) return [];
  if (Array.isArray(value.documents)) return documentEntries(value.documents);

  const out: LooseRecord[] = [];
  for (const [key, entry] of Object.entries(value)) {
    if (key === "documents" || key === "reviews" || key === "checklist") continue;

    if (Array.isArray(entry)) {
      entry.forEach((item, index) => {
        const apiId =
          resolveDocumentApiId(key, index) ||
          resolveDocumentApiId(
            pickText(asRecord(item), ["documentId", "type", "kind"]),
            index,
          ) ||
          `training:${index}`;
        if (typeof item === "string") {
          out.push({ type: key, documentId: apiId, url: item });
          return;
        }
        out.push({
          ...(isRecord(item) ? item : {}),
          type: key,
          documentId: apiId,
        });
      });
      continue;
    }

    if (typeof entry === "string") {
      const apiId = resolveDocumentApiId(key);
      if (!apiId) continue;
      out.push({ type: key, documentId: apiId, url: entry });
      continue;
    }

    if (isRecord(entry)) {
      const apiId =
        resolveDocumentApiId(key) ||
        resolveDocumentApiId(
          pickText(entry, ["documentId", "type", "kind", "key"]),
        );
      if (!apiId && !pickText(entry, ["url", "fileUrl", "href"])) continue;
      out.push({
        ...entry,
        type: key,
        ...(apiId ? { documentId: apiId } : {}),
      });
    }
  }
  return out;
}

const DEFAULT_DOC_CHECKLIST = [
  { id: "name", label: "Name matches the application" },
  { id: "valid", label: "Document looks valid and unedited" },
  { id: "complete", label: "All required fields are visible" },
  { id: "clear", label: "Clear, complete and not edited" },
];

function mapVerificationDocument(
  doc: LooseRecord,
  index: number,
): VerificationDocument {
  const typeKey = pickText(doc, [
    "documentId",
    "type",
    "kind",
    "documentType",
    "category",
    "key",
  ]);
  const trainingMatch = /^training:(\d+)$/.exec(typeKey);
  const apiId =
    resolveDocumentApiId(
      typeKey,
      trainingMatch ? Number(trainingMatch[1]) : undefined,
    ) ||
    resolveDocumentApiId(rowId(doc)) ||
    (trainingMatch ? typeKey : "") ||
    typeKey ||
    `doc-${index}`;
  const title =
    DOCUMENT_TITLE_BY_ID[apiId] ||
    (trainingMatch
      ? `Training document ${Number(trainingMatch[1]) + 1}`
      : "") ||
    pickText(doc, ["title", "label", "typeLabel"]) ||
    (typeKey ? humanize(typeKey) : "") ||
    pickText(doc, ["name", "fileName"]) ||
    `Document ${index + 1}`;
  const fileName =
    pickText(doc, ["fileName", "originalName", "name", "filename"]) || title;
  const verified = isPassed(doc.status ?? doc.reviewStatus);
  const extracted = asRecord(
    firstDefined(doc.extracted, doc.details, doc.metadata, doc.ocr),
  );
  const previewLines = entryRows(extracted).map(
    (row) => `${row.label}: ${row.value}`,
  );
  const comparisonRaw = arrayOrEntries(doc.comparison);
  const checklistRaw = arrayOrEntries(doc.checklist);
  const uploaded = firstDefined(doc.uploadedAt, doc.createdAt, doc.submittedAt);
  return {
    id: apiId,
    title,
    fileName,
    sizeLabel: sizeLabelOf(doc) || "—",
    uploadedLabel: uploaded ? `uploaded ${dateOnly(uploaded)}` : "",
    status: verified ? "verified" : "needs_review",
    kind: documentKind(`${apiId} ${typeKey} ${title} ${fileName}`),
    previewTitle: title.toUpperCase(),
    previewLines: previewLines.length ? previewLines : [fileName],
    comparison: comparisonRaw.map((row) => ({
      field: pickText(row, ["field", "label", "name"], "—"),
      onApplication: pickText(row, ["onApplication", "application", "expected"], "—"),
      onDocument: pickText(row, ["onDocument", "document", "actual"], "—"),
    })),
    checklist: checklistRaw.length
      ? checklistRaw.map((item, itemIndex) => ({
          id: rowId(item) || `item-${itemIndex}`,
          label: pickText(item, ["label", "title", "name"], "Check"),
          checked: bool(item.checked, isPassed(item.status)),
        }))
      : DEFAULT_DOC_CHECKLIST.map((item) => ({ ...item, checked: verified })),
  };
}

function mapVerificationReference(
  reference: LooseRecord,
  index: number,
): VerificationReference {
  const confirmed =
    isPassed(reference.status) ||
    Boolean(reference.confirmedAt) ||
    reference.confirmed === true;
  return {
    id: rowId(reference) || `ref-${index + 1}`,
    index: index + 1,
    name: personName(reference) || "Unnamed reference",
    role: pickText(reference, ["role", "title", "occupation"], "Referee"),
    phone: pickText(reference, ["phone", "phoneNumber", "mobile"], "—"),
    relationship: pickText(
      reference,
      ["relationship", "relation", "relationshipToApplicant"],
      "—",
    ),
    status: confirmed ? "confirmed" : "not_reached",
  };
}

function checkStatusOf(
  id: string,
  passed: boolean,
): { status: VerificationCheckStatus; statusLabel: string } {
  if (!passed) return { status: "in_review", statusLabel: "In Review" };
  if (id === "background") return { status: "clear", statusLabel: "Clear" };
  if (id === "references") return { status: "confirmed", statusLabel: "Confirmed" };
  if (id === "training") return { status: "checked", statusLabel: "Checked" };
  return { status: "verified", statusLabel: "Verified" };
}

export function mapVerificationDetail(
  data: unknown,
  fallbackId: string,
): VerificationDetail {
  const root = asRecord(data);
  const verification = asRecord(root.verification);
  const applicant = asRecord(root.applicant);
  const services = asRecord(root.services);
  const experience = asRecord(root.experience);
  const availability = asRecord(root.availability);
  const rates = asRecord(root.rates);
  const declarations = asRecord(root.declarations);
  const nests = ["applicant", "caregiver", "user", "profile"];
  const sources = [applicant, verification, root];

  const name =
    personName(applicant, ["user", "profile"]) ||
    personName(verification, nests) ||
    personName(root, nests) ||
    "Unnamed applicant";
  const firstName =
    textFrom([applicant, verification], ["firstName", "first_name"]) ||
    firstWord(name, name);
  const status = mapVerificationStatus(verification.status ?? root.status);
  const rawStatus = normStatus(verification.status ?? root.status);
  const statusLabel =
    status === "approved"
      ? "Approved"
      : status === "rejected"
        ? "Rejected"
        : rawStatus === "needs_info"
          ? "Info requested"
          : "Pending review";

  const documents = documentEntries(
    firstDefined(
      root.verificationDocuments,
      verification.documents,
      verification.verificationDocuments,
      root.documents,
    ),
  ).map(mapVerificationDocument);

  const references = asArray(
    firstDefined(root.references, verification.references, declarations.references),
  ).map(mapVerificationReference);

  const rawChecks = arrayOrEntries(
    firstDefined(verification.checks, root.checks),
  );
  let checks: VerificationCheck[];
  if (rawChecks.length) {
    checks = rawChecks.map((item, index) => {
      const id = rowId(item) || normStatus(item.key ?? item.type) || `check-${index}`;
      const passed = isPassed(item.status ?? item.result);
      const mapped = checkStatusOf(id, passed);
      const note = pickText(item, ["note", "detail", "description"]);
      return {
        id,
        label: pickText(item, ["label", "title", "name"], humanize(id)),
        status: mapped.status,
        statusLabel: pickText(item, ["statusLabel"]) || mapped.statusLabel,
        note: note || undefined,
      };
    });
  } else {
    const docCheck = (
      kind: VerificationDocument["kind"],
      id: string,
      label: string,
    ): VerificationCheck => {
      const docs = documents.filter((doc) => doc.kind === kind);
      const passed = docs.length > 0 && docs.every((doc) => doc.status === "verified");
      return {
        id,
        label,
        ...checkStatusOf(id, passed),
        note: docs.length === 0 ? "Not uploaded" : undefined,
      };
    };
    const confirmedRefs = references.filter(
      (item) => item.status === "confirmed",
    ).length;
    const backgroundRaw = firstDefined(
      verification.backgroundCheck,
      root.backgroundCheck,
      declarations.backgroundCheck,
      verification.background,
    );
    checks = [
      docCheck("identity", "identity", "Identity (NIN)"),
      {
        id: "background",
        label: "Background Check",
        ...checkStatusOf("background", isPassed(backgroundRaw)),
      },
      docCheck("address", "address", "Proof of Address"),
      {
        id: "references",
        label: "References",
        ...checkStatusOf(
          "references",
          references.length > 0 && confirmedRefs === references.length,
        ),
        note: `${confirmedRefs} of ${references.length} confirmed`,
      },
      docCheck("training", "training", "Training Certificates"),
    ];
  }

  const travelKm = num(
    firstDefined(services.travelDistanceKm, services.travelDistance, services.maxTravelKm),
    0,
  );
  const availabilityText =
    typeof root.availability === "string"
      ? root.availability
      : textFrom([availability], ["summary", "label", "description"]) ||
        summarize(availability);
  const ratesText =
    typeof root.rates === "string"
      ? root.rates
      : textFrom([rates], ["summary", "label"]) || summarize(rates, true);
  const experienceText =
    typeof root.experience === "string"
      ? root.experience
      : textFrom(
          [experience, applicant, verification],
          ["experienceLabel", "yearsLabel", "yearsOfExperience", "years", "level"],
          "—",
        );

  return {
    id: rowId(verification) || fallbackId,
    name,
    firstName,
    email: textFrom([applicant, verification], ["email"]),
    initials: safeInitials(name),
    status,
    statusLabel,
    appliedLabel: `Applied ${dateOnly(
      firstDefined(
        verification.submittedAt,
        verification.appliedAt,
        verification.createdAt,
        root.submittedAt,
      ),
    )}.`,
    specializations: listFrom(
      [services, applicant, verification],
      ["specializations", "careTypes", "careType", "specialization"],
    ),
    skills: listFrom([services, experience, applicant], ["skills", "caregivingSkills"]),
    arrangements: listFrom(
      [services, availability, verification],
      ["arrangements", "arrangement", "workArrangements"],
    ),
    languages: listFrom(
      [applicant, services, experience, verification],
      ["languages", "spokenLanguages"],
    ),
    experience: experienceText,
    gender: textFrom(sources, ["gender", "sex"], "—"),
    phone: textFrom(sources, ["phone", "phoneNumber", "mobile"], "—"),
    primaryCareSetting: textFrom(
      [services, experience, verification],
      ["primaryCareSetting", "careSetting", "primarySetting"],
      "—",
    ),
    areas: listFrom([services, availability, applicant], ["areas", "serviceAreas", "locations", "area"]),
    travelLabel: travelKm > 0 ? `Areas (up to ${travelKm} km)` : "Areas",
    availability: availabilityText || "—",
    ratesLabel: ratesText || "—",
    about: textFrom(
      [applicant, verification, experience, root],
      ["about", "aboutMe", "bio", "summary", "description"],
      "—",
    ),
    adminNote: textFrom([verification, root], ["adminNote", "adminNotes", "note", "notes"]),
    documents,
    references,
    checks,
  };
}

/* ------------------------------------------------------------------ */
/* Caregiver profile                                                   */
/* ------------------------------------------------------------------ */

function mapQualification(
  item: LooseRecord,
  index: number,
): AdminCaregiverQualification {
  const raw = normStatus(item.status ?? item.state);
  const status: AdminCaregiverQualification["status"] = FAILED.has(raw) || raw.includes("expire")
    ? "expired"
    : raw.includes("reference")
      ? "reference_checked"
      : PASSED.has(raw) && raw !== "accepted"
        ? "checked"
        : "accepted";
  const defaultLabel: Record<AdminCaregiverQualification["status"], string> = {
    checked: "Checked",
    reference_checked: "Reference checked",
    accepted: "Accepted",
    expired: "Expired",
  };
  return {
    id: rowId(item) || `qual-${index}`,
    title: pickText(item, ["title", "name", "label", "qualification"], "Qualification"),
    detail: pickText(item, ["detail", "description", "issuer", "institution", "issuedBy"]),
    status,
    statusLabel: pickText(item, ["statusLabel"]) || humanize(raw) || defaultLabel[status],
  };
}

function bookingBadge(status: unknown): "held" | "completed" | "cancelled" {
  const raw = normStatus(status);
  if (raw.includes("cancel") || raw === "declined" || raw === "expired") {
    return "cancelled";
  }
  if (raw.includes("complet") || raw === "released") return "completed";
  return "held";
}

export function mapCaregiverProfile(
  data: unknown,
  extras: {
    bookings?: unknown;
    reviews?: unknown;
    earnings?: unknown;
  },
  fallbackId: string,
): AdminCaregiverProfile {
  const root = asRecord(data);
  const caregiver = asRecord(root.caregiver);
  const user = asRecord(caregiver.user);
  const services = asRecord(root.services);
  const ratesRaw = asRecord(root.rates);
  const reputation = asRecord(root.reputation);
  const counts = asRecord(root.counts);
  const earningsRoot = asRecord(
    firstDefined(asRecord(extras.earnings).earnings, extras.earnings, root.earnings),
  );
  const statusRecord = asRecord(root.status);
  const personal = [caregiver, user, root];

  const name = personName(caregiver, ["user", "profile"]) || personName(root) || "Unnamed caregiver";
  const statusRaw = firstDefined(
    statusRecord.account,
    statusRecord.accountStatus,
    statusRecord.status,
    caregiver.status,
    caregiver.accountStatus,
    typeof root.status === "string" ? root.status : undefined,
  );
  const status = mapCaregiverStatus(statusRaw);

  const bookingsRaw = arrayOrEntries(
    firstDefined(asRecord(extras.bookings).bookings, extras.bookings, root.bookings),
  );
  const bookings: AdminCaregiverBooking[] = bookingsRaw.map((row, index) => {
    const id = rowId(row) || `booking-${index}`;
    const careseeker = asRecord(row.careseeker ?? row.client);
    const start = firstDefined(row.startDate, row.startsAt, row.startAt);
    const end = firstDefined(row.endDate, row.endsAt, row.endAt);
    return {
      id,
      code:
        pickText(row, ["code", "reference", "bookingCode"]) ||
        `#${id.slice(0, 8).toUpperCase()}`,
      title:
        pickText(row, ["careseekerName", "clientName"]) ||
        personName(careseeker) ||
        "Booking",
      subtitle: pickDeep(row, ["serviceLabel", "careType", "service", "arrangement"], ["service"]),
      dates:
        pickText(row, ["dateRange"]) ||
        (start && end
          ? `${dateOnly(start)} to ${dateOnly(end)}`
          : dateOnly(firstDefined(start, row.createdAt))),
      priceLabel: moneyLabel(firstDefined(row.amount, row.price, row.total, row.agreedPrice)),
      status: bookingBadge(row.status),
    };
  });
  const activeBooking = bookingsRaw.find((row) => {
    const raw = normStatus(row.status);
    return (
      raw !== "" &&
      !raw.includes("complet") &&
      !raw.includes("cancel") &&
      raw !== "declined" &&
      raw !== "expired" &&
      raw !== "pending"
    );
  });

  const reviewsRaw = arrayOrEntries(
    firstDefined(asRecord(extras.reviews).reviews, extras.reviews, root.reviews),
  );
  const reviews: AdminCaregiverReview[] = reviewsRaw.map((row, index) => ({
    id: rowId(row) || `review-${index}`,
    author:
      pickText(row, ["authorName", "reviewerName"]) ||
      personName(asRecord(row.author ?? row.reviewer ?? row.careseeker)) ||
      "Careseeker",
    rating: (() => {
      const value = num(row.rating ?? row.score, 0);
      return value ? value.toFixed(1) : "—";
    })(),
    dateLabel: dateOnly(firstDefined(row.createdAt, row.date)),
    body: pickText(row, ["body", "comment", "text", "review"]),
  }));

  const rawRating = num(
    firstDefined(reputation.rating, reputation.averageRating, caregiver.rating),
    0,
  );
  const reviewCount = num(
    firstDefined(
      reputation.reviewCount,
      reputation.totalReviews,
      counts.reviews,
      reviews.length,
    ),
    0,
  );

  const qualifications = asArray(
    firstDefined(root.qualifications, caregiver.qualifications),
  ).map(mapQualification);

  const checksRaw = arrayOrEntries(firstDefined(root.checks, caregiver.checks));
  const checks: AdminCaregiverCheck[] = checksRaw.map((item, index) => {
    const raw = statusText(item.status ?? item.result);
    const tone: AdminCaregiverCheck["tone"] = FAILED.has(raw)
      ? "danger"
      : PASSED.has(raw)
        ? "success"
        : "warning";
    const children = asArray(item.children ?? item.references).map((child) => ({
      name: personName(child) || pickText(child, ["name", "label"], "—"),
      detail: [pickText(child, ["role"]), pickText(child, ["phone"])]
        .filter(Boolean)
        .join(" · "),
      statusLabel: humanize(statusText(child.status)) || "—",
    }));
    return {
      id: rowId(item) || `check-${index}`,
      label: pickText(item, ["label", "title", "name"], "Check"),
      statusLabel: pickText(item, ["statusLabel"]) || humanize(raw) || "Pending",
      tone,
      note: pickText(item, ["note", "detail", "description"]) || undefined,
      children: children.length ? children : undefined,
    };
  });

  const documents: AdminCaregiverDocument[] = arrayOrEntries(
    firstDefined(root.documents, caregiver.documents, root.verificationDocuments),
  ).map((doc, index) => ({
    id: rowId(doc) || `doc-${index}`,
    fileName: pickText(doc, ["fileName", "originalName", "name", "title"], "Document"),
    sizeLabel: sizeLabelOf(doc) || "—",
    uploadedLabel: dateOnly(firstDefined(doc.uploadedAt, doc.createdAt)),
  }));

  const bank = asRecord(
    firstDefined(earningsRoot.bank, earningsRoot.payoutAccount, root.bank),
  );
  const accountNumber = pickText(bank, ["accountNumber", "number"]);
  const payoutAccount =
    pickText(earningsRoot, ["payoutAccount", "payoutAccountLabel"]) ||
    [
      pickText(bank, ["bankName", "name"]),
      accountNumber ? `**** ${accountNumber.slice(-4)}` : "",
    ]
      .filter(Boolean)
      .join(" ") ||
    "—";

  const rates = entryRows(
    asRecord(firstDefined(ratesRaw.rates, ratesRaw.values, ratesRaw)),
    true,
  );
  const availabilityRaw = firstDefined(
    root.availability,
    services.availability,
    caregiver.availability,
  );
  const availability = Array.isArray(availabilityRaw)
    ? [{ label: "Schedule", value: listOf(availabilityRaw).join(", ") }]
    : entryRows(asRecord(availabilityRaw));

  const openReports = num(
    firstDefined(counts.openReports, counts.reports, caregiver.openReports),
    0,
  );
  const responseValue = num(
    firstDefined(reputation.responseRate, caregiver.responseRate),
    -1,
  );
  const responseRate =
    responseValue < 0
      ? "—"
      : `${Math.round(responseValue <= 1 ? responseValue * 100 : responseValue)}%`;

  const travel = num(
    firstDefined(services.travelDistanceKm, services.travelDistance, caregiver.travelDistanceKm),
    0,
  );
  const fullName = textFrom(personal, ["fullName", "legalName"]) || name;

  return {
    id: rowId(caregiver) || fallbackId,
    name,
    firstName: textFrom([caregiver, user], ["firstName", "first_name"]) || firstWord(name, name),
    fullName,
    email: textFrom(personal, ["email"], "—"),
    phone: textFrom(personal, ["phone", "phoneNumber", "mobile"], "—"),
    initials: safeInitials(name),
    rating: rawRating ? rawRating.toFixed(1) : "—",
    reviewCount,
    idVerified:
      bool(firstDefined(caregiver.idVerified, statusRecord.idVerified), false) ||
      PASSED.has(normStatus(firstDefined(caregiver.verificationStatus, statusRecord.verification))),
    status,
    statusLabel: caregiverStatusStyles[status].label,
    bio: textFrom([caregiver, services, root], ["bio", "about", "aboutMe", "description"], "—"),
    experience: textFrom(
      [services, caregiver],
      ["experienceLabel", "experience", "yearsOfExperience"],
      "—",
    ),
    careType: textFrom([services, caregiver], ["careTypeLabel", "careType", "category"], "—"),
    primaryCareSetting: textFrom(
      [services, caregiver],
      ["primaryCareSetting", "careSetting"],
      "—",
    ),
    gender: textFrom(personal, ["gender", "sex"], "—"),
    longestLiveIn: textFrom([services, caregiver], ["longestLiveIn", "longestLiveInLabel"], "—"),
    travelDistance: travel > 0 ? `Up to ${travel} km` : textFrom([services], ["travelDistanceLabel"], "—"),
    specializations: listFrom([services, caregiver], ["specializations", "careTypes", "specialization"]),
    skills: listFrom([services, caregiver], ["skills", "caregivingSkills"]),
    arrangements: listFrom([services, caregiver], ["arrangements", "arrangement", "workArrangements"]),
    languages: listFrom([services, caregiver, user], ["languages", "spokenLanguages"]),
    areas: listFrom([services, caregiver], ["areas", "serviceAreas", "locations"]),
    dateOfBirth: dateOnly(firstDefined(caregiver.dateOfBirth, user.dateOfBirth, caregiver.dob)),
    address: pickDeep(caregiver, ["address", "homeAddress", "street"], ["user", "profile", "address"], "—"),
    state: pickDeep(caregiver, ["state"], ["user", "profile", "address"], "—"),
    lga: pickDeep(caregiver, ["lga", "localGovernment"], ["user", "profile", "address"], "—"),
    joinedLabel: dateOnly(firstDefined(caregiver.createdAt, caregiver.joinedAt, user.createdAt)),
    lastActiveLabel: formatDateLabel(
      firstDefined(caregiver.lastActiveAt, caregiver.lastLoginAt, user.lastActiveAt),
    ),
    openReports: openReports > 0 ? String(openReports) : "None",
    responseRate,
    passwordResetLabel:
      formatDateLabel(firstDefined(caregiver.passwordResetAt, user.passwordResetAt)) === "—"
        ? undefined
        : formatDateLabel(firstDefined(caregiver.passwordResetAt, user.passwordResetAt)),
    rates,
    availability,
    qualifications,
    expiredQualifications: qualifications.filter((item) => item.status === "expired").length,
    verificationIssues: checks.filter((item) => item.tone !== "success").length,
    checks,
    documents,
    bookings,
    earnings: {
      totalEarnedLabel: moneyLabel(
        firstDefined(earningsRoot.total, earningsRoot.totalEarned, earningsRoot.totalEarnings),
        "₦0",
      ),
      onHoldLabel: moneyLabel(
        firstDefined(earningsRoot.onHold, earningsRoot.held, earningsRoot.pending),
        "₦0",
      ),
      availableLabel: moneyLabel(
        firstDefined(earningsRoot.available, earningsRoot.availableBalance, earningsRoot.balance),
        "₦0",
      ),
      payoutAccount,
    },
    reviews,
    activeBookingCode: activeBooking
      ? pickText(activeBooking, ["code", "reference", "bookingCode"]) ||
        `#${rowId(activeBooking).slice(0, 8).toUpperCase()}`
      : undefined,
  };
}

/* ------------------------------------------------------------------ */
/* Careseeker profile + loved one                                      */
/* ------------------------------------------------------------------ */

function careseekerBookingStatus(
  value: unknown,
): AdminCareseekerBooking["status"] {
  const raw = normStatus(value);
  if (raw.includes("complet")) return "completed";
  if (raw === "declined" || raw.includes("cancel") || raw === "expired") {
    return "declined";
  }
  if (raw === "accepted" || raw === "confirmed" || raw.includes("progress")) {
    return "accepted";
  }
  if (raw === "paid" || raw.includes("held") || raw.includes("escrow")) {
    return "held";
  }
  return "pending";
}

function mapLovedOneSummary(
  recipient: LooseRecord,
  index: number,
): AdminLovedOneSummary {
  const name = personName(recipient) || "Loved one";
  const age = num(recipient.age, 0);
  const relationship = pickText(recipient, ["relationship", "relation"]);
  const area = pickDeep(recipient, ["area", "city", "state"], ["address"]);
  return {
    id: rowId(recipient) || `recipient-${index}`,
    name,
    initials: safeInitials(name),
    profileComplete:
      bool(firstDefined(recipient.profileComplete, recipient.isComplete), false) ||
      PASSED.has(normStatus(recipient.profileStatus)),
    detail:
      pickText(recipient, ["detail", "summary"]) ||
      [relationship, age ? `${age} years` : "", area].filter(Boolean).join(", ") ||
      "—",
    careNote: pickText(recipient, ["careNote", "note", "careSummary"]),
  };
}

export function mapCareseekerProfile(
  data: unknown,
  extras: { recipients?: unknown; bookings?: unknown },
  fallbackId: string,
): AdminCareseekerProfile {
  const root = asRecord(data);
  const careseeker = asRecord(root.careseeker);
  const user = asRecord(careseeker.user);
  const onboarding = asRecord(root.onboarding);
  const counts = asRecord(root.counts);
  const sources = [careseeker, user, root];

  const name = displayPersonName(
    personName(careseeker, ["user", "profile"]) ||
      personName(root) ||
      "Unnamed careseeker",
  );
  const status = mapCareseekerStatus(
    firstDefined(careseeker.status, careseeker.accountStatus, root.status),
  );
  const avatarUrl =
    pickText(
      careseeker,
      ["avatarUrl", "photoUrl", "imageUrl", "profilePhotoUrl", "avatar"],
    ) ||
    pickText(user, ["avatarUrl", "photoUrl", "imageUrl", "avatar"]) ||
    null;

  const recipientRows = arrayOrEntries(
    firstDefined(
      asRecord(extras.recipients).recipients,
      extras.recipients,
      root.recipients,
      careseeker.recipients,
      onboarding.recipients,
    ),
  );

  const recentBookings = arrayOrEntries(
    firstDefined(
      asRecord(extras.bookings).bookings,
      extras.bookings,
      root.recentBookings,
      root.bookings,
    ),
  );
  const bookings: AdminCareseekerBooking[] = recentBookings.map((row, index) => {
    const id = rowId(row) || `booking-${index}`;
    const caregiverName =
      pickText(row, ["caregiverName"]) || personName(asRecord(row.caregiver)) || "—";
    return {
      id,
      caregiverName,
      caregiverInitials: safeInitials(caregiverName),
      code:
        pickText(row, ["code", "reference", "bookingCode"]) ||
        `#${id.slice(0, 8).toUpperCase()}`,
      careType: pickDeep(row, ["serviceLabel", "careType", "service", "arrangement"], ["service"], "—"),
      dateLabel: dateOnly(firstDefined(row.startDate, row.startsAt, row.startAt, row.createdAt)),
      priceLabel: moneyLabel(firstDefined(row.amount, row.price, row.total, row.agreedPrice)),
      status: careseekerBookingStatus(row.status),
    };
  });

  const reports = arrayOrEntries(root.recentReports);
  const reportsFiled = num(firstDefined(counts.reports, counts.reportsFiled, reports.length), 0);
  const reviewsLeft = num(firstDefined(counts.reviews, counts.reviewsLeft), 0);

  const explicitActivity = arrayOrEntries(root.recentActivity);
  const recentActivity: AdminCareseekerActivity[] = explicitActivity.length
    ? explicitActivity.map((item, index) => ({
        id: rowId(item) || `activity-${index}`,
        text: pickText(item, ["text", "title", "action", "message"], "Activity"),
        timeLabel: formatDateLabel(firstDefined(item.createdAt, item.at, item.timestamp)),
      }))
    : [
        ...recentBookings.map((row, index) => ({
          id: `booking-${rowId(row) || index}`,
          text: `Booking ${pickText(row, ["code", "reference"]) || `#${rowId(row).slice(0, 8).toUpperCase()}`} (${humanize(normStatus(row.status)) || "updated"})`,
          timeLabel: formatDateLabel(firstDefined(row.updatedAt, row.createdAt)),
        })),
        ...reports.map((row, index) => ({
          id: `report-${rowId(row) || index}`,
          text: `Filed report ${pickText(row, ["code", "title", "category"], "")}`.trim(),
          timeLabel: formatDateLabel(row.createdAt),
        })),
      ];

  const phoneVerifiedRaw = firstDefined(
    careseeker.phoneVerified,
    user.phoneVerified,
    careseeker.isPhoneVerified,
  );
  const phoneVerifiedAt = firstDefined(careseeker.phoneVerifiedAt, user.phoneVerifiedAt);
  const phoneVerified =
    phoneVerifiedAt
      ? `Yes, ${dateOnly(phoneVerifiedAt)}`
      : phoneVerifiedRaw === undefined
        ? "—"
        : phoneVerifiedRaw
          ? "Yes"
          : "No";
  const resetAt = firstDefined(careseeker.passwordResetAt, user.passwordResetAt);

  return {
    id: rowId(careseeker) || fallbackId,
    name,
    firstName:
      displayPersonName(
        textFrom([careseeker, user], ["firstName", "first_name"]) ||
          firstWord(name, name),
      ),
    initials: safeInitials(name),
    avatarUrl: avatarUrl || null,
    accountType: textFrom(
      [careseeker, onboarding],
      ["accountType", "type", "bookingFor", "onboardingType"],
      "Family",
    ),
    status,
    statusLabel: careseekerStatusStyles[status].label,
    area: pickDeep(careseeker, ["area", "location", "city", "state"], ["user", "profile", "address"], "—"),
    email: textFrom(sources, ["email"], "—"),
    phone: textFrom(sources, ["phone", "phoneNumber", "mobile"], "—"),
    joinedLabel: dateOnly(firstDefined(careseeker.createdAt, careseeker.joinedAt, user.createdAt)),
    lovedOnes: recipientRows.map(mapLovedOneSummary),
    bookings,
    account: {
      phoneVerified,
      lastActive: formatDateLabel(
        firstDefined(careseeker.lastActiveAt, careseeker.lastLoginAt, user.lastActiveAt),
      ),
      reportsFiled: reportsFiled > 0 ? String(reportsFiled) : "None",
      reviewsLeft: String(reviewsLeft),
      passwordReset: resetAt ? formatDateLabel(resetAt) : undefined,
    },
    recentActivity,
  };
}

export function mapLovedOneProfile(
  recipientData: unknown,
  careseekerData: unknown,
  ids: { careseekerId: string; lovedOneId: string },
): AdminLovedOneProfile {
  const wrapper = asRecord(recipientData);
  const root = asRecord(firstDefined(wrapper.recipient, wrapper.lovedOne, wrapper));
  const health = asRecord(firstDefined(root.health, wrapper.health));
  const address = asRecord(root.address);
  const emergency = asRecord(
    firstDefined(root.emergencyContact, wrapper.emergencyContact),
  );
  const careseekerRoot = asRecord(careseekerData);
  const careseekerRec = asRecord(careseekerRoot.careseeker ?? careseekerRoot);
  const managedByName =
    personName(careseekerRec, ["user", "profile"]) ||
    pickText(root, ["managedByName", "careseekerName"]) ||
    "Careseeker";

  const name = personName(root) || "Loved one";
  const dob = firstDefined(root.dateOfBirth, root.dob);
  const dobDate = dob ? new Date(str(dob)) : null;
  const ageFromDob =
    dobDate && !Number.isNaN(dobDate.getTime())
      ? Math.max(
          0,
          Math.floor((Date.now() - dobDate.getTime()) / (365.25 * 24 * 3600 * 1000)),
        )
      : 0;
  const age = num(root.age, ageFromDob);
  const conditions = listOf(
    firstDefined(health.conditions, root.conditions, root.medicalConditions),
  ).map((label, index) => ({
    label,
    tone: index % 2 === 0 ? ("blue" as const) : ("purple" as const),
  }));
  const languages = listOf(firstDefined(root.languages, root.spokenLanguages));
  const sources = [root, health, address];

  const currentRaw = asRecord(
    firstDefined(root.currentBooking, wrapper.currentBooking, root.activeBooking),
  );
  const hasCurrent = Object.keys(currentRaw).length > 0;
  const currentCode = pickText(currentRaw, ["code", "reference", "bookingCode"]);
  const careTeam = asArray(
    firstDefined(root.careTeam, wrapper.careTeam, root.caregivers),
  ).map((member, index) => {
    const memberName = personName(member, ["caregiver"]) || "Caregiver";
    return {
      id: rowId(member) || `member-${index}`,
      name: memberName,
      initials: safeInitials(memberName),
      role: pickText(member, ["role", "detail", "serviceLabel", "careType"], "Caregiver"),
    };
  });
  const emergencyName = personName(emergency) || "—";

  return {
    id: rowId(root) || ids.lovedOneId,
    name,
    firstName: firstWord(name, name),
    initials: safeInitials(name),
    profileComplete:
      bool(firstDefined(root.profileComplete, root.isComplete), false) ||
      PASSED.has(normStatus(root.profileStatus)),
    managedById: ids.careseekerId,
    managedByName,
    managedByRelation: pickText(root, ["managedByRelation", "relationship", "relation"], "family").toLowerCase(),
    updatedLabel: `Updated ${dateOnly(firstDefined(root.updatedAt, root.createdAt))}`,
    age,
    bornLabel: dob ? `Born ${dateOnly(dob)}` : "—",
    livesIn: textFrom(sources, ["livesIn", "area", "city", "state"], "—"),
    lga: textFrom(sources, ["lga", "localGovernment"], "—"),
    speaks: languages.join(", ") || "—",
    prefers: textFrom([root], ["preferredLanguage", "languagePreference"]),
    careType: textFrom([root], ["careTypeLabel", "careType", "careNeeded"], "—"),
    careTypeDetail: textFrom([root], ["careTypeDetail", "careLevel"]),
    fullName: personName(root) || name,
    relationship: textFrom([root], ["relationship", "relation"], "—"),
    dateOfBirth: dob ? `${dateOnly(dob)}${age ? ` (${age} years)` : ""}` : "—",
    gender: textFrom([root], ["gender", "sex"], "—"),
    homeAddress:
      textFrom([root, address], ["homeAddress", "address", "street", "fullAddress"], "") ||
      "—",
    conditions,
    mobility: textFrom([health, root], ["mobility", "mobilityLevel"], "—"),
    allergies: textFrom([health, root], ["allergies"], "—"),
    medicines: textFrom([health, root], ["medicines", "medications", "medicationSummary"], "—"),
    currentBooking: hasCurrent
      ? {
          statusLabel:
            bookingListStatusStyles[mapBookingStatus(currentRaw.status)].label,
          code: currentCode || `#${rowId(currentRaw).slice(0, 8).toUpperCase()}`,
          title: pickText(currentRaw, ["title", "serviceLabel", "careType"], "Current booking"),
          detail: pickText(currentRaw, ["detail", "summary"]),
        }
      : undefined,
    careTeam,
    emergencyContact: {
      name: emergencyName,
      initials: safeInitials(emergencyName),
      relation: pickText(emergency, ["relationship", "relation"], "Contact"),
      phone: pickText(emergency, ["phone", "phoneNumber"], "—"),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Booking detail                                                      */
/* ------------------------------------------------------------------ */

const STEP_DEFS: Array<{
  id: string;
  label: string;
  keys: string[];
}> = [
  { id: "requested", label: "Requested", keys: ["createdAt", "requestedAt"] },
  { id: "confirmed", label: "Confirmed", keys: ["acceptedAt", "confirmedAt", "paidAt"] },
  { id: "in_progress", label: "In progress", keys: ["startedAt", "checkInAt", "startAt"] },
  { id: "awaiting", label: "Awaiting confirmation", keys: ["endedAt", "checkOutAt", "endAt"] },
  { id: "completed", label: "Completed", keys: ["completedAt", "releasedAt"] },
];

const STEP_INDEX: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  in_progress: 2,
  awaiting_completion: 3,
  disputed: 3,
  completed: 4,
};

function timelineTone(text: string): AdminBookingTimelineItem["tone"] {
  const lower = text.toLowerCase();
  if (/(cancel|refund|dispute|fail|reject|declin)/.test(lower)) return "danger";
  if (/(complet|paid|releas|confirm|accept|verified)/.test(lower)) return "success";
  if (/(await|pending|warn|late|overdue)/.test(lower)) return "warning";
  return "info";
}

export function mapBookingDetail(
  data: unknown,
  fallbackId: string,
): AdminBookingDetail {
  const root = asRecord(data);
  const booking = asRecord(root.booking);
  const people = asRecord(root.people);
  const money = asRecord(root.money);
  const payment = asRecord(firstDefined(booking.payment, root.payment));
  const careseeker = asRecord(firstDefined(people.careseeker, booking.careseeker, booking.client));
  const caregiver = asRecord(firstDefined(people.caregiver, booking.caregiver));
  const lovedOne = asRecord(
    firstDefined(
      people.recipient,
      people.lovedOne,
      people.careRecipient,
      booking.recipient,
      booking.lovedOne,
      booking.careRecipient,
    ),
  );

  const id = rowId(booking) || fallbackId;
  const code =
    pickText(booking, ["code", "reference", "bookingCode", "bookingRef", "ref"]) ||
    `#${id.slice(0, 8).toUpperCase()}`;
  const status = mapBookingStatus(firstDefined(booking.status, root.status));
  const pay = mapPaymentStatus(
    firstDefined(
      payment.status,
      money.status,
      money.paymentStatus,
      booking.paymentStatus,
      booking.escrowStatus,
    ),
  );

  const careseekerName =
    pickText(booking, ["careseekerName", "clientName"]) || personName(careseeker, ["user"]) || "Careseeker";
  const caregiverName =
    pickText(booking, ["caregiverName"]) || personName(caregiver, ["user"]) || "Caregiver";
  const lovedOneName = personName(lovedOne) || pickText(booking, ["recipientName", "lovedOneName"]) || "—";
  const lovedOneAge = num(lovedOne.age, 0);
  const careseekerId = rowId(careseeker) || pickText(booking, ["careseekerId", "clientId"]);
  const recipientId = rowId(lovedOne) || pickText(booking, ["recipientId", "lovedOneId"]);

  const lifecycle: AdminBookingDetail["lifecycle"] =
    pay === "refunded"
      ? "refunded"
      : status === "completed" || pay === "released"
        ? "completed"
        : status === "in_progress" ||
            status === "awaiting_completion" ||
            status === "confirmed" ||
            status === "disputed"
          ? "awaiting_confirmation"
          : "closed";

  const headerStatusTone: AdminBookingDetail["headerStatusTone"] =
    status === "completed"
      ? "success"
      : status === "cancelled" || status === "disputed"
        ? "danger"
        : status === "awaiting_completion"
          ? "warning"
          : "info";
  const headerStatusLabel =
    pay === "refunded"
      ? "Refunded"
      : bookingListStatusStyles[status].label;

  const stepKeyDates = STEP_DEFS.map((def) =>
    firstDefined(...def.keys.map((key) => booking[key])),
  );
  let currentIndex = STEP_INDEX[status];
  if (currentIndex === undefined) {
    currentIndex = 0;
    stepKeyDates.forEach((value, index) => {
      if (value) currentIndex = index;
    });
  }
  const steps: AdminBookingStep[] = STEP_DEFS.map((def, index) => ({
    id: def.id,
    label: def.label,
    detail: stepKeyDates[index] ? formatDateLabel(stepKeyDates[index]) : "",
    state:
      index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming",
  }));

  const total = firstDefined(
    money.agreedPrice,
    money.total,
    money.amount,
    money.price,
    booking.agreedPrice,
    booking.amount,
    booking.price,
  );
  const commission = firstDefined(
    money.commission,
    money.commissionAmount,
    money.platformFee,
  );
  const payout = firstDefined(
    money.caregiverPayout,
    money.payout,
    money.caregiverAmount,
    money.caregiverGets,
  );
  const computedPayout =
    payout === undefined && total !== undefined && commission !== undefined
      ? num(total) - num(commission)
      : payout;
  const refunded = firstDefined(money.refunded, money.refundedAmount, payment.refunded);
  const cardLast4 = pickText(money, ["cardLast4", "last4"]) || pickText(payment, ["cardLast4", "last4"]);
  const paidBy =
    pickText(money, ["paidBy", "paidByLabel"]) ||
    pickText(payment, ["paidBy", "paidByLabel"]) ||
    (cardLast4 ? `Card **** ${cardLast4}` : "—");

  const timeline: AdminBookingTimelineItem[] = arrayOrEntries(
    firstDefined(root.timeline, booking.timeline),
  ).map((item, index) => {
    const title = pickText(item, ["title", "event", "type", "action", "label"], "Update");
    return {
      id: rowId(item) || `event-${index}`,
      title: humanize(title),
      detail: pickText(item, ["detail", "description", "message", "note"]),
      timeLabel: formatDateLabel(firstDefined(item.createdAt, item.at, item.timestamp, item.time)),
      tone: timelineTone(`${title} ${pickText(item, ["detail", "description"])}`),
    };
  });

  const start = firstDefined(booking.startDate, booking.startsAt, booking.startAt);
  const end = firstDefined(booking.endDate, booking.endsAt, booking.endAt);
  const checkIn = firstDefined(booking.checkInAt, booking.checkedInAt);
  const checkOut = firstDefined(booking.checkOutAt, booking.checkedOutAt);
  const serviceLabel = pickDeep(
    booking,
    ["serviceLabel", "careType", "service", "arrangement"],
    ["service"],
    "Care",
  );

  return {
    id,
    code,
    title: `Booking ${code}`,
    subtitle: `${serviceLabel} care, booked by ${careseekerName}`,
    headerStatusLabel,
    headerStatusTone,
    lifecycle,
    steps,
    careseeker: {
      name: careseekerName,
      initials: safeInitials(careseekerName),
      relation: pickText(careseeker, ["relationship", "role"], "Careseeker"),
      phone: pickDeep(careseeker, ["phone", "phoneNumber"], ["user"], "—"),
    },
    caregiver: {
      name: caregiverName,
      initials: safeInitials(caregiverName),
      detail: pickDeep(caregiver, ["careType", "specialization", "role"], ["services"], "Caregiver"),
      phone: pickDeep(caregiver, ["phone", "phoneNumber"], ["user"], "—"),
    },
    lovedOne: {
      name: lovedOneName,
      detail: [pickText(lovedOne, ["relationship", "relation"]), lovedOneAge ? String(lovedOneAge) : ""]
        .filter(Boolean)
        .join(", ") || "—",
      profileHref:
        careseekerId && recipientId
          ? `/admin/careseekers/${careseekerId}/loved-ones/${recipientId}`
          : undefined,
    },
    careNeeded: pickDeep(booking, ["careNeeded", "careType", "serviceLabel", "service"], ["service"], "—"),
    arrangement: pickDeep(booking, ["arrangement", "arrangements"], ["service"], "—"),
    homeAddress:
      pickDeep(booking, ["homeAddress", "address", "location"], ["address"], "") ||
      pickText(lovedOne, ["homeAddress", "address"], "—"),
    checkInOut:
      checkIn || checkOut
        ? `In ${checkIn ? formatDateLabel(checkIn) : "—"}, out ${checkOut ? formatDateLabel(checkOut) : "—"}`
        : start && end
          ? `${formatDateLabel(start)} to ${formatDateLabel(end)}`
          : "—",
    payment: {
      badge:
        pay === "refunded"
          ? "Refunded"
          : pay === "released"
            ? "Released"
            : pay === "not_paid"
              ? "Not paid"
              : "Held",
      badgeTone:
        pay === "refunded" ? "refunded" : pay === "released" ? "released" : "held",
      agreedPriceLabel: moneyLabel(total),
      commissionLabel: moneyLabel(commission),
      caregiverPayoutLabel: moneyLabel(computedPayout),
      paidByLabel: paidBy,
      refundedLabel: refunded ? moneyLabel(refunded) : undefined,
    },
    timeline,
    refundSummary: {
      refundToLabel: moneyLabel(total),
      caregiverGetsLabel: "₦0",
      commissionLabel: "₦0",
      totalHeldLabel: moneyLabel(total),
    },
    completeSummary: {
      releaseToLabel: moneyLabel(computedPayout),
      commissionLabel: moneyLabel(commission),
      totalHeldLabel: moneyLabel(total),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Report detail                                                       */
/* ------------------------------------------------------------------ */

function mapReportParty(
  record: LooseRecord,
  fallbackName: string,
  fallbackRole: "Careseeker" | "Caregiver",
) {
  const name = personName(record, ["user", "profile"]) || fallbackName;
  const roleRaw = firstDefined(record.role, record.userType, record.type);
  return {
    id: rowId(record) || undefined,
    name,
    firstName: firstWord(name, name),
    initials: safeInitials(name),
    role: roleRaw ? roleOf(roleRaw) : fallbackRole,
  };
}

export function mapReportDetail(
  data: unknown,
  fallbackId: string,
): AdminReportDetail {
  const root = asRecord(data);
  const report = asRecord(root.report);
  const bookingRec = asRecord(firstDefined(root.booking, report.booking));
  const reporterRec = asRecord(
    firstDefined(root.reporter, report.reporter, report.raisedBy),
  );
  const subjectRec = asRecord(
    firstDefined(
      root.subject,
      root.about,
      report.about,
      report.subject,
      report.reportedUser,
    ),
  );
  const money = asRecord(firstDefined(bookingRec.money, root.money));

  const id = rowId(report) || fallbackId;
  const code =
    pickText(report, ["code", "reference", "reportCode", "number"]) ||
    `R-${id.slice(0, 6).toUpperCase()}`;
  const reporter = mapReportParty(reporterRec, "Reporter", "Careseeker");
  const subject = mapReportParty(
    subjectRec,
    pickText(report, ["aboutName", "subjectName"]) || "Subject",
    reporter.role === "Careseeker" ? "Caregiver" : "Careseeker",
  );
  const category = pickText(
    report,
    ["title", "categoryLabel", "category", "type", "subject"],
    "Report",
  );
  const bookingId = rowId(bookingRec) || pickText(report, ["bookingId"]);
  const bookingCode =
    pickText(bookingRec, ["code", "reference", "bookingCode"]) ||
    (bookingId ? `#${bookingId.slice(0, 8).toUpperCase()}` : "—");
  const status = mapReportStatus(report.status);

  const total = firstDefined(
    money.agreedPrice,
    money.total,
    money.amount,
    bookingRec.agreedPrice,
    bookingRec.amount,
    bookingRec.price,
  );
  const commission = firstDefined(money.commission, money.commissionAmount);
  const caregiverShare =
    total !== undefined && commission !== undefined
      ? num(total) - num(commission)
      : money.caregiverPayout;
  const payStatus = mapPaymentStatus(
    firstDefined(
      money.status,
      asRecord(bookingRec.payment).status,
      bookingRec.paymentStatus,
    ),
  );
  const start = firstDefined(bookingRec.startDate, bookingRec.startsAt, bookingRec.startAt);
  const end = firstDefined(bookingRec.endDate, bookingRec.endsAt, bookingRec.endAt);

  const attachments = asArray(firstDefined(report.attachments, root.attachments));
  const attachment = attachments[0] ?? asRecord(report.attachment);
  const responseRec = asRecord(firstDefined(root.response, report.response, report.respondentResponse));
  const responder = personName(asRecord(responseRec.author)) || pickText(responseRec, ["name", "authorName"]) || subject.name;

  const evidenceRaw = firstDefined(report.evidence, root.evidence);
  const prior = asArray(root.priorReports);
  let evidence: Array<{ label: string; value: string }>;
  if (Array.isArray(evidenceRaw) && evidenceRaw.length) {
    evidence = asArray(evidenceRaw).map((item) => ({
      label: pickText(item, ["label", "title", "name"], "Evidence"),
      value: pickText(item, ["value", "detail", "description"], "—"),
    }));
  } else if (isRecord(evidenceRaw)) {
    evidence = entryRows(evidenceRaw);
  } else {
    evidence = [
      {
        label: "Check in",
        value: formatDateLabel(firstDefined(bookingRec.checkInAt, bookingRec.checkedInAt)),
      },
      {
        label: "Check out",
        value: formatDateLabel(firstDefined(bookingRec.checkOutAt, bookingRec.checkedOutAt)),
      },
      {
        label: "Past reports",
        value: prior.length ? `${prior.length} earlier report${prior.length === 1 ? "" : "s"} about ${subject.firstName}.` : "None.",
      },
    ];
  }

  const notes: AdminReportNote[] = arrayOrEntries(
    firstDefined(root.notes, report.notes),
  ).map((note, index) => {
    const author = asRecord(firstDefined(note.author, note.admin, note.createdBy));
    const authorName = personName(author) || pickText(note, ["authorName", "adminName"], "Admin");
    return {
      id: rowId(note) || `note-${index}`,
      authorName,
      authorInitials: safeInitials(authorName),
      authorRole: pickText(note, ["authorRole"]) || pickText(author, ["role"]) || undefined,
      timeLabel: formatDateLabel(firstDefined(note.createdAt, note.at)),
      body: pickText(note, ["body", "note", "text", "content"]),
    };
  });

  const caregiverFirst = subject.role === "Caregiver" ? subject.firstName : reporter.firstName;
  const careseekerFirst = reporter.role === "Careseeker" ? reporter.firstName : subject.firstName;
  const heldLabel = moneyLabel(total, "—");

  return {
    id,
    code,
    title: `Report ${code}`,
    subtitle: category,
    status,
    alert:
      pickText(report, ["alert"]) ||
      (bookingId
        ? `Payment for ${bookingCode} may be affected until this report is resolved.`
        : ""),
    reporter: {
      name: reporter.name,
      firstName: reporter.firstName,
      initials: reporter.initials,
      role: reporter.role,
    },
    subject: {
      id: subject.id,
      name: subject.name,
      firstName: subject.firstName,
      initials: subject.initials,
      role: subject.role,
      detail: pickText(subjectRec, ["detail", "careType"], "linked account"),
    },
    reportedAtLabel: formatDateLabel(firstDefined(report.createdAt, report.openedAt)),
    whatHappened: category,
    bookingSummary: bookingId
      ? `${bookingCode}${pickDeep(bookingRec, ["serviceLabel", "careType", "service"], ["service"]) ? `, ${pickDeep(bookingRec, ["serviceLabel", "careType", "service"], ["service"])}` : ""}.`
      : "No linked booking.",
    description: pickText(report, ["description", "details", "message", "body"], "—"),
    attachment: {
      name: pickText(attachment, ["fileName", "name", "originalName"]),
      sizeLabel: sizeLabelOf(attachment),
    },
    response: {
      name: responder,
      firstName: firstWord(responder, responder),
      timeLabel: formatDateLabel(firstDefined(responseRec.createdAt, responseRec.at)),
      body: pickText(responseRec, ["body", "message", "text", "content"]),
    },
    evidence,
    notes,
    booking: {
      id: bookingId,
      code: bookingCode,
      paymentStatus:
        payStatus === "refunded"
          ? "Refunded"
          : payStatus === "released"
            ? "Released"
            : "Held",
      arrangement: pickDeep(bookingRec, ["arrangement", "serviceLabel", "careType"], ["service"], "Care booking"),
      dateRange: start && end ? `${dateOnly(start)} to ${dateOnly(end)}` : dateOnly(firstDefined(start, bookingRec.createdAt)),
      agreedPriceLabel: moneyLabel(total),
      commissionLabel: moneyLabel(commission),
      paidByLabel:
        pickText(money, ["paidBy", "paidByLabel"]) ||
        (pickText(money, ["cardLast4", "last4"])
          ? `Card **** ${pickText(money, ["cardLast4", "last4"])}`
          : "—"),
      heldTotalLabel: heldLabel,
    },
    resolveDefaults: {
      partialRefundLabel: total !== undefined ? moneyLabel(num(total) / 2) : "—",
      fullRefundLabel: heldLabel,
      caregiverReleaseLabel: moneyLabel(caregiverShare),
      partialBreakdown: {
        refundToLabel: careseekerFirst,
        refundCode: code,
        refundAmount: total !== undefined ? moneyLabel(num(total) / 2) : "—",
        releaseToLabel: caregiverFirst,
        releaseAmount:
          caregiverShare !== undefined ? moneyLabel(num(caregiverShare) / 2) : "—",
        commissionLabel:
          commission !== undefined ? moneyLabel(num(commission) / 2) : "—",
      },
    },
  };
}

/* ------------------------------------------------------------------ */
/* Support conversation                                                */
/* ------------------------------------------------------------------ */

export function mapSupportConversation(
  data: unknown,
  fallbackId: string,
): SupportConversation {
  const root = asRecord(data);
  const conversation = asRecord(firstDefined(root.conversation, root));
  const context = asRecord(firstDefined(root.context, conversation.context));
  const user = asRecord(
    firstDefined(
      conversation.user,
      conversation.participant,
      conversation.customer,
      conversation.from,
    ),
  );
  const id = rowId(conversation) || fallbackId;

  const userName =
    pickText(conversation, ["userName", "fromName"]) ||
    personName(user, ["profile"]) ||
    "Unknown user";
  const userRole = roleOf(
    firstDefined(conversation.fromRole, conversation.userRole, user.role, user.userType),
  );
  const userId = rowId(user) || pickText(conversation, ["userId"]);
  const status = mapSupportStatus(conversation.status);
  const kindRaw = normStatus(firstDefined(conversation.kind, conversation.type, conversation.category));
  const kind = kindRaw.includes("issue") || kindRaw.includes("report") ? "issue" : "help";

  const messages: SupportMessage[] = arrayOrEntries(
    firstDefined(conversation.messages, root.messages),
  ).map((item, index) => {
    const sender = asRecord(firstDefined(item.sender, item.author, item.from));
    const senderRole = normStatus(
      firstDefined(
        item.senderType,
        item.senderRole,
        item.authorType,
        sender.role,
        sender.type,
        item.from,
      ),
    );
    const fromAdmin =
      item.isAdmin === true ||
      senderRole.includes("admin") ||
      senderRole.includes("support") ||
      senderRole.includes("staff");
    return {
      id: rowId(item) || `message-${index}`,
      from: fromAdmin ? "admin" : "user",
      authorName:
        pickText(item, ["authorName", "senderName"]) ||
        personName(sender) ||
        (fromAdmin ? "CareVYA Support" : userName),
      body: pickText(item, ["body", "message", "text", "content"]),
      timeLabel: formatDateLabel(firstDefined(item.createdAt, item.sentAt, item.at)),
    };
  });

  const bookingRec = asRecord(firstDefined(context.booking, conversation.booking));
  const bookingId = rowId(bookingRec) || pickText(context, ["bookingId"]) || pickText(conversation, ["bookingId"]);
  const bookingCode =
    pickText(bookingRec, ["code", "reference", "bookingCode"]) ||
    pickText(context, ["bookingCode"]) ||
    (bookingId ? `#${bookingId.slice(0, 8).toUpperCase()}` : "—");
  const caregiverName =
    pickText(context, ["caregiverName"]) ||
    personName(asRecord(firstDefined(context.caregiver, bookingRec.caregiver)), ["user"]) ||
    "—";
  const kindLabel = kind === "issue" ? "Report an issue" : "Help & Support";
  const subject = pickText(conversation, ["subject", "title"]);
  const lastUser = [...messages].reverse().find((message) => message.from === "user");
  const statusStyle = supportTicketStatusStyles[status];
  const pastTickets = num(
    firstDefined(context.pastTickets, context.pastTicketsCount, context.previousTickets),
    -1,
  );
  const reportType = supportReportTypes.find(
    (option) => option.toLowerCase() === pickText(conversation, ["category"]).toLowerCase(),
  );

  return {
    id,
    userName,
    userFirstName: firstWord(userName, userName),
    userInitials: safeInitials(userName),
    userRole,
    accountHref: userId
      ? `/admin/${userRole === "Caregiver" ? "caregivers" : "careseekers"}/${userId}`
      : "/admin/support",
    subtitle: [userRole, pickText(conversation, ["channel"])].filter(Boolean).join(" · "),
    statusLabel: statusStyle.label,
    statusTone:
      status === "in_review" || status === "waiting_on_admin"
        ? "waiting"
        : status === "solved" || status === "closed"
          ? "solved"
          : "pending",
    kindLabel,
    kind,
    preview: subject || lastUser?.body || messages[messages.length - 1]?.body || "",
    timeLabel: formatDateLabel(
      firstDefined(conversation.lastMessageAt, conversation.updatedAt, conversation.createdAt),
    ),
    unread:
      conversation.unread === true ||
      num(firstDefined(conversation.unreadCount, conversation.unreadMessages), 0) > 0,
    bookingCode,
    bookingId,
    caregiverName,
    careLabel: pickText(context, ["careLabel", "careType", "serviceLabel"], "—"),
    paymentLabel: pickText(context, ["paymentLabel", "paymentStatus"], "—"),
    pastTicketsLabel:
      pastTickets < 0 ? pickText(context, ["pastTicketsLabel"], "—") : pastTickets === 0 ? "None" : String(pastTickets),
    messages,
    reportDefaults: {
      type: reportType ?? "Other",
      bookingLabel: bookingId ? bookingCode : "No linked booking",
      aboutName: caregiverName !== "—" ? caregiverName : userName,
      aboutInitials: safeInitials(caregiverName !== "—" ? caregiverName : userName),
      aboutDetail: caregiverName !== "—" ? "Caregiver" : userRole,
      summary: subject || lastUser?.body || "",
      messageCount: messages.length,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Log detail                                                          */
/* ------------------------------------------------------------------ */

function prettyJson(value: unknown): string {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "";
  }
}

export function mapLogDetail(data: unknown, fallbackId: string): AdminLogDetail {
  const root = asRecord(data);
  const log = asRecord(firstDefined(root.log, root));
  const actorRec = asRecord(log.actor);
  const entity = asRecord(log.entity);
  const resolutionRec = asRecord(log.resolution);
  const resolutionStatus = normStatus(
    firstDefined(
      typeof log.resolution === "string" ? log.resolution : undefined,
      log.status,
      resolutionRec.status,
    ),
  );
  const resolved =
    resolutionStatus === "resolved" ||
    resolutionStatus === "closed" ||
    Boolean(log.resolvedAt) ||
    Boolean(resolutionRec.resolvedAt);

  const actor =
    pickText(log, ["actorName", "actorLabel"]) ||
    (typeof log.actor === "string" ? log.actor : "") ||
    pickText(actorRec, ["email", "name", "id", "type"]) ||
    pickText(log, ["actorId"], "system");
  const action = pickText(log, ["action", "event", "type"], "—");
  const reason = pickText(log, ["reason", "errorCode", "message"], "—");
  const entityType = pickText(log, ["entityType", "targetType"]) || pickText(entity, ["type"], "—");
  const entityId = pickText(log, ["entityId", "targetId"]) || pickText(entity, ["id"], "—");

  const bookingRec = asRecord(firstDefined(log.booking, root.booking));
  const bookingId = rowId(bookingRec) || (normStatus(entityType) === "booking" && entityId !== "—" ? entityId : "");
  const bookingCode =
    pickText(bookingRec, ["code", "reference", "bookingCode"]) ||
    (bookingId ? `#${bookingId.slice(0, 8).toUpperCase()}` : "—");
  const payRaw = firstDefined(
    asRecord(bookingRec.payment).status,
    bookingRec.paymentStatus,
    bookingRec.paymentBadge,
  );

  const notes: AdminLogNote[] = arrayOrEntries(
    firstDefined(log.notes, root.notes),
  ).map((note, index) => {
    const author = asRecord(firstDefined(note.author, note.admin, note.createdBy));
    const authorName = personName(author) || pickText(note, ["authorName", "adminName"], "Admin");
    return {
      id: rowId(note) || `note-${index}`,
      authorName,
      authorInitials: safeInitials(authorName),
      authorRole: pickText(note, ["authorRole"]) || pickText(author, ["role"], "Admin"),
      timeLabel: formatDateLabel(firstDefined(note.createdAt, note.at)),
      body: pickText(note, ["body", "note", "text", "content"]),
    };
  });

  const people = arrayOrEntries(firstDefined(log.people, root.people)).map(
    (person, index) => {
      const name = personName(person) || "—";
      return {
        id: rowId(person) || `person-${index}`,
        name,
        initials: safeInitials(name),
        detail: pickText(person, ["detail", "role"]),
      };
    },
  );

  const attachment = asRecord(firstDefined(log.attachment, asArray(log.attachments)[0]));
  const occurrences = num(firstDefined(log.occurrences, log.count), 0);
  const environment = pickText(log, ["environment", "env"]);
  const version = pickText(log, ["version", "apiVersion"]);

  return {
    id: rowId(log) || fallbackId,
    action,
    loggedAtLabel: formatDateLabel(firstDefined(log.createdAt, log.occurredAt, log.timestamp)),
    loggedBy: actor,
    status: resolved ? "resolved" : "open",
    alert: pickText(log, ["alert", "summary"]) || (reason !== "—" ? `${action}: ${reason}` : action),
    actor,
    entityType,
    entityId,
    reason,
    description: pickText(log, ["description", "details", "message"]),
    attachment: {
      name: pickText(attachment, ["fileName", "name"]),
      sizeLabel: sizeLabelOf(attachment),
    },
    errorMessage:
      pickText(log, ["errorMessage", "error", "stack"]) ||
      prettyJson(firstDefined(log.payload, log.metadata, log.context)) ||
      "—",
    environmentLabel: environment ? humanize(environment) : "—",
    endpoint: pickText(log, ["endpoint", "path", "url", "route"], "—"),
    requestId: pickText(log, ["requestId", "request_id", "traceId"], "—"),
    environment: [environment ? humanize(environment) : "", version].filter(Boolean).join(", ") || "—",
    occurrences: occurrences > 0 ? `${occurrences} time${occurrences === 1 ? "" : "s"}` : pickText(log, ["occurrencesLabel"], "—"),
    notes,
    booking: {
      id: bookingId,
      code: bookingCode,
      paymentBadge: PASSED.has(normStatus(payRaw)) || normStatus(payRaw) === "paid" ? "Paid" : "Unpaid",
      careseekerName:
        pickText(bookingRec, ["careseekerName"]) ||
        personName(asRecord(bookingRec.careseeker)) ||
        "—",
      amountLabel: moneyLabel(firstDefined(bookingRec.amount, bookingRec.price, bookingRec.agreedPrice)),
      paymentStatus: humanize(normStatus(payRaw)) || "—",
      paidByLabel: pickText(bookingRec, ["paidBy", "paidByLabel"], "—"),
    },
    people,
    resolution: resolved
      ? {
          resolvedBy:
            personName(asRecord(firstDefined(resolutionRec.resolvedBy, log.resolvedBy))) ||
            pickText(resolutionRec, ["resolvedByName"]) ||
            pickText(log, ["resolvedByName"], "an admin"),
          resolvedAtLabel: formatDateLabel(firstDefined(resolutionRec.resolvedAt, log.resolvedAt)),
          rootCause: (
            pickText(resolutionRec, ["rootCause"]) ||
            pickText(log, ["rootCause"], "not recorded")
          )
            .replace(/_/g, " ")
            .toLowerCase(),
          summary: pickText(resolutionRec, ["summary", "note"]) || pickText(log, ["resolutionNote"]),
        }
      : undefined,
    resolveSummary: {
      webhookReplay: pickText(asRecord(log.resolveSummary), ["webhookReplay"], "—"),
      bookingOutcome: pickText(asRecord(log.resolveSummary), ["bookingOutcome"], "—"),
      userNotified: pickText(asRecord(log.resolveSummary), ["userNotified"], "—"),
    },
  };
}
