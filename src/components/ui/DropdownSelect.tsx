"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDownIcon, CheckIcon } from "@/components/icons/learner";
import { cn } from "@/lib/cn";

/** Breathing room between the trigger and the menu, and from the viewport. */
const menuGap = 4;
const viewportPadding = 12;
const minMenuHeight = 120;

export interface DropdownSelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface DropdownSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly DropdownSelectOption<T>[];
  ariaLabel: string;
  className?: string;
  size?: "default" | "compact";
  disabled?: boolean;
}

export function DropdownSelect<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  size = "default",
  disabled = false,
}: DropdownSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption =
    selectedIndex >= 0 ? options[selectedIndex] : options[0];

  /**
   * The menu is portalled to the body, so it is styled from the trigger's
   * viewport position rather than by CSS. Written straight to the node: a
   * position in state would cost a render on every scroll frame.
   */
  const positionMenu = useCallback(() => {
    const trigger = triggerRef.current;
    const menu = listboxRef.current;
    if (!trigger || !menu) return;

    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - viewportPadding;
    const spaceAbove = rect.top - viewportPadding;
    const dropUp = spaceBelow < minMenuHeight && spaceAbove > spaceBelow;

    menu.style.left = `${rect.left}px`;
    menu.style.width = `${rect.width}px`;
    menu.style.maxHeight = `${Math.max(minMenuHeight, dropUp ? spaceAbove : spaceBelow)}px`;

    if (dropUp) {
      menu.style.top = "auto";
      menu.style.bottom = `${window.innerHeight - rect.top + menuGap}px`;
    } else {
      menu.style.bottom = "auto";
      menu.style.top = `${rect.bottom + menuGap}px`;
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      // The menu lives outside the container now, so check it too — otherwise
      // choosing an option would close the menu before the click lands.
      if (
        containerRef.current?.contains(target) ||
        listboxRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    // Capture phase: the trigger may sit inside its own scrolling panel.
    window.addEventListener("scroll", positionMenu, true);
    window.addEventListener("resize", positionMenu);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", positionMenu, true);
      window.removeEventListener("resize", positionMenu);
    };
  }, [open, positionMenu]);

  // Opening seeds the highlight from the current selection; the listbox
  // focuses itself via its callback ref when it mounts.
  function openDropdown() {
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function selectOption(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
  }

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDropdown();
    }
  }

  function handleListKeyDown(event: ReactKeyboardEvent<HTMLUListElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectOption(highlightedIndex);
    } else if (event.key === "Home") {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    }
  }

  const isCompact = size === "compact";

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openDropdown())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-1.5 border border-card-border bg-surface-container-low text-left text-on-surface transition-colors",
          isCompact
            ? "h-10 rounded-lg px-3 text-sm"
            : "h-12 rounded-xl px-4 text-sm",
          "hover:border-outline-variant hover:bg-surface-container",
          open && "border-secondary bg-surface-container-lowest shadow-card",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40",
          "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-card-border disabled:hover:bg-surface-container-low",
        )}
      >
        <span className="truncate">{selectedOption.label}</span>
        <ChevronDownIcon
          className={cn(
            "shrink-0 text-outline transition-transform duration-200",
            isCompact ? "size-4" : "size-5",
            open && "rotate-180 text-secondary",
          )}
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={(node) => {
              listboxRef.current = node;
              if (!node) return;
              positionMenu();
              // Already in view after positioning; scrolling would only shift
              // the page under the menu.
              node.focus({ preventScroll: true });
            }}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            tabIndex={-1}
            onKeyDown={handleListKeyDown}
            // Fixed and portalled: an ancestor with overflow-hidden can neither
            // clip the menu nor scroll itself to reveal it.
            className={cn(
              "fixed z-[100] overflow-y-auto border border-card-border bg-surface-container-lowest shadow-modal",
              isCompact ? "rounded-lg py-1" : "rounded-xl py-1.5",
            )}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isHighlighted = index === highlightedIndex;

              return (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectOption(index)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={cn(
                      "flex w-full items-center justify-between text-left transition-colors",
                      isCompact
                        ? "gap-2 px-3 py-2 text-sm"
                        : "gap-3 px-3.5 py-2.5 text-sm",
                      isSelected
                        ? "font-medium text-primary"
                        : "text-on-surface-variant",
                      isHighlighted &&
                        (isSelected
                          ? "bg-secondary-container/50"
                          : "bg-surface-container-low text-on-surface"),
                      !isHighlighted &&
                        !isSelected &&
                        "hover:bg-surface-container-low hover:text-on-surface",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <CheckIcon
                        className={cn(
                          "shrink-0 text-secondary",
                          isCompact ? "size-3.5" : "size-4",
                        )}
                      />
                    )}
                  </button>
                </li>
                );
              })}
          </ul>,
          document.body,
        )}
    </div>
  );
}
