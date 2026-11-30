import { Suspense, type ReactNode } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { requireUser } from "@/lib/auth/guards-server";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AdminNotificationsHydrate,
  AdminNotificationsProvider,
} from "@/lib/admin/admin-notifications-context";
import { CourseWorkspaceProvider } from "@/lib/course-workspace-context";
import { getUserNotifications } from "@/lib/notifications/server";

/**
 * Keep this layout synchronous. Awaiting auth/notifications here blocks every
 * soft navigation under /admin (loading.tsx cannot cover layout work).
 * Server checks stream in via Suspense while the shell + page stay interactive.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth role="admin">
      <CourseWorkspaceProvider workspace="admin">
      <AdminNotificationsProvider>
        <Suspense fallback={null}>
          <AdminServerBootstrap />
        </Suspense>
        <AdminShell>{children}</AdminShell>
      </AdminNotificationsProvider>
      </CourseWorkspaceProvider>
    </RequireAuth>
  );
}

async function AdminServerBootstrap() {
  await requireUser("admin");
  const notifications = await getUserNotifications();
  return <AdminNotificationsHydrate notifications={notifications} />;
}
