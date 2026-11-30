import { format } from "date-fns";
import type { LearnerCertificatesData } from "@/lib/learner/certificates-data";
import { getLearnerProfileData } from "@/lib/learner/server/profile-server";
import { createClient } from "@/lib/supabase/server";

interface IssuedRow {
  id: string;
  credential_code: string;
  issued_at: string;
  certificate_templates: { title: string; course_id: string } | null;
}

interface CertEnrollmentRow {
  progress: number;
  completed_at: string | null;
  courses: {
    id: string;
    title: string;
    issue_certificate: boolean;
    modules: Array<{ lessons: Array<{ id: string }> }>;
  } | null;
}

export async function getLearnerCertificates(): Promise<LearnerCertificatesData | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, issuedRes, enrollmentsRes] = await Promise.all([
    getLearnerProfileData(),
    supabase
      .from("issued_certificates")
      .select("id, credential_code, issued_at, certificate_templates(title, course_id)")
      .eq("user_id", user.id)
      .order("issued_at", { ascending: false }),
    supabase
      .from("enrollments")
      .select(
        "progress, completed_at, courses(id, title, issue_certificate, modules(lessons(id)))",
      )
      .eq("user_id", user.id),
  ]);

  if (!profile) return null;

  const issued = (issuedRes.data ?? []) as unknown as IssuedRow[];
  const enrollments = (enrollmentsRes.data ??
    []) as unknown as CertEnrollmentRow[];

  const inProgress = enrollments
    .filter(
      (row) =>
        row.courses?.issue_certificate &&
        !row.completed_at &&
        Number(row.progress) > 0,
    )
    .sort((a, b) => Number(b.progress) - Number(a.progress))
    .slice(0, 4)
    .map((row) => {
      const totalLessons =
        row.courses?.modules.reduce(
          (total, module) => total + module.lessons.length,
          0,
        ) ?? 0;
      const remainingLessons = Math.max(
        totalLessons -
          Math.round((Number(row.progress) / 100) * totalLessons),
        1,
      );
      return {
        id: row.courses!.id,
        title: row.courses!.title,
        progress: Math.round(Number(row.progress)),
        remaining: `${remainingLessons} ${remainingLessons === 1 ? "lesson" : "lessons"} remaining`,
      };
    });

  return {
    ownerName: profile.user.name,
    earned: issued.map((row) => ({
      id: row.id,
      title: row.certificate_templates?.title ?? "iProduce Certificate",
      issued: format(new Date(row.issued_at), "MMM yyyy"),
      credentialId: row.credential_code,
      hours: null,
      grade: null,
    })),
    inProgress,
    badges: profile.badges,
  };
}
