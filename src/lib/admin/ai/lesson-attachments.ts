import "server-only";

import {
  MAX_QUIZ_ATTACHMENTS,
  MAX_QUIZ_ATTACHMENT_BYTES,
  MAX_QUIZ_ATTACHMENT_TOTAL_BYTES,
  QUIZ_ATTACHMENT_TIMEOUT_MS,
} from "@/lib/admin/ai/constants";
import type { GeminiContentPart } from "@/lib/admin/ai/gemini";

/** Formats Gemini can read inline. Office documents are not among them. */
const readableMimeTypes = new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/csv",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const extensionMimeTypes: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

/**
 * Only our own upload destinations — the same hosts `next.config.ts` trusts
 * for images. Staff can paste any URL into a lesson, and fetching arbitrary
 * ones server-side would turn this route into an SSRF proxy.
 */
function isOwnAssetHost(url: URL) {
  if (url.protocol !== "https:") return false;
  if (url.hostname === "res.cloudinary.com") return true;

  let supabaseHost: string | null = null;
  try {
    supabaseHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    supabaseHost = null;
  }

  return (
    url.hostname === supabaseHost &&
    url.pathname.startsWith("/storage/v1/object/public/")
  );
}

function parseUrl(value: string) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function guessMimeType(url: URL, headerValue: string | null) {
  const fromHeader = headerValue?.split(";")[0]?.trim().toLowerCase();
  if (fromHeader && readableMimeTypes.has(fromHeader)) return fromHeader;

  const extension = url.pathname.split(".").pop()?.toLowerCase() ?? "";
  const fromExtension = extensionMimeTypes[extension];
  return fromExtension && readableMimeTypes.has(fromExtension)
    ? fromExtension
    : null;
}

export interface LessonAttachmentRequest {
  /** Index of the lesson in the module, for labelling the attachment. */
  lessonIndex: number;
  lessonTitle: string;
  url: string;
}

export interface LessonAttachment {
  lessonIndex: number;
  lessonTitle: string;
  label: string;
  part: GeminiContentPart;
}

/** True when the URL is one we are willing to download and read. */
export function isReadableAssetUrl(value: string) {
  const url = parseUrl(value);
  if (!url || !isOwnAssetHost(url)) return false;
  return guessMimeType(url, null) !== null;
}

async function fetchOne(
  request: LessonAttachmentRequest,
  index: number,
): Promise<LessonAttachment | null> {
  const url = parseUrl(request.url);
  if (!url || !isOwnAssetHost(url)) return null;

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    QUIZ_ATTACHMENT_TIMEOUT_MS,
  );

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;

    // A redirect must not carry us off the allowlisted host.
    const finalUrl = parseUrl(response.url) ?? url;
    if (!isOwnAssetHost(finalUrl)) return null;

    const mimeType = guessMimeType(finalUrl, response.headers.get("content-type"));
    if (!mimeType) return null;

    const declaredSize = Number(response.headers.get("content-length") ?? 0);
    if (declaredSize > MAX_QUIZ_ATTACHMENT_BYTES) return null;

    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_QUIZ_ATTACHMENT_BYTES) {
      return null;
    }

    return {
      lessonIndex: request.lessonIndex,
      lessonTitle: request.lessonTitle,
      label: `Attachment ${index + 1}`,
      part: { inlineData: { mimeType, data: bytes.toString("base64") } },
    };
  } catch {
    // A missing or slow file should not fail the whole generation.
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Downloads the module's lesson files so the quiz can be grounded in the
 * documents and images learners actually study, not just the typed
 * descriptions. Anything unreachable, oversized or unreadable is dropped —
 * the lesson still reaches the model through its title and text.
 */
export async function fetchLessonAttachments(
  requests: LessonAttachmentRequest[],
): Promise<LessonAttachment[]> {
  const candidates = requests.slice(0, MAX_QUIZ_ATTACHMENTS);
  if (candidates.length === 0) return [];

  const settled = await Promise.all(candidates.map(fetchOne));

  const attachments: LessonAttachment[] = [];
  let total = 0;

  for (const attachment of settled) {
    if (!attachment) continue;
    const part = attachment.part;
    if (!("inlineData" in part)) continue;

    // base64 inflates by ~4/3; measure what actually goes over the wire.
    const size = part.inlineData.data.length;
    if (total + size > MAX_QUIZ_ATTACHMENT_TOTAL_BYTES) continue;

    total += size;
    attachments.push({ ...attachment, label: `Attachment ${attachments.length + 1}` });
  }

  return attachments;
}
