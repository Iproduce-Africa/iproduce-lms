import type { CatalogCourse, CourseCategorySlug } from "@/lib/learner/catalog-data";
import type { CourseListingItem } from "@/lib/learner/library-data";
import {
  CATALOG_COURSE_SELECT,
  catalogRowToCatalogCourse,
  catalogRowToListing,
  resolveCategorySlug,
  type CatalogCourseRow,
} from "@/lib/learner/server/course-mapping";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { excludeSuspendedOwnerCourses, isCourseAdminDisabled } from "@/lib/learner/server/active-authors";

export interface LearnerCatalog {
  /** Published courses, trending-ordered (most enrolled first). */
  courses: CatalogCourse[];
  /** Lightweight listing per course id (cart, checkout, favorites). */
  listings: Record<string, CourseListingItem>;
  /** Published course count per category slug. */
  categoryCounts: Record<CourseCategorySlug, number>;
}

/** Prefer service role so guests can browse without an auth session. */
function createCatalogClient() {
  try {
    return createServiceRoleClient();
  } catch {
    // Fall back to the user-scoped client (requires public catalog RLS).
    return null;
  }
}

/** Rows visible on the catalog: published and publicly listed. */
async function fetchCatalogRows(): Promise<CatalogCourseRow[]> {
  const admin = createCatalogClient();
  const supabase = admin ?? (await createClient());
  const { data, error } = await supabase
    .from("courses")
    .select(CATALOG_COURSE_SELECT)
    .eq("status", "published")
    .eq("public_listing", true)
    .order("enrollment_count", { ascending: false });

  if (error) {
    throw new Error(
      `Failed to load the course catalog: ${error.message}. ` +
        "Make sure the content and learner-flow migrations have been run.",
    );
  }

  const listed = ((data ?? []) as unknown as CatalogCourseRow[]).filter(
    (row) => !isCourseAdminDisabled(row),
  );

  return excludeSuspendedOwnerCourses(supabase, listed);
}

export async function getLearnerCatalog(): Promise<LearnerCatalog> {
  const rows = await fetchCatalogRows();

  const courses = rows.map(catalogRowToCatalogCourse);
  const listings: Record<string, CourseListingItem> = {};
  const categoryCounts = {
    agriculture: 0,
    business: 0,
    technology: 0,
    management: 0,
    "sustainable-development": 0,
  } satisfies Record<CourseCategorySlug, number>;

  for (const row of rows) {
    listings[row.id] = catalogRowToListing(row);
    categoryCounts[resolveCategorySlug(row.categories?.slug)] += 1;
  }

  return { courses, listings, categoryCounts };
}
