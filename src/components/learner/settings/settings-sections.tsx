"use client";

import { useRef, useState } from "react";
import { PencilIcon } from "@/components/icons/admin";
import {
  CheckIcon,
  CreditCardIcon,
  LockIcon,
  MonitorIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  SettingsSection,
  SettingsSelect,
  SettingsToggle,
  cardPadding,
  inputClassName,
  sectionGap,
} from "@/components/learner/settings/settings-ui";
import {
  updateLearnerPreferencesAction,
  updateLearnerProfileAction,
} from "@/app/learner/actions";
import { useAuth } from "@/lib/auth/auth-context";
import { createClient } from "@/lib/supabase/client";
import {
  notificationGroups,
  preferenceOptions,
  type LearnerInvoice,
  type LearnerSettingsPersonal,
} from "@/lib/learner/settings-data";
import { uploadImageToCloudinary } from "@/lib/uploads/cloudinary";
import { cn } from "@/lib/cn";

interface SectionVariant {
  variant: "desktop" | "mobile";
}

type SaveState = "idle" | "saving" | "saved" | "error";

function SaveStatus({ state, error }: { state: SaveState; error?: string }) {
  if (state === "saved") {
    return <p className="text-sm font-medium text-secondary">Saved.</p>;
  }
  if (state === "error") {
    return (
      <p className="text-sm font-medium text-error">
        {error ?? "Couldn't save. Try again."}
      </p>
    );
  }
  return null;
}

export function PersonalInfoSection({
  variant,
  personal,
}: SectionVariant & { personal: LearnerSettingsPersonal }) {
  const isMobile = variant === "mobile";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(personal.fullName);
  const [bio, setBio] = useState(personal.bio);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    personal.avatarUrl,
  );
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | undefined>();

  async function persistAvatarUrl(url: string | null) {
    if (!user) return false;
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: url })
      .eq("id", user.id);

    if (updateError) {
      setAvatarError(updateError.message);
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
        setAvatarPreview(user?.avatarUrl ?? personal.avatarUrl);
      } else if (await persistAvatarUrl(result.url)) {
        setAvatarPreview(result.url);
      } else {
        setAvatarPreview(user?.avatarUrl ?? personal.avatarUrl);
      }

      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    })();
  }

  function handleAvatarRemove() {
    if (isUploadingAvatar) return;
    setAvatarError(null);
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    void persistAvatarUrl(null);
  }

  const handleSave = async () => {
    setSaveState("saving");
    const result = await updateLearnerProfileAction({ fullName, bio });
    if (result.ok) {
      setSaveState("saved");
      void refreshUser();
    } else {
      setError(result.error);
      setSaveState("error");
    }
  };

  const handleCancel = () => {
    setFullName(personal.fullName);
    setBio(personal.bio);
    setSaveState("idle");
  };

  return (
    <div className={sectionGap(variant)}>
      <LearnerCard className={cardPadding(variant)}>
        <div
          className={cn(
            "mb-6 flex items-start justify-between gap-3",
            isMobile && "flex-col",
          )}
        >
          <h2 className="text-lg font-semibold text-primary">Personal Information</h2>
        </div>

        <div
          className={cn(
            "mb-6 flex gap-4 border-b border-card-border pb-6",
            isMobile ? "flex-col" : "items-center",
          )}
        >
          <div className="relative shrink-0">
            <UserAvatar
              avatarUrl={avatarPreview}
              initials={personal.avatarInitials}
              className="size-20 text-xl"
              fallbackClassName="bg-primary-container text-on-primary-container"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-surface-container-lowest bg-secondary text-on-secondary shadow-card disabled:opacity-60"
              aria-label="Edit profile photo"
            >
              <PencilIcon className="size-3.5" />
            </button>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1">
              <p className="font-semibold text-on-surface">{fullName}</p>
              <p className="text-sm text-on-surface-variant">{personal.email}</p>
            </div>
            <p className="text-sm text-on-surface-variant">
              Upload a profile photo. JPG, PNG, or WebP, max 5 MB.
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
            {avatarError ? (
              <p className="text-sm text-error" role="alert">
                {avatarError}
              </p>
            ) : null}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleAvatarUpload}
            />
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className={cn("grid gap-5", isMobile ? "grid-cols-1" : "grid-cols-2")}>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-on-surface-variant">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-on-surface-variant">Email Address</span>
              <input
                type="email"
                value={personal.email}
                disabled
                title="Email changes go through account verification — contact support."
                className={cn(inputClassName, "cursor-not-allowed opacity-70")}
              />
            </label>
          </div>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-on-surface-variant">Bio</span>
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={isMobile ? 4 : 5}
              placeholder="Tell other learners a little about yourself..."
              className={cn(inputClassName, "resize-none leading-relaxed")}
            />
          </label>
        </div>

        <div
          className={cn(
            "mt-6 flex items-center gap-3",
            isMobile ? "flex-col-reverse" : "justify-end",
          )}
        >
          <SaveStatus state={saveState} error={error} />
          <button
            type="button"
            onClick={handleCancel}
            className={cn(
              "min-h-10 px-4 text-sm font-semibold text-on-surface-variant hover:text-on-surface",
              isMobile && "w-full",
            )}
          >
            Cancel
          </button>
          <Button
            disabled={saveState === "saving"}
            onClick={handleSave}
            className={cn("min-h-10 gap-2 text-sm", isMobile && "w-full")}
          >
            <CheckIcon className="size-4" />
            {saveState === "saving" ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </LearnerCard>

    </div>
  );
}

export function SecuritySection({ variant }: SectionVariant) {
  const isMobile = variant === "mobile";
  const { updatePassword } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | undefined>();
  const [isSigningOutOthers, setIsSigningOutOthers] = useState(false);
  const [sessionsMessage, setSessionsMessage] = useState<string | null>(null);

  const handleSignOutOthers = () => {
    if (isSigningOutOthers) return;
    setIsSigningOutOthers(true);
    setSessionsMessage(null);
    void (async () => {
      const supabase = createClient();
      const { error: signOutError } = await supabase.auth.signOut({
        scope: "others",
      });
      setSessionsMessage(
        signOutError
          ? signOutError.message
          : "All other sessions have been signed out.",
      );
      setIsSigningOutOthers(false);
    })();
  };

  const handleChangePassword = async () => {
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      setSaveState("error");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      setSaveState("error");
      return;
    }
    setSaveState("saving");
    const result = await updatePassword(password);
    if (result.ok) {
      setSaveState("saved");
      setPassword("");
      setConfirm("");
      setShowPasswordForm(false);
    } else {
      setError(result.error);
      setSaveState("error");
    }
  };

  return (
    <div className={sectionGap(variant)}>
      <SettingsSection
        variant={variant}
        title="Password"
        description="Keep your account secure with a strong password."
      >
        <div className={cn("flex gap-4 rounded-xl bg-surface-container-low p-4", isMobile ? "flex-col" : "items-center justify-between")}>
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-primary">
              <LockIcon className="size-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-on-surface">Password</p>
              <p className="text-xs text-on-surface-variant">
                Choose a password you don&apos;t use anywhere else.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => setShowPasswordForm((prev) => !prev)}
            className={cn("min-h-10 shrink-0 text-sm", isMobile && "w-full")}
          >
            {showPasswordForm ? "Close" : "Change Password"}
          </Button>
        </div>

        {showPasswordForm && (
          <div className="mt-4 flex flex-col gap-4 rounded-xl border border-card-border p-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-on-surface-variant">New Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                className={inputClassName}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-on-surface-variant">Confirm Password</span>
              <input
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                autoComplete="new-password"
                className={inputClassName}
              />
            </label>
            <div className="flex items-center justify-end gap-3">
              <SaveStatus state={saveState} error={error} />
              <Button
                disabled={saveState === "saving"}
                onClick={handleChangePassword}
                className="min-h-10 text-sm"
              >
                {saveState === "saving" ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </div>
        )}
        {!showPasswordForm && saveState === "saved" && (
          <p className="mt-3 text-sm font-medium text-secondary">
            Password updated.
          </p>
        )}
      </SettingsSection>

      <SettingsSection
        variant={variant}
        title="Active Sessions"
        description="Devices where you're currently signed in."
      >
        <div className="flex items-center gap-3 py-2">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
            <MonitorIcon className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-on-surface">This device</p>
              <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[10px] font-bold text-on-secondary-container uppercase">
                Current
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">Active now</p>
          </div>
        </div>
        {sessionsMessage && (
          <p className="mt-2 text-sm text-on-surface-variant" role="status">
            {sessionsMessage}
          </p>
        )}
        <Button
          variant="outline"
          onClick={handleSignOutOthers}
          disabled={isSigningOutOthers}
          className={cn("mt-3 min-h-10 text-sm", isMobile && "w-full")}
        >
          {isSigningOutOthers ? "Signing out…" : "Sign Out Other Sessions"}
        </Button>
      </SettingsSection>
    </div>
  );
}

export function NotificationsSection({
  variant,
  preferences,
}: SectionVariant & { preferences: Record<string, boolean | string> }) {
  const [toggles, setToggles] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    notificationGroups.forEach((group) => {
      group.items.forEach((item) => {
        const stored = preferences[item.id];
        initial[item.id] = typeof stored === "boolean" ? stored : item.enabled;
      });
    });
    return initial;
  });

  // Optimistic: flip locally, persist in the background, revert on failure.
  const setToggle = (id: string, value: boolean) => {
    setToggles((prev) => ({ ...prev, [id]: value }));
    void updateLearnerPreferencesAction({ [id]: value }).then((result) => {
      if (!result.ok) {
        setToggles((prev) => ({ ...prev, [id]: !value }));
      }
    });
  };

  return (
    <div className={sectionGap(variant)}>
      {notificationGroups.map((group) => (
        <SettingsSection
          key={group.id}
          variant={variant}
          title={group.title}
          description={group.description}
        >
          {group.items.map((item, index) => (
            <SettingsToggle
              key={item.id}
              enabled={toggles[item.id] ?? item.enabled}
              onChange={(value) => setToggle(item.id, value)}
              label={item.label}
              description={item.description}
              isLast={index === group.items.length - 1}
            />
          ))}
        </SettingsSection>
      ))}
    </div>
  );
}

export function BillingSection({
  variant,
  invoices,
}: SectionVariant & { invoices: LearnerInvoice[] }) {
  return (
    <div className={sectionGap(variant)}>
      <SettingsSection variant={variant} title="Payment Method">
        <div className="flex items-center gap-3 rounded-xl bg-surface-container-low p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-primary">
            <CreditCardIcon className="size-5" />
          </div>
          <p className="text-sm text-on-surface-variant">
            No saved payment method — you&apos;ll enter card details at
            checkout.
          </p>
        </div>
      </SettingsSection>

      <SettingsSection variant={variant} title="Billing History">
        {invoices.length === 0 ? (
          <p className="py-2 text-sm text-on-surface-variant">
            No purchases yet. Paid courses you buy will show up here.
          </p>
        ) : (
          <div className="flex flex-col">
            {invoices.map((invoice, index) => (
              <div
                key={invoice.id}
                className={cn(
                  "flex items-center justify-between gap-3 py-4",
                  index !== invoices.length - 1 && "border-b border-card-border",
                )}
              >
                <div>
                  <p className="text-sm font-medium text-on-surface">{invoice.date}</p>
                  <p className="text-xs text-on-surface-variant">{invoice.status}</p>
                </div>
                <span className="text-sm font-semibold text-on-surface">{invoice.amount}</span>
              </div>
            ))}
          </div>
        )}
      </SettingsSection>
    </div>
  );
}

export function PreferencesSection({
  variant,
  preferences,
}: SectionVariant & { preferences: Record<string, boolean | string> }) {
  const isMobile = variant === "mobile";
  const [language, setLanguage] = useState(
    typeof preferences.language === "string" ? preferences.language : "en",
  );
  const [timezone, setTimezone] = useState(
    typeof preferences.timezone === "string"
      ? preferences.timezone
      : "europe-madrid",
  );
  const [toggles, setToggles] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    preferenceOptions.toggles.forEach((item) => {
      const stored = preferences[item.id];
      initial[item.id] = typeof stored === "boolean" ? stored : item.enabled;
    });
    return initial;
  });
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | undefined>();

  const handleSave = async () => {
    setSaveState("saving");
    const result = await updateLearnerPreferencesAction({
      language,
      timezone,
      ...toggles,
    });
    if (result.ok) {
      setSaveState("saved");
    } else {
      setError(result.error);
      setSaveState("error");
    }
  };

  const handleReset = () => {
    setLanguage("en");
    setTimezone("europe-madrid");
    const defaults: Record<string, boolean> = {};
    preferenceOptions.toggles.forEach((item) => {
      defaults[item.id] = item.enabled;
    });
    setToggles(defaults);
    setSaveState("idle");
  };

  return (
    <div className={sectionGap(variant)}>
      <SettingsSection variant={variant} title="Regional Settings">
        <SettingsSelect
          label="Language"
          value={language}
          onChange={setLanguage}
          options={preferenceOptions.language}
        />
        <SettingsSelect
          label="Timezone"
          value={timezone}
          onChange={setTimezone}
          options={preferenceOptions.timezone}
        />
      </SettingsSection>

      <SettingsSection
        variant={variant}
        title="Learning Experience"
        description="Customize how courses and content behave."
      >
        {preferenceOptions.toggles.map((item, index) => (
          <SettingsToggle
            key={item.id}
            enabled={toggles[item.id] ?? item.enabled}
            onChange={(value) => setToggles((prev) => ({ ...prev, [item.id]: value }))}
            label={item.label}
            description={item.description}
            isLast={index === preferenceOptions.toggles.length - 1}
          />
        ))}
      </SettingsSection>

      <div className={cn("flex items-center gap-3", isMobile ? "flex-col-reverse" : "justify-end")}>
        <SaveStatus state={saveState} error={error} />
        <button
          type="button"
          onClick={handleReset}
          className={cn(
            "min-h-10 px-4 text-sm font-semibold text-on-surface-variant hover:text-on-surface",
            isMobile && "w-full",
          )}
        >
          Reset to Defaults
        </button>
        <Button
          disabled={saveState === "saving"}
          onClick={handleSave}
          className={cn("min-h-10 gap-2 text-sm", isMobile && "w-full")}
        >
          <CheckIcon className="size-4" />
          {saveState === "saving" ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </div>
  );
}
