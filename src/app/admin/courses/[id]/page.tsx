import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminCourseById } from "@/lib/admin/courses-server";

interface AdminCourseDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: AdminCourseDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const course = await getAdminCourseById(id);

  return {
    title: course ? `${course.title} | iProduce Admin` : "Course | iProduce Admin",
  };
}

/** Course detail routes into the editor — the builder is the source of truth. */
export default async function AdminCourseDetailPage({
  params,
}: AdminCourseDetailPageProps) {
  const { id } = await params;
  const course = await getAdminCourseById(id);

  if (!course) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-lg font-semibold text-on-surface">Course not found</p>
        <Link href="/admin/courses" className="text-sm font-medium text-primary">
          Back to courses
        </Link>
      </div>
    );
  }

  redirect(`/admin/courses/${id}/edit`);
}
