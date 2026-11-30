"use client";

import Image from "next/image";
import Link from "next/link";
import { ClockIcon } from "@/components/icons/learner";
import { featuredCourse } from "@/lib/learner/catalog-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

interface FeaturedCourseBannerProps {
  variant?: "desktop" | "mobile";
}

export function FeaturedCourseBanner({
  variant = "desktop",
}: FeaturedCourseBannerProps) {
  const isMobile = variant === "mobile";
  const { catalog } = useLearnerLibrary();

  // Feature the top trending course; fall back to static marketing copy
  // while the catalog is empty.
  const top = catalog[0];
  const title = top?.title ?? (isMobile ? featuredCourse.mobileTitle : featuredCourse.title);
  const description = top
    ? top.students
      ? `Join ${top.students} learners in our most popular ${top.category.toLowerCase()} course and build skills you can apply from the very first module.`
      : `Dive into our most popular ${top.category.toLowerCase()} course and build skills you can apply from the very first module.`
    : isMobile
      ? featuredCourse.mobileDescription
      : featuredCourse.description;
  const image = top?.image ?? featuredCourse.image;
  const duration = top?.duration ?? featuredCourse.duration;
  const detailHref = top ? `/courses/${top.slug}` : "/";

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-3xl shadow-card",
        isMobile ? "min-h-[240px]" : "min-h-[360px] md:min-h-[380px]",
      )}
    >
      <Image
        src={image}
        alt={title}
        fill
        sizes="(max-width: 1024px) 100vw, 900px"
        className="object-cover"
        priority
        loading="eager"
        fetchPriority="high"
      />
      <div
        className={cn(
          "absolute inset-0",
          isMobile
            ? "bg-gradient-to-r from-primary/95 via-primary/80 to-primary/45"
            : "bg-gradient-to-r from-primary/95 via-primary/78 to-primary/20",
        )}
      />
      <div
        className={cn(
          "relative z-10 flex flex-col justify-center",
          isMobile ? "gap-4 p-5" : "gap-5 p-8 md:p-10",
        )}
      >
        <span className="w-fit rounded-md bg-tertiary-fixed px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-on-tertiary-fixed uppercase">
          {featuredCourse.badge}
        </span>
        <div className={cn("flex flex-col", isMobile ? "max-w-md gap-2" : "max-w-2xl gap-3")}>
          <h2
            className={cn(
              "font-bold text-on-primary",
              isMobile ? "text-xl leading-tight" : "text-3xl leading-tight md:text-[2.75rem] md:leading-[1.15]",
            )}
          >
            {title}
          </h2>
          <p
            className={cn(
              "text-on-primary/90",
              isMobile ? "line-clamp-3 text-sm leading-relaxed" : "text-base leading-relaxed md:text-lg",
            )}
          >
            {description}
          </p>
        </div>
        {isMobile ? (
          <div className="flex items-center justify-between gap-3">
            <Link
              href={detailHref}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-surface-container-lowest px-5 text-base font-semibold text-primary transition-colors hover:bg-surface-container-lowest/90"
            >
              Enroll Now
            </Link>
            <span className="flex items-center gap-1.5 text-sm font-medium text-on-primary">
              <ClockIcon className="size-4" />
              {duration}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Link
              href={detailHref}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-surface-container-lowest px-6 text-base font-semibold text-primary transition-colors hover:bg-surface-container-lowest/90"
            >
              Start Learning Now
            </Link>
            <Link
              href={detailHref}
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-on-primary/80 bg-transparent px-6 text-base font-semibold text-on-primary transition-colors hover:bg-on-primary hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              Course Details
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
