import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PublicCatalogNavbar } from "@/components/catalog/PublicCatalogNavbar";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { CourseDetailView } from "@/components/learner/course-detail/CourseDetailView";
import { LearnerLibraryProvider } from "@/lib/learner/learner-library-context";
import { getLearnerCourseDetail } from "@/lib/learner/server/course-detail-server";
import { getLearnerLibrarySnapshot } from "@/lib/learner/server/library-server";
import { getCourseReviews } from "@/lib/learner/server/reviews-server";
import { getCourseSharePath } from "@/lib/course-workspace";

interface PublicCourseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PublicCourseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getLearnerCourseDetail(slug);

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

export default async function PublicCourseDetailPage({
  params,
}: PublicCourseDetailPageProps) {
  const { slug } = await params;
  const [result, library] = await Promise.all([
    getLearnerCourseDetail(slug),
    getLearnerLibrarySnapshot(),
  ]);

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
    <LearnerLibraryProvider initial={library}>
      <div className="flex min-h-screen flex-col bg-background">
        <PublicCatalogNavbar />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
          <div className="border-b border-card-border px-4 py-3 lg:px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
            >
              <ChevronLeftIcon className="size-4" />
              Back to Catalog
            </Link>
          </div>
          <CourseDetailView course={result.detail} reviews={reviews} />
        </main>
      </div>
    </LearnerLibraryProvider>
  );
}
