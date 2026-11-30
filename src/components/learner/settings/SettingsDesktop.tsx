import { SettingsPageContent } from "@/components/learner/settings/SettingsPageContent";
import type { LearnerSettingsData } from "@/lib/learner/settings-data";

export function SettingsDesktop({ data }: { data: LearnerSettingsData }) {
  return <SettingsPageContent variant="desktop" data={data} />;
}
