import type { CourseDetail } from "@/lib/learner/course-detail-data";
import {
  isCourseUuid,
  slugifyCourseTitle,
} from "@/lib/learner/course-slug";
import {
  courseDurationSeconds,
  courseLessonCount,
  formatCount,
  formatPrice,
  formatTotalDuration,
  getEffectivePrice,
  resolveCategorySlug,
  resolveCourseImage,
  type CatalogCourseRow,
} from "@/lib/learner/server/course-mapping";
import { parseSocialLinks } from "@/lib/social-links";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isCourseOwnerActive, isCourseAdminDisabled } from "@/lib/learner/server/active-authors";

interface DetailCourseRow extends CatalogCourseRow {
  modules: Array<{
    id: string;
    title: string;
    position: number;
    lessons: Array<{ duration: string }>;
  }>;
}

const DETAIL_COURSE_SELECT =
  "*, categories(name, slug), modules(id, title, position, lessons(duration))" as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IP";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

function descriptionParagraphs(description: string): string[] {
  const paragraphs = description
    .split(/\n{2,}|\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return paragraphs.length > 0
    ? paragraphs
    : ["The instructor hasn't added a description for this course yet."];
}

function createDetailClient() {
  try {
    return createServiceRoleClient();
  } catch {
    return null;
  }
}

type CourseQueryClient =
  | ReturnType<typeof createServiceRoleClient>
  | Awaited<ReturnType<typeof createClient>>;

async function fetchPublishedCourseRow(
  courseClient: CourseQueryClient,
  slugOrId: string,
): Promise<DetailCourseRow | null> {
  const slug = decodeURIComponent(slugOrId);
  if (isCourseUuid(slug)) {
    const { data, error } = await courseClient
      .from("courses")
      .select(DETAIL_COURSE_SELECT)
      .eq("id", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error || !data) return null;
    const row = data as unknown as DetailCourseRow;
    return isCourseAdminDisabled(row) ? null : row;
  }

  const normalized = slugifyCourseTitle(slug);
  const { data, error } = await courseClient
    .from("courses")
    .select(DETAIL_COURSE_SELECT)
    .eq("status", "published")
    .eq("public_listing", true)
    .order("enrollment_count", { ascending: false });

  if (error || !data) return null;

  const match = (data as unknown as DetailCourseRow[]).find(
    (row) =>
      !isCourseAdminDisabled(row) &&
      slugifyCourseTitle(row.title) === normalized,
  );

  return match ?? null;
}

export type LearnerCourseLookup =
  | {
      status: "ok";
      detail: CourseDetail;
      enrolled: boolean;
      indexable: boolean;
    }
  | { status: "login-required"; courseId: string }
  | { status: "not-found" };

/**
 * Published course detail for learners and guests. Accepts a course UUID
 * or a title slug (`/courses/my-course-name`). Private (unlisted) courses
 * are UUID-only; guests are asked to sign in. Modules beyond the first
 * stay visually locked until the viewer is enrolled.
 */
export async function getLearnerCourseDetail(
  slugOrId: string,
): Promise<LearnerCourseLookup> {
  const userClient = await createClient();
  const courseClient = createDetailClient() ?? userClient;

  const [row, userRes] = await Promise.all([
    fetchPublishedCourseRow(courseClient, slugOrId),
    userClient.auth.getUser(),
  ]);

  if (!row) return { status: "not-found" };

  const ownerActive = await isCourseOwnerActive(courseClient, row.created_by);
  if (!ownerActive) return { status: "not-found" };

  const userId = userRes.data.user?.id;

  if (!row.public_listing && !userId) {
    return { status: "login-required", courseId: row.id };
  }

  let enrolled = false;
  if (userId) {
    const { data: enrollment } = await userClient
      .from("enrollments")
      .select("id")
      .eq("user_id", userId)
      .eq("course_id", row.id)
      .maybeSingle();
    enrolled = Boolean(enrollment);
  }

  const categorySlug = resolveCategorySlug(row.categories?.slug);
  const effectivePrice = getEffectivePrice(row);
  const basePrice = row.pricing_type === "paid" ? (row.price ?? 0) : 0;
  const free = effectivePrice <= 0;
  const sortedModules = [...row.modules].sort((a, b) => a.position - b.position);

  const includes = [
    "Full lifetime access to materials",
    "Downloadable worksheets & guides",
    "Mobile-ready learning platform",
    ...(row.issue_certificate ? ["Certificate of completion"] : []),
  ];

  const instructorName = row.instructor_name.trim() || "iProduce Faculty";

  const ratingCount = Number(row.rating_count ?? 0);
  const ratingAvg = Number(row.rating_avg ?? 0);

  const detail: CourseDetail = {
    id: row.id,
    title: row.title,
    badge: row.enrollment_count >= 100 ? "Best Seller" : undefined,
    image: resolveCourseImage(row.thumbnail_url, categorySlug),
    rating: ratingCount > 0 ? Math.round(ratingAvg * 10) / 10 : 0,
    reviews: formatCount(ratingCount),
    // Empty when the author hid enrolled counts; the view skips rendering it.
    learners: row.show_enrolled_count ? formatCount(row.enrollment_count) : "",
    totalContent: formatTotalDuration(courseDurationSeconds(row)),
    description: descriptionParagraphs(row.description),
    moduleCount: sortedModules.length,
    lessonCount: courseLessonCount(row),
    modules: sortedModules.map((module, index) => ({
      id: module.id,
      number: String(index + 1).padStart(2, "0"),
      title: module.title,
      locked: !enrolled && index > 0,
    })),
    price: formatPrice(effectivePrice),
    originalPrice:
      effectivePrice < basePrice ? formatPrice(basePrice) : undefined,
    free,
    includes,
    instructor: {
      name: instructorName,
      title: row.instructor_profession?.trim() || "Course Instructor",
      bio: `${instructorName} teaches on iProduce, bringing practical field experience to every lesson in this course.`,
      initials: getInitials(instructorName),
      socials: parseSocialLinks(row.instructor_socials),
    },
  };

  return {
    status: "ok",
    detail,
    enrolled,
    indexable: row.public_listing && row.search_indexing,
  };
}
