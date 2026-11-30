"use client";

import { useRef, useState } from "react";
import { ChevronDownIcon, ClockIcon } from "@/components/icons/learner";
import {
  pickerTriggerClassName,
  usePickerPopover,
} from "@/components/ui/picker-field-utils";
import {
  formatTimeLabel,
  formatTimeValue,
  hourOptions,
  minuteOptions,
  parseTimeValue,
} from "@/lib/datetime";
import { cn } from "@/lib/cn";

export interface TimePickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function TimePickerField({
  label,
  value,
  onChange,
  placeholder = "Select time",
  className,
}: TimePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedTime = parseTimeValue(value) ?? { hours: 9, minutes: 0 };

  usePickerPopover(open, () => setOpen(false), containerRef);

  function handleHourSelect(hour: number) {
    onChange(formatTimeValue(hour, selectedTime.minutes));
  }

  function handleMinuteSelect(minute: number) {
    onChange(formatTimeValue(selectedTime.hours, minute));
  }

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
            <ClockIcon className="size-4 shrink-0 text-outline" />
            <span
              className={cn(
                "truncate text-sm",
                value ? "text-on-surface" : "text-outline",
              )}
            >
              {value ? formatTimeLabel(value) : placeholder}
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
            className="absolute left-0 top-[calc(100%+0.375rem)] z-50 w-[min(100vw-2rem,16rem)] overflow-hidden rounded-xl border border-card-border bg-surface-container-lowest p-3 shadow-modal sm:w-[16rem]"
          >
            <div className="grid grid-cols-2 gap-2">
              <div className="overflow-hidden rounded-lg border border-card-border bg-surface-container-low">
                <div className="border-b border-card-border px-2 py-1.5 text-center text-[11px] font-medium text-outline">
                  Hour
                </div>
                <div className="max-h-36 overflow-y-auto p-1">
                  {hourOptions.map((hour) => {
                    const isActive = selectedTime.hours === hour;
                    return (
                      <button
                        key={hour}
                        type="button"
                        onClick={() => handleHourSelect(hour)}
                        className={cn(
                          "flex w-full items-center justify-center rounded-md py-1.5 text-sm transition-colors",
                          isActive
                            ? "bg-primary font-semibold text-on-primary"
                            : "text-on-surface-variant hover:bg-surface-container",
                        )}
                      >
                        {String(hour).padStart(2, "0")}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-card-border bg-surface-container-low">
                <div className="border-b border-card-border px-2 py-1.5 text-center text-[11px] font-medium text-outline">
                  Minute
                </div>
                <div className="max-h-36 overflow-y-auto p-1">
                  {minuteOptions.map((minute) => {
                    const isActive = selectedTime.minutes === minute;
                    return (
                      <button
                        key={minute}
                        type="button"
                        onClick={() => handleMinuteSelect(minute)}
                        className={cn(
                          "flex w-full items-center justify-center rounded-md py-1.5 text-sm transition-colors",
                          isActive
                            ? "bg-primary font-semibold text-on-primary"
                            : "text-on-surface-variant hover:bg-surface-container",
                        )}
                      >
                        {String(minute).padStart(2, "0")}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </label>
  );
}
