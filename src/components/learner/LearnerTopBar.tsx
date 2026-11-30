"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  DashboardIcon,
  LogoutIcon,
  ProfileIcon,
  SearchIcon,
  SettingsIcon,
} from "@/components/icons/learner";
import { GlobalSearch } from "@/components/learner/GlobalSearch";
import { LearnerMobileUserMenu } from "@/components/learner/LearnerMobileUserMenu";
import { LearnerTopBarActions } from "@/components/learner/LearnerTopBarActions";
import { AccountMenu, type AccountMenuItem } from "@/components/ui/AccountMenu";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useAuth } from "@/lib/auth/auth-context";
import { isCreatorRole, isStaffRole, getRoleLabel } from "@/lib/auth/types";

export function LearnerTopBar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace("/auth/login");
  }

  const menuItems: AccountMenuItem[] = user
    ? [
        {
          id: "profile",
          label: "Profile",
          icon: ProfileIcon,
          onSelect: () => router.push("/learner/profile"),
        },
        {
          id: "settings",
          label: "Settings",
          icon: SettingsIcon,
          onSelect: () => router.push("/learner/settings"),
        },
        ...(isStaffRole(user.role)
          ? [
              {
                id: "switch-admin",
                label:
                  user.role === "superadmin"
                    ? "Switch to Super Admin"
                    : "Switch to Admin",
                icon: DashboardIcon,
                onSelect: () => router.push("/admin/dashboard"),
              },
            ]
          : []),
        ...(isCreatorRole(user.role)
          ? [
              {
                id: "switch-creator",
                label: "Switch to Creator studio",
                icon: DashboardIcon,
                onSelect: () => router.push("/creator/dashboard"),
              },
            ]
          : []),
        {
          id: "logout",
          label: "Logout",
          icon: LogoutIcon,
          muted: true,
          onSelect: () => void handleLogout(),
        },
      ]
    : [];

  return (
    <header className="sticky top-0 z-30 hidden border-b border-card-border bg-surface-container-lowest/95 px-6 py-4 backdrop-blur-sm lg:block">
      <div className="flex items-center gap-4">
        <GlobalSearch className="min-w-0 flex-1" />

        <div className="flex shrink-0 items-center gap-0.5">
          <LearnerTopBarActions />
        </div>

        {user && (
          <div className="flex shrink-0 items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-on-surface">{user.name}</p>
              <p className="text-xs text-outline">{getRoleLabel(user.role)}</p>
            </div>
            <AccountMenu
              trigger={
                <UserAvatar
                  avatarUrl={user.avatarUrl}
                  initials={user.avatarInitials}
                  className="size-11 text-sm"
                />
              }
              header={{ title: user.name, email: user.email }}
              items={menuItems}
            />
          </div>
        )}
      </div>
    </header>
  );
}

export function LearnerMobileHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-card-border bg-surface-container-lowest px-4 py-3 lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <Link href="/learner/dashboard" className="relative h-8 w-[8.25rem] shrink-0">
          <Image
            src="/images/full-logo-row-no-bg.png"
            alt="iProduce"
            fill
            sizes="132px"
            className="object-contain object-left"
            priority
          />
        </Link>
        <div className="flex items-center gap-0">
          <Link
            href="/learner/search"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low"
            aria-label="Search"
          >
            <SearchIcon className="size-5" />
          </Link>
          <LearnerTopBarActions compact />
          <LearnerMobileUserMenu />
        </div>
      </div>
    </header>
  );
}
