import type { CreatorVerificationStatus } from "@/lib/supabase/database.types";

export interface CreatorVerificationCategory {
  id: string;
  name: string;
}

export interface CreatorVerificationApplication {
  organizationName: string;
  address: string;
  phone: string;
  categoryId: string;
  websiteUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  documentUrl: string;
}

export interface CreatorVerificationState {
  status: CreatorVerificationStatus;
  rejectionReason: string;
  verifiedAt: string | null;
  application: CreatorVerificationApplication | null;
  categories: CreatorVerificationCategory[];
}

export const emptyCreatorVerificationState: CreatorVerificationState = {
  status: "unsubmitted",
  rejectionReason: "",
  verifiedAt: null,
  application: null,
  categories: [],
};
