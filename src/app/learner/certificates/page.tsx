import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CertificatesPageContent } from "@/components/learner/certificates/CertificatesPageContent";
import { getLearnerCertificates } from "@/lib/learner/server/certificates-server";

export const metadata: Metadata = {
  title: "Certificates | iProduce",
  description: "Your earned certificates, badges, and achievements",
};

export default async function CertificatesPage() {
  const data = await getLearnerCertificates();

  if (!data) {
    redirect("/auth/login");
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-primary lg:text-3xl">
          Certificates
        </h1>
        <p className="text-sm text-on-surface-variant lg:text-base">
          Celebrate your achievements and share your credentials.
        </p>
      </div>
      <CertificatesPageContent data={data} />
    </div>
  );
}
