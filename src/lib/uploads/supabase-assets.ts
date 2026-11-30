import { createClient } from "@/lib/supabase/client";
import type { UploadResult } from "@/lib/uploads/types";

/**
 * Uploads a document asset (PDF, docx, …) to the public `course-assets`
 * Supabase Storage bucket and returns its public URL.
 *
 * The path is namespaced by uploader id (`<uid>/<prefix>/<file>`) because
 * RLS scopes writes to the first path segment — without it a creator could
 * overwrite another author's media. Staff can still write anywhere.
 */
export async function uploadAssetToSupabase(
  file: File,
  prefix = "lesson-assets",
): Promise<UploadResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "You need to be signed in to upload files." };
  }

  const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${user.id}/${prefix}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("course-assets")
    .upload(path, file);

  if (error) {
    return { ok: false, error: error.message };
  }

  return {
    ok: true,
    url: supabase.storage.from("course-assets").getPublicUrl(path).data
      .publicUrl,
  };
}
