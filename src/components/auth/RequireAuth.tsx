"use client";

import { useEffect, type ReactNode } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { useAuth } from "@/lib/auth/auth-context";
import {
  getAuthHomePath,
  roleSatisfies,
  type AuthRole,
} from "@/lib/auth/types";

/** Redirects unauthenticated users to login. Optionally requires a role. */
export function RequireAuth({
  children,
  role,
}: {
  children: ReactNode;
  /** `admin` also allows `superadmin`. Other roles are exact match. */
  role?: AuthRole;
}) {
  const { user, isLoading } = useAuth();
  const allowed = !role || (user ? roleSatisfies(user.role, role) : false);

  useEffect(() => {
    if (isLoading) return;

    // Use a full navigation instead of router.replace — calling the App
    // Router before it has initialized throws
    // "Router action dispatched before initialization".
    if (!user) {
      window.location.assign("/auth/login");
      return;
    }

    if (role && !roleSatisfies(user.role, role)) {
      window.location.assign(getAuthHomePath(user));
    }
  }, [isLoading, user, role]);

  if (isLoading || !user || !allowed) {
    return <PageLoader fullScreen />;
  }

  return children;
}
