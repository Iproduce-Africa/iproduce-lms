"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CoursesIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/auth-context";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";

interface EnrollCourseModalProps {
  courseId: string;
  courseTitle: string;
  open: boolean;
  onClose: () => void;
}

export function EnrollCourseModal({
  courseId,
  courseTitle,
  open,
  onClose,
}: EnrollCourseModalProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { enrollCourse } = useLearnerLibrary();

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleConfirm = () => {
    if (!user) {
      onClose();
      router.push("/auth/login");
      return;
    }
    enrollCourse(courseId);
    onClose();
    router.push("/learner/my-courses");
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="enroll-modal-title"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        className="relative w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-modal"
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary-container">
            <CoursesIcon className="size-7 text-on-secondary-container" />
          </div>
          <div className="flex flex-col gap-2">
            <h2
              id="enroll-modal-title"
              className="text-xl font-bold text-on-surface"
            >
              Enroll for free?
            </h2>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              <span className="font-semibold text-on-surface">
                {courseTitle}
              </span>{" "}
              will be added to <span className="font-semibold">My Courses</span>,
              where you can open it anytime to start or continue learning.
            </p>
          </div>
          <div className="mt-2 flex w-full flex-col-reverse gap-2 sm:flex-row">
            <Button
              variant="outline"
              fullWidth
              className="min-h-11 text-sm"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onClose();
              }}
            >
              Cancel
            </Button>
            <Button
              fullWidth
              className="min-h-11 text-sm"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                handleConfirm();
              }}
            >
              Add to My Courses
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
