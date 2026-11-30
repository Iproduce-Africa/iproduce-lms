"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PencilIcon } from "@/components/icons/admin";
import {
  BellIcon,
  MonitorIcon,
  ShieldIcon,
  SmartphoneIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/Button";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { PasswordField } from "@/components/ui/Input";
import {
  ApiStatusSidebarCard,
  LicenseUsageCard,
  SettingsCard,
  SettingsField,
  SettingsSelectField,
  SettingsSidebar,
  SettingsToggleList,
  SystemHealthCard,
  settingsInputClassName,
  settingsTextareaClassName,
} from "@/components/admin/settings/settings-ui";
import {
  formatBytes,
  industryOptions,
  platformRoles,
  saveAppSetting,
  securityPolicyToggles,
  systemNotificationToggles,
  timeZoneOptions,
  type AdminProfileSettings,
  type ApiStatusSummary,
  type IntegrationStatus,
  type LicenseUsage,
  type OrganizationSettings,
  type RoleMember,
  type SystemHealth,
} from "@/lib/admin/settings-data";
import { useAuth } from "@/lib/auth/auth-context";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/supabase/database.types";
import { uploadImageToCloudinary } from "@/lib/uploads/cloudinary";
import { cn } from "@/lib/cn";

/** Returns an error message, or null on success. */
export type SettingsSaveHandler = () => Promise<string | null>;
export type RegisterSaveHandler = (handler: SettingsSaveHandler | null) => void;

function BuildingIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <path d="M4 20V9l8-4 8 4v11" strokeLinejoin="round" />
      <path d="M9 20v-6h6v6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 10h.01M12 10h.01M15 10h.01" strokeLinecap="round" />
    </svg>
  );
}

function CodeBracketIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <path d="M8 9l-2 4 2 2 4-2-2-4z" strokeLinejoin="round" />
      <path d="M16 9l2 4-2 2-4-2 2-4z" strokeLinejoin="round" />
    </svg>
  );
}

function UsersGroupIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <circle cx="9" cy="8" r="3" />
      <path d="M4 20c0-2.8 2.2-5 5-5" strokeLinecap="round" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M14 20c0-2.2 1.6-4 3.5-4.5" strokeLinecap="round" />
    </svg>
  );
}

export function ProfileSettingsSection({
  profile,
  departments,
  registerSave,
}: {
  profile: AdminProfileSettings;
  departments: string[];
  registerSave: RegisterSaveHandler;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, refreshUser } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    user?.avatarUrl ?? null,
  );
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [fullName, setFullName] = useState(profile.fullName);
  const [jobTitle, setJobTitle] = useState(profile.jobTitle);
  const [phone, setPhone] = useState(profile.phone);
  const [department, setDepartment] = useState(profile.department);
  const [location, setLocation] = useState(profile.location);
  const [bio, setBio] = useState(profile.bio);

  const departmentOptions = useMemo(() => {
    const unique = [...new Set([profile.department, ...departments])].sort();
    return unique.map((value) => ({ value, label: value }));
  }, [departments, profile.department]);

  // Keep the latest values available to the footer's save handler.
  const valuesRef = useRef({ fullName, jobTitle, phone, department, location, bio });
  useEffect(() => {
    valuesRef.current = { fullName, jobTitle, phone, department, location, bio };
  });

  useEffect(() => {
    registerSave(async () => {
      if (!user) return "You must be signed in.";

      const values = valuesRef.current;
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: values.fullName.trim(),
          job_title: values.jobTitle.trim(),
          phone: values.phone.trim(),
          department: values.department.trim() || "General",
          location: values.location.trim(),
          bio: values.bio,
        })
        .eq("id", user.id);

      if (error) return error.message;

      await refreshUser();
      return null;
    });

    return () => registerSave(null);
  }, [registerSave, user, refreshUser]);

  async function persistAvatarUrl(url: string | null) {
    if (!user) return false;
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url: url })
      .eq("id", user.id);

    if (error) {
      setAvatarError(error.message);
      return false;
    }

    await refreshUser();
    return true;
  }

  function handleAvatarUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || isUploadingAvatar) return;

    setAvatarError(null);
    setAvatarPreview(URL.createObjectURL(file));
    setIsUploadingAvatar(true);

    void (async () => {
      const result = await uploadImageToCloudinary(file, "avatars");

      if (!result.ok) {
        setAvatarError(result.error);
        setAvatarPreview(user?.avatarUrl ?? null);
      } else if (await persistAvatarUrl(result.url)) {
        setAvatarPreview(result.url);
      } else {
        setAvatarPreview(user?.avatarUrl ?? null);
      }

      setIsUploadingAvatar(false);
    })();
  }

  function handleAvatarRemove() {
    if (isUploadingAvatar) return;
    setAvatarError(null);
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    void persistAvatarUrl(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <SettingsCard title="Profile Photo">
        <div className="flex flex-col gap-5 border-b border-card-border pb-6 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            {avatarPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarPreview}
                alt="Profile preview"
                className="size-24 rounded-full object-cover ring-4 ring-surface-container"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-full bg-primary-container text-2xl font-bold text-on-primary-container ring-4 ring-surface-container">
                {profile.avatarInitials}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-surface-container-lowest bg-secondary text-on-secondary shadow-card"
              aria-label="Edit profile photo"
            >
              <PencilIcon className="size-3.5" />
            </button>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-base font-semibold text-on-surface">{fullName}</p>
              <span className="rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-semibold text-on-secondary-container">
                {profile.roleBadge}
              </span>
            </div>
            <p className="text-sm text-on-surface-variant">
              Upload a professional headshot. JPG or PNG, max 5 MB. Recommended
              400×400px.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingAvatar}
              >
                <UploadIcon className="size-4" />
                {isUploadingAvatar ? "Uploading…" : "Upload New"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="gap-2 text-error hover:bg-error/5 hover:text-error"
                onClick={handleAvatarRemove}
                disabled={!avatarPreview || isUploadingAvatar}
              >
                <TrashIcon className="size-4" />
                Remove
              </Button>
            </div>
            {avatarError && (
              <p className="text-sm text-error" role="alert">
                {avatarError}
              </p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleAvatarUpload}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <SettingsField label="Full Name">
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className={settingsInputClassName}
            />
          </SettingsField>
          <SettingsField label="Job Title">
            <input
              type="text"
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
              className={settingsInputClassName}
            />
          </SettingsField>
          <SettingsField label="Work Email">
            <input
              type="email"
              value={profile.email}
              readOnly
              disabled
              title="Your email is managed by your login and can't be changed here."
              className={cn(settingsInputClassName, "opacity-70")}
            />
          </SettingsField>
          <SettingsField label="Phone Number">
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={settingsInputClassName}
            />
          </SettingsField>
          <SettingsSelectField
            label="Department"
            value={department}
            onChange={setDepartment}
            options={departmentOptions}
            ariaLabel="Department"
          />
          <SettingsField label="Office Location">
            <input
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className={settingsInputClassName}
            />
          </SettingsField>
        </div>

        <SettingsField label="Professional Bio">
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className={settingsTextareaClassName}
            rows={4}
          />
        </SettingsField>
      </SettingsCard>
    </div>
  );
}

export function SystemPreferencesSection({
  organization,
  notificationValues,
  health,
  license,
  apiStatus,
  registerSave,
}: {
  organization: OrganizationSettings;
  notificationValues: Record<string, boolean>;
  health: SystemHealth;
  license: LicenseUsage;
  apiStatus: ApiStatusSummary;
  registerSave: RegisterSaveHandler;
}) {
  const [legalEntityName, setLegalEntityName] = useState(
    organization.legalEntityName,
  );
  const [primaryIndustry, setPrimaryIndustry] = useState(
    organization.primaryIndustry,
  );
  const [timeZone, setTimeZone] = useState(organization.timeZone);
  const [supportEmail, setSupportEmail] = useState(organization.supportEmail);
  const [notifications, setNotifications] = useState(notificationValues);

  const valuesRef = useRef({
    legalEntityName,
    primaryIndustry,
    timeZone,
    supportEmail,
    notifications,
  });
  useEffect(() => {
    valuesRef.current = {
      legalEntityName,
      primaryIndustry,
      timeZone,
      supportEmail,
      notifications,
    };
  });

  useEffect(() => {
    registerSave(async () => {
      const values = valuesRef.current;
      const supabase = createClient();

      const organizationError = await saveAppSetting(supabase, "organization", {
        legalEntityName: values.legalEntityName.trim(),
        primaryIndustry: values.primaryIndustry,
        timeZone: values.timeZone,
        supportEmail: values.supportEmail.trim(),
      });
      if (organizationError) return organizationError;

      return saveAppSetting(supabase, "notifications", values.notifications);
    });

    return () => registerSave(null);
  }, [registerSave]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] xl:items-start">
      <div className="flex flex-col gap-6">
        <SettingsCard icon={BuildingIcon} title="Organization Identity">
          <div className="flex flex-col gap-5">
            <SettingsField label="Legal Entity Name">
              <input
                type="text"
                value={legalEntityName}
                onChange={(event) => setLegalEntityName(event.target.value)}
                className={settingsInputClassName}
              />
            </SettingsField>
            <div className="grid gap-5 sm:grid-cols-2">
              <SettingsSelectField
                label="Primary Industry"
                value={primaryIndustry}
                onChange={setPrimaryIndustry}
                options={industryOptions}
                ariaLabel="Primary industry"
              />
              <SettingsSelectField
                label="Time Zone"
                value={timeZone}
                onChange={setTimeZone}
                options={timeZoneOptions}
                ariaLabel="Time zone"
              />
            </div>
            <SettingsField label="Support Contact Email">
              <input
                type="email"
                value={supportEmail}
                onChange={(event) => setSupportEmail(event.target.value)}
                className={settingsInputClassName}
              />
            </SettingsField>
          </div>
        </SettingsCard>

        <SettingsCard icon={BellIcon} title="System-Wide Notifications">
          <SettingsToggleList
            items={systemNotificationToggles}
            values={notifications}
            onChange={(id, value) =>
              setNotifications((current) => ({ ...current, [id]: value }))
            }
          />
        </SettingsCard>
      </div>

      <SettingsSidebar>
        <SystemHealthCard
          statValue={`${health.latencyMs} ms`}
          statLabel="Database response"
          detail={health.detail}
        />
        <LicenseUsageCard
          learners={{
            used: license.learnerCount,
            total: Math.max(license.learnerCap, license.learnerCount),
          }}
          storage={{
            usedLabel: formatBytes(license.storageUsedBytes),
            totalLabel: formatBytes(license.storageCapBytes),
            percent: Math.min(
              Math.round(
                (license.storageUsedBytes /
                  Math.max(license.storageCapBytes, 1)) *
                  100,
              ),
              100,
            ),
          }}
        />
        <ApiStatusSidebarCard
          status={apiStatus.status}
          description={apiStatus.description}
        />
      </SettingsSidebar>
    </div>
  );
}

export function RoleManagementSection({
  members: initialMembers,
  currentUserId,
  isSuperAdmin,
}: {
  members: RoleMember[];
  currentUserId: string | null;
  isSuperAdmin: boolean;
}) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [managingRole, setManagingRole] = useState<UserRole | null>(null);
  const [pendingMemberId, setPendingMemberId] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  async function handleRoleChange(memberId: string, newRole: UserRole) {
    if (pendingMemberId) return;
    setRoleError(null);
    setPendingMemberId(memberId);

    const supabase = createClient();
    const { error } = await supabase.rpc("admin_set_user_role", {
      target_id: memberId,
      new_role: newRole,
    });

    if (error) {
      setRoleError(error.message);
    } else {
      setMembers((prev) =>
        prev.map((member) =>
          member.id === memberId ? { ...member, role: newRole } : member,
        ),
      );
      router.refresh();
    }
    setPendingMemberId(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-on-surface-variant">
        {isSuperAdmin
          ? "The platform's built-in roles. Manage who holds each role below."
          : "The platform's built-in roles. Only super admins can change role assignments."}
      </p>

      <div className="grid gap-4 lg:grid-cols-3">
        {platformRoles.map((role) => {
          const memberCount = members.filter(
            (member) => member.role === role.role,
          ).length;

          return (
            <AdminCard
              key={role.role}
              className="flex h-full flex-col gap-4 p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container/40 text-secondary">
                    <UsersGroupIcon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-on-surface">{role.name}</h3>
                    <p className="text-xs text-on-surface-variant">
                      {memberCount} member{memberCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                {role.isSystem && (
                  <span className="shrink-0 rounded-full bg-surface-container px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
                    System
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                {role.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {role.permissions.map((permission) => (
                  <span
                    key={permission}
                    className="rounded-full bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface-variant"
                  >
                    {permission}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setRoleError(null);
                    setManagingRole(role.role);
                  }}
                >
                  Manage Members
                </Button>
              </div>
            </AdminCard>
          );
        })}
      </div>

      {managingRole && (
        <RoleMembersModal
          role={managingRole}
          members={members.filter((member) => member.role === managingRole)}
          currentUserId={currentUserId}
          isSuperAdmin={isSuperAdmin}
          pendingMemberId={pendingMemberId}
          error={roleError}
          onRoleChange={handleRoleChange}
          onClose={() => setManagingRole(null)}
        />
      )}
    </div>
  );
}

const roleSelectOptions = platformRoles.map((role) => ({
  value: role.role,
  label: role.name,
}));

function RoleMembersModal({
  role,
  members,
  currentUserId,
  isSuperAdmin,
  pendingMemberId,
  error,
  onRoleChange,
  onClose,
}: {
  role: UserRole;
  members: RoleMember[];
  currentUserId: string | null;
  isSuperAdmin: boolean;
  pendingMemberId: string | null;
  error: string | null;
  onRoleChange: (memberId: string, newRole: UserRole) => void;
  onClose: () => void;
}) {
  const roleName =
    platformRoles.find((candidate) => candidate.role === role)?.name ?? role;

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-members-title"
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="flex items-start justify-between gap-4 border-b border-card-border p-5 sm:px-6">
          <div className="flex flex-col gap-1">
            <h2
              id="role-members-title"
              className="text-lg font-bold text-on-surface sm:text-xl"
            >
              {roleName} Members
            </h2>
            <p className="text-sm text-on-surface-variant">
              {isSuperAdmin
                ? "Change a member's role to move them between access levels."
                : "Only super admins can change role assignments."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low hover:text-on-surface-variant"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {members.length === 0 ? (
            <p className="text-sm text-on-surface-variant">
              No members hold this role yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {members.map((member) => {
                const isSelf = member.id === currentUserId;

                return (
                  <li
                    key={member.id}
                    className="flex flex-col gap-3 rounded-xl border border-card-border bg-surface-container-low/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-on-surface">
                        {member.name}
                        {isSelf && (
                          <span className="ml-2 text-xs font-semibold text-secondary">
                            (You)
                          </span>
                        )}
                      </p>
                      <p className="truncate text-xs text-on-surface-variant">
                        {member.email}
                      </p>
                    </div>
                    <div className="w-full shrink-0 sm:w-40">
                      {isSuperAdmin && !isSelf ? (
                        <DropdownSelect
                          value={member.role}
                          onChange={(next) =>
                            onRoleChange(member.id, next as UserRole)
                          }
                          options={roleSelectOptions}
                          ariaLabel={`Role for ${member.name}`}
                          size="compact"
                        />
                      ) : (
                        <p className="text-right text-xs font-semibold tracking-wider text-on-surface-variant uppercase sm:text-center">
                          {
                            platformRoles.find(
                              (candidate) => candidate.role === member.role,
                            )?.name
                          }
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {pendingMemberId && (
            <p className="mt-3 text-sm text-on-surface-variant" role="status">
              Updating role…
            </p>
          )}
          {error && (
            <p className="mt-3 text-sm text-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end border-t border-card-border p-4 sm:px-6">
          <Button variant="outline" onClick={onClose} className="min-h-11">
            Close
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function describeUserAgent(userAgent: string) {
  const browser = userAgent.includes("Edg/")
    ? "Edge"
    : userAgent.includes("Chrome/")
      ? "Chrome"
      : userAgent.includes("Firefox/")
        ? "Firefox"
        : userAgent.includes("Safari/")
          ? "Safari"
          : "Browser";

  const os = userAgent.includes("Windows")
    ? "Windows"
    : userAgent.includes("iPhone")
      ? "iPhone"
      : userAgent.includes("Android")
        ? "Android"
        : userAgent.includes("Mac")
          ? "macOS"
          : userAgent.includes("Linux")
            ? "Linux"
            : "this device";

  return `${browser} on ${os}`;
}

const subscribeNoop = () => () => {};

export function SecuritySection({
  policyValues,
  registerSave,
}: {
  policyValues: Record<string, boolean>;
  registerSave: RegisterSaveHandler;
}) {
  const { user } = useAuth();
  const [policies, setPolicies] = useState(policyValues);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isSigningOutOthers, setIsSigningOutOthers] = useState(false);
  const [sessionsMessage, setSessionsMessage] = useState<string | null>(null);

  const deviceLabel = useSyncExternalStore(
    subscribeNoop,
    () => describeUserAgent(navigator.userAgent),
    () => "This browser",
  );

  const policiesRef = useRef(policies);
  useEffect(() => {
    policiesRef.current = policies;
  });

  useEffect(() => {
    registerSave(async () => {
      const supabase = createClient();
      return saveAppSetting(
        supabase,
        "security_policies",
        policiesRef.current,
      );
    });

    return () => registerSave(null);
  }, [registerSave]);

  async function handlePasswordUpdate() {
    if (isUpdatingPassword) return;
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!user?.email) {
      setPasswordError("You must be signed in.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setIsUpdatingPassword(true);
    const supabase = createClient();

    // Verify the current password before allowing the change.
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (verifyError) {
      setPasswordError("Current password is incorrect.");
      setIsUpdatingPassword(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      setPasswordError(error.message);
    } else {
      setPasswordSuccess("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
    setIsUpdatingPassword(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <SettingsCard icon={ShieldIcon} title="Password & Authentication">
        <div className="grid gap-5 lg:grid-cols-2">
          <PasswordField
            label="Current Password"
            placeholder="Enter current password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
          <div className="hidden lg:block" aria-hidden />
          <PasswordField
            label="New Password"
            placeholder="Enter new password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <PasswordField
            label="Confirm New Password"
            placeholder="Confirm new password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </div>
        {passwordError && (
          <p className="text-sm text-error" role="alert">
            {passwordError}
          </p>
        )}
        {passwordSuccess && (
          <p className="text-sm text-secondary" role="status">
            {passwordSuccess}
          </p>
        )}
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => void handlePasswordUpdate()}
          disabled={isUpdatingPassword || !currentPassword || !newPassword}
        >
          {isUpdatingPassword ? "Updating…" : "Update Password"}
        </Button>
      </SettingsCard>

      <SettingsCard icon={ShieldIcon} title="Security Policies">
        <SettingsToggleList
          items={securityPolicyToggles}
          values={policies}
          onChange={(id, value) =>
            setPolicies((current) => ({ ...current, [id]: value }))
          }
        />
      </SettingsCard>

      <SettingsCard title="Active Sessions">
        <ul className="flex flex-col gap-3">
          <li className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface-container-low/40 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-surface-container text-secondary">
                {deviceLabel.includes("iPhone") ||
                deviceLabel.includes("Android") ? (
                  <SmartphoneIcon className="size-4" />
                ) : (
                  <MonitorIcon className="size-4" />
                )}
              </span>
              <div>
                <p className="text-sm font-medium text-on-surface">
                  {deviceLabel}
                  <span className="ml-2 text-xs font-semibold text-secondary">
                    (This device)
                  </span>
                </p>
                <p className="text-xs text-on-surface-variant">
                  Current session · Active now
                </p>
              </div>
            </div>
          </li>
        </ul>
        {sessionsMessage && (
          <p className="text-sm text-on-surface-variant" role="status">
            {sessionsMessage}
          </p>
        )}
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => {
            if (isSigningOutOthers) return;
            setIsSigningOutOthers(true);
            setSessionsMessage(null);
            void (async () => {
              const supabase = createClient();
              const { error } = await supabase.auth.signOut({
                scope: "others",
              });
              setSessionsMessage(
                error
                  ? error.message
                  : "All other sessions have been signed out.",
              );
              setIsSigningOutOthers(false);
            })();
          }}
          disabled={isSigningOutOthers}
        >
          {isSigningOutOthers ? "Signing out…" : "Sign Out Other Sessions"}
        </Button>
      </SettingsCard>
    </div>
  );
}

export function ApiIntegrationsSection({
  integrations,
  supabaseKeyMasked,
  health,
  apiStatus,
}: {
  integrations: IntegrationStatus[];
  supabaseKeyMasked: string;
  health: SystemHealth;
  apiStatus: ApiStatusSummary;
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] xl:items-start">
      <div className="flex flex-col gap-6">
        <p className="text-sm text-on-surface-variant">
          Live status of the services this platform is wired to, and the
          credentials it uses.
        </p>

        <SettingsCard icon={CodeBracketIcon} title="Connected Integrations">
          <ul className="flex flex-col gap-3">
            {integrations.map((integration) => (
              <li
                key={integration.id}
                className="flex flex-col gap-1 rounded-xl border border-card-border bg-surface-container-low/40 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-on-surface">
                    {integration.name}
                  </p>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                      integration.status === "active"
                        ? "bg-secondary-container text-on-secondary-container"
                        : "bg-error-container text-on-error-container",
                    )}
                  >
                    {integration.status}
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant">
                  {integration.description}
                </p>
                <p className="text-xs text-outline">{integration.detail}</p>
              </li>
            ))}
          </ul>
        </SettingsCard>

        <SettingsCard icon={CodeBracketIcon} title="API Credentials">
          <div className="rounded-xl border border-card-border px-4 py-3">
            <p className="font-medium text-on-surface">
              Supabase publishable (anon) key
            </p>
            <p className="mt-0.5 font-mono text-sm break-all text-on-surface-variant">
              {supabaseKeyMasked}
            </p>
            <p className="mt-1 text-xs text-outline">
              Safe for browsers — access is enforced by row-level security.
              Rotate keys from the Supabase dashboard (Settings → API).
            </p>
          </div>
        </SettingsCard>
      </div>

      <SettingsSidebar>
        <ApiStatusSidebarCard
          status={apiStatus.status}
          description={apiStatus.description}
        />
        <SystemHealthCard
          statValue={`${health.latencyMs} ms`}
          statLabel="Database response"
          detail={health.detail}
        />
      </SettingsSidebar>
    </div>
  );
}
