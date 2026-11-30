import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCreatorCourses } from "@/lib/admin/courses-server";

interface CreatorCourseDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CreatorCourseDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const courses = await getCreatorCourses();
  const course = courses.find((item) => item.id === id);

  return {
    title: course
      ? `${course.title} | iProduce Creator`
      : "Course | iProduce Creator",
  };
}

export default async function CreatorCourseDetailPage({
  params,
}: CreatorCourseDetailPageProps) {
  const { id } = await params;
  const courses = await getCreatorCourses();
  const course = courses.find((item) => item.id === id);

  if (!course) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-lg font-semibold text-on-surface">Course not found</p>
        <Link href="/creator/courses" className="text-sm font-medium text-primary">
          Back to courses
        </Link>
      </div>
    );
  }

  redirect(`/creator/courses/${id}/edit`);
}
