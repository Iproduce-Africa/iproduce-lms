"use client";

import type { CoursePricingType } from "@/lib/admin/course-builder";
import { cn } from "@/lib/cn";

const pricingOptions: Array<{ value: CoursePricingType; label: string }> = [
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
];

interface PricingTypeFieldProps {
  value: CoursePricingType;
  onChange: (value: CoursePricingType) => void;
  variant?: "desktop" | "mobile";
}

export function PricingTypeField({
  value,
  onChange,
  variant = "desktop",
}: PricingTypeFieldProps) {
  if (variant === "mobile") {
    return (
      <div className="flex rounded-xl bg-input-fill p-1">
        {pricingOptions.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={cn(
                "flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6 pt-1">
      {pricingOptions.map((option) => {
        const isActive = value === option.value;
        return (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2.5"
          >
            <input
              type="radio"
              name="course-pricing"
              value={option.value}
              checked={isActive}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full border-2 transition-colors",
                isActive
                  ? "border-primary bg-primary"
                  : "border-outline-variant bg-surface-container-lowest",
              )}
            >
              {isActive && (
                <span className="size-2 rounded-full bg-on-primary" />
              )}
            </span>
            <span className="text-sm text-on-surface">{option.label}</span>
          </label>
        );
      })}
    </div>
  );
}
