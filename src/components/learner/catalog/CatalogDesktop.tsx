"use client";

import { useState } from "react";
import { CategoryFilters } from "@/components/learner/catalog/CategoryFilters";
import { ExploreCategories } from "@/components/learner/catalog/ExploreCategories";
import { FeaturedCourseBanner } from "@/components/learner/catalog/FeaturedCourseBanner";
import { RecentCourses } from "@/components/learner/catalog/RecentCourses";
import { TrendingCourses } from "@/components/learner/catalog/TrendingCourses";
import type { CatalogCategory } from "@/lib/learner/catalog-data";

export function CatalogDesktop() {
  const [category, setCategory] = useState<CatalogCategory>("All Courses");

  return (
    <div className="flex flex-col gap-8 p-6">
      <CategoryFilters active={category} onChange={setCategory} />
      <FeaturedCourseBanner variant="desktop" />
      <TrendingCourses variant="desktop" category={category} />
      <RecentCourses variant="desktop" category={category} />
      <ExploreCategories variant="desktop" />
    </div>
  );
}
