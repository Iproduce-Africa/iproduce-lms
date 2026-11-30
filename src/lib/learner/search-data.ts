import type { CatalogCourse } from "@/lib/learner/catalog-data";

export type SearchablePageIcon =
  | "dashboard"
  | "catalog"
  | "trending"
  | "courses"
  | "assignments"
  | "certificates"
  | "profile"
  | "settings"
  | "cart"
  | "checkout"
  | "heart"
  | "support";

export interface SearchablePage {
  label: string;
  href: string;
  description: string;
  keywords: string[];
  icon: SearchablePageIcon;
}

export const searchablePages: SearchablePage[] = [
  {
    label: "Dashboard",
    href: "/learner/dashboard",
    description: "Your learning overview and stats",
    keywords: ["home", "overview", "stats", "progress", "activity"],
    icon: "dashboard",
  },
  {
    label: "Course Catalog",
    href: "/learner/courses",
    description: "Browse featured, trending, and recent courses",
    keywords: ["browse", "explore", "catalog", "categories"],
    icon: "catalog",
  },
  {
    label: "All Courses",
    href: "/courses/all",
    description: "Search and filter the full catalog",
    keywords: ["browse", "filter", "full catalog"],
    icon: "catalog",
  },
  {
    label: "Trending Courses",
    href: "/courses/trending",
    description: "The most popular courses right now",
    keywords: ["popular", "top", "ranked", "hot"],
    icon: "trending",
  },
  {
    label: "My Courses",
    href: "/learner/my-courses",
    description: "Courses you're enrolled in",
    keywords: ["enrolled", "learning", "continue"],
    icon: "courses",
  },
  {
    label: "Quizzes",
    href: "/learner/assignments",
    description: "Deadlines, submissions, and feedback",
    keywords: ["homework", "tasks", "deadlines", "submissions", "grades"],
    icon: "assignments",
  },
  {
    label: "Certificates",
    href: "/learner/certificates",
    description: "Earned certificates, badges, and achievements",
    keywords: ["badges", "achievements", "credentials", "awards"],
    icon: "certificates",
  },
  {
    label: "Profile",
    href: "/learner/profile",
    description: "Your public profile and recent activity",
    keywords: ["account", "activity", "competencies", "bio"],
    icon: "profile",
  },
  {
    label: "Settings",
    href: "/learner/settings",
    description: "Account, notifications, and preferences",
    keywords: ["preferences", "notifications", "password", "account", "privacy"],
    icon: "settings",
  },
  {
    label: "Cart",
    href: "/learner/cart",
    description: "Courses waiting for checkout",
    keywords: ["basket", "purchases", "buy"],
    icon: "cart",
  },
  {
    label: "Checkout",
    href: "/learner/checkout",
    description: "Complete your course purchase",
    keywords: ["payment", "pay", "order", "billing"],
    icon: "checkout",
  },
  {
    label: "Saved Courses",
    href: "/learner/favorites",
    description: "Your wishlist of saved courses",
    keywords: ["wishlist", "favorites", "saved", "hearted"],
    icon: "heart",
  },
  {
    label: "Support",
    href: "/support",
    description: "FAQs and ways to contact the team",
    keywords: ["help", "faq", "contact", "refund", "chat"],
    icon: "support",
  },
];

export function searchCourses(
  courses: CatalogCourse[],
  query: string,
): CatalogCourse[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return courses.filter(
    (course) =>
      course.title.toLowerCase().includes(q) ||
      course.category.toLowerCase().includes(q),
  );
}

export function searchPages(query: string): SearchablePage[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return searchablePages.filter(
    (page) =>
      page.label.toLowerCase().includes(q) ||
      page.description.toLowerCase().includes(q) ||
      page.keywords.some((keyword) => keyword.includes(q)),
  );
}
