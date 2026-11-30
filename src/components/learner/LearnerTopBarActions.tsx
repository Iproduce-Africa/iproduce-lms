"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CartIcon, HeartIcon } from "@/components/icons/learner";
import { TopBarBadge } from "@/components/learner/TopBarBadge";
import { NotificationDropdown } from "@/components/ui/NotificationDropdown";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

function TopBarIconLink({
  href,
  label,
  count,
  children,
  compact = false,
}: {
  href: string;
  label: string;
  count?: number;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low",
        compact ? "size-10" : "size-11",
      )}
      aria-label={count ? `${label} (${count})` : label}
    >
      {children}
      <TopBarBadge count={count ?? 0} />
    </Link>
  );
}

function LearnerNotificationBell({ compact = false }: { compact?: boolean }) {
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    hydrated,
  } = useLearnerLibrary();

  return (
    <NotificationDropdown
      notifications={notifications}
      unreadCount={unreadNotificationCount}
      onMarkRead={markNotificationRead}
      onMarkAllRead={markAllNotificationsRead}
      compact={compact}
      showBadge={hydrated}
    />
  );
}

export function LearnerTopBarActions({ compact = false }: { compact?: boolean }) {
  const { cartCount, favoritesCount, hydrated } = useLearnerLibrary();

  return (
    <>
      {hydrated && favoritesCount > 0 && (
        <TopBarIconLink
          href="/learner/favorites"
          label="Saved courses"
          count={favoritesCount}
          compact={compact}
        >
          <HeartIcon className="size-5" />
        </TopBarIconLink>
      )}

      {hydrated && cartCount > 0 && (
        <TopBarIconLink
          href="/learner/cart"
          label="Cart"
          count={cartCount}
          compact={compact}
        >
          <CartIcon className="size-5" />
        </TopBarIconLink>
      )}

      <LearnerNotificationBell compact={compact} />
    </>
  );
}
