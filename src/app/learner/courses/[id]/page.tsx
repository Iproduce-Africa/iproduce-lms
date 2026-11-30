import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { CourseDetailView } from "@/components/learner/course-detail/CourseDetailView";
import { getLearnerCourseDetail } from "@/lib/learner/server/course-detail-server";
import { getCourseReviews } from "@/lib/learner/server/reviews-server";
import { getCourseSharePath } from "@/lib/course-workspace";

interface CourseDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CourseDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await getLearnerCourseDetail(id);

  if (result.status !== "ok") {
    return {
      title: "Course Not Found | iProduce",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${result.detail.title} | iProduce`,
    description: result.detail.description[0],
    ...(!result.indexable
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { id } = await params;
  const result = await getLearnerCourseDetail(id);

  if (result.status === "login-required") {
    redirect(
      `/auth/login?next=${encodeURIComponent(getCourseSharePath(result.courseId))}`,
    );
  }

  if (result.status !== "ok") {
    notFound();
  }

  const reviews = await getCourseReviews(result.detail.id, result.enrolled);

  return (
    <div className="flex flex-col">
      <div className="border-b border-card-border px-4 py-3 lg:px-6">
        <Link
          href="/learner/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
        >
          <ChevronLeftIcon className="size-4" />
          Back to Catalog
        </Link>
      </div>
      <CourseDetailView course={result.detail} reviews={reviews} />
    </div>
  );
}
