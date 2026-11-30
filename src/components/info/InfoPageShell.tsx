import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BackToDashboardLink } from "@/components/info/BackToDashboardLink";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { CookiePreferencesButton } from "@/components/analytics/AnalyticsConsent";

interface InfoPageShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function InfoPageShell({ title, subtitle, children }: InfoPageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-card-border bg-surface-container-lowest">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center px-4 sm:px-6">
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
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 lg:py-12">
        <Suspense
          fallback={
            <span className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant">
              <ChevronLeftIcon className="size-4" />
              Back to Catalog
            </span>
          }
        >
          <BackToDashboardLink className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary" />
        </Suspense>

        <div className="mb-8 flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-primary lg:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-on-surface-variant lg:text-base">
            {subtitle}
          </p>
        </div>
        {children}
      </main>

      <footer className="border-t border-card-border py-6">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-on-surface-variant">
          <span>© 2026 iProduce. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/terms" className="transition-colors hover:text-primary">
              Terms
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-primary">
              Privacy
            </Link>
            <Link href="/support" className="transition-colors hover:text-primary">
              Support
            </Link>
            <CookiePreferencesButton className="transition-colors hover:text-primary" />
          </div>
        </div>
      </footer>
    </div>
  );
}
