import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { CreatorVerificationState } from "@/lib/creator/verification";

export async function getCreatorVerificationState(
  userId: string,
): Promise<CreatorVerificationState> {
  const supabase = await createClient();
  const [profileResult, requestResult, categoriesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "creator_verification_status, creator_verified_at, creator_verification_rejection_reason",
      )
      .eq("id", userId)
      .single(),
    supabase
      .from("creator_verification_requests")
      .select(
        "organization_name, address, phone, category_id, website_url, linkedin_url, facebook_url, document_url",
      )
      .eq("user_id", userId)
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("categories").select("id, name").order("name"),
  ]);

  if (profileResult.error) {
    throw new Error(
      `Failed to load creator verification status: ${profileResult.error.message}`,
    );
  }
  if (requestResult.error) {
    throw new Error(
      `Failed to load creator verification request: ${requestResult.error.message}`,
    );
  }
  if (categoriesResult.error) {
    throw new Error(
      `Failed to load verification categories: ${categoriesResult.error.message}`,
    );
  }

  const request = requestResult.data;
  return {
    status: profileResult.data.creator_verification_status,
    rejectionReason:
      profileResult.data.creator_verification_rejection_reason ?? "",
    verifiedAt: profileResult.data.creator_verified_at,
    application: request
      ? {
          organizationName: request.organization_name,
          address: request.address,
          phone: request.phone,
          categoryId: request.category_id,
          websiteUrl: request.website_url ?? "",
          linkedinUrl: request.linkedin_url ?? "",
          facebookUrl: request.facebook_url ?? "",
          documentUrl: request.document_url ?? "",
        }
      : null,
    categories: categoriesResult.data ?? [],
  };
}
