"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PageLoader } from "@/components/ui/PageLoader";
import { useAuth } from "@/lib/auth/auth-context";

/** Redirects authenticated users away from auth pages (except password reset). */
export function AuthGate({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const allowAuthed =
    pathname === "/auth/reset-password" || pathname === "/auth/continue";

  useEffect(() => {
    if (!isLoading && user && !allowAuthed) {
      // Server looks up profile role (admin → /admin/dashboard).
      window.location.assign("/auth/continue");
    }
  }, [isLoading, user, allowAuthed]);

  if (isLoading || (user && !allowAuthed)) {
    return <PageLoader />;
  }

  return children;
}
