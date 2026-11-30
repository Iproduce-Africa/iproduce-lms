import Link from "next/link";
import { CookiePreferencesButton } from "@/components/analytics/AnalyticsConsent";

const footerLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Support", href: "/support" },
] as const;

export function AuthFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
      {footerLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="text-xs text-outline transition-colors hover:text-on-surface-variant"
        >
          {link.label}
        </Link>
      ))}
      <CookiePreferencesButton className="text-xs text-outline transition-colors hover:text-on-surface-variant" />
    </footer>
  );
}
