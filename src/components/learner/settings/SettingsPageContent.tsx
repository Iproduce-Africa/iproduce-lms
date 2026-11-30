"use client";

import { useState } from "react";
import {
  BellIcon,
  CreditCardIcon,
  ProfileIcon,
  ShieldIcon,
  SlidersIcon,
} from "@/components/icons/learner";
import {
  BillingSection,
  NotificationsSection,
  PersonalInfoSection,
  PreferencesSection,
  SecuritySection,
} from "@/components/learner/settings/settings-sections";
import {
  settingsNavItems,
  type LearnerSettingsData,
  type SettingsNavId,
} from "@/lib/learner/settings-data";
import { cn } from "@/lib/cn";
import { AdminCard } from "@/components/admin/AdminCard";
import { CookiePreferencesButton } from "@/components/analytics/AnalyticsConsent";

const navIconMap = {
  profile: ProfileIcon,
  shield: ShieldIcon,
  bell: BellIcon,
  billing: CreditCardIcon,
  sliders: SlidersIcon,
} as const;

interface SettingsPageContentProps {
  variant?: "desktop" | "mobile";
  data: LearnerSettingsData;
}

export function SettingsPageContent({
  variant = "desktop",
  data,
}: SettingsPageContentProps) {
  const [activeTab, setActiveTab] = useState<SettingsNavId>("personal");
  const isMobile = variant === "mobile";

  return (
    <div className={cn(isMobile ? "flex flex-col gap-4 p-4" : "flex flex-col gap-8 p-6")}>
      <header className="flex flex-col gap-1">
        <h1 className={cn("font-bold text-primary", isMobile ? "text-2xl" : "text-3xl")}>
          Account Settings
        </h1>
        <p className="text-sm text-on-surface-variant">
          Manage your profile, security, and learning preferences.
        </p>
      </header>

      <div className={cn(isMobile ? "flex flex-col gap-4" : "flex gap-8")}>
        <SettingsNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          variant={variant}
        />

        <div className="min-w-0 flex-1">
          <SettingsTabContent activeTab={activeTab} variant={variant} data={data} />
        </div>
      </div>
    </div>
  );
}

function SettingsTabContent({
  activeTab,
  variant,
  data,
}: {
  activeTab: SettingsNavId;
  variant: "desktop" | "mobile";
  data: LearnerSettingsData;
}) {
  switch (activeTab) {
    case "personal":
      return <PersonalInfoSection variant={variant} personal={data.personal} />;
    case "security":
      return <SecuritySection variant={variant} />;
    case "notifications":
      return (
        <NotificationsSection variant={variant} preferences={data.preferences} />
      );
    case "billing":
      return <BillingSection variant={variant} invoices={data.invoices} />;
    case "preferences":
      return (
        <PreferencesSection variant={variant} preferences={data.preferences} />
      );
    case "privacy":
      return (
        <AdminCard className="p-5">
          <h2 className="text-lg font-semibold text-primary">
            Privacy & Cookies
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-on-surface-variant">
            Review or withdraw consent for optional product analytics. Essential
            sign-in and security storage cannot be disabled.
          </p>
          <CookiePreferencesButton className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary" />
        </AdminCard>
      );
    default:
      return null;
  }
}

function SettingsNav({
  activeTab,
  onTabChange,
  variant,
}: {
  activeTab: SettingsNavId;
  onTabChange: (tab: SettingsNavId) => void;
  variant: "desktop" | "mobile";
}) {
  const isMobile = variant === "mobile";

  return (
    <nav
      className={cn(
        isMobile
          ? "flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          : "flex w-56 shrink-0 flex-col gap-1",
      )}
    >
      {settingsNavItems.map((item) => {
        const Icon = navIconMap[item.icon];
        const active = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange(item.id)}
            className={cn(
              "flex items-center font-medium transition-colors",
              isMobile
                ? "shrink-0 snap-start gap-2 rounded-full px-4 py-2 text-sm"
                : "gap-3 rounded-xl px-4 py-3 text-sm",
              active
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:bg-surface-container-low",
              isMobile && !active && "bg-surface-container-low",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
