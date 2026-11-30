"use client";

import { cn } from "@/lib/cn";

interface CourseBuilderToggleProps {
  enabled: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  className?: string;
  disabled?: boolean;
}

export function CourseBuilderToggle({
  enabled,
  onChange,
  label,
  description,
  className,
  disabled = false,
}: CourseBuilderToggleProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-xl border border-card-border bg-surface-container-low/40 px-4 py-3.5",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-on-surface">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        disabled={disabled}
        onClick={() => onChange(!enabled)}
        className={cn(
          "relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors",
          enabled ? "bg-secondary" : "bg-outline-variant",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-6 rounded-full bg-surface-container-lowest shadow-card transition-transform",
            enabled ? "left-[22px]" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}
