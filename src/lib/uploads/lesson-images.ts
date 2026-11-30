import { uploadAssetToSupabase } from "@/lib/uploads/supabase-assets";
import type { UploadResult } from "@/lib/uploads/types";

/** Keeps lesson pages quick to load; larger art should be resized first. */
export const maxLessonImageBytes = 5 * 1024 * 1024;

export const lessonImageTypes = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
];

export const lessonImageAccept = lessonImageTypes.join(",");

export const lessonImageHint = "PNG, JPG, GIF, or WebP — up to 5MB";

/** Returns a learner-readable problem with the file, or null when it's fine. */
export function checkLessonImage(file: File) {
  if (!lessonImageTypes.includes(file.type)) {
    return "Choose a PNG, JPG, GIF, or WebP image.";
  }
  if (file.size > maxLessonImageBytes) {
    return `That image is ${(file.size / 1024 / 1024).toFixed(1)}MB. Please use one under 5MB so lessons stay fast to load.`;
  }
  return null;
}

/** Validates then uploads a lesson body image to Supabase Storage. */
export async function uploadLessonImage(file: File): Promise<UploadResult> {
  const problem = checkLessonImage(file);
  if (problem) return { ok: false, error: problem };
  return uploadAssetToSupabase(file, "lesson-images");
}

/** Image files from a paste or drop, ignoring other attachments. */
export function imageFilesFrom(list: FileList | null | undefined) {
  if (!list?.length) return [];
  return Array.from(list).filter((file) => file.type.startsWith("image/"));
}
