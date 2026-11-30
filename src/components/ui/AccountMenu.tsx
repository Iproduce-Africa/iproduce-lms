"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

export interface AccountMenuItem {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  onSelect: () => void;
  /** Muted styling (used for Logout). */
  muted?: boolean;
}

/**
 * Avatar-triggered account dropdown used in the desktop top bars.
 * Closes on outside click and Escape.
 */
export function AccountMenu({
  trigger,
  triggerClassName,
  header,
  items,
}: {
  trigger: ReactNode;
  triggerClassName?: string;
  header: { title: string; subtitle?: string; email?: string };
  items: AccountMenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex items-center justify-center rounded-full transition-opacity",
          open &&
            "ring-2 ring-secondary ring-offset-2 ring-offset-surface-container-lowest",
          triggerClassName,
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        {trigger}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-56 overflow-hidden rounded-xl border border-card-border bg-surface-container-lowest shadow-modal"
        >
          <div className="border-b border-card-border px-4 py-3">
            <p className="truncate text-sm font-semibold text-on-surface">
              {header.title}
            </p>
            {header.subtitle && (
              <p className="truncate text-xs text-on-surface-variant">
                {header.subtitle}
              </p>
            )}
            {header.email && (
              <p className="truncate text-xs text-outline">{header.email}</p>
            )}
          </div>
          <div className="py-1">
            {items.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-surface-container-low",
                    item.muted ? "text-on-surface-variant" : "text-on-surface",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
