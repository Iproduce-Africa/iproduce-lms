"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";

export function PublicCatalogNavbar() {
  const { user, isLoading } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-card-border bg-surface-container-lowest">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="relative h-10 w-40 shrink-0">
          <Image
            src="/images/full-logo-row-no-bg.png"
            alt="iProduce"
            fill
            sizes="160px"
            className="object-contain object-left"
            priority
          />
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {isLoading ? null : user ? (
            <Link
              href="/auth/continue"
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container sm:px-5"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest px-4 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low sm:px-5"
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container sm:px-5"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
