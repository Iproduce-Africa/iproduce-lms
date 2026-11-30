"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import {
  ApiIntegrationsSection,
  ProfileSettingsSection,
  RoleManagementSection,
  SecuritySection,
  SystemPreferencesSection,
  type SettingsSaveHandler,
} from "@/components/admin/settings/settings-sections";
import {
  SettingsFooterBar,
  SettingsPageHeader,
  SettingsTabs,
} from "@/components/admin/settings/settings-ui";
import type {
  AdminSettingsData,
  AdminSettingsTabId,
} from "@/lib/admin/settings-data";

export function AdminSettingsPageContent({
  data,
}: {
  data: AdminSettingsData;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminSettingsTabId>("profile");
  const [lastSaved, setLastSaved] = useState(() =>
    data.lastSavedAt
      ? formatDistanceToNowStrict(new Date(data.lastSavedAt), {
          addSuffix: true,
        })
      : "—",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Bumped on discard to remount the active section with its loaded values.
  const [resetKey, setResetKey] = useState(0);

  const saveHandlerRef = useRef<SettingsSaveHandler | null>(null);
  const registerSave = useCallback((handler: SettingsSaveHandler | null) => {
    saveHandlerRef.current = handler;
  }, []);

  async function handleSave() {
    const handler = saveHandlerRef.current;
    if (!handler || isSaving) return;

    setIsSaving(true);
    setSaveError(null);

    const error = await handler();

    if (error) {
      setSaveError(error);
    } else {
      setLastSaved("Just now");
      router.refresh();
    }
    setIsSaving(false);
  }

  function handleDiscard() {
    setSaveError(null);
    setResetKey((current) => current + 1);
    router.refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 pb-28 lg:gap-8 lg:p-6 lg:pb-8">
      <SettingsPageHeader />
      <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <div role="tabpanel" aria-label={`${activeTab} settings`}>
        <div key={`${activeTab}-${resetKey}`}>
          {activeTab === "profile" && (
            <ProfileSettingsSection
              profile={data.profile}
              departments={data.departments}
              registerSave={registerSave}
            />
          )}
          {activeTab === "system" && (
            <SystemPreferencesSection
              organization={data.organization}
              notificationValues={data.notifications}
              health={data.health}
              license={data.license}
              apiStatus={data.apiStatus}
              registerSave={registerSave}
            />
          )}
          {activeTab === "roles" && (
            <RoleManagementSection
              members={data.members}
              currentUserId={data.userId}
              isSuperAdmin={data.profile.role === "superadmin"}
            />
          )}
          {activeTab === "security" && (
            <SecuritySection
              policyValues={data.securityPolicies}
              registerSave={registerSave}
            />
          )}
          {activeTab === "api" && (
            <ApiIntegrationsSection
              integrations={data.integrations}
              supabaseKeyMasked={data.supabaseKeyMasked}
              health={data.health}
              apiStatus={data.apiStatus}
            />
          )}
        </div>
      </div>

      {saveError && (
        <p className="text-sm text-error" role="alert">
          {saveError}
        </p>
      )}

      <SettingsFooterBar
        lastSaved={isSaving ? "Saving…" : lastSaved}
        onDiscard={handleDiscard}
        onSave={() => void handleSave()}
      />
    </div>
  );
}
