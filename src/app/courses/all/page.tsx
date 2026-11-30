import type { Metadata } from "next";
import Link from "next/link";
import { PublicCatalogNavbar } from "@/components/catalog/PublicCatalogNavbar";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { AllCoursesPageContent } from "@/components/learner/catalog/AllCoursesPageContent";
import { LearnerLibraryProvider } from "@/lib/learner/learner-library-context";
import { getLearnerLibrarySnapshot } from "@/lib/learner/server/library-server";

export const metadata: Metadata = {
  title: "All Courses | iProduce",
  description: "Browse, search, and filter the full iProduce course catalog",
};

export default async function PublicAllCoursesPage() {
  const library = await getLearnerLibrarySnapshot();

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
                All Courses
              </h1>
              <p className="text-sm text-on-surface-variant lg:text-base">
                Browse the full catalog, search by name or filter by category.
              </p>
            </div>
            <AllCoursesPageContent />
          </div>
        </main>
      </div>
    </LearnerLibraryProvider>
  );
}
