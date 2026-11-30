"use client";

import {
  catalogCategories,
  type CatalogCategory,
} from "@/lib/learner/catalog-data";
import { cn } from "@/lib/cn";

interface CategoryFiltersProps {
  active: CatalogCategory;
  onChange: (category: CatalogCategory) => void;
  className?: string;
}

export function CategoryFilters({
  active,
  onChange,
  className,
}: CategoryFiltersProps) {
  return (
    <div
      className={cn(
        "flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {catalogCategories.map((category) => {
        const isActive = active === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-on-primary"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container",
            )}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
