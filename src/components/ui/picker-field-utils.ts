"use client";

import { useEffect, type RefObject } from "react";
import { getDefaultClassNames } from "react-day-picker";

export const pickerTriggerClassName =
  "w-full rounded-xl border border-transparent bg-input-fill text-sm text-on-surface transition-colors focus:border-secondary focus:bg-surface-container-lowest focus:outline-none";

export function usePickerPopover(
  open: boolean,
  onClose: () => void,
  containerRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose, containerRef]);
}

export const dayPickerClassNames = (
  defaultClassNames: ReturnType<typeof getDefaultClassNames>,
) => ({
  root: `${defaultClassNames.root} w-full`,
  months: `${defaultClassNames.months} w-full`,
  month: `${defaultClassNames.month} w-full`,
  month_caption: `${defaultClassNames.month_caption} mb-2 flex items-center justify-between px-1 text-sm font-semibold text-on-surface`,
  weekdays: `${defaultClassNames.weekdays} text-[11px] font-medium uppercase tracking-wide text-outline`,
  weekday: `${defaultClassNames.weekday} py-1`,
  week: `${defaultClassNames.week}`,
  day: `${defaultClassNames.day} p-0`,
  day_button: `${defaultClassNames.day_button} size-9 rounded-lg text-sm font-medium text-on-surface hover:bg-surface-container-low`,
  selected: `${defaultClassNames.selected} [&>button]:bg-primary [&>button]:text-on-primary [&>button]:hover:bg-primary`,
  today: `${defaultClassNames.today} [&>button]:font-semibold [&>button]:text-secondary`,
  outside: `${defaultClassNames.outside} [&>button]:text-outline-variant`,
  disabled: `${defaultClassNames.disabled} [&>button]:opacity-40`,
  chevron: `${defaultClassNames.chevron} size-4 fill-primary`,
  button_previous: `${defaultClassNames.button_previous} rounded-lg p-1 hover:bg-surface-container-low`,
  button_next: `${defaultClassNames.button_next} rounded-lg p-1 hover:bg-surface-container-low`,
});
