import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CoursePlayerView } from "@/components/learner/course-player/CoursePlayerView";
import { getLearnerCoursePlayer } from "@/lib/learner/server/course-player-server";

interface CourseLearnPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lesson?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CourseLearnPageProps): Promise<Metadata> {
  const { id } = await params;
  const { lesson } = await searchParams;
  const result = await getLearnerCoursePlayer(id, lesson);

  if (result.status !== "ok") {
    return { title: "Course Not Found | iProduce" };
  }

  return {
    title: `${result.data.lesson.title} | iProduce`,
    description: `${result.data.courseTitle} — ${result.data.breadcrumb.module}`,
  };
}

export default async function CourseLearnPage({
  params,
  searchParams,
}: CourseLearnPageProps) {
  const { id } = await params;
  const { lesson } = await searchParams;
  const result = await getLearnerCoursePlayer(id, lesson);

  if (result.status === "not-found") {
    notFound();
  }
  if (result.status === "not-enrolled") {
    // Enrollment is the gate for course content — send them to the
    // detail page where they can enroll or buy.
    redirect(`/learner/courses/${id}`);
  }

  return <CoursePlayerView data={result.data} />;
}
