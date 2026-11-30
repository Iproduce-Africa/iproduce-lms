import Link from "next/link";
import { PlusIcon } from "@/components/icons/admin";
import { cn } from "@/lib/cn";

interface AdminOverviewHeaderProps {
  variant?: "desktop" | "mobile";
}

const createCourseLinkClassName =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

export function AdminOverviewHeader({
  variant = "desktop",
}: AdminOverviewHeaderProps) {
  if (variant === "mobile") {
    return (
      <div className="flex flex-col gap-1">
        <p className="text-sm text-on-surface-variant">Welcome back, Admin</p>
        <div className="flex items-center justify-between gap-3">
          <h1 className="min-w-0 text-2xl font-bold text-on-surface">
            Dashboard Overview
          </h1>
          <Link
            href="/admin/courses/new?step=1"
            className={cn(createCourseLinkClassName, "shrink-0 px-3 text-xs")}
          >
            <PlusIcon className="size-4" />
            Create New Course
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
          Administrative Overview
        </h1>
        <p className="text-sm text-on-surface-variant md:text-base">
          Welcome back. Here is what&apos;s happening with iProduce today.
        </p>
      </div>
      <Link
        href="/admin/courses/new?step=1"
        className={cn(createCourseLinkClassName, "shrink-0 self-start sm:self-center")}
      >
        <PlusIcon className="size-5" />
        Create New Course
      </Link>
    </div>
  );
}
