import type { CourseBuilderDraft } from "@/lib/admin/course-builder-draft";
import type { CurriculumLessonType } from "@/lib/admin/course-curriculum";
import {
  formatModuleNumber,
  getCurriculumStats,
  getModuleDurationLabel,
} from "@/lib/admin/course-curriculum";
import {
  buildCoursePreview,
  formatPreviewPrice,
} from "@/lib/admin/course-preview";
import type { SocialLinks } from "@/lib/social-links";
import { courseCategories } from "@/lib/learner/catalog-data";

export interface StudentPreviewLesson {
  id: string;
  indexLabel: string;
  title: string;
  type: CurriculumLessonType;
  metaLabel: string;
}

export interface StudentPreviewModule {
  id: string;
  number: string;
  title: string;
  lessonCount: number;
  durationLabel: string;
  lessons: StudentPreviewLesson[];
}

export interface StudentPreviewCourse {
  title: string;
  badge?: string;
  image: string;
  rating: number;
  reviews: string;
  learners: string;
  showLearnerCount: boolean;
  totalContent: string;
  description: string[];
  moduleCount: number;
  lessonCount: number;
  modules: StudentPreviewModule[];
  price: string;
  originalPrice?: string;
  free: boolean;
  includes: string[];
  certificateIncluded: boolean;
  instructor: {
    name: string;
    title: string;
    bio: string;
    initials: string;
    socials: SocialLinks;
  };
}

function getLessonMetaLabel(
  lesson: CourseBuilderDraft["curriculum"]["modules"][number]["lessons"][number],
) {
  switch (lesson.type) {
    case "video":
      return lesson.duration || lesson.meta || "0:00";
    case "pdf":
      return `PDF • ${lesson.meta || "0KB"}`;
    case "image":
      return `Image • ${lesson.meta || "Image"}`;
    case "quiz":
      return lesson.meta || "Quiz";
    case "text":
      return lesson.duration || lesson.meta || "Text lesson";
    default:
      return lesson.meta;
  }
}

function getCategoryBadge(categorySlug: CourseBuilderDraft["basicInfo"]["categorySlug"]) {
  if (!categorySlug) return undefined;
  const category = courseCategories.find((item) => item.slug === categorySlug);
  return category?.name;
}

function getIncludes(draft: CourseBuilderDraft) {
  const includes = [
    "Full lifetime access to materials",
    "Mobile-ready learning platform",
  ];

  if (draft.publishSettings.issueCertificate) {
    includes.push("Verified professional certificate");
  }

  const quizCount = draft.curriculum.modules
    .flatMap((module) => module.lessons)
    .filter((lesson) => lesson.type === "quiz").length;

  if (quizCount > 0) {
    includes.push(
      `${quizCount} interactive quiz${quizCount === 1 ? "" : "zes"}`,
    );
  }

  return includes;
}

export function mapCourseBuilderDraftToStudentPreview(
  draft: CourseBuilderDraft,
): StudentPreviewCourse {
  const preview = buildCoursePreview(draft.basicInfo, draft.curriculum);
  const stats = getCurriculumStats(draft.curriculum);
  const { basicInfo, publishSettings } = draft;

  const originalPrice =
    basicInfo.pricing === "paid" &&
    basicInfo.discountEnabled &&
    basicInfo.discountPrice &&
    basicInfo.price
      ? formatPreviewPrice({ ...basicInfo, discountEnabled: false })
      : undefined;

  return {
    title: preview.title,
    badge: getCategoryBadge(basicInfo.categorySlug),
    image: preview.thumbnailUrl,
    rating: 5,
    reviews: "New",
    learners: "0",
    showLearnerCount: publishSettings.showEnrolledStudentCount,
    totalContent: stats.totalDurationLabel,
    description: preview.descriptionParagraphs,
    moduleCount: stats.totalModules,
    lessonCount: stats.totalLessons,
    modules: draft.curriculum.modules.map((module, moduleIndex) => ({
      id: module.id,
      number: formatModuleNumber(moduleIndex),
      title: module.title,
      lessonCount: module.lessons.length,
      durationLabel: getModuleDurationLabel(module.lessons),
      lessons: module.lessons.map((lesson, lessonIndex) => ({
        id: lesson.id,
        indexLabel: `${moduleIndex + 1}.${lessonIndex + 1}`,
        title: lesson.title,
        type: lesson.type,
        metaLabel: getLessonMetaLabel(lesson),
      })),
    })),
    price: preview.priceLabel,
    originalPrice,
    free: basicInfo.pricing === "free",
    includes: getIncludes(draft),
    certificateIncluded: publishSettings.issueCertificate,
    instructor: {
      name: preview.instructor.name,
      title: preview.instructor.profession,
      bio: `${preview.instructor.name} teaches on iProduce, bringing practical field experience to every lesson in this course.`,
      initials: preview.instructor.initials,
      socials: preview.instructor.socials,
    },
  };
}
