"use client";

import { cn } from "@/lib/cn";

interface FieldTabOption<T extends string> {
  value: T;
  label: string;
}

interface FieldTabsProps<T extends string> {
  value: T;
  options: FieldTabOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  ariaLabel?: string;
}

export function FieldTabs<T extends string>({
  value,
  options,
  onChange,
  className,
  ariaLabel = "Options",
}: FieldTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex rounded-xl border border-card-border bg-surface-container-low p-1",
        className,
      )}
    >
      {options.map((option) => {
        const isActive = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
