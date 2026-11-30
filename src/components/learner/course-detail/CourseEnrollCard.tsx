"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CartIcon,
  CheckIcon,
  HeartIcon,
  PlayIcon,
} from "@/components/icons/learner";
import { EnrollCourseModal } from "@/components/learner/EnrollCourseModal";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/auth-context";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import type { CourseDetail } from "@/lib/learner/course-detail-data";
import { cn } from "@/lib/cn";
import { captureProductEvent } from "@/lib/analytics/posthog-client";

interface CourseEnrollCardProps {
  course: CourseDetail;
}

export function CourseEnrollCard({ course }: CourseEnrollCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const {
    isFavorite,
    isInCart,
    isEnrolled,
    toggleFavorite,
    addToCart,
    markCourseStarted,
  } = useLearnerLibrary();
  const [enrollOpen, setEnrollOpen] = useState(false);
  const saved = isFavorite(course.id);
  const inCart = isInCart(course.id);
  const isFree = course.free === true;
  const enrolled = isFree && isEnrolled(course.id);

  useEffect(() => {
    captureProductEvent("course_viewed", {
      course_id: course.id,
      price_label: course.price,
      is_free: course.free === true,
    });
  }, [course.free, course.id, course.price]);

  function requireLogin() {
    if (user) return false;
    router.push("/auth/login");
    return true;
  }

  return (
    <LearnerCard className="p-5 sm:p-6">
      <div className="mb-5 flex items-baseline gap-2">
        <span className="text-3xl font-bold text-secondary">{course.price}</span>
        {course.originalPrice && (
          <span className="text-sm text-on-surface-variant line-through">
            {course.originalPrice}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {isFree ? (
          <Button
            fullWidth
            className="gap-2"
            onClick={() => {
              if (requireLogin()) return;
              if (enrolled) {
                markCourseStarted(course.id);
                router.push(`/learner/courses/${course.id}/learn`);
              } else {
                setEnrollOpen(true);
              }
            }}
          >
            <PlayIcon className="size-5" />
            {enrolled ? "Continue Learning" : "Enroll Now"}
          </Button>
        ) : (
          <>
            <Button
              fullWidth
              className="gap-2"
              onClick={() => {
                if (requireLogin()) return;
                router.push(`/learner/checkout?course=${course.id}`);
              }}
            >
              Buy Now
            </Button>
            <Button
              variant="secondary"
              fullWidth
              className="gap-2 border-primary"
              onClick={() => {
                if (requireLogin()) return;
                addToCart(course.id);
              }}
            >
              <CartIcon className="size-5" />
              {inCart ? "Added to Cart" : "Add to Cart"}
            </Button>
          </>
        )}
        {user ? (
          <Button
            variant="secondary"
            fullWidth
            className="gap-2 border-primary"
            onClick={() => toggleFavorite(course.id)}
          >
            <HeartIcon
              filled={saved}
              className={cn("size-5", saved && "text-error")}
            />
            {saved ? "Saved to Wishlist" : "Save to Wishlist"}
          </Button>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <p className="text-sm font-semibold text-on-surface">What&apos;s included</p>
        <ul className="flex flex-col gap-2.5">
          {course.includes.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-sm text-on-surface-variant"
            >
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-secondary" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {!isFree && (
        <p className="mt-6 text-center text-xs text-on-surface-variant">
          30-Day Money-Back Guarantee
        </p>
      )}

      <EnrollCourseModal
        courseId={course.id}
        courseTitle={course.title}
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
      />
    </LearnerCard>
  );
}
