import type { Metadata } from "next";
import { AdminCoursesPageContent } from "@/components/admin/courses/AdminCoursesPageContent";
import { getCreatorCourses } from "@/lib/admin/courses-server";

export const metadata: Metadata = {
  title: "Courses | iProduce Creator",
  description: "Manage your courses on iProduce",
};

export default async function CreatorCoursesPage() {
  const courses = await getCreatorCourses();
  return <AdminCoursesPageContent initialCourses={courses} />;
}
