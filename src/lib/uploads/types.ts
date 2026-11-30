export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string };
