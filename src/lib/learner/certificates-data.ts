import type { ProfileBadge } from "@/lib/learner/profile-data";

export interface EarnedCertificate {
  id: string;
  title: string;
  issued: string;
  credentialId: string;
  hours: number | null;
  grade: string | null;
}

export interface InProgressCertification {
  id: string;
  title: string;
  progress: number;
  remaining: string;
}

export interface LearnerCertificatesData {
  ownerName: string;
  earned: EarnedCertificate[];
  inProgress: InProgressCertification[];
  badges: ProfileBadge[];
}
