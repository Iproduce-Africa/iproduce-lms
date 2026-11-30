export const creatorNavItems = [
  { label: "Dashboard", href: "/creator/dashboard", icon: "dashboard" },
  { label: "Courses", href: "/creator/courses", icon: "courses" },
  { label: "Learners", href: "/creator/learners", icon: "userManagement" },
  { label: "Analytics", href: "/creator/analytics", icon: "analytics" },
  {
    label: "Profile",
    href: "/creator/profile",
    icon: "profile",
    desktopOnly: true,
  },
] as const;

export type CreatorNavItem = (typeof creatorNavItems)[number];
export type CreatorNavIcon = CreatorNavItem["icon"];

export function getCreatorDesktopNavItems() {
  return creatorNavItems.filter(
    (item) => !("mobileOnly" in item && item.mobileOnly),
  );
}

export function getCreatorMobileNavItems() {
  return creatorNavItems.filter(
    (item) => !("desktopOnly" in item && item.desktopOnly),
  );
}

export function getCreatorMobileNavItemsOrdered() {
  const items = getCreatorMobileNavItems();
  const dashboard = items.find((item) => item.href === "/creator/dashboard");
  if (!dashboard) return items;

  const others = items.filter((item) => item.href !== "/creator/dashboard");
  const middleIndex = Math.floor(others.length / 2);

  return [
    ...others.slice(0, middleIndex),
    dashboard,
    ...others.slice(middleIndex),
  ];
}

export function isCreatorNavActive(pathname: string, href: string) {
  return (
    pathname === href ||
    (href !== "/creator/dashboard" && pathname.startsWith(href))
  );
}
