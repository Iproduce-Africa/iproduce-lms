import type { Metadata } from "next";
import { AdminCoursesPageContent } from "@/components/admin/courses/AdminCoursesPageContent";
import type { AdminCourseOriginFilter } from "@/lib/admin/courses-data";
import { getAdminCourses } from "@/lib/admin/courses-server";
import { isCourseUuid } from "@/lib/learner/course-slug";

export const metadata: Metadata = {
  title: "Courses | iProduce Admin",
  description: "Manage and publish courses on iProduce",
};

interface AdminCoursesPageProps {
  searchParams: Promise<{ origin?: string; creator?: string }>;
}

export default async function AdminCoursesPage({
  searchParams,
}: AdminCoursesPageProps) {
  const params = await searchParams;
  const courses = await getAdminCourses();
  const origin: AdminCourseOriginFilter =
    params.origin === "creator" || params.origin === "platform"
      ? params.origin
      : "all";
  const creatorId =
    params.creator && isCourseUuid(params.creator) ? params.creator : null;

  return (
    <AdminCoursesPageContent
      initialCourses={courses}
      initialOrigin={origin}
      initialCreatorId={creatorId}
    />
  );
}
