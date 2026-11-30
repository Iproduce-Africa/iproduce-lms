import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
}

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cn("flex cursor-pointer items-center gap-2.5", className)}
    >
      <input
        id={id}
        type="checkbox"
        className="size-4 shrink-0 rounded border-outline-variant text-primary accent-primary"
        {...props}
      />
      <span className="text-sm text-on-surface-variant select-none">{label}</span>
    </label>
  );
}
