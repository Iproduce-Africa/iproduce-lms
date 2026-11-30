export const catalogCategories = [
  "All Courses",
  "Agriculture",
  "Business",
  "Technology",
  "Management",
  "Sustainable Development",
] as const;

export type CatalogCategory = (typeof catalogCategories)[number];

export const courseCategories = [
  {
    slug: "agriculture",
    name: "Agriculture",
    description:
      "From soil health to harvest logistics — the core skills of modern farming.",
    icon: "tractor",
    image: "/images/courses/sustainable-farming.jpg",
    overlay: "from-primary/30 via-primary/60 to-primary/90",
  },
  {
    slug: "business",
    name: "Business",
    description:
      "Marketing, finance, and growth strategies built for agri-businesses.",
    icon: "briefcase",
    image: "/images/courses/farming-intro.jpg",
    overlay: "from-secondary/25 via-secondary/55 to-primary/85",
  },
  {
    slug: "technology",
    name: "Technology",
    description:
      "IoT, drones, and data analytics transforming the field into a smart farm.",
    icon: "chip",
    image: "/images/courses/iot-farming.jpg",
    overlay: "from-tertiary/30 via-tertiary/60 to-tertiary/90",
  },
  {
    slug: "management",
    name: "Management",
    description:
      "Lead teams, run operations, and keep complex farm businesses on track.",
    icon: "people",
    image: "/images/courses/export-logistics.jpg",
    overlay: "from-primary/45 via-primary-container/70 to-primary/95",
  },
  {
    slug: "sustainable-development",
    name: "Sustainable Development",
    description:
      "Regenerative practices that protect the land while improving yields.",
    icon: "leaf",
    image: "/images/courses/precision-agriculture.jpg",
    overlay: "from-secondary/25 via-primary/60 to-primary/90",
  },
] as const;

export type CourseCategoryInfo = (typeof courseCategories)[number];

export type CourseCategorySlug = (typeof courseCategories)[number]["slug"];

export function getCourseCategory(
  slug: string,
): CourseCategoryInfo | undefined {
  return courseCategories.find((category) => category.slug === slug);
}

export interface CatalogCourse {
  id: string;
  title: string;
  /** URL slug derived from the title (`/courses/[slug]`). */
  slug: string;
  category: string;
  categorySlug: CourseCategorySlug;
  categoryColor: string;
  rating: number;
  reviews: string;
  duration: string;
  students: string;
  price: string;
  image: string;
  /** Free courses are enrolled directly and never enter the cart. */
  free?: boolean;
  /** ISO timestamp used to sort the "Recently Added" rail. */
  createdAt?: string;
}

export function filterByCatalogCategory(
  courses: CatalogCourse[],
  category: CatalogCategory,
): CatalogCourse[] {
  if (category === "All Courses") return courses;
  const slug = courseCategories.find((item) => item.name === category)?.slug;
  return courses.filter((course) => course.categorySlug === slug);
}

/**
 * Top trending courses (the catalog list is already trending-ordered by
 * enrollment count), optionally narrowed to a filter category.
 */
export function getTrendingCourses(
  courses: CatalogCourse[],
  category: CatalogCategory,
  limit = 3,
): CatalogCourse[] {
  return filterByCatalogCategory(courses, category).slice(0, limit);
}

/** Newest courses first, optionally narrowed to a filter category. */
export function getRecentCourses(
  courses: CatalogCourse[],
  category: CatalogCategory,
  limit = 3,
): CatalogCourse[] {
  return filterByCatalogCategory(courses, category)
    .slice()
    .sort(
      (a, b) =>
        Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? ""),
    )
    .slice(0, limit);
}

export function getCoursesByCategory(
  courses: CatalogCourse[],
  slug: CourseCategorySlug,
): CatalogCourse[] {
  return courses.filter((course) => course.categorySlug === slug);
}

export const featuredCourse = {
  badge: "Featured Course",
  title: "Mastering Sustainable High-Yield Farming",
  description:
    "Advance your career with cutting-edge techniques in precision agriculture and sustainable resource management designed for the modern producer.",
  mobileTitle: "Mastering Sustainable Farm Management",
  mobileDescription:
    "Learn precision agriculture and sustainable resource management for the modern producer.",
  duration: "12 Weeks",
  image: "/images/courses/sustainable-farming.jpg",
} as const;

export const exploreCategories = [
  {
    id: "1",
    name: "Agriculture",
    slug: "agriculture" as const,
    icon: "tractor" as const,
    image: "/images/courses/sustainable-farming.jpg",
    overlay: "from-primary/30 via-primary/60 to-primary/90",
  },
  {
    id: "2",
    name: "Business",
    slug: "business" as const,
    icon: "briefcase" as const,
    image: "/images/courses/farming-intro.jpg",
    overlay: "from-secondary/25 via-secondary/55 to-primary/85",
  },
  {
    id: "3",
    name: "Technology",
    slug: "technology" as const,
    icon: "chip" as const,
    image: "/images/courses/iot-farming.jpg",
    overlay: "from-tertiary/30 via-tertiary/60 to-tertiary/90",
  },
  {
    id: "4",
    name: "Management",
    slug: "management" as const,
    icon: "people" as const,
    image: "/images/courses/export-logistics.jpg",
    overlay: "from-primary/45 via-primary-container/70 to-primary/95",
  },
] as const;

export const mobileExploreCategories = [
  {
    id: "m1",
    name: "Eco Farming",
    slug: "sustainable-development" as const,
    icon: "leaf" as const,
    image: "/images/courses/sustainable-farming.jpg",
    overlay: "from-primary/30 via-primary/60 to-primary/90",
    large: true,
  },
  {
    id: "m2",
    name: "Business Growth",
    slug: "business" as const,
    icon: "chart" as const,
    image: "/images/courses/farming-intro.jpg",
    overlay: "from-secondary/25 via-secondary/55 to-primary/85",
    large: false,
  },
  {
    id: "m3",
    name: "Precision Ag",
    slug: "technology" as const,
    icon: "pie" as const,
    image: "/images/courses/iot-farming.jpg",
    overlay: "from-tertiary/30 via-tertiary/60 to-tertiary/90",
    large: false,
  },
] as const;
