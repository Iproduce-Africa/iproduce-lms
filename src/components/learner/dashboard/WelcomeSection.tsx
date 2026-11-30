"use client";

import { useAuth } from "@/lib/auth/auth-context";

interface WelcomeSectionProps {
  variant?: "desktop" | "mobile";
  subtitle?: string;
}

export function WelcomeSection({
  variant = "desktop",
  subtitle,
}: WelcomeSectionProps) {
  const { user } = useAuth();
  const firstName = user?.firstName ?? "there";

  if (variant === "mobile") {
    return (
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-on-surface">
          Hello, {firstName}!
        </h1>
        <p className="text-sm text-on-surface-variant">
          {subtitle ?? "Ready to pick up where you left off?"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold text-primary md:text-3xl">
        Welcome back, {firstName}!
      </h1>
      <p className="text-sm text-on-surface-variant md:text-base">
        {subtitle ?? "Ready to pick up where you left off?"}
      </p>
    </div>
  );
}
