"use client";

import {
  CourseBuilderField,
  courseBuilderInputClassName,
} from "@/components/admin/course-builder/CourseBuilderField";
import { CourseBuilderToggle } from "@/components/admin/course-builder/CourseBuilderToggle";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { TimePickerField } from "@/components/ui/TimePickerField";
import type { CourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import { cn } from "@/lib/cn";

interface PaidPricingFieldsProps {
  value: CourseBuilderBasicInfo;
  onChange: (value: CourseBuilderBasicInfo) => void;
}

const inputClassName = `${courseBuilderInputClassName} h-12`;

export function PaidPricingFields({ value, onChange }: PaidPricingFieldsProps) {
  function updateField<K extends keyof CourseBuilderBasicInfo>(
    field: K,
    fieldValue: CourseBuilderBasicInfo[K],
  ) {
    onChange({ ...value, [field]: fieldValue });
  }

  return (
    <div className="flex flex-col gap-5 border-t border-card-border pt-5">
      <CourseBuilderField label="Price">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-on-surface-variant">
            $
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={value.price}
            onChange={(event) => updateField("price", event.target.value)}
            placeholder="0.00"
            className={cn(inputClassName, "pl-8")}
          />
        </div>
      </CourseBuilderField>

      <CourseBuilderToggle
        enabled={value.discountEnabled}
        onChange={(discountEnabled) => updateField("discountEnabled", discountEnabled)}
        label="Add discount"
        description="Offer a limited-time reduced price for this course."
      />

      {value.discountEnabled && (
        <div className="flex flex-col gap-5 rounded-xl border border-card-border bg-surface-container-low/30 p-4">
          <CourseBuilderField label="Discount price">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-on-surface-variant">
                $
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={value.discountPrice}
                onChange={(event) =>
                  updateField("discountPrice", event.target.value)
                }
                placeholder="0.00"
                className={cn(inputClassName, "pl-8")}
              />
            </div>
          </CourseBuilderField>

          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-on-surface-variant">
              Discount sales duration
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <DatePickerField
                label="Start date"
                value={value.discountStartDate}
                onChange={(discountStartDate) =>
                  updateField("discountStartDate", discountStartDate)
                }
              />
              <TimePickerField
                label="Start time"
                value={value.discountStartTime}
                onChange={(discountStartTime) =>
                  updateField("discountStartTime", discountStartTime)
                }
              />
              <DatePickerField
                label="End date"
                value={value.discountEndDate}
                onChange={(discountEndDate) =>
                  updateField("discountEndDate", discountEndDate)
                }
              />
              <TimePickerField
                label="End time"
                value={value.discountEndTime}
                onChange={(discountEndTime) =>
                  updateField("discountEndTime", discountEndTime)
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
