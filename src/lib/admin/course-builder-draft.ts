import type {
  CourseBuilderBasicInfo,
  CourseBuilderStepId,
} from "@/lib/admin/course-builder";
import { initialCourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import type { CourseBuilderCurriculum } from "@/lib/admin/course-curriculum";
import { normalizeCurriculum } from "@/lib/admin/course-curriculum";
import type { CourseBuilderPublishSettings } from "@/lib/admin/course-publish";
import { initialCourseBuilderPublishSettings } from "@/lib/admin/course-publish";

export const COURSE_BUILDER_DRAFT_KEY = "iproduce-course-builder-draft";

export interface CourseBuilderDraft {
  basicInfo: CourseBuilderBasicInfo;
  curriculum: CourseBuilderCurriculum;
  publishSettings: CourseBuilderPublishSettings;
  /** Wizard step the author was on (1–4). */
  step: CourseBuilderStepId;
  /** Set when drafting an edit; omitted for new courses. */
  courseId?: string;
  savedAt: number;
}

/** Builder state without draft metadata; used to prefill the edit flow. */
export type CourseBuilderInitialState = Omit<
  CourseBuilderDraft,
  "savedAt" | "step" | "courseId"
>;

function parseDraftStep(value: unknown): CourseBuilderStepId {
  if (value === 1 || value === 2 || value === 3 || value === 4) return value;
  if (value === "1" || value === "2" || value === "3" || value === "4") {
    return Number(value) as CourseBuilderStepId;
  }
  return 1;
}

export function createCourseBuilderDraft(
  basicInfo: CourseBuilderBasicInfo,
  curriculum: CourseBuilderCurriculum,
  publishSettings: CourseBuilderPublishSettings = initialCourseBuilderPublishSettings,
  step: CourseBuilderStepId = 1,
  courseId?: string,
): CourseBuilderDraft {
  return {
    basicInfo: {
      ...basicInfo,
      thumbnailFile: null,
    },
    curriculum,
    publishSettings,
    step,
    courseId,
    savedAt: Date.now(),
  };
}

export function saveCourseBuilderDraft(draft: CourseBuilderDraft) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(COURSE_BUILDER_DRAFT_KEY, JSON.stringify(draft));
}

export function loadCourseBuilderDraft(
  courseId?: string,
): CourseBuilderDraft | null {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(COURSE_BUILDER_DRAFT_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as CourseBuilderDraft;
    const draftCourseId = parsed.courseId ?? undefined;

    // Don't apply a new-course draft to an edit page, or vice versa.
    if (courseId) {
      if (draftCourseId !== courseId) return null;
    } else if (draftCourseId) {
      return null;
    }

    return {
      ...parsed,
      step: parseDraftStep(parsed.step),
      curriculum: normalizeCurriculum(parsed.curriculum),
      // Fill fields added after the draft was stored.
      basicInfo: {
        ...initialCourseBuilderBasicInfo,
        ...parsed.basicInfo,
        thumbnailFile: null,
      },
      publishSettings: {
        ...initialCourseBuilderPublishSettings,
        ...parsed.publishSettings,
      },
    };
  } catch {
    return null;
  }
}

export function clearCourseBuilderDraft() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(COURSE_BUILDER_DRAFT_KEY);
}
