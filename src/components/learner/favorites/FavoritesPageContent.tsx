"use client";

import Link from "next/link";
import { HeartIcon } from "@/components/icons/learner";
import { CourseActionButtons } from "@/components/learner/catalog/CourseActionButtons";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { cardMediaZoomClass } from "@/lib/motion";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";

export function FavoritesPageContent() {
  const { favoriteItems } = useLearnerLibrary();

  if (favoriteItems.length === 0) {
    return (
      <LearnerCard className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <HeartIcon className="size-10 text-outline-variant" />
        <p className="text-lg font-semibold text-on-surface">No saved courses yet</p>
        <p className="max-w-sm text-sm text-on-surface-variant">
          Tap the heart on any course to save it to your wishlist for later.
        </p>
        <Link
          href="/learner/courses"
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          Explore Courses
        </Link>
      </LearnerCard>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {favoriteItems.map((course) => (
        <Link
          key={course.id}
          href={`/learner/courses/${course.id}`}
          className="group block"
        >
          <LearnerCard interactive className="overflow-hidden">
            <div className="relative">
              <CourseImage
                src={course.image}
                alt={course.title}
                className="h-44"
                imageClassName={cardMediaZoomClass}
              />
              <CourseActionButtons
                courseId={course.id}
                className="absolute right-3 bottom-3"
              />
            </div>
            <div className="flex flex-col gap-3 p-4">
              {course.category && (
                <p className="text-[10px] font-bold tracking-wide text-secondary uppercase">
                  {course.category}
                </p>
              )}
              <h3 className="font-semibold text-on-surface">{course.title}</h3>
              <div className="flex items-center justify-between gap-3 border-t border-card-border pt-3">
                <span className="text-lg font-bold text-secondary">{course.price}</span>
              </div>
            </div>
          </LearnerCard>
        </Link>
      ))}
    </div>
  );
}
