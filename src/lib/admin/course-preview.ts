import type { CourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import type {
  CourseBuilderCurriculum,
  CurriculumLesson,
  CurriculumLessonType,
  CurriculumModule,
} from "@/lib/admin/course-curriculum";
import {
  getCurriculumStats,
  getModuleDurationLabel,
} from "@/lib/admin/course-curriculum";
import { courseCategories } from "@/lib/learner/catalog-data";
import { normalizeSocialLinks, type SocialLinks } from "@/lib/social-links";

export interface CoursePreviewInstructor {
  name: string;
  profession: string;
  initials: string;
  socials: SocialLinks;
}

export interface CoursePreviewFeature {
  id: string;
  label: string;
  icon: "certificate" | "lifetime" | "quiz";
}

export interface CoursePreviewLessonItem {
  id: string;
  indexLabel: string;
  title: string;
  type: CurriculumLessonType;
  metaLabel: string;
}

export interface CoursePreviewModule {
  id: string;
  title: string;
  lessonCount: number;
  durationLabel: string;
  lessons: CoursePreviewLessonItem[];
}

export interface CoursePreviewData {
  title: string;
  descriptionParagraphs: string[];
  thumbnailUrl: string;
  levelBadge: string;
  totalHoursLabel: string;
  priceLabel: string;
  pricingType: CourseBuilderBasicInfo["pricing"];
  features: CoursePreviewFeature[];
  instructor: CoursePreviewInstructor;
  modules: CoursePreviewModule[];
  moduleCount: number;
  lessonCount: number;
  quizCount: number;
}

export function getInstructorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IP";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/** Creator card data from the builder's Basic Information fields. */
export function buildPreviewInstructor(
  basicInfo: CourseBuilderBasicInfo,
): CoursePreviewInstructor {
  const name = basicInfo.instructorName.trim() || "Course Creator";
  return {
    name,
    profession: basicInfo.instructorProfession.trim() || "Course Instructor",
    initials: getInstructorInitials(name),
    socials: normalizeSocialLinks(basicInfo.instructorSocials),
  };
}

function parseVideoDurationToMinutes(meta: string): number {
  const parts = meta.split(":").map(Number);
  if (parts.length !== 2 || parts.some(Number.isNaN)) return 0;
  return parts[0] * 60 + parts[1];
}

function getTotalMinutes(curriculum: CourseBuilderCurriculum) {
  return curriculum.modules
    .flatMap((module) => module.lessons)
    .reduce((sum, lesson) => {
      if (lesson.type === "video") {
        return sum + parseVideoDurationToMinutes(lesson.meta);
      }
      return sum;
    }, 0);
}

export function formatPreviewHoursLabel(totalMinutes: number) {
  const hours = totalMinutes / 60;
  if (hours <= 0) return "0 HOURS";
  if (Number.isInteger(hours)) return `${hours} HOURS`;
  return `${hours.toFixed(1)} HOURS`;
}

export function formatPreviewPrice(basicInfo: CourseBuilderBasicInfo) {
  if (basicInfo.pricing === "free") return "Free";

  const rawPrice =
    basicInfo.discountEnabled && basicInfo.discountPrice
      ? basicInfo.discountPrice
      : basicInfo.price;

  if (!rawPrice.trim()) return "$0.00";

  const parsed = Number.parseFloat(rawPrice.replace(/[^0-9.]/g, ""));
  if (Number.isNaN(parsed)) return rawPrice.startsWith("$") ? rawPrice : `$${rawPrice}`;

  return `$${parsed.toFixed(2)}`;
}

function getLevelBadge(categorySlug: CourseBuilderBasicInfo["categorySlug"]) {
  if (!categorySlug) return "ADVANCED";

  const category = courseCategories.find((item) => item.slug === categorySlug);
  if (!category) return "ADVANCED";

  switch (category.slug) {
    case "technology":
    case "management":
      return "ADVANCED";
    case "sustainable-development":
      return "INTERMEDIATE";
    default:
      return category.name.toUpperCase();
  }
}

function getThumbnailUrl(basicInfo: CourseBuilderBasicInfo) {
  if (basicInfo.thumbnailPreview) return basicInfo.thumbnailPreview;

  const category = courseCategories.find(
    (item) => item.slug === basicInfo.categorySlug,
  );

  return category?.image ?? "/images/courses/precision-agriculture.jpg";
}

function getLessonMetaLabel(lesson: CurriculumLesson) {
  switch (lesson.type) {
    case "video":
      return lesson.meta || "0:00";
    case "pdf":
      return `PDF • ${lesson.meta || "0KB"}`;
    case "quiz":
      return lesson.meta || "Quiz";
    case "text":
      return lesson.meta || "Text lesson";
    default:
      return lesson.meta;
  }
}

function mapPreviewLesson(
  lesson: CurriculumLesson,
  moduleIndex: number,
  lessonIndex: number,
): CoursePreviewLessonItem {
  return {
    id: lesson.id,
    indexLabel: `${moduleIndex + 1}.${lessonIndex + 1}`,
    title: lesson.title,
    type: lesson.type,
    metaLabel: getLessonMetaLabel(lesson),
  };
}

function mapPreviewModule(
  module: CurriculumModule,
  moduleIndex: number,
): CoursePreviewModule {
  return {
    id: module.id,
    title: module.title,
    lessonCount: module.lessons.length,
    durationLabel: getModuleDurationLabel(module.lessons),
    lessons: module.lessons.map((lesson, lessonIndex) =>
      mapPreviewLesson(lesson, moduleIndex, lessonIndex),
    ),
  };
}

export function buildCoursePreview(
  basicInfo: CourseBuilderBasicInfo,
  curriculum: CourseBuilderCurriculum,
): CoursePreviewData {
  const stats = getCurriculumStats(curriculum);
  const quizCount = curriculum.modules
    .flatMap((module) => module.lessons)
    .filter((lesson) => lesson.type === "quiz").length;

  const descriptionParagraphs = basicInfo.description
    .split(/\n{2,}|\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const features: CoursePreviewFeature[] = [
    {
      id: "certificate",
      label: "Verified Professional Certificate",
      icon: "certificate",
    },
    {
      id: "lifetime",
      label: "Lifetime Access to Resources",
      icon: "lifetime",
    },
    {
      id: "quiz",
      label: `${quizCount || 0} Interactive Quiz${quizCount === 1 ? "" : "es"}`,
      icon: "quiz",
    },
  ];

  return {
    title: basicInfo.title.trim() || "Untitled course",
    descriptionParagraphs:
      descriptionParagraphs.length > 0
        ? descriptionParagraphs
        : ["Add a course description in Basic Information to preview it here."],
    thumbnailUrl: getThumbnailUrl(basicInfo),
    levelBadge: getLevelBadge(basicInfo.categorySlug),
    totalHoursLabel: formatPreviewHoursLabel(getTotalMinutes(curriculum)),
    priceLabel: formatPreviewPrice(basicInfo),
    pricingType: basicInfo.pricing,
    features,
    instructor: buildPreviewInstructor(basicInfo),
    modules: curriculum.modules.map(mapPreviewModule),
    moduleCount: stats.totalModules,
    lessonCount: stats.totalLessons,
    quizCount,
  };
}
