"use client";

import { useRouter } from "next/navigation";
import {
  DashboardIcon,
  LogoutIcon,
  ProfileIcon,
  SettingsIcon,
} from "@/components/icons/learner";
import { AdminNotificationBell } from "@/components/admin/AdminNotificationBell";
import { AccountMenu } from "@/components/ui/AccountMenu";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useAuth } from "@/lib/auth/auth-context";
import { getStaffRoleLabel } from "@/lib/auth/types";
import { adminUser } from "@/lib/admin/mock-data";

export function AdminTopBar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const displayName = user?.name ?? adminUser.name;
  const initials = user?.avatarInitials ?? adminUser.avatarInitials;
  const roleLabel = user ? getStaffRoleLabel(user.role) : adminUser.role;

  async function handleLogout() {
    await logout();
    router.replace("/auth/login");
  }

  return (
    <header className="sticky top-0 z-30 hidden border-b border-card-border bg-surface-container-lowest/95 px-6 py-4 backdrop-blur-sm lg:block">
      <div className="flex items-center gap-4">
        <div className="relative min-w-0 flex-1">
          <input
            type="search"
            placeholder="Search analytics, courses, or users..."
            className="h-11 w-full rounded-full border border-card-border bg-input-fill px-5 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:bg-surface-container-lowest focus:outline-none"
          />
        </div>

        <AdminNotificationBell />

        <div className="flex shrink-0 items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-semibold text-on-surface">{displayName}</p>
            <p className="text-xs text-outline">{roleLabel}</p>
          </div>
          <AccountMenu
            trigger={
              <UserAvatar
                avatarUrl={user?.avatarUrl}
                initials={initials}
                className="size-11 text-sm"
              />
            }
            header={{
              title: displayName,
              subtitle: roleLabel,
              email: user?.email,
            }}
            items={[
              {
                id: "profile",
                label: "Profile",
                icon: ProfileIcon,
                onSelect: () => router.push("/admin/profile"),
              },
              {
                id: "settings",
                label: "Settings",
                icon: SettingsIcon,
                onSelect: () => router.push("/admin/settings"),
              },
              {
                id: "switch-learner",
                label: "Switch to Learner",
                icon: DashboardIcon,
                onSelect: () => router.push("/learner/dashboard"),
              },
              {
                id: "logout",
                label: "Logout",
                icon: LogoutIcon,
                muted: true,
                onSelect: () => void handleLogout(),
              },
            ]}
          />
        </div>
      </div>
    </header>
  );
}
