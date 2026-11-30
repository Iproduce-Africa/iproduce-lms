import { cn } from "@/lib/cn";

interface SpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const sizeStyles = {
  sm: "size-5 border-2",
  md: "size-8 border-[3px]",
  lg: "size-10 border-4",
} as const;

export function Spinner({
  className,
  size = "md",
  label = "Loading",
}: SpinnerProps) {
  return (
    <div
      role={label ? "status" : "presentation"}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "animate-spin rounded-full border-secondary/25 border-t-secondary",
        sizeStyles[size],
        className,
      )}
    />
  );
}
