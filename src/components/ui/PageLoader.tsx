"use client";

import Image from "next/image";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/cn";

interface PageLoaderProps {
  className?: string;
  /** Fill the viewport (auth gates / route guards). */
  fullScreen?: boolean;
  label?: string;
}

/**
 * Full-page / section loading state: iProduce logo (heartbeat) + spinner in a row.
 */
export function PageLoader({
  className,
  fullScreen = false,
  label = "Loading",
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "flex items-center justify-center gap-4",
        fullScreen ? "min-h-screen bg-background" : "min-h-[12rem]",
        className,
      )}
    >
      <div className="relative h-9 w-[8.5rem] shrink-0 animate-heartbeat sm:h-10 sm:w-40">
        <Image
          src="/images/full-logo-row-no-bg.png"
          alt=""
          fill
          sizes="160px"
          className="object-contain object-left"
          priority
        />
      </div>
      <Spinner size="lg" label="" className="shrink-0" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
