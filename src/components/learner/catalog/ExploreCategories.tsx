"use client";

import Image from "next/image";
import Link from "next/link";
import type { ComponentType } from "react";
import {
  BriefcaseIcon,
  ChartIcon,
  ChipIcon,
  LeafIcon,
  PieIcon,
  TractorIcon,
  UsersIcon,
} from "@/components/icons/learner";
import {
  exploreCategories,
  mobileExploreCategories,
} from "@/lib/learner/catalog-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cardInteractiveClass, cardMediaZoomClass } from "@/lib/motion";
import { cn } from "@/lib/cn";

const desktopIconMap = {
  tractor: TractorIcon,
  briefcase: BriefcaseIcon,
  chip: ChipIcon,
  people: UsersIcon,
} as const;

const mobileIconMap = {
  leaf: LeafIcon,
  chart: ChartIcon,
  pie: PieIcon,
} as const;

interface CategoryCardProps {
  name: string;
  href: string;
  courses: number;
  image: string;
  overlay: string;
  icon: ComponentType<{ className?: string }>;
  className?: string;
}

function CategoryCard({
  name,
  href,
  courses,
  image,
  overlay,
  icon: Icon,
  className,
}: CategoryCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative isolate block overflow-hidden rounded-2xl shadow-card",
        cardInteractiveClass,
        className,
      )}
    >
      <Image
        src={image}
        alt={name}
        fill
        sizes="(max-width: 1280px) 50vw, 280px"
        className={cn("object-cover", cardMediaZoomClass)}
      />
      <div className={cn("absolute inset-0 bg-gradient-to-b", overlay)} />
      <div className="relative z-10 flex min-h-[inherit] flex-col items-center justify-center gap-3 p-5 text-center">
        <Icon className="size-7 text-on-primary" />
        <div>
          <p className="text-lg font-bold text-on-primary">{name}</p>
          <p className="text-sm text-on-primary/90">
            {courses} Courses Available
          </p>
        </div>
      </div>
    </Link>
  );
}

interface ExploreCategoriesProps {
  variant?: "desktop" | "mobile";
}

export function ExploreCategories({
  variant = "desktop",
}: ExploreCategoriesProps) {
  const isMobile = variant === "mobile";
  const { categoryCounts } = useLearnerLibrary();

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-primary">Explore Categories</h2>
      {isMobile ? (
        <div className="grid grid-cols-2 gap-3">
          {mobileExploreCategories.map((category) => {
            const Icon = mobileIconMap[category.icon];
            return (
              <CategoryCard
                key={category.id}
                name={category.name}
                href={`/courses/category/${category.slug}`}
                courses={categoryCounts[category.slug] ?? 0}
                image={category.image}
                overlay={category.overlay}
                icon={Icon}
                className={category.large ? "col-span-2 min-h-[140px]" : "min-h-[120px]"}
              />
            );
          })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {exploreCategories.map((category) => {
            const Icon = desktopIconMap[category.icon];
            return (
              <CategoryCard
                key={category.id}
                name={category.name}
                href={`/courses/category/${category.slug}`}
                courses={categoryCounts[category.slug] ?? 0}
                image={category.image}
                overlay={category.overlay}
                icon={Icon}
                className="min-h-[200px]"
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
