import { format } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getCertificateDesign,
  resolveCertificateColors,
  resolveCertificateTitleScale,
  type CertificateColors,
  type CertificateDesignSlug,
} from "@/lib/admin/certificate-designs";
import type { CourseStatus, Database } from "@/lib/supabase/database.types";

export interface AdminCertificateTemplate {
  id: string;
  courseId: string;
  courseTitle: string;
  courseStatus: CourseStatus;
  title: string;
  description: string;
  signatoryName: string;
  signatoryTitle: string;
  design: CertificateDesignSlug;
  colors: CertificateColors;
  titleScale: number;
  institutionName: string;
  logoUrl: string | null;
  signatureUrl: string | null;
  issuedCount: number;
  createdAt: string;
}

/** A course with certification enabled (eligible for a template). */
export interface CertificateCourse {
  id: string;
  title: string;
  status: CourseStatus;
}

export interface AdminCertificatesData {
  templates: AdminCertificateTemplate[];
  certificateCourses: CertificateCourse[];
}

export function formatCertificateDate(date: Date) {
  return format(date, "MMM d, yyyy");
}

/**
 * Loads certificate templates (with issued counts) and the courses that
 * have certification enabled. Staff-gated via the RPC and course RLS.
 */
export async function fetchAdminCertificatesData(
  supabase: SupabaseClient<Database>,
): Promise<AdminCertificatesData> {
  const [templatesRes, coursesRes] = await Promise.all([
    supabase.rpc("admin_certificate_templates"),
    supabase
      .from("courses")
      .select("id, title, status")
      .eq("issue_certificate", true)
      .order("title", { ascending: true }),
  ]);

  const firstError = templatesRes.error ?? coursesRes.error;
  if (firstError) {
    throw new Error(
      `Failed to load certificates data: ${firstError.message}. ` +
        "Make sure the certificates migration (supabase/migrations/20260712130000_certificates.sql) has been run.",
    );
  }

  return {
    templates: (templatesRes.data ?? []).map((row) => ({
      id: row.id,
      courseId: row.course_id,
      courseTitle: row.course_title,
      courseStatus: row.course_status,
      title: row.title,
      description: row.description,
      signatoryName: row.signatory_name,
      signatoryTitle: row.signatory_title,
      design: getCertificateDesign(row.design).slug,
      colors: resolveCertificateColors(row.design, row.colors),
      titleScale: resolveCertificateTitleScale(row.colors),
      institutionName: row.institution_name,
      logoUrl: row.logo_url,
      signatureUrl: row.signature_url,
      issuedCount: row.issued_count,
      createdAt: formatCertificateDate(new Date(row.created_at)),
    })),
    certificateCourses: coursesRes.data ?? [],
  };
}
