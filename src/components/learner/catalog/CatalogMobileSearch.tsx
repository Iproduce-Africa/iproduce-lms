"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SearchIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";

export function CatalogMobileSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed === ""
        ? "/learner/search"
        : `/learner/search?q=${encodeURIComponent(trimmed)}`,
    );
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-outline" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for courses, skills, c..."
          aria-label="Search the platform"
          className="h-11 w-full rounded-xl border border-card-border bg-surface-container-low pl-11 pr-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
        />
      </div>
      <Button type="submit" className="shrink-0 px-5">
        Find
      </Button>
    </form>
  );
}
