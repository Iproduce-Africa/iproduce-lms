"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { EllipsisIcon } from "@/components/icons/admin";
import { cn } from "@/lib/cn";

export interface ActionMenuItem {
  id: string;
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  destructive?: boolean;
}

interface ActionMenuProps {
  ariaLabel: string;
  items: ActionMenuItem[];
  align?: "left" | "right";
  className?: string;
}

export function ActionMenu({
  ariaLabel,
  items,
  align = "right",
  className,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function handleItemClick(item: ActionMenuItem) {
    item.onClick();
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className={cn(
          "flex size-8 items-center justify-center rounded-lg border border-transparent bg-surface-container-lowest/90 text-on-surface-variant shadow-sm backdrop-blur-sm transition-colors",
          "hover:border-card-border hover:bg-surface-container-lowest hover:text-on-surface",
          open && "border-card-border bg-surface-container-lowest text-on-surface",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40",
        )}
      >
        <EllipsisIcon className="size-5" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={ariaLabel}
          className={cn(
            "absolute top-[calc(100%+0.25rem)] z-50 min-w-[10.5rem] overflow-hidden rounded-lg border border-card-border bg-surface-container-lowest py-1 shadow-modal",
            align === "right" ? "right-0" : "left-0",
          )}
          onClick={(event) => event.stopPropagation()}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                handleItemClick(item);
              }}
              className={cn(
                "flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors",
                item.destructive
                  ? "text-error hover:bg-error/8"
                  : "text-on-surface hover:bg-surface-container-low",
              )}
            >
              {item.icon && (
                <span
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center",
                    item.destructive ? "text-error" : "text-outline",
                  )}
                >
                  {item.icon}
                </span>
              )}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
