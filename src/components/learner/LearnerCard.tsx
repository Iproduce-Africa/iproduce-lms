import type { ReactNode } from "react";
import { cardInteractiveClass } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface LearnerCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function LearnerCard({
  children,
  className,
  interactive = false,
}: LearnerCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-card-border bg-surface-container-lowest shadow-card",
        interactive && cardInteractiveClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

interface ProgressBarProps {
  value: number;
  variant?: "gold" | "lime";
  className?: string;
}

export function ProgressBar({
  value,
  variant = "gold",
  className,
}: ProgressBarProps) {
  return (
    <div
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-surface-container-high",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-300",
          variant === "gold" ? "bg-tertiary-container" : "bg-secondary-container",
        )}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
