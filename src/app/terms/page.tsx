import type { Metadata } from "next";
import { InfoPageShell } from "@/components/info/InfoPageShell";

export const metadata: Metadata = {
  title: "Terms of Service | iProduce",
  description: "The terms that govern your use of iProduce",
};

const sections = [
  {
    heading: "1. Acceptance of Terms",
    body: "By creating an account or using iProduce, you agree to these Terms of Service and our Privacy Policy. If you do not agree, please do not use the platform. We may update these terms from time to time; continued use after changes take effect constitutes acceptance of the revised terms.",
  },
  {
    heading: "2. Your Account",
    body: "You are responsible for maintaining the confidentiality of your login credentials and for all activity that occurs under your account. You must provide accurate information when registering and keep it up to date. Notify us immediately if you suspect unauthorized use of your account.",
  },
  {
    heading: "3. Courses and Enrollment",
    body: "Enrolling in a course grants you a personal, non-transferable license to access its content for your own learning. Course materials may not be copied, redistributed, resold, or used to create derivative works without written permission from iProduce and the course instructor.",
  },
  {
    heading: "4. Payments and Refunds",
    body: "Prices are shown at checkout and may change over time. Purchased courses can be refunded within 14 days of purchase provided less than 20% of the course content has been completed. Refunds are issued to the original payment method.",
  },
  {
    heading: "5. Certificates",
    body: "Certificates and badges issued by iProduce confirm completion of coursework on the platform. They are not accredited academic qualifications unless explicitly stated. Misrepresenting a certificate, or tampering with a credential ID, may result in account termination.",
  },
  {
    heading: "6. Acceptable Use",
    body: "You agree not to misuse the platform — including attempting to access other users' accounts, disrupting the service, uploading malicious content, harassing other learners or instructors, or submitting work that is not your own where original work is required.",
  },
  {
    heading: "7. Termination",
    body: "We may suspend or terminate accounts that violate these terms. You may delete your account at any time from Settings. Upon termination, your right to access enrolled courses ends, except where required otherwise by applicable law.",
  },
  {
    heading: "8. Contact",
    body: "Questions about these terms can be sent to support@iproduce.com.",
  },
] as const;

export default function TermsPage() {
  return (
    <InfoPageShell
      title="Terms of Service"
      subtitle="Last updated: July 1, 2026"
    >
      <div className="flex flex-col gap-6 rounded-2xl border border-card-border bg-surface-container-lowest p-6 shadow-card lg:p-8">
        {sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-2">
            <h2 className="text-base font-semibold text-on-surface">
              {section.heading}
            </h2>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </InfoPageShell>
  );
}
