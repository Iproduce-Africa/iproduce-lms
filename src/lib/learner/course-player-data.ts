import type { LessonType } from "@/lib/supabase/database.types";
import type { PlayerQuizQuestion } from "@/lib/learner/quiz-grading";

export interface CoursePlayerLesson {
  id: string;
  title: string;
  type: LessonType;
  completed?: boolean;
  current?: boolean;
  /** Sequential courses lock lessons until the previous one is completed. */
  locked?: boolean;
}

export interface CoursePlayerModule {
  id: string;
  label: string;
  title: string;
  locked?: boolean;
  active?: boolean;
  lessons?: CoursePlayerLesson[];
}

export interface CoursePlayerResource {
  id: string;
  title: string;
  type: "pdf" | "link";
  url: string;
}

export interface CoursePlayerQuiz {
  questions: PlayerQuizQuestion[];
  /** Best score from previous attempts, if any. */
  lastScore: number | null;
  passThreshold: number;
}

export interface CoursePlayerLessonDetail {
  id: string;
  title: string;
  category: string;
  duration: string;
  /** Human label, e.g. "Video Lesson". */
  type: string;
  lessonType: LessonType;
  videoUrl: string;
  assetUrl: string;
  /** Poster / fallback artwork for the media area. */
  videoImage: string;
  /** Rich text (HTML) authored in the course builder. */
  descriptionHtml: string;
  completed: boolean;
  resources: CoursePlayerResource[];
  quiz: CoursePlayerQuiz | null;
  previousLesson: { id: string; title: string } | null;
  nextLesson: { id: string; title: string } | null;
}

export interface CoursePlayerData {
  courseId: string;
  courseTitle: string;
  /** Settings preference: advance to the next lesson when a video ends. */
  autoplayNext: boolean;
  progress: number;
  modules: CoursePlayerModule[];
  breadcrumb: {
    course: string;
    module: string;
    lesson: string;
  };
  lesson: CoursePlayerLessonDetail;
}

export const lessonTypeLabels: Record<LessonType, string> = {
  video: "Video Lesson",
  pdf: "PDF Lesson",
  quiz: "Knowledge Check",
  text: "Reading",
  image: "Visual Lesson",
};
