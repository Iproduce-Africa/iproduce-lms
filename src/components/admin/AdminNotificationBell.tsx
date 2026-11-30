"use client";

import { NotificationDropdown } from "@/components/ui/NotificationDropdown";
import { useAdminNotifications } from "@/lib/admin/admin-notifications-context";

export function AdminNotificationBell({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { notifications, unreadCount, markRead, markAllRead } =
    useAdminNotifications();

  return (
    <NotificationDropdown
      notifications={notifications}
      unreadCount={unreadCount}
      onMarkRead={markRead}
      onMarkAllRead={markAllRead}
      compact={compact}
    />
  );
}
