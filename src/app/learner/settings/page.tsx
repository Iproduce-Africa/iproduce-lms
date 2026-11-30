import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsDesktop } from "@/components/learner/settings/SettingsDesktop";
import { SettingsMobile } from "@/components/learner/settings/SettingsMobile";
import { getLearnerSettings } from "@/lib/learner/server/settings-server";

export const metadata: Metadata = {
  title: "Account Settings | iProduce",
  description: "Manage your profile, security, and learning preferences",
};

export default async function SettingsPage() {
  const data = await getLearnerSettings();

  if (!data) {
    redirect("/auth/login");
  }

  return (
    <>
      <div className="hidden lg:block">
        <SettingsDesktop data={data} />
      </div>
      <div className="lg:hidden">
        <SettingsMobile data={data} />
      </div>
    </>
  );
}
