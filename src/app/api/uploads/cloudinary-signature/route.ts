import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Upload folders and who may request a signature for them. */
const uploadFolders = {
  avatars: "authenticated",
  "course-thumbnails": "author",
  certificates: "staff",
  "creator-verification": "creator",
} as const;

type UploadFolder = keyof typeof uploadFolders;

/**
 * Issues a short-lived signature for a direct browser → Cloudinary upload.
 * The API secret never leaves the server; the folder is validated against
 * an allowlist so clients can't sign arbitrary upload parameters.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const folder =
    typeof body?.folder === "string" ? (body.folder as string) : "";

  if (!(folder in uploadFolders)) {
    return NextResponse.json({ error: "Unknown upload folder." }, { status: 400 });
  }

  const access = uploadFolders[folder as UploadFolder];
  if (access === "staff") {
    const { data: isStaff } = await supabase.rpc("is_staff");
    if (!isStaff) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      );
    }
  } else if (access === "author") {
    const { data: isAuthor } = await supabase.rpc("is_author");
    if (!isAuthor) {
      return NextResponse.json(
        { error: "Author access required." },
        { status: 403 },
      );
    }
  } else if (access === "creator") {
    const { data: isCreator } = await supabase.rpc("is_creator");
    if (!isCreator) {
      return NextResponse.json(
        { error: "Creator access required." },
        { status: 403 },
      );
    }
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      },
      { status: 500 },
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const allowedFormats =
    folder === "creator-verification" ? "jpg,jpeg,png,webp,pdf" : null;
  const signedParams = [`folder=${folder}`, `timestamp=${timestamp}`];
  if (allowedFormats) signedParams.push(`allowed_formats=${allowedFormats}`);

  // Cloudinary signs alphabetically sorted parameters followed by the secret.
  const signature = createHash("sha1")
    .update(`${signedParams.sort().join("&")}${apiSecret}`)
    .digest("hex");

  return NextResponse.json({
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
    allowedFormats,
  });
}
