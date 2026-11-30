"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminNavIcon } from "@/components/icons/admin";
import { useAuth } from "@/lib/auth/auth-context";
import {
  filterAdminNavByPermissions,
  getAdminMobileNavItemsOrdered,
  getAdminNavMobileLabel,
  isAdminNavActive,
} from "@/lib/admin/navigation";
import { cn } from "@/lib/cn";

export function AdminBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const navItems = filterAdminNavByPermissions(
    getAdminMobileNavItemsOrdered(),
    user?.role,
    user?.permissions,
  );

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-card-border bg-surface-container-lowest px-1 pb-3 lg:hidden">
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-0.5 py-2">
        {navItems.map((item) => {
          const isActive = isAdminNavActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-1 text-[9px] font-medium transition-colors",
                isActive ? "text-primary" : "text-outline",
              )}
            >
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full transition-colors",
                  isActive && "bg-primary text-on-primary",
                )}
              >
                <AdminNavIcon name={item.icon} className="size-5" />
              </span>
              <span className="max-w-full truncate text-center leading-tight">
                {getAdminNavMobileLabel(item)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
