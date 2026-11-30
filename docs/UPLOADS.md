# File uploads

Two storage backends, split by asset type:

| Asset type | Backend | Why |
| --- | --- | --- |
| Images (course thumbnails, avatars) | **Cloudinary** | CDN delivery + on-the-fly transforms |
| Documents (lesson PDFs, docx, …) | **Supabase Storage** (`course-assets` bucket) | Lives next to the data, RLS-controlled |

## Setup

1. **Cloudinary**: create a (free) account, then set in `.env.local`:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

   These are server-only. Restart the dev server after setting them.

2. **Supabase**: run
   [`supabase/migrations/20260712120000_assets.sql`](../supabase/migrations/20260712120000_assets.sql)
   to create the public `course-assets` bucket (staff-only writes).

## How it works

- **Images** upload directly browser → Cloudinary using a short-lived
  signature from `POST /api/uploads/cloudinary-signature`. The API secret
  never reaches the client. Folders are allowlisted: `avatars` (any
  signed-in user) and `course-thumbnails` (staff only).
  Client helper: `uploadImageToCloudinary(file, folder)` in
  `src/lib/uploads/cloudinary.ts`.
- **Documents** upload via the Supabase browser client to `course-assets`.
  Client helper: `uploadAssetToSupabase(file)` in
  `src/lib/uploads/supabase-assets.ts`.

## Wired upload surfaces

| Surface | Backend | Stored where |
| --- | --- | --- |
| Course builder thumbnail | Cloudinary (`course-thumbnails` folder) | `courses.thumbnail_url` |
| Course builder PDF lesson (Upload tab) | Supabase `course-assets` | `lessons.asset_url` (uploaded on file selection) |
| Admin settings profile photo | Cloudinary (`avatars` folder) | `profiles.avatar_url` (persists immediately) |

## Expo notes

- `uploadImageToCloudinary` uses `fetch` + `FormData`, which work the same
  in React Native — the mobile app only needs to prefix the signature
  request with the web app's base URL.
- `uploadAssetToSupabase` works as-is once the mobile Supabase client is in
  place (pass a file/blob from the document picker).

## Notes

- Existing images already uploaded to the `course-thumbnails` Supabase
  bucket keep working (`next.config.ts` allows both hosts). New image
  uploads all go to Cloudinary.
