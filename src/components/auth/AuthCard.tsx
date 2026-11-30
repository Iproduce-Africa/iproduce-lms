import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { cn } from "@/lib/cn";

interface AuthCardProps {
  children: ReactNode;
  className?: string;
}

export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-card-border bg-surface-container-lowest p-6 shadow-card sm:p-8 md:p-10",
        className,
      )}
    >
      <Link
        href="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
      >
        <ChevronLeftIcon className="size-4" />
        Back
      </Link>
      {children}
    </div>
  );
}
