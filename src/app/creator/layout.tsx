import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CreatorShell } from "@/components/creator/CreatorShell";
import { requireUser } from "@/lib/auth/guards-server";
import {
  AdminNotificationsHydrate,
  AdminNotificationsProvider,
} from "@/lib/admin/admin-notifications-context";
import { CourseWorkspaceProvider } from "@/lib/course-workspace-context";
import { getCreatorVerificationState } from "@/lib/creator/verification-server";
import { getUserNotifications } from "@/lib/notifications/server";

export default async function CreatorLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = await requireUser("creator");
  const [verification, notifications] = await Promise.all([
    getCreatorVerificationState(user.id),
    getUserNotifications(),
  ]);

  return (
    <RequireAuth role="creator">
      <CourseWorkspaceProvider workspace="creator">
        <AdminNotificationsProvider>
          <AdminNotificationsHydrate notifications={notifications} />
          <CreatorShell initialVerification={verification}>
            {children}
          </CreatorShell>
        </AdminNotificationsProvider>
      </CourseWorkspaceProvider>
    </RequireAuth>
  );
}
