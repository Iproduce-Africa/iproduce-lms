import type { UploadResult } from "@/lib/uploads/types";

export type CloudinaryUploadFolder =
  | "avatars"
  | "course-thumbnails"
  | "certificates"
  | "creator-verification";

export const creatorVerificationDocumentTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const creatorVerificationDocumentMaxBytes = 10 * 1024 * 1024;

/**
 * Uploads an image directly from the browser to Cloudinary using a
 * server-issued signature (see /api/uploads/cloudinary-signature).
 *
 * Expo note: fetch/FormData work the same in React Native; the mobile app
 * only needs to prefix the signature request with the web app's base URL.
 */
export async function uploadImageToCloudinary(
  file: File,
  folder: CloudinaryUploadFolder,
): Promise<UploadResult> {
  try {
    const signatureRes = await fetch("/api/uploads/cloudinary-signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder }),
    });
    const signed = await signatureRes.json().catch(() => null);

    if (!signatureRes.ok || !signed) {
      return {
        ok: false,
        error: signed?.error ?? "Could not authorize the image upload.",
      };
    }

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", signed.apiKey);
    form.append("timestamp", String(signed.timestamp));
    form.append("folder", signed.folder);
    form.append("signature", signed.signature);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
      { method: "POST", body: form },
    );
    const uploaded = await uploadRes.json().catch(() => null);

    if (!uploadRes.ok || !uploaded?.secure_url) {
      return {
        ok: false,
        error: uploaded?.error?.message ?? "Image upload failed.",
      };
    }

    return { ok: true, url: uploaded.secure_url as string };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Image upload failed.",
    };
  }
}

/** Uploads one optional image/PDF supporting a creator verification request. */
export async function uploadCreatorVerificationDocument(
  file: File,
): Promise<UploadResult> {
  if (
    !(creatorVerificationDocumentTypes as readonly string[]).includes(file.type)
  ) {
    return { ok: false, error: "Choose a JPG, PNG, WEBP, or PDF file." };
  }
  if (file.size > creatorVerificationDocumentMaxBytes) {
    return { ok: false, error: "The supporting file must be 10 MB or smaller." };
  }

  try {
    const signatureRes = await fetch("/api/uploads/cloudinary-signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder: "creator-verification" }),
    });
    const signed = await signatureRes.json().catch(() => null);
    if (!signatureRes.ok || !signed) {
      return {
        ok: false,
        error: signed?.error ?? "Could not authorize the document upload.",
      };
    }

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", signed.apiKey);
    form.append("timestamp", String(signed.timestamp));
    form.append("folder", signed.folder);
    if (signed.allowedFormats) {
      form.append("allowed_formats", signed.allowedFormats);
    }
    form.append("signature", signed.signature);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${signed.cloudName}/auto/upload`,
      { method: "POST", body: form },
    );
    const uploaded = await uploadRes.json().catch(() => null);
    if (!uploadRes.ok || !uploaded?.secure_url) {
      return {
        ok: false,
        error:
          uploaded?.error?.message ?? "Supporting document upload failed.",
      };
    }

    return { ok: true, url: uploaded.secure_url as string };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Supporting document upload failed.",
    };
  }
}
