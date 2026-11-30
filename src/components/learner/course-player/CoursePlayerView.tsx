"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CertificatesIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  DocumentIcon,
  DownloadIcon,
  ExternalLinkIcon,
  HeartIcon,
  LockIcon,
  MenuIcon,
  PlayIcon,
  ShareIcon,
  SupportIcon,
  XIcon,
} from "@/components/icons/learner";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard, ProgressBar } from "@/components/learner/LearnerCard";
import { QuizPlayer } from "@/components/learner/course-player/QuizPlayer";
import { Button } from "@/components/ui/Button";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { completeLessonAction } from "@/app/learner/actions";
import type { CoursePlayerData } from "@/lib/learner/course-player-data";
import {
  documentFileName,
  isPdfUrl,
  resolveVideoEmbed,
} from "@/lib/learner/media";
import { useShare } from "@/lib/use-share";
import { cn } from "@/lib/cn";
import { captureProductEvent } from "@/lib/analytics/posthog-client";

interface CoursePlayerViewProps {
  data: CoursePlayerData;
}

function lessonHref(courseId: string, lessonId: string) {
  return `/learner/courses/${courseId}/learn?lesson=${lessonId}`;
}

export function CoursePlayerView({ data }: CoursePlayerViewProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [autoAdvancing, setAutoAdvancing] = useState(false);
  const { share, copied } = useShare();

  const isQuiz = data.lesson.lessonType === "quiz" && data.lesson.quiz;
  const nextHref = data.lesson.nextLesson
    ? lessonHref(data.courseId, data.lesson.nextLesson.id)
    : null;

  // Settings → "Autoplay next lesson": when the video finishes, complete
  // the lesson and continue — same as the footer button.
  const handleVideoEnded = () => {
    if (!data.autoplayNext || autoAdvancing) return;
    setAutoAdvancing(true);
    void (async () => {
      if (!data.lesson.completed) {
        const result = await completeLessonAction(
          data.courseId,
          data.lesson.id,
        );
        if (result.ok) {
          captureProductEvent("lesson_completed", {
            course_id: data.courseId,
            lesson_id: data.lesson.id,
            lesson_type: data.lesson.type,
          });
          if ((result.data?.progress ?? 0) >= 100) {
            captureProductEvent("course_completed", {
              course_id: data.courseId,
            });
          }
        }
      }
      router.push(nextHref ?? `/learner/courses/${data.courseId}`);
      setAutoAdvancing(false);
    })();
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 top-[calc(2.75rem+2rem+1px)] z-40 bg-black/40 lg:hidden"
          aria-label="Close course menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <CoursePlayerSidebar
        data={data}
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-in-out",
          sidebarCollapsed ? "lg:pl-[72px]" : "lg:pl-72",
        )}
      >
        <CoursePlayerSubBar
          courseId={data.courseId}
          courseTitle={data.courseTitle}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <div className="flex flex-1 flex-col">
          <div className="hidden border-b border-card-border px-6 py-4 lg:block">
            <CourseBreadcrumb data={data} />
          </div>

          <div className="flex flex-1 flex-col gap-6 p-4 lg:flex-row lg:gap-8 lg:p-6">
            <div className="min-w-0 flex-1">
              <LessonMedia lesson={data.lesson} onVideoEnded={handleVideoEnded} />

              <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <h1 className="text-xl font-bold text-primary lg:text-2xl">
                  {data.lesson.title}
                </h1>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => setSaved((prev) => !prev)}
                    className="flex size-10 items-center justify-center rounded-lg border border-card-border bg-surface-container-lowest text-on-surface-variant transition-colors hover:bg-surface-container-low"
                    aria-label={saved ? "Remove from saved" : "Save lesson"}
                  >
                    <HeartIcon
                      filled={saved}
                      className={cn("size-5", saved && "text-error")}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void share({
                        title: `${data.lesson.title} — ${data.courseTitle}`,
                        text: `Check out "${data.courseTitle}" on iProduce`,
                        url: `${window.location.origin}/courses/${data.courseId}`,
                      })
                    }
                    className="flex size-10 items-center justify-center rounded-lg border border-card-border bg-surface-container-lowest text-on-surface-variant transition-colors hover:bg-surface-container-low"
                    aria-label={copied ? "Link copied" : "Share lesson"}
                    title={copied ? "Link copied!" : "Share lesson"}
                  >
                    {copied ? (
                      <CheckIcon className="size-5 text-secondary" />
                    ) : (
                      <ShareIcon className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap gap-2">
                <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-on-secondary-container">
                  {data.lesson.category}
                </span>
                <span className="rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-semibold text-on-tertiary-fixed">
                  {data.lesson.duration}
                </span>
                <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant">
                  {data.lesson.type}
                </span>
                {data.lesson.completed && (
                  <span className="flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-on-secondary-container">
                    <CircleCheckIcon className="size-3.5" />
                    Completed
                  </span>
                )}
              </div>

              <RichTextContent
                html={data.lesson.descriptionHtml}
                className="mb-6"
              />

              {isQuiz && data.lesson.quiz && (
                <div className="mb-6">
                  <QuizPlayer
                    courseId={data.courseId}
                    lessonId={data.lesson.id}
                    quiz={data.lesson.quiz}
                    nextLessonHref={nextHref}
                  />
                </div>
              )}

              <div className="flex flex-col gap-4 lg:hidden">
                {data.lesson.resources.length > 0 && (
                  <ResourcesCard resources={data.lesson.resources} />
                )}
                <LessonStatusCard data={data} />
              </div>
            </div>

            <aside className="hidden w-72 shrink-0 flex-col gap-4 lg:flex">
              {data.lesson.resources.length > 0 && (
                <ResourcesCard resources={data.lesson.resources} />
              )}
              <LessonStatusCard data={data} />
            </aside>
          </div>

          <CourseLessonFooter data={data} />
        </div>
      </div>
    </div>
  );
}

function LessonMedia({
  lesson,
  onVideoEnded,
}: {
  lesson: CoursePlayerData["lesson"];
  onVideoEnded: () => void;
}) {
  if (lesson.lessonType === "video") {
    return <LessonVideo lesson={lesson} onEnded={onVideoEnded} />;
  }

  if (lesson.lessonType === "image") {
    if (!lesson.assetUrl) return null;
    return (
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-surface-container-low">
        {/* eslint-disable-next-line @next/next/no-img-element -- learner-uploaded asset host is dynamic */}
        <img
          src={lesson.assetUrl}
          alt={lesson.title}
          className="mx-auto max-h-[70vh] w-full object-contain"
        />
      </div>
    );
  }

  if (lesson.lessonType === "pdf") {
    if (!lesson.assetUrl) return null;
    return <LessonDocument url={lesson.assetUrl} title={lesson.title} />;
  }

  // Quiz and text lessons carry no media.
  return null;
}

function LessonVideo({
  lesson,
  onEnded,
}: {
  lesson: CoursePlayerData["lesson"];
  onEnded: () => void;
}) {
  const embed = resolveVideoEmbed(lesson.videoUrl);

  if (!embed) {
    // No hosted video yet — show poster artwork with a play affordance.
    return (
      <div className="relative mb-6 overflow-hidden rounded-2xl">
        <CourseImage
          src={lesson.videoImage}
          alt={lesson.title}
          className="aspect-video w-full"
          priority
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/25">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-on-primary shadow-card lg:size-20">
            <PlayIcon className="size-8 lg:size-10" />
          </span>
        </div>
      </div>
    );
  }

  if (embed.kind === "iframe") {
    return (
      <div className="relative mb-6 aspect-video overflow-hidden rounded-2xl bg-black">
        <iframe
          key={lesson.id}
          src={embed.src}
          title={embed.title}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="relative mb-6 overflow-hidden rounded-2xl bg-black">
      <video
        key={lesson.id}
        src={embed.src}
        poster={lesson.videoImage}
        controls
        controlsList="nodownload"
        playsInline
        onEnded={onEnded}
        className="aspect-video w-full"
      />
    </div>
  );
}

function LessonDocument({ url, title }: { url: string; title: string }) {
  const isPdf = isPdfUrl(url);
  const fileName = documentFileName(url, isPdf ? `${title}.pdf` : title);
  // PDFs render natively in the browser's viewer; other document types (docx,
  // pptx, …) can't, so route them through Google's read-only viewer.
  const viewerSrc = isPdf
    ? `${url}#view=FitH&toolbar=1`
    : `https://docs.google.com/viewer?embedded=true&url=${encodeURIComponent(url)}`;

  return (
    <div className="mb-6 overflow-hidden rounded-2xl border border-card-border bg-surface-container-lowest">
      <div className="flex items-center gap-3 border-b border-card-border px-4 py-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-error-container">
          <DocumentIcon className="size-5 text-on-error-container" />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-on-surface">
          {fileName}
        </span>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="flex size-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low"
          aria-label="Open document in a new tab"
          title="Open in new tab"
        >
          <ExternalLinkIcon className="size-5" />
        </a>
        <a
          href={url}
          download={fileName}
          className="flex size-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low"
          aria-label="Download document"
          title="Download"
        >
          <DownloadIcon className="size-5" />
        </a>
      </div>
      <iframe
        src={viewerSrc}
        title={fileName}
        className="h-[75vh] w-full bg-surface-container-low"
      />
    </div>
  );
}

function CoursePlayerSubBar({
  courseId,
  courseTitle,
  onOpenSidebar,
}: {
  courseId: string;
  courseTitle: string;
  onOpenSidebar: () => void;
}) {
  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-card-border bg-surface-container-lowest px-4 py-3 lg:hidden">
      <button
        type="button"
        onClick={onOpenSidebar}
        className="flex size-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
        aria-label="Open course content"
      >
        <MenuIcon className="size-5" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-on-surface">{courseTitle}</p>
        <p className="text-xs text-on-surface-variant">Course Content</p>
      </div>
      <Link
        href={`/learner/courses/${courseId}`}
        className="text-sm font-medium text-on-surface-variant hover:text-primary"
      >
        Exit
      </Link>
    </div>
  );
}

function CourseBreadcrumb({ data }: { data: CoursePlayerData }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
      <Link href="/learner/courses" className="text-on-surface-variant hover:text-primary">
        Courses
      </Link>
      <span className="text-outline">/</span>
      <Link
        href={`/learner/courses/${data.courseId}`}
        className="text-on-surface-variant hover:text-primary"
      >
        {data.breadcrumb.course}
      </Link>
      <span className="text-outline">/</span>
      <span className="text-on-surface-variant">{data.breadcrumb.module}</span>
      <span className="text-outline">/</span>
      <span className="font-medium text-primary">{data.breadcrumb.lesson}</span>
    </nav>
  );
}

function getExpandedModuleId(data: CoursePlayerData): string | null {
  const currentModule = data.modules.find((module) =>
    module.lessons?.some((lesson) => lesson.current),
  );
  return currentModule?.id ?? data.modules.find((module) => !module.locked)?.id ?? null;
}

function CoursePlayerSidebar({
  data,
  open,
  collapsed,
  onClose,
  onToggleCollapse,
}: {
  data: CoursePlayerData;
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}) {
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(() =>
    getExpandedModuleId(data),
  );

  // Re-derive the expanded module when navigating between lessons
  // (derived-state sync during render, not an effect).
  const [lastLessonId, setLastLessonId] = useState(data.lesson.id);
  if (data.lesson.id !== lastLessonId) {
    setLastLessonId(data.lesson.id);
    setExpandedModuleId(getExpandedModuleId(data));
  }

  return (
    <aside
      className={cn(
        "fixed z-50 flex w-[min(100%,300px)] flex-col border-r border-card-border bg-surface-container-lowest transition-[width,transform] duration-300 ease-in-out",
        "bottom-0 left-0 top-[calc(2.75rem+2rem+1px)] lg:top-20",
        collapsed ? "lg:w-[72px]" : "lg:w-72",
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
      )}
    >
      <div
        className={cn(
          "flex flex-col border-b border-card-border",
          collapsed ? "gap-3 px-2 py-4 lg:items-center" : "gap-3 px-4 py-4 lg:px-5",
        )}
      >
        {!collapsed ? (
          <Link
            href="/learner/my-courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
          >
            <ChevronLeftIcon className="size-4" />
            Back
          </Link>
        ) : (
          <Link
            href="/learner/my-courses"
            className="hidden size-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary lg:flex"
            aria-label="Back to My Courses"
            title="Back to My Courses"
          >
            <ChevronLeftIcon className="size-5" />
          </Link>
        )}

        <div
          className={cn(
            "flex items-center",
            collapsed
              ? "flex-col gap-3 lg:justify-center"
              : "justify-between gap-2",
          )}
        >
          {!collapsed && (
            <h2 className="text-lg font-bold text-primary">Course Content</h2>
          )}
          {collapsed && (
            <span
              className="hidden size-9 items-center justify-center rounded-full bg-primary text-on-primary lg:flex"
              title="Course Content"
            >
              <PlayIcon className="size-4" />
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low lg:hidden"
            aria-label="Close course content"
          >
            <XIcon className="size-5" />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden size-8 shrink-0 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-container-low hover:text-on-surface-variant lg:flex"
            aria-label={collapsed ? "Expand course sidebar" : "Collapse course sidebar"}
          >
            <ChevronLeftIcon
              className={cn(
                "size-5 transition-transform duration-300",
                collapsed && "rotate-180",
              )}
            />
          </button>
        </div>
      </div>

      <div
        className={cn(
          "border-b border-card-border py-4",
          collapsed ? "px-2 lg:px-2" : "px-4 lg:px-5",
        )}
      >
        {!collapsed && (
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-on-surface">{data.progress}% Complete</span>
          </div>
        )}
        {collapsed ? (
          <p
            className="hidden text-center text-xs font-semibold text-on-surface lg:block"
            title={`${data.progress}% complete`}
          >
            {data.progress}%
          </p>
        ) : null}
        <ProgressBar
          value={data.progress}
          variant="gold"
          className={cn(collapsed && "mt-1 hidden lg:block")}
        />
      </div>

      <div
        className={cn(
          "flex-1 overflow-y-auto py-4",
          collapsed ? "px-2 lg:px-1.5" : "px-3 lg:px-4",
        )}
      >
        <div className="flex flex-col gap-2">
          {data.modules.map((module) => {
            const isExpanded = expandedModuleId === module.id;
            const hasLessons = Boolean(module.lessons?.length);

            return (
              <div
                key={module.id}
                className={cn(
                  "overflow-hidden rounded-lg border border-card-border",
                  module.active && !collapsed && "border-secondary-container/60",
                )}
              >
                <button
                  type="button"
                  disabled={module.locked}
                  title={
                    collapsed ? `${module.label}: ${module.title}` : undefined
                  }
                  onClick={() => {
                    if (module.locked || collapsed) return;
                    setExpandedModuleId(isExpanded ? null : module.id);
                  }}
                  className={cn(
                    "flex w-full items-center text-left transition-colors",
                    collapsed
                      ? "justify-center px-2 py-3"
                      : "gap-3 px-3 py-3",
                    module.active && "bg-secondary-container/40",
                    module.locked
                      ? "cursor-not-allowed opacity-70"
                      : !collapsed && "hover:bg-surface-container-low",
                  )}
                >
                  {module.locked ? (
                    <LockIcon className="size-4 shrink-0 text-on-surface-variant" />
                  ) : (
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                      <PlayIcon className="size-3.5" />
                    </span>
                  )}
                  {!collapsed && (
                    <>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-on-surface-variant">
                          {module.label}: {module.title}
                        </p>
                      </div>
                      {hasLessons && (
                        <ChevronDownIcon
                          className={cn(
                            "size-4 shrink-0 text-on-surface-variant transition-transform duration-300",
                            isExpanded && "rotate-180",
                          )}
                        />
                      )}
                    </>
                  )}
                </button>

                {!collapsed && isExpanded && hasLessons && (
                  <div className="border-t border-card-border px-2 py-2">
                    <div className="flex flex-col gap-0.5">
                      {module.lessons!.map((lesson) =>
                        lesson.locked ? (
                          <div
                            key={lesson.id}
                            title="Complete the previous lessons to unlock"
                            className="flex cursor-not-allowed items-center gap-2 rounded-lg px-2 py-2 text-sm text-on-surface-variant/60"
                          >
                            <LockIcon className="size-4 shrink-0 text-outline-variant" />
                            <span className="min-w-0 truncate">
                              {lesson.title}
                            </span>
                          </div>
                        ) : (
                          <Link
                            key={lesson.id}
                            href={lessonHref(data.courseId, lesson.id)}
                            onClick={onClose}
                            className={cn(
                              "flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-surface-container-low",
                              lesson.current &&
                                "bg-surface-container-low font-medium text-primary",
                              !lesson.current && "text-on-surface-variant",
                            )}
                          >
                            <CircleCheckIcon
                              className={cn(
                                "size-4 shrink-0",
                                lesson.completed
                                  ? "text-secondary"
                                  : "text-outline-variant",
                              )}
                            />
                            <span className="min-w-0 truncate">
                              {lesson.title}
                            </span>
                          </Link>
                        ),
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div
        className={cn(
          "border-t border-card-border p-4",
          collapsed && "lg:flex lg:justify-center lg:px-2",
        )}
      >
        <Link
          href="/support"
          className={cn(
            "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container",
            collapsed
              ? "lg:mx-auto lg:size-10 lg:min-h-10 lg:rounded-full lg:px-0"
              : "w-full",
          )}
          title={collapsed ? "Support" : undefined}
        >
          <SupportIcon className="size-5 shrink-0" />
          {!collapsed && "Support"}
        </Link>
      </div>
    </aside>
  );
}

function ResourcesCard({
  resources,
}: {
  resources: CoursePlayerData["lesson"]["resources"];
}) {
  return (
    <LearnerCard className="p-4">
      <p className="mb-3 text-xs font-bold tracking-wide text-on-surface-variant uppercase">
        Resources
      </p>
      <div className="flex flex-col gap-2">
        {resources.map((resource) => (
          <a
            key={resource.id}
            href={resource.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg px-2 py-2 text-left text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low"
          >
            {resource.type === "pdf" ? (
              <DocumentIcon className="size-4 shrink-0 text-error" />
            ) : (
              <ExternalLinkIcon className="size-4 shrink-0 text-secondary" />
            )}
            {resource.title}
          </a>
        ))}
      </div>
    </LearnerCard>
  );
}

function LessonStatusCard({ data }: { data: CoursePlayerData }) {
  const { lesson } = data;
  const isQuiz = lesson.lessonType === "quiz";

  return (
    <div className="overflow-hidden rounded-2xl bg-primary p-4 text-on-primary shadow-card">
      <div className="mb-3 flex items-center gap-2">
        <CertificatesIcon className="size-5 text-secondary-container" />
        <h3 className="font-semibold">
          {isQuiz ? "Knowledge Check" : "Course Progress"}
        </h3>
      </div>
      <p className="mb-4 text-sm leading-relaxed text-on-primary/90">
        {isQuiz
          ? lesson.completed
            ? "You've completed this quiz. Retake it anytime to improve your score."
            : "Answer all questions and submit to complete this lesson."
          : lesson.completed
            ? "Lesson complete — keep the momentum going."
            : "Finish this lesson to move your course progress forward."}
      </p>
      <ProgressBar value={data.progress} variant="lime" className="h-1.5" />
    </div>
  );
}

function CourseLessonFooter({ data }: { data: CoursePlayerData }) {
  const router = useRouter();
  const [completing, setCompleting] = useState(false);
  const { lesson } = data;
  const isQuiz = lesson.lessonType === "quiz";
  const nextHref = lesson.nextLesson
    ? lessonHref(data.courseId, lesson.nextLesson.id)
    : null;

  const handleCompleteAndContinue = async () => {
    if (completing) return;
    setCompleting(true);
    if (!lesson.completed) {
      const result = await completeLessonAction(data.courseId, lesson.id);
      if (result.ok) {
        captureProductEvent("lesson_completed", {
          course_id: data.courseId,
          lesson_id: lesson.id,
          lesson_type: lesson.type,
        });
        if ((result.data?.progress ?? 0) >= 100) {
          captureProductEvent("course_completed", {
            course_id: data.courseId,
          });
        }
      }
    }
    router.push(nextHref ?? `/learner/courses/${data.courseId}`);
    setCompleting(false);
  };

  return (
    <footer className="sticky bottom-0 z-10 border-t border-card-border bg-surface-container-lowest px-4 py-4 lg:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {lesson.previousLesson ? (
          <Link
            href={lessonHref(data.courseId, lesson.previousLesson.id)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant hover:text-primary"
          >
            <ChevronLeftIcon className="size-4" />
            Previous Lesson
          </Link>
        ) : (
          <span className="hidden lg:block" />
        )}

        <p className="text-center text-xs text-on-surface-variant lg:text-sm">
          <span className="font-semibold uppercase tracking-wide">Next Up: </span>
          {lesson.nextLesson?.title ?? "Course complete — well done!"}
        </p>

        {isQuiz && !lesson.completed ? (
          <p className="text-center text-sm font-medium text-on-surface-variant lg:w-auto">
            Submit the quiz to continue
          </p>
        ) : (
          <Button
            disabled={completing}
            onClick={handleCompleteAndContinue}
            className="min-h-11 w-full gap-2 bg-tertiary text-on-tertiary hover:bg-tertiary-container lg:w-auto lg:px-6"
          >
            {lesson.completed
              ? nextHref
                ? "Continue"
                : "Back to Course"
              : "Complete and Continue"}
            <ChevronRightIcon className="size-4" />
          </Button>
        )}
      </div>
    </footer>
  );
}
