"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  DashboardIcon,
  LogoutIcon,
  ProfileIcon,
  SettingsIcon,
} from "@/components/icons/learner";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useAuth } from "@/lib/auth/auth-context";
import { getStaffRoleLabel } from "@/lib/auth/types";
import { adminUser } from "@/lib/admin/mock-data";
import { cn } from "@/lib/cn";

const menuItems = [
  { label: "Profile", href: "/admin/profile", icon: ProfileIcon },
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon },
] as const;

export function AdminMobileUserMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user, logout } = useAuth();

  const displayName = user?.name ?? adminUser.name;
  const displayEmail = user?.email ?? "admin@iproduce.com";
  const initials = user?.avatarInitials ?? adminUser.avatarInitials;
  const roleLabel = user
    ? getStaffRoleLabel(user.role)
    : adminUser.role;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await logout();
    router.replace("/auth/login");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex size-10 items-center justify-center rounded-full transition-opacity",
          open && "ring-2 ring-secondary ring-offset-2 ring-offset-surface-container-lowest",
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <UserAvatar
          avatarUrl={user?.avatarUrl}
          initials={initials}
          className="size-full text-xs"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-56 overflow-hidden rounded-xl border border-card-border bg-surface-container-lowest shadow-modal"
        >
          <div className="border-b border-card-border px-4 py-3">
            <p className="truncate text-sm font-semibold text-on-surface">
              {displayName}
            </p>
            <p className="truncate text-xs text-on-surface-variant">
              {roleLabel}
            </p>
            <p className="truncate text-xs text-outline">{displayEmail}</p>
          </div>
          <div className="py-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    router.push(item.href);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low"
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                router.push("/learner/dashboard");
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low"
            >
              <DashboardIcon className="size-4 shrink-0" />
              Switch to Learner
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-low"
            >
              <LogoutIcon className="size-4 shrink-0" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
