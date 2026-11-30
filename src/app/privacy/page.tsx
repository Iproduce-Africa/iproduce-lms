import type { Metadata } from "next";
import { InfoPageShell } from "@/components/info/InfoPageShell";

export const metadata: Metadata = {
  title: "Privacy Policy | iProduce",
  description: "How iProduce collects, uses, and protects your data",
};

const sections = [
  {
    heading: "1. Information We Collect",
    body: "We collect the information you provide when creating an account (name, email address), your learning activity (courses enrolled, progress, assignment submissions, certificates earned), and payment details processed securely by our payment providers. When you consent to product analytics, PostHog also processes page views, privacy-safe clicks, conversions, device details, and approximate country, region, and city derived from the connection address.",
  },
  {
    heading: "2. How We Use Your Information",
    body: "Your data is used to deliver and personalize your learning experience — tracking course progress, issuing certificates, recommending relevant courses, and sending important account notifications. With your consent, we may also send product updates and learning tips, which you can opt out of at any time in Settings.",
  },
  {
    heading: "3. What We Don't Do",
    body: "We do not sell your personal data. We do not share your learning records with third parties except as needed to operate the service (for example, payment processing) or where required by law.",
  },
  {
    heading: "4. Cookies and Local Storage",
    body: "Essential cookies and browser storage keep you signed in and provide security and core features. Optional PostHog analytics remains disabled unless you consent. You can accept, reject, or later withdraw analytics consent through Cookie preferences or Account Settings. We do not enable session replay or send names, email addresses, form values, uploaded documents, precise coordinates, or raw IP addresses to the analytics dashboard.",
  },
  {
    heading: "5. Data Retention",
    body: "We keep your account data for as long as your account is active. Certificates and completion records are retained so they can be verified after you finish a course. If you delete your account, we remove or anonymize your personal data within 30 days, except where retention is legally required.",
  },
  {
    heading: "6. Security",
    body: "We protect your data with encryption in transit, access controls, and regular security reviews. No system is perfectly secure, so we encourage you to use a strong, unique password and to contact us immediately if you notice suspicious activity.",
  },
  {
    heading: "7. Your Rights",
    body: "Depending on your location, you may have the right to access, correct, export, or delete your personal data, and to object to or restrict certain processing. To exercise these rights, contact us at support@iproduce.com.",
  },
  {
    heading: "8. Contact",
    body: "Privacy questions and requests can be sent to support@iproduce.com.",
  },
] as const;

export default function PrivacyPage() {
  return (
    <InfoPageShell
      title="Privacy Policy"
      subtitle="Last updated: September 8, 2026"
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
