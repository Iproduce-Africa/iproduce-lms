"use client";

import type { ReactNode } from "react";
import {
  FileIcon,
  ImageLessonIcon,
  QuizIcon,
  VideoIcon,
} from "@/components/icons/admin";
import { DocumentIcon, PlayIcon } from "@/components/icons/learner";
import type { CurriculumLessonType } from "@/lib/admin/course-curriculum";
import { cn } from "@/lib/cn";

const lessonIconStyles: Record<
  CurriculumLessonType,
  { icon: ReactNode; className: string }
> = {
  video: {
    icon: <PlayIcon className="size-4" />,
    className: "bg-secondary-container/70 text-secondary",
  },
  pdf: {
    icon: <FileIcon className="size-4" />,
    className: "bg-tertiary-fixed/40 text-tertiary",
  },
  quiz: {
    icon: <QuizIcon className="size-4" />,
    className: "bg-primary/10 text-primary",
  },
  text: {
    icon: <DocumentIcon className="size-4" />,
    className: "bg-surface-container text-on-surface-variant",
  },
  image: {
    icon: <ImageLessonIcon className="size-4" />,
    className: "bg-secondary/10 text-secondary",
  },
};

export function CurriculumLessonTypeIcon({
  type,
  className,
}: {
  type: CurriculumLessonType;
  className?: string;
}) {
  const config = lessonIconStyles[type];
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg",
        config.className,
        className,
      )}
    >
      {config.icon}
    </span>
  );
}

export function CurriculumQuickInsertIcon({
  type,
}: {
  type: CurriculumLessonType;
}) {
  const icons: Record<CurriculumLessonType, ReactNode> = {
    video: <VideoIcon className="size-6" />,
    quiz: <QuizIcon className="size-6" />,
    pdf: <FileIcon className="size-6" />,
    text: <DocumentIcon className="size-6" />,
    image: <ImageLessonIcon className="size-6" />,
  };

  return icons[type];
}
