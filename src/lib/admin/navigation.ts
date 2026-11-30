import {
  hasAdminPermission,
  permissionForAdminHref,
  type AdminPermissionId,
} from "@/lib/admin/permissions";
import type { UserRole } from "@/lib/supabase/database.types";

export const adminNavItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard" },
  { label: "Courses", href: "/admin/courses", icon: "courses" },
  { label: "Analytics", href: "/admin/analytics", icon: "analytics" },
  { label: "Certificates", href: "/admin/certificates", icon: "certificates" },
  {
    label: "Management",
    href: "/admin/management",
    icon: "management",
    mobileOnly: true,
  },
  {
    label: "Admin Management",
    href: "/admin/admin-management",
    icon: "adminManagement",
    desktopOnly: true,
  },
  {
    label: "User Management",
    href: "/admin/user-management",
    icon: "userManagement",
    desktopOnly: true,
  },
  {
    label: "Creators",
    href: "/admin/creators",
    icon: "userManagement",
    desktopOnly: true,
  },
  {
    label: "Profile",
    href: "/admin/profile",
    icon: "profile",
    desktopOnly: true,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: "settings",
    desktopOnly: true,
  },
] as const;

export type AdminNavItem = (typeof adminNavItems)[number];
export type AdminNavIcon = AdminNavItem["icon"];

export function getAdminNavMobileLabel(item: {
  label: string;
  mobileLabel?: string;
}) {
  return item.mobileLabel ?? item.label;
}

export function getAdminDesktopNavItems() {
  return adminNavItems.filter((item) => !("mobileOnly" in item && item.mobileOnly));
}

export function getAdminMobileNavItems() {
  return adminNavItems.filter((item) => !("desktopOnly" in item && item.desktopOnly));
}

export function getAdminMobileNavItemsOrdered() {
  const items = getAdminMobileNavItems();
  const dashboard = items.find((item) => item.href === "/admin/dashboard");
  if (!dashboard) return items;

  const others = items.filter((item) => item.href !== "/admin/dashboard");
  const middleIndex = Math.floor(others.length / 2);

  return [
    ...others.slice(0, middleIndex),
    dashboard,
    ...others.slice(middleIndex),
  ];
}

export function isAdminNavActive(pathname: string, href: string) {
  if (href === "/admin/management") {
    return (
      pathname === href ||
      pathname.startsWith("/admin/user-management") ||
      pathname.startsWith("/admin/admin-management") ||
      pathname.startsWith("/admin/creators")
    );
  }

  return (
    pathname === href ||
    (href !== "/admin/dashboard" && pathname.startsWith(href))
  );
}

/** Filters nav items by the signed-in staff user's granted permissions. */
export function filterAdminNavByPermissions<T extends { href: string }>(
  items: readonly T[],
  role: UserRole | null | undefined,
  permissions: readonly AdminPermissionId[] | null | undefined,
): T[] {
  if (!role || role === "learner" || role === "creator") return [];
  if (role === "superadmin") return [...items];

  return items.filter((item) => {
    const required = permissionForAdminHref(item.href);
    if (!required) return true;
    return hasAdminPermission(role, permissions, required);
  });
}
