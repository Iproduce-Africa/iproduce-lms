"use client";

import { useRef, useState } from "react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";
import "react-day-picker/style.css";
import { CalendarIcon } from "@/components/icons/admin";
import { ChevronDownIcon } from "@/components/icons/learner";
import {
  dayPickerClassNames,
  pickerTriggerClassName,
  usePickerPopover,
} from "@/components/ui/picker-field-utils";
import { formatDateLabel, formatDateValue, parseDateValue } from "@/lib/datetime";
import { cn } from "@/lib/cn";

export interface DatePickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function DatePickerField({
  label,
  value,
  onChange,
  placeholder = "Select date",
  className,
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDate = parseDateValue(value);
  const defaultClassNames = getDefaultClassNames();

  usePickerPopover(open, () => setOpen(false), containerRef);

  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-medium text-on-surface-variant">{label}</span>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            pickerTriggerClassName,
            "flex h-12 items-center justify-between gap-2 px-3.5 text-left",
            open && "border-secondary bg-surface-container-lowest",
          )}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <CalendarIcon className="size-4 shrink-0 text-outline" />
            <span
              className={cn(
                "truncate text-sm",
                value ? "text-on-surface" : "text-outline",
              )}
            >
              {value ? formatDateLabel(value) : placeholder}
            </span>
          </span>
          <ChevronDownIcon
            className={cn(
              "size-4 shrink-0 text-outline transition-transform",
              open && "rotate-180 text-secondary",
            )}
          />
        </button>

        {open && (
          <div
            role="dialog"
            aria-label={`${label} picker`}
            className="absolute left-0 top-[calc(100%+0.375rem)] z-50 w-[min(100vw-2rem,20rem)] overflow-hidden rounded-xl border border-card-border bg-surface-container-lowest p-3 shadow-modal sm:w-[20rem]"
          >
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (date) {
                  onChange(formatDateValue(date));
                  setOpen(false);
                }
              }}
              defaultMonth={selectedDate}
              className="mx-auto"
              classNames={dayPickerClassNames(defaultClassNames)}
            />
          </div>
        )}
      </div>
    </label>
  );
}
