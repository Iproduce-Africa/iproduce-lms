export const learnerNavItems = [
  { label: "Dashboard", href: "/learner/dashboard", icon: "dashboard" },
  { label: "Course Catalog", href: "/learner/courses", icon: "catalog" },
  { label: "My Courses", href: "/learner/my-courses", icon: "courses" },
  { label: "Quizzes", href: "/learner/assignments", icon: "assignments" },
  { label: "Certificates", href: "/learner/certificates", icon: "certificates" },
  { label: "Profile", href: "/learner/profile", icon: "profile" },
  { label: "Settings", href: "/learner/settings", icon: "settings" },
] as const;

export const mobileNavItems = [
  { label: "Dashboard", href: "/learner/dashboard", icon: "dashboard" as const },
  { label: "Catalog", href: "/learner/courses", icon: "catalog" as const },
  { label: "Courses", href: "/learner/my-courses", icon: "courses" as const },
  { label: "Quizzes", href: "/learner/assignments", icon: "assignments" as const },
  { label: "Certificates", href: "/learner/certificates", icon: "certificates" as const },
] as const;

export function getMobileNavItemsOrdered() {
  const dashboard = mobileNavItems.find(
    (item) => item.href === "/learner/dashboard",
  );
  if (!dashboard) return mobileNavItems;

  const others = mobileNavItems.filter(
    (item) => item.href !== "/learner/dashboard",
  );
  const middleIndex = Math.floor(others.length / 2);

  return [
    ...others.slice(0, middleIndex),
    dashboard,
    ...others.slice(middleIndex),
  ];
}

export type LearnerNavIcon = (typeof learnerNavItems)[number]["icon"];

export type MobileNavIcon = (typeof mobileNavItems)[number]["icon"];

export function isLearnerNavActive(pathname: string, href: string) {
  return (
    pathname === href ||
    (href !== "/learner/dashboard" && pathname.startsWith(href))
  );
}
