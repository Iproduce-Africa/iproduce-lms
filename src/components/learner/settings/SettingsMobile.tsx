import { SettingsPageContent } from "@/components/learner/settings/SettingsPageContent";
import type { LearnerSettingsData } from "@/lib/learner/settings-data";

export function SettingsMobile({ data }: { data: LearnerSettingsData }) {
  return <SettingsPageContent variant="mobile" data={data} />;
}
