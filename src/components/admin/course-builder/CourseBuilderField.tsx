import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const courseBuilderInputClassName =
  "w-full rounded-xl bg-input-fill px-4 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:bg-surface-container-lowest focus:outline-none";

export const courseBuilderTextareaClassName =
  "min-h-[9.5rem] resize-y w-full rounded-xl bg-input-fill px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:bg-surface-container-lowest focus:outline-none";

interface CourseBuilderFieldProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** Form field group (div, not label — labels would activate the rich-text Bold button on editor clicks). */
export function CourseBuilderField({
  label,
  children,
  className,
}: CourseBuilderFieldProps) {
  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      role="group"
      aria-label={label}
    >
      <span className="text-sm font-medium text-on-surface-variant">{label}</span>
      {children}
    </div>
  );
}
