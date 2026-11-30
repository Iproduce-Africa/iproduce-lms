import type { Metadata } from "next";
import Link from "next/link";
import { PublicCatalogNavbar } from "@/components/catalog/PublicCatalogNavbar";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { TrendingCourseCard } from "@/components/learner/catalog/TrendingCourses";
import { LearnerLibraryProvider } from "@/lib/learner/learner-library-context";
import { getLearnerCatalog } from "@/lib/learner/server/catalog-server";
import { getLearnerLibrarySnapshot } from "@/lib/learner/server/library-server";

export const metadata: Metadata = {
  title: "Trending Courses | iProduce",
  description: "The most popular courses on iProduce right now",
};

export default async function PublicTrendingCoursesPage() {
  const [library, { courses }] = await Promise.all([
    getLearnerLibrarySnapshot(),
    getLearnerCatalog(),
  ]);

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

          <div className="flex flex-col gap-6 p-4 lg:p-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold text-primary lg:text-3xl">
                Trending Courses
              </h1>
              <p className="text-sm text-on-surface-variant lg:text-base">
                The most popular learning paths on iProduce right now, ranked by
                learner activity.
              </p>
            </div>

            {courses.length === 0 ? (
              <p className="text-sm text-on-surface-variant">
                No published courses are available yet.
              </p>
            ) : (
              <>
                <div className="hidden gap-4 md:grid-cols-2 xl:grid-cols-3 lg:grid">
                  {courses.map((course, index) => (
                    <TrendingCourseCard
                      key={course.id}
                      course={course}
                      variant="desktop"
                      rank={index + 1}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:hidden">
                  {courses.map((course, index) => (
                    <TrendingCourseCard
                      key={course.id}
                      course={course}
                      variant="mobile"
                      rank={index + 1}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </LearnerLibraryProvider>
  );
}
