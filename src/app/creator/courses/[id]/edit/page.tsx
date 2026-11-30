import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CourseBuilderPageContent } from "@/components/admin/course-builder/CourseBuilderPageContent";
import { getCourseBuilderInitialState } from "@/lib/admin/course-builder-server";

interface EditCreatorCoursePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: EditCreatorCoursePageProps): Promise<Metadata> {
  const { id } = await params;
  const course = await getCourseBuilderInitialState(id);

  return {
    title: course
      ? `Edit ${course.title} | iProduce Creator`
      : "Edit Course | iProduce Creator",
  };
}

export default async function EditCreatorCoursePage({
  params,
}: EditCreatorCoursePageProps) {
  const { id } = await params;
  const initialState = await getCourseBuilderInitialState(id);

  if (!initialState) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-lg font-semibold text-on-surface">Course not found</p>
        <Link href="/creator/courses" className="text-sm font-medium text-primary">
          Back to courses
        </Link>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[20rem] items-center justify-center text-sm text-on-surface-variant">
          Loading course builder...
        </div>
      }
    >
      <CourseBuilderPageContent
        initialState={initialState}
        courseId={id}
        initialStatus={initialState.status}
        adminDisabled={initialState.adminDisabled}
        adminDisabledReason={initialState.adminDisabledReason}
      />
    </Suspense>
  );
}
