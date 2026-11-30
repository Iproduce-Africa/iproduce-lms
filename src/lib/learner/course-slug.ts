/**
 * URL slug helpers for public course pages (`/courses/my-course-name`).
 */

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isCourseUuid(value: string): boolean {
  return UUID_RE.test(value);
}

/** Turn a course title into a URL-safe slug. */
export function slugifyCourseTitle(title: string): string {
  const slug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "course";
}

/** Public course detail path from a title (or an existing slug). */
export function getPublicCoursePath(titleOrSlug: string): string {
  const slug = isCourseUuid(titleOrSlug)
    ? titleOrSlug
    : slugifyCourseTitle(titleOrSlug);
  return `/courses/${slug}`;
}
