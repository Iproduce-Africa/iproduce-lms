import type { EngagementHeatmapCell } from "@/lib/admin/engagement-heatmap-data";

export type UploadStatus = "published" | "review" | "draft" | "live";

export const uploadStatusStyles: Record<
  UploadStatus,
  { label: string; className: string }
> = {
  published: {
    label: "Published",
    className: "bg-secondary-container/60 text-secondary",
  },
  review: {
    label: "Review",
    className: "bg-tertiary-fixed/70 text-tertiary",
  },
  draft: {
    label: "Draft",
    className: "bg-surface-container-high text-on-surface-variant",
  },
  live: {
    label: "Live",
    className: "bg-primary text-on-primary",
  },
};

export const DEFAULT_COURSE_IMAGE = "/images/courses/farming-intro.jpg";

export interface AdminDashboardStats {
  totalUsers: { value: string; change: string };
  activeLearners: { value: string; change: string };
  completion: {
    value: string;
    progress: number;
    healthStatus: string;
    healthProgress: number;
  };
}

export interface RecentCourseUpload {
  id: string;
  name: string;
  instructor: string;
  status: UploadStatus;
  enrollment: number;
}

export interface MobileRecentUpload {
  id: string;
  title: string;
  meta: string;
  status: UploadStatus;
  image: string;
}

export interface AdminDashboardData {
  stats: AdminDashboardStats;
  recentCourses: RecentCourseUpload[];
  mobileUploads: MobileRecentUpload[];
  heatmapCells: EngagementHeatmapCell[];
}
