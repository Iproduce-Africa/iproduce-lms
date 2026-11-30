import type { ReactNode } from "react";
import { cardInteractiveClass } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface AdminCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function AdminCard({
  children,
  className,
  interactive = false,
}: AdminCardProps) {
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
