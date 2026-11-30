export interface ProfileUser {
  name: string;
  role: string;
  location: string;
  memberSince: string;
  avatarInitials: string;
  avatarUrl: string | null;
  bio: string;
  verifiedCreator: boolean;
}

export interface ProfileStats {
  totalCourses: number;
  earnedCertificates: number;
  /** Average quiz score across all attempts, 0 when none. */
  overallGrade: number;
}

import type { Achievement, AchievementIcon } from "@/lib/learner/achievements";

export type ProfileBadgeIcon = AchievementIcon;

/** Derived achievement badge — earned, or locked with progress toward it. */
export type ProfileBadge = Achievement;

export interface ProfileCompetency {
  label: string;
  value: number;
}

export interface ProfileMilestone {
  title: string;
  description: string;
  buttonLabel: string;
  href: string;
}

export type ProfileActivityIcon = "check" | "medal" | "message" | "document";

export interface ProfileActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  icon: ProfileActivityIcon;
  iconColor: string;
}

export interface LearnerProfileData {
  user: ProfileUser;
  stats: ProfileStats;
  badges: ProfileBadge[];
  competencies: ProfileCompetency[];
  milestone: ProfileMilestone | null;
  activity: ProfileActivityItem[];
}
