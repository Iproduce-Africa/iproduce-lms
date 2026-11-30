"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { useAuth } from "@/lib/auth/auth-context";
import { getAuthHomePath } from "@/lib/auth/types";
import { cn } from "@/lib/cn";

/**
 * Signed-in visitors return to their dashboard (`?from=admin` or
 * `?from=creator` override when present). Guests go back to the public
 * catalog (`/`).
 */
export function BackToDashboardLink({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const from = searchParams.get("from");

  const href = !user
    ? "/"
    : from === "admin"
      ? "/admin/dashboard"
      : from === "creator"
        ? "/creator/dashboard"
        : getAuthHomePath(user);

  const label = user ? "Back to Dashboard" : "Back to Catalog";

  return (
    <Link href={href} className={cn("inline-flex items-center gap-1.5", className)}>
      <ChevronLeftIcon className="size-4" />
      {label}
    </Link>
  );
}
