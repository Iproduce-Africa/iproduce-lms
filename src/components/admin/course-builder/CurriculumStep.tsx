"use client";

import { useCallback, useState } from "react";
import { CurriculumStepView } from "@/components/admin/course-builder/CurriculumStepView";
import { generateModuleQuiz } from "@/lib/admin/ai/client";
import type {
  CourseBuilderCurriculum,
  CurriculumLesson,
} from "@/lib/admin/course-curriculum";
import {
  createDefaultLesson,
  createModuleId,
  type CurriculumLessonType,
  type CurriculumModule,
} from "@/lib/admin/course-curriculum";
import { formatQuizMeta } from "@/lib/admin/quiz-lesson";

/**
 * Every teaching lesson in the module, in order — the quiz assesses the module
 * as a whole, so all of them are source material. Quiz lessons are skipped:
 * they contain questions, not teaching.
 */
function moduleSourceLessons(module: CurriculumModule) {
  return module.lessons
    .filter((lesson) => lesson.type !== "quiz")
    .map((lesson) => ({
      title: lesson.title,
      type: lesson.type,
      content: lesson.description,
      // Uploaded PDFs/slides/images are read by the model; links are named.
      assetUrl: lesson.assetUrl,
      videoUrl: lesson.videoUrl,
    }));
}

/** The module's assessment, if it already has one — the last quiz in it. */
function findModuleQuiz(module: CurriculumModule, targetLessonId?: string) {
  if (targetLessonId) {
    return module.lessons.find(
      (lesson) => lesson.id === targetLessonId && lesson.type === "quiz",
    );
  }
  return [...module.lessons].reverse().find((lesson) => lesson.type === "quiz");
}

interface CurriculumStepProps {
  value: CourseBuilderCurriculum;
  onChange: (value: CourseBuilderCurriculum) => void;
  isNewCourse?: boolean;
  courseTitle?: string;
  courseDescription?: string;
  onBack: () => void;
  onContinue: () => void;
  onPreviewAsStudent: () => void;
}

export function CurriculumStep({
  value,
  onChange,
  isNewCourse = false,
  courseTitle,
  courseDescription,
  onBack,
  onContinue,
  onPreviewAsStudent,
}: CurriculumStepProps) {
  const [quizGeneratingModuleId, setQuizGeneratingModuleId] = useState<
    string | null
  >(null);
  const [quizError, setQuizError] = useState<{
    moduleId: string;
    /** Set when the failure belongs to a specific quiz lesson's button. */
    lessonId: string | null;
    message: string;
  } | null>(null);

  const handleToggleModule = useCallback(
    (moduleId: string) => {
      onChange({
        modules: value.modules.map((module) =>
          module.id === moduleId
            ? { ...module, expanded: !module.expanded }
            : module,
        ),
      });
    },
    [onChange, value.modules],
  );

  const handleAddModule = useCallback(() => {
    onChange({
      modules: [
        ...value.modules.map((module) => ({ ...module, expanded: false })),
        {
          id: createModuleId(),
          title: `Module ${value.modules.length + 1}`,
          lessons: [],
          expanded: true,
        },
      ],
    });
  }, [onChange, value.modules]);

  const handleAddLesson = useCallback(
    (moduleId: string, type: CurriculumLessonType = "video") => {
      onChange({
        modules: value.modules.map((module) => {
          if (module.id !== moduleId) return module;
          const lessonNumber = module.lessons.length + 1;
          return {
            ...module,
            expanded: true,
            lessons: [
              ...module.lessons.map((lesson) => ({ ...lesson, expanded: false })),
              createDefaultLesson(type, lessonNumber),
            ],
          };
        }),
      });
    },
    [onChange, value.modules],
  );

  const handleToggleLesson = useCallback(
    (moduleId: string, lessonId: string) => {
      onChange({
        modules: value.modules.map((module) => {
          if (module.id !== moduleId) return module;
          return {
            ...module,
            lessons: module.lessons.map((lesson) =>
              lesson.id === lessonId
                ? { ...lesson, expanded: !lesson.expanded }
                : lesson,
            ),
          };
        }),
      });
    },
    [onChange, value.modules],
  );

  const handleUpdateLesson = useCallback(
    (moduleId: string, updatedLesson: CurriculumLesson) => {
      onChange({
        modules: value.modules.map((module) => {
          if (module.id !== moduleId) return module;
          return {
            ...module,
            lessons: module.lessons.map((lesson) =>
              lesson.id === updatedLesson.id ? updatedLesson : lesson,
            ),
          };
        }),
      });
    },
    [onChange, value.modules],
  );

  const handleDeleteLesson = useCallback(
    (moduleId: string, lessonId: string) => {
      onChange({
        modules: value.modules.map((module) => {
          if (module.id !== moduleId) return module;
          return {
            ...module,
            lessons: module.lessons.filter((lesson) => lesson.id !== lessonId),
          };
        }),
      });
    },
    [onChange, value.modules],
  );

  const handleDeleteModule = useCallback(
    (moduleId: string) => {
      onChange({
        modules: value.modules.filter((module) => module.id !== moduleId),
      });
    },
    [onChange, value.modules],
  );

  const handleUpdateModule = useCallback(
    (moduleId: string, title: string) => {
      onChange({
        modules: value.modules.map((module) =>
          module.id === moduleId ? { ...module, title } : module,
        ),
      });
    },
    [onChange, value.modules],
  );

  const handleReplaceCurriculum = useCallback(
    (curriculum: CourseBuilderCurriculum) => {
      onChange(curriculum);
    },
    [onChange],
  );

  const handleGenerateModuleQuiz = useCallback(
    async (
      moduleId: string,
      questionCount: number,
      /** Set when regenerating an existing quiz lesson in place. */
      targetLessonId?: string,
    ) => {
      if (quizGeneratingModuleId) return;

      const targetModule = value.modules.find((module) => module.id === moduleId);
      if (!targetModule) return;

      const lessons = moduleSourceLessons(targetModule);
      if (lessons.length === 0) {
        setQuizError({
          moduleId,
          lessonId: targetLessonId ?? null,
          message: "Add lessons to this module before generating its quiz.",
        });
        return;
      }

      const existingQuiz = findModuleQuiz(targetModule, targetLessonId);
      if (existingQuiz && existingQuiz.quizQuestions.length > 0) {
        const confirmed = window.confirm(
          "Replace the existing quiz questions with AI-generated ones?",
        );
        if (!confirmed) return;
      }

      setQuizError(null);
      setQuizGeneratingModuleId(moduleId);

      const result = await generateModuleQuiz({
        courseTitle,
        moduleTitle: targetModule.title,
        lessons,
        questionCount,
      });

      setQuizGeneratingModuleId(null);

      if (!result.ok) {
        setQuizError({
          moduleId,
          lessonId: targetLessonId ?? null,
          message: result.error,
        });
        return;
      }

      const questions = result.questions.map((question, index) => ({
        ...question,
        expanded: index === 0,
      }));

      if (existingQuiz) {
        handleUpdateLesson(moduleId, {
          ...existingQuiz,
          quizQuestions: questions,
          meta: formatQuizMeta(questions.length),
          expanded: true,
        });
        return;
      }

      // No quiz yet: the module assessment belongs at the end of the module.
      onChange({
        modules: value.modules.map((module) => {
          if (module.id !== moduleId) return module;

          const nextQuiz: CurriculumLesson = {
            ...createDefaultLesson("quiz", module.lessons.length + 1),
            title: `${module.title} — Quiz`,
            description: `<p>Checks what you learned across ${module.title}.</p>`,
            quizQuestions: questions,
            meta: formatQuizMeta(questions.length),
            expanded: true,
          };

          return {
            ...module,
            expanded: true,
            lessons: [
              ...module.lessons.map((item) => ({ ...item, expanded: false })),
              nextQuiz,
            ],
          };
        }),
      });
    },
    [
      courseTitle,
      handleUpdateLesson,
      onChange,
      quizGeneratingModuleId,
      value.modules,
    ],
  );

  return (
    <CurriculumStepView
      curriculum={value}
      isNewCourse={isNewCourse}
      courseTitle={courseTitle}
      courseDescription={courseDescription}
      onToggleModule={handleToggleModule}
      onAddModule={handleAddModule}
      onAddLesson={handleAddLesson}
      onToggleLesson={handleToggleLesson}
      onUpdateLesson={handleUpdateLesson}
      onDeleteLesson={handleDeleteLesson}
      onDeleteModule={handleDeleteModule}
      onUpdateModule={handleUpdateModule}
      onReplaceCurriculum={handleReplaceCurriculum}
      onGenerateModuleQuiz={handleGenerateModuleQuiz}
      quizError={quizError}
      onBack={onBack}
      onContinue={onContinue}
      onPreviewAsStudent={onPreviewAsStudent}
    />
  );
}
