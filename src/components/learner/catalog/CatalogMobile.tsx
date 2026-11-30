"use client";

import { useState } from "react";
import { CatalogMobileSearch } from "@/components/learner/catalog/CatalogMobileSearch";
import { CategoryFilters } from "@/components/learner/catalog/CategoryFilters";
import { ExploreCategories } from "@/components/learner/catalog/ExploreCategories";
import { FeaturedCourseBanner } from "@/components/learner/catalog/FeaturedCourseBanner";
import { RecentCourses } from "@/components/learner/catalog/RecentCourses";
import { TrendingCourses } from "@/components/learner/catalog/TrendingCourses";
import type { CatalogCategory } from "@/lib/learner/catalog-data";

export function CatalogMobile() {
  const [category, setCategory] = useState<CatalogCategory>("All Courses");

  return (
    <div className="flex flex-col gap-5 p-4">
      <CatalogMobileSearch />
      <CategoryFilters active={category} onChange={setCategory} />
      <FeaturedCourseBanner variant="mobile" />
      <TrendingCourses variant="mobile" category={category} />
      <RecentCourses variant="mobile" category={category} />
      <ExploreCategories variant="mobile" />
    </div>
  );
}
