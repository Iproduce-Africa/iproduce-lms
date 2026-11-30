"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type SVGProps,
} from "react";
import { createPortal } from "react-dom";
import { EllipsisIcon } from "@/components/icons/admin";
import { cn } from "@/lib/cn";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export interface RowActionItem {
  id: string;
  label: string;
  icon: IconComponent;
  onSelect: () => void;
  destructive?: boolean;
}

interface RowActionsMenuProps {
  label: string;
  open: boolean;
  disabled?: boolean;
  items: RowActionItem[];
  onOpenChange: (open: boolean) => void;
}

const MENU_MIN_WIDTH = 200;
const VIEWPORT_PAD = 8;

export function RowActionsMenu({
  label,
  open,
  disabled = false,
  items,
  onOpenChange,
}: RowActionsMenuProps) {
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuHeight = menu?.offsetHeight ?? items.length * 40 + 8;
    const menuWidth = Math.max(menu?.offsetWidth ?? 0, MENU_MIN_WIDTH);

    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PAD;
    const openUpward = spaceBelow < menuHeight && rect.top > spaceBelow;

    const top = openUpward
      ? Math.max(VIEWPORT_PAD, rect.top - menuHeight - 4)
      : Math.min(
          window.innerHeight - menuHeight - VIEWPORT_PAD,
          rect.bottom + 4,
        );

    const left = Math.min(
      Math.max(VIEWPORT_PAD, rect.right - menuWidth),
      window.innerWidth - menuWidth - VIEWPORT_PAD,
    );

    setCoords({ top, left });
  }, [open, items.length]);

  useEffect(() => {
    if (!open) return;

    function updatePosition() {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const menuHeight = menu?.offsetHeight ?? items.length * 40 + 8;
      const menuWidth = Math.max(menu?.offsetWidth ?? 0, MENU_MIN_WIDTH);

      const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PAD;
      const openUpward = spaceBelow < menuHeight && rect.top > spaceBelow;

      const top = openUpward
        ? Math.max(VIEWPORT_PAD, rect.top - menuHeight - 4)
        : Math.min(
            window.innerHeight - menuHeight - VIEWPORT_PAD,
            rect.bottom + 4,
          );

      const left = Math.min(
        Math.max(VIEWPORT_PAD, rect.right - menuWidth),
        window.innerWidth - menuWidth - VIEWPORT_PAD,
      );

      setCoords({ top, left });
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      onOpenChange(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onOpenChange(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, onOpenChange, items.length]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="flex size-8 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-container-low hover:text-on-surface-variant disabled:opacity-50"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        disabled={disabled}
        onClick={() => onOpenChange(!open)}
      >
        <EllipsisIcon className="size-5" />
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-label={label}
              className={cn(
                "fixed z-[80] min-w-[12.5rem] rounded-xl border border-card-border bg-surface-container-lowest py-1 shadow-card",
                !coords && "invisible",
              )}
              style={
                coords
                  ? { top: coords.top, left: coords.left }
                  : { top: 0, left: 0 }
              }
            >
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    className={cn(
                      "flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors",
                      item.destructive
                        ? "text-error hover:bg-error-container/40"
                        : "text-on-surface hover:bg-surface-container-low",
                    )}
                    onClick={() => {
                      onOpenChange(false);
                      item.onSelect();
                    }}
                  >
                    <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

/** Convenience wrapper when composing items inline. */
export function rowAction(
  id: string,
  label: string,
  icon: IconComponent,
  onSelect: () => void,
  destructive = false,
): RowActionItem {
  return { id, label, icon, onSelect, destructive };
}
