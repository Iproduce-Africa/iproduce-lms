import type { CatalogCourse } from "@/lib/learner/catalog-data";
import type {
  CourseListingItem,
  LearnerNotification,
} from "@/lib/learner/library-data";
import { getLearnerCatalog } from "@/lib/learner/server/catalog-server";
import { getUserNotifications } from "@/lib/notifications/server";
import { createClient } from "@/lib/supabase/server";

/** Serializable snapshot used to hydrate the learner library context. */
export interface LearnerLibrarySnapshot {
  catalog: CatalogCourse[];
  listings: Record<string, CourseListingItem>;
  categoryCounts: Record<string, number>;
  cartIds: string[];
  favoriteIds: string[];
  enrolledIds: string[];
  /** Enrolled course ids with any recorded progress. */
  startedIds: string[];
  notifications: Array<LearnerNotification & { read: boolean }>;
}

export async function getLearnerLibrarySnapshot(): Promise<LearnerLibrarySnapshot> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const catalogPromise = getLearnerCatalog();

  if (!user) {
    const catalog = await catalogPromise;
    return {
      catalog: catalog.courses,
      listings: catalog.listings,
      categoryCounts: catalog.categoryCounts,
      cartIds: [],
      favoriteIds: [],
      enrolledIds: [],
      startedIds: [],
      notifications: [],
    };
  }

  const [catalog, cartRes, favoritesRes, enrollmentsRes, notifications] =
    await Promise.all([
      catalogPromise,
      supabase.from("cart_items").select("course_id").eq("user_id", user.id),
      supabase.from("favorites").select("course_id").eq("user_id", user.id),
      supabase
        .from("enrollments")
        .select("course_id, progress")
        .eq("user_id", user.id),
      getUserNotifications(),
    ]);

  const enrollments = enrollmentsRes.data ?? [];

  return {
    catalog: catalog.courses,
    listings: catalog.listings,
    categoryCounts: catalog.categoryCounts,
    cartIds: (cartRes.data ?? []).map((row) => row.course_id),
    favoriteIds: (favoritesRes.data ?? []).map((row) => row.course_id),
    enrolledIds: enrollments.map((row) => row.course_id),
    startedIds: enrollments
      .filter((row) => Number(row.progress) > 0)
      .map((row) => row.course_id),
    notifications,
  };
}
