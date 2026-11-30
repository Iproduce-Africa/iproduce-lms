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
import { getRoleLabel } from "@/lib/auth/types";

export function CreatorTopBar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const displayName = user?.name ?? "Creator";
  const initials = user?.avatarInitials ?? "CR";
  const roleLabel = user ? getRoleLabel(user.role) : "Creator";

  async function handleLogout() {
    await logout();
    router.replace("/auth/login");
  }

  return (
    <header className="sticky top-0 z-30 hidden border-b border-card-border bg-surface-container-lowest/95 px-6 py-4 backdrop-blur-sm lg:block">
      <div className="flex items-center gap-4">
        <div className="relative min-w-0 flex-1">
          <p className="text-sm text-on-surface-variant">Creator studio</p>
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
                onSelect: () => router.push("/creator/profile"),
              },
              {
                id: "settings",
                label: "Settings",
                icon: SettingsIcon,
                onSelect: () => router.push("/learner/settings"),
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
