"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/guards-server";
import { createClient } from "@/lib/supabase/server";
import type { CreatorVerificationApplication } from "@/lib/creator/verification";

export type SubmitVerificationResult =
  | { ok: true }
  | { ok: false; error: string };

function optionalUrl(value: string): string | null {
  const clean = value.trim();
  return clean || null;
}

export async function submitCreatorVerificationAction(
  application: CreatorVerificationApplication,
): Promise<SubmitVerificationResult> {
  await requireUser("creator");

  const organizationName = application.organizationName.trim();
  const address = application.address.trim();
  const phone = application.phone.trim();
  if (organizationName.length < 2) {
    return { ok: false, error: "Enter your organization name." };
  }
  if (address.length < 5) {
    return { ok: false, error: "Enter your full organization address." };
  }
  if (phone.length < 7) {
    return { ok: false, error: "Enter a valid phone number." };
  }
  if (!application.categoryId) {
    return { ok: false, error: "Select a category." };
  }

  for (const [label, value] of [
    ["Website", application.websiteUrl],
    ["LinkedIn", application.linkedinUrl],
    ["Facebook", application.facebookUrl],
  ] as const) {
    if (!value.trim()) continue;
    try {
      const url = new URL(value);
      if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
    } catch {
      return {
        ok: false,
        error: `${label} URL must be a complete http:// or https:// address.`,
      };
    }
  }

  if (application.documentUrl) {
    try {
      const documentUrl = new URL(application.documentUrl);
      if (
        documentUrl.protocol !== "https:" ||
        documentUrl.hostname !== "res.cloudinary.com"
      ) {
        throw new Error();
      }
    } catch {
      return {
        ok: false,
        error: "Upload the supporting document through the verification form.",
      };
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("creator_submit_verification", {
    organization_name: organizationName,
    address,
    phone,
    category_id: application.categoryId,
    website_url: optionalUrl(application.websiteUrl),
    linkedin_url: optionalUrl(application.linkedinUrl),
    facebook_url: optionalUrl(application.facebookUrl),
    document_url: optionalUrl(application.documentUrl),
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/creator", "layout");
  revalidatePath("/admin/creators");
  return { ok: true };
}
