"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BellIcon } from "@/components/icons/learner";
import { TopBarBadge } from "@/components/learner/TopBarBadge";
import type { AppNotification } from "@/lib/notifications/types";
import { cn } from "@/lib/cn";

interface NotificationDropdownProps {
  notifications: AppNotification[];
  unreadCount: number;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  compact?: boolean;
  /** When false, suppress the unread badge (e.g. before hydrate). */
  showBadge?: boolean;
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  compact = false,
  showBadge = true,
}: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low",
          compact ? "size-10" : "size-11",
          open && "bg-surface-container-low",
        )}
        aria-label={
          unreadCount
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        aria-expanded={open}
        aria-haspopup="true"
      >
        <BellIcon className="size-5" />
        {showBadge ? <TopBarBadge count={unreadCount} /> : null}
      </button>

      {open ? (
        <div
          className={cn(
            "absolute top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border border-card-border bg-surface-container-lowest shadow-modal",
            compact ? "right-0 w-[min(100vw-2rem,22rem)]" : "right-0 w-[22rem]",
          )}
        >
          <div className="flex items-center justify-between border-b border-card-border px-4 py-3">
            <h2 className="text-sm font-semibold text-on-surface">
              Notifications
            </h2>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-medium text-primary hover:text-primary-container"
              >
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-on-surface-variant">
                No notifications yet.
              </p>
            ) : (
              notifications.map((notification) => {
                const content = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-on-surface">
                        {notification.title}
                      </p>
                      {!notification.read ? (
                        <span className="mt-1 size-2 shrink-0 rounded-full bg-secondary" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                      {notification.message}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-outline">
                      {notification.time}
                    </p>
                  </>
                );

                if (notification.href) {
                  return (
                    <Link
                      key={notification.id}
                      href={notification.href}
                      onClick={() => {
                        onMarkRead(notification.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "block border-b border-card-border px-4 py-3 transition-colors last:border-b-0 hover:bg-surface-container-low",
                        !notification.read && "bg-secondary-container/20",
                      )}
                    >
                      {content}
                    </Link>
                  );
                }

                return (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => onMarkRead(notification.id)}
                    className={cn(
                      "block w-full border-b border-card-border px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-surface-container-low",
                      !notification.read && "bg-secondary-container/20",
                    )}
                  >
                    {content}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
