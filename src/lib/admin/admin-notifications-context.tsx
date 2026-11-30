"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/learner/actions";
import type { AppNotification } from "@/lib/notifications/types";

interface AdminNotificationsContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** Replace the list after a non-blocking server bootstrap. */
  replaceNotifications: (next: AppNotification[]) => void;
}

const AdminNotificationsContext =
  createContext<AdminNotificationsContextValue | null>(null);

export function AdminNotificationsProvider({
  initial = [],
  children,
}: {
  initial?: AppNotification[];
  children: ReactNode;
}) {
  const [notifications, setNotifications] = useState(initial);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
    void markNotificationReadAction(id);
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    void markAllNotificationsReadAction();
  }, []);

  const replaceNotifications = useCallback((next: AppNotification[]) => {
    setNotifications(next);
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount: notifications.filter((item) => !item.read).length,
      markRead,
      markAllRead,
      replaceNotifications,
    }),
    [notifications, markRead, markAllRead, replaceNotifications],
  );

  return (
    <AdminNotificationsContext.Provider value={value}>
      {children}
    </AdminNotificationsContext.Provider>
  );
}

/** Streams notification data into the provider without blocking layout children. */
export function AdminNotificationsHydrate({
  notifications,
}: {
  notifications: AppNotification[];
}) {
  const { replaceNotifications } = useAdminNotifications();

  useEffect(() => {
    replaceNotifications(notifications);
  }, [notifications, replaceNotifications]);

  return null;
}

export function useAdminNotifications() {
  const value = useContext(AdminNotificationsContext);
  if (!value) {
    throw new Error(
      "useAdminNotifications must be used within AdminNotificationsProvider",
    );
  }
  return value;
}
