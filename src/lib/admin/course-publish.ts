import type { CourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import type { CourseBuilderCurriculum } from "@/lib/admin/course-curriculum";
import { formatDateValue } from "@/lib/datetime";

export interface CourseBuilderPublishSettings {
  publicListing: boolean;
  searchIndexing: boolean;
  showEnrolledStudentCount: boolean;
  allowEnrollment: boolean;
  issueCertificate: boolean;
  /** Lock lessons until the previous one is completed (vs. open order). */
  sequentialProgression: boolean;
  publishDate: string;
  maxStudents: string;
}

export const initialCourseBuilderPublishSettings: CourseBuilderPublishSettings = {
  publicListing: true,
  searchIndexing: false,
  showEnrolledStudentCount: false,
  allowEnrollment: true,
  issueCertificate: true,
  sequentialProgression: false,
  publishDate: formatDateValue(new Date()),
  maxStudents: "0",
};

export interface PublishReadiness {
  isReady: boolean;
  completionPercent: number;
  message: string;
}

export function getPublishReadiness(
  basicInfo: CourseBuilderBasicInfo,
  curriculum: CourseBuilderCurriculum,
): PublishReadiness {
  const checks = [
    basicInfo.title.trim().length > 0,
    basicInfo.description.trim().length > 0,
    basicInfo.categorySlug.length > 0,
    curriculum.modules.length > 0,
    curriculum.modules.some((module) => module.lessons.length > 0),
  ];

  const completedCount = checks.filter(Boolean).length;
  const completionPercent = Math.round((completedCount / checks.length) * 100);
  const isReady = completedCount === checks.length;

  return {
    isReady,
    completionPercent,
    message: isReady
      ? "All required fields are completed. Your content has passed the automated quality check."
      : "Complete the remaining course details before publishing.",
  };
}

export function formatMaxStudentsLabel(value: string) {
  const parsed = Number.parseInt(value, 10);
  if (!value.trim() || Number.isNaN(parsed) || parsed <= 0) {
    return "No limit (0)";
  }
  return String(parsed);
}
