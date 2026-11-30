import { formatDistanceToNowStrict } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import type { CreatorVerificationStatus } from "@/lib/supabase/database.types";

export interface ManagedCreator {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  suspended: boolean;
  joinedAt: string;
  courseCount: number;
  publishedCount: number;
  lastActive: string;
  verificationStatus: CreatorVerificationStatus;
  verifiedAt: string | null;
  rejectionReason: string;
  verificationRequestId: string | null;
  organizationName: string | null;
  address: string | null;
  phone: string | null;
  categoryName: string | null;
  websiteUrl: string | null;
  linkedinUrl: string | null;
  facebookUrl: string | null;
  documentUrl: string | null;
  verificationSubmittedAt: string | null;
}

export async function getManagedCreators(): Promise<ManagedCreator[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_creators_list");

  if (error) {
    throw new Error(
      `Failed to load creators: ${error.message}. ` +
        "Make sure the creator-role migration has been run.",
    );
  }

  return (data ?? []).map((row) => {
    const name = row.full_name.trim() || row.email;
    return {
      id: row.id,
      name,
      email: row.email,
      avatarUrl: row.avatar_url,
      suspended: row.suspended,
      joinedAt: row.created_at,
      courseCount: row.course_count,
      publishedCount: row.published_count,
      lastActive: row.last_active_at
        ? formatDistanceToNowStrict(new Date(row.last_active_at), {
            addSuffix: true,
          })
        : "Never",
      verificationStatus: row.verification_status,
      verifiedAt: row.verified_at,
      rejectionReason: row.rejection_reason,
      verificationRequestId: row.verification_request_id,
      organizationName: row.organization_name,
      address: row.address,
      phone: row.phone,
      categoryName: row.category_name,
      websiteUrl: row.website_url,
      linkedinUrl: row.linkedin_url,
      facebookUrl: row.facebook_url,
      documentUrl: row.document_url,
      verificationSubmittedAt: row.verification_submitted_at,
    };
  });
}
