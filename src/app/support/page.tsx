import type { Metadata } from "next";
import { InfoPageShell } from "@/components/info/InfoPageShell";
import { SupportChannels } from "@/components/support/SupportChannels";

export const metadata: Metadata = {
  title: "Support | iProduce",
  description: "Get help with your iProduce account and courses",
};

const faqs = [
  {
    question: "How do I enroll in a course?",
    answer:
      "Browse the Course Catalog, open a course you're interested in, and select Enroll Now. Paid courses can be added to your cart and purchased at checkout — you'll get lifetime access once enrolled.",
  },
  {
    question: "Where can I find my certificates?",
    answer:
      "Every certificate you earn lives under Certificates in the sidebar. From there you can download a PDF copy or share a verification link with your credential ID.",
  },
  {
    question: "Can I learn on my phone?",
    answer:
      "Yes — iProduce is fully responsive, so your courses, assignments, and progress sync across desktop and mobile. Use the bottom navigation on mobile to move between sections.",
  },
  {
    question: "What happens if I miss an assignment deadline?",
    answer:
      "Overdue assignments stay open for late submission and are flagged on your Assignments page. Some instructors apply a late penalty, which is shown on the assignment before you submit.",
  },
  {
    question: "How do refunds work?",
    answer:
      "Courses can be refunded within 14 days of purchase as long as you've completed less than 20% of the content. Contact support with your order details to start a refund.",
  },
] as const;

export default function SupportPage() {
  return (
    <InfoPageShell
      title="Support Center"
      subtitle="Find answers fast, or reach the team directly."
    >
      <div className="flex flex-col gap-8">
        <SupportChannels />

        <section id="faq" className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-primary">
            Frequently Asked Questions
          </h2>
          <div className="flex flex-col gap-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-card-border bg-surface-container-lowest shadow-card"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-semibold text-on-surface [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span className="shrink-0 text-outline transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-on-surface-variant">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </InfoPageShell>
  );
}
