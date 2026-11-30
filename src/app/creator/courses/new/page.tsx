import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseBuilderPageContent } from "@/components/admin/course-builder/CourseBuilderPageContent";

export const metadata: Metadata = {
  title: "Create Course | iProduce Creator",
  description: "Create a new course on iProduce",
};

export default function CreatorNewCoursePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[20rem] items-center justify-center text-sm text-on-surface-variant">
          Loading course builder...
        </div>
      }
    >
      <CourseBuilderPageContent />
    </Suspense>
  );
}
