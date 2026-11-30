import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPageContent } from "@/components/learner/search/SearchPageContent";

export const metadata: Metadata = {
  title: "Search | iProduce",
  description: "Search courses, skills, and categories",
};

export default function SearchPage() {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-primary lg:text-3xl">
          Search
        </h1>
        <p className="text-sm text-on-surface-variant lg:text-base">
          Find your next course, skill, or learning path.
        </p>
      </div>
      <Suspense fallback={null}>
        <SearchPageContent />
      </Suspense>
    </div>
  );
}
