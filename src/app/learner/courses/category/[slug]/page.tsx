import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BriefcaseIcon,
  ChevronLeftIcon,
  ChipIcon,
  LeafIcon,
  TractorIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { TrendingCourseCard } from "@/components/learner/catalog/TrendingCourses";
import {
  getCourseCategory,
  getCoursesByCategory,
} from "@/lib/learner/catalog-data";
import { getLearnerCatalog } from "@/lib/learner/server/catalog-server";
import { cn } from "@/lib/cn";

const categoryIconMap = {
  tractor: TractorIcon,
  briefcase: BriefcaseIcon,
  chip: ChipIcon,
  people: UsersIcon,
  leaf: LeafIcon,
} as const;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCourseCategory(slug);

  if (!category) {
    return { title: "Category Not Found | iProduce" };
  }

  return {
    title: `${category.name} Courses | iProduce`,
    description: category.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCourseCategory(slug);

  if (!category) {
    notFound();
  }

  const catalog = await getLearnerCatalog();
  const courses = getCoursesByCategory(catalog.courses, category.slug);
  const Icon = categoryIconMap[category.icon];

  return (
    <div className="flex flex-col">
      <div className="border-b border-card-border px-4 py-3 lg:px-6">
        <Link
          href="/learner/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
        >
          <ChevronLeftIcon className="size-4" />
          Back to Catalog
        </Link>
      </div>

      <div className="flex flex-col gap-6 p-4 lg:p-6">
        <div className="relative isolate min-h-[180px] overflow-hidden rounded-2xl shadow-card lg:min-h-[220px]">
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
            priority
          />
          <div
            className={cn("absolute inset-0 bg-gradient-to-b", category.overlay)}
          />
          <div className="relative z-10 flex min-h-[inherit] flex-col justify-end gap-2 p-5 lg:p-8">
            <div className="flex size-11 items-center justify-center rounded-full bg-surface-container-lowest/20">
              <Icon className="size-6 text-on-primary" />
            </div>
            <h1 className="text-2xl font-bold text-on-primary lg:text-3xl">
              {category.name}
            </h1>
            <p className="max-w-xl text-sm text-on-primary/90 lg:text-base">
              {category.description}
            </p>
            <p className="text-xs font-semibold tracking-wide text-on-primary/80 uppercase">
              {courses.length} Courses Available
            </p>
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold text-primary">
            Top Courses in {category.name}
          </h2>
          <span className="shrink-0 text-sm text-on-surface-variant">
            {courses.length} {courses.length === 1 ? "course" : "courses"}
          </span>
        </div>

        <div className="hidden gap-4 md:grid-cols-2 xl:grid-cols-3 lg:grid">
          {courses.map((course) => (
            <TrendingCourseCard key={course.id} course={course} variant="desktop" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:hidden">
          {courses.map((course) => (
            <TrendingCourseCard key={course.id} course={course} variant="mobile" />
          ))}
        </div>
      </div>
    </div>
  );
}
