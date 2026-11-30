"use client";

import Link from "next/link";
import Image from "next/image";
import { SearchIcon } from "@/components/icons/learner";
import { AdminMobileUserMenu } from "@/components/admin/AdminMobileUserMenu";
import { AdminNotificationBell } from "@/components/admin/AdminNotificationBell";

export function AdminMobileHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-card-border bg-surface-container-lowest px-4 py-3 lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <Link href="/admin/dashboard" className="relative h-8 w-[8.25rem] shrink-0">
          <Image
            src="/images/full-logo-row-no-bg.png"
            alt="iProduce"
            fill
            sizes="132px"
            className="object-contain object-left"
            priority
          />
        </Link>
        <div className="flex items-center gap-0">
          <Link
            href="/admin/courses"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low"
            aria-label="Search"
          >
            <SearchIcon className="size-5" />
          </Link>
          <AdminNotificationBell compact />
          <AdminMobileUserMenu />
        </div>
      </div>
    </header>
  );
}
