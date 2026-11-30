import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { requireUser } from "@/lib/auth/guards-server";
import { getLearnerLibrarySnapshot } from "@/lib/learner/server/library-server";
import { getLearnerExperienceFlags } from "@/lib/learner/server/settings-server";
import { LearnerLibraryProvider } from "@/lib/learner/learner-library-context";
import { LearnerShell } from "@/components/learner/LearnerShell";

export default async function LearnerLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireUser();

  const [library, experience] = await Promise.all([
    getLearnerLibrarySnapshot(),
    getLearnerExperienceFlags(),
  ]);

  return (
    <RequireAuth>
      <LearnerLibraryProvider initial={library}>
        <LearnerShell
          reduceMotion={experience.reduceMotion}
          highContrast={experience.highContrast}
        >
          {children}
        </LearnerShell>
      </LearnerLibraryProvider>
    </RequireAuth>
  );
}
