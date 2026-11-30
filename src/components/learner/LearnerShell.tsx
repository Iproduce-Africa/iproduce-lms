"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { LearnerBottomNav } from "@/components/learner/LearnerBottomNav";
import { LearnerSidebar } from "@/components/learner/LearnerSidebar";
import {
  LearnerMobileHeader,
  LearnerTopBar,
} from "@/components/learner/LearnerTopBar";
import { cn } from "@/lib/cn";

interface LearnerShellProps {
  children: ReactNode;
  /** Accessibility preferences from Settings → Preferences. */
  reduceMotion?: boolean;
  highContrast?: boolean;
}

const coursePlayerPattern = /^\/learner\/courses\/[^/]+\/learn/;

export function LearnerShell({
  children,
  reduceMotion = false,
  highContrast = false,
}: LearnerShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const isCoursePlayer = coursePlayerPattern.test(pathname);

  const a11yAttrs = {
    "data-reduce-motion": reduceMotion ? "true" : undefined,
    "data-high-contrast": highContrast ? "true" : undefined,
  };

  if (isCoursePlayer) {
    return (
      <div {...a11yAttrs} className="flex min-h-full flex-1 flex-col bg-background">
        <LearnerTopBar />
        <LearnerMobileHeader />
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>
      </div>
    );
  }

  return (
    <div {...a11yAttrs} className="flex min-h-full flex-1 bg-background">
      <LearnerSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
      />
      <div
        className={cn(
          "flex min-h-full min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-in-out",
          collapsed ? "lg:pl-[72px]" : "lg:pl-[260px]",
        )}
      >
        <LearnerTopBar />
        <LearnerMobileHeader />
        <main className="flex-1 overflow-y-auto pb-24 lg:pb-6">{children}</main>
        <LearnerBottomNav />
      </div>
    </div>
  );
}
