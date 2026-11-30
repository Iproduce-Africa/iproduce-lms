"use client";

import type { ComponentType, ReactNode } from "react";
import { AdminCard } from "@/components/admin/AdminCard";
import { CourseBuilderToggle } from "@/components/admin/course-builder/CourseBuilderToggle";
import { Button } from "@/components/ui/Button";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import type { AdminSettingsTabId } from "@/lib/admin/settings-data";
import { adminSettingsTabs } from "@/lib/admin/settings-data";
import { cn } from "@/lib/cn";

export const settingsInputClassName =
  "h-11 w-full rounded-xl bg-input-fill px-4 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:bg-surface-container-lowest focus:outline-none";

export const settingsTextareaClassName =
  "min-h-[7.5rem] w-full resize-y rounded-xl bg-input-fill px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:bg-surface-container-lowest focus:outline-none";

export function SettingsPageHeader() {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
        Admin Settings
      </h1>
      <p className="max-w-3xl text-sm leading-relaxed text-on-surface-variant md:text-base">
        Configure platform-wide preferences, security protocols, and system
        integrations.
      </p>
    </header>
  );
}

export function SettingsTabs({
  activeTab,
  onTabChange,
}: {
  activeTab: AdminSettingsTabId;
  onTabChange: (tab: AdminSettingsTabId) => void;
}) {
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex min-w-max gap-1 border-b border-card-border sm:gap-0"
      >
        {adminSettingsTabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition-colors sm:px-4",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-on-surface-variant hover:text-on-surface",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SettingsCard({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon?: ComponentType<{ className?: string }>;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <AdminCard className={cn("flex flex-col gap-5 p-4 sm:p-6", className)}>
      <div className="flex items-center gap-2">
        {Icon && (
          <span className="flex size-8 items-center justify-center rounded-lg bg-secondary-container/40 text-secondary">
            <Icon className="size-4" />
          </span>
        )}
        <h2 className="text-base font-semibold text-primary sm:text-lg">{title}</h2>
      </div>
      {children}
    </AdminCard>
  );
}

export function SettingsField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-medium text-on-surface-variant">{label}</span>
      {children}
    </label>
  );
}

export function SettingsSelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  ariaLabel,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  ariaLabel: string;
}) {
  return (
    <SettingsField label={label}>
      <DropdownSelect
        value={value}
        onChange={onChange}
        options={options}
        ariaLabel={ariaLabel}
        size="compact"
      />
    </SettingsField>
  );
}

export function SettingsToggleList({
  items,
  values,
  onChange,
}: {
  items: readonly {
    id: string;
    label: string;
    description: string;
  }[];
  values: Record<string, boolean>;
  onChange: (id: string, value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <CourseBuilderToggle
          key={item.id}
          enabled={values[item.id] ?? false}
          onChange={(value) => onChange(item.id, value)}
          label={item.label}
          description={item.description}
        />
      ))}
    </div>
  );
}

export function SettingsFooterBar({
  lastSaved,
  onDiscard,
  onSave,
}: {
  lastSaved: string;
  onDiscard: () => void;
  onSave: () => void;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-2 flex flex-col gap-3 border-t border-card-border bg-surface-container-low/95 px-4 py-4 backdrop-blur-sm sm:-mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:mx-0 lg:rounded-2xl lg:border lg:px-6">
      <p className="text-sm text-on-surface-variant">Last saved: {lastSaved}</p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          variant="outline"
          className="w-full border-0 bg-transparent text-on-surface hover:bg-surface-container sm:w-auto"
          onClick={onDiscard}
        >
          Discard Changes
        </Button>
        <Button className="w-full sm:w-auto" onClick={onSave}>
          Save Changes
        </Button>
      </div>
    </div>
  );
}

export function SystemHealthCard({
  statValue,
  statLabel,
  detail,
}: {
  statValue: string;
  statLabel: string;
  detail: string;
}) {
  return (
    <AdminCard className="relative flex flex-col gap-3 overflow-hidden border-0 bg-gradient-to-br from-primary via-[#1a4f16] to-primary-container p-5 text-on-primary shadow-card">
      <div
        className="pointer-events-none absolute -top-8 -right-8 size-32 rounded-full bg-secondary-container/20 blur-2xl"
        aria-hidden
      />
      <div className="relative flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-on-primary/15">
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <path
              d="M12 3l2.2 4.5L19 8.5l-3.5 3.4.8 4.9L12 14.8 7.7 16.8l.8-4.9L5 8.5l4.8-1L12 3z"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="text-sm font-semibold">System Health</span>
      </div>
      <div className="relative flex flex-col gap-0.5">
        <span className="text-3xl font-bold tracking-tight">{statValue}</span>
        <span className="text-sm text-on-primary/80">{statLabel}</span>
      </div>
      <p className="relative text-xs text-on-primary/70">{detail}</p>
    </AdminCard>
  );
}

export function LicenseUsageCard({
  learners,
  storage,
}: {
  learners: { used: number; total: number };
  storage: { usedLabel: string; totalLabel: string; percent: number };
}) {
  const learnerPercent = Math.min(
    Math.round((learners.used / Math.max(learners.total, 1)) * 100),
    100,
  );

  return (
    <AdminCard className="flex flex-col gap-4 p-4 sm:p-5">
      <p className="text-[11px] font-bold tracking-[0.14em] text-outline uppercase">
        License Usage
      </p>
      <UsageMeter
        label="Learners"
        value={`${learners.used.toLocaleString()} / ${learners.total.toLocaleString()}`}
        percent={learnerPercent}
      />
      <UsageMeter
        label="Cloud Storage"
        value={`${storage.usedLabel} / ${storage.totalLabel}`}
        percent={storage.percent}
      />
    </AdminCard>
  );
}

function UsageMeter({
  label,
  value,
  percent,
}: {
  label: string;
  value: string;
  percent: number;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-on-surface-variant">{label}</span>
        <span className="font-medium text-on-surface">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-container">
        <div
          className="h-full rounded-full bg-secondary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function ApiStatusSidebarCard({
  status,
  description,
}: {
  status: string;
  description: string;
}) {
  return (
    <AdminCard className="flex flex-col gap-3 bg-surface-container p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-surface-container-high text-secondary">
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <path d="M8 9l-2 4 2 2 4-2-2-4z" strokeLinejoin="round" />
            <path d="M16 9l2 4-2 2-4-2 2-4z" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-sm font-semibold text-on-surface">
          API Status: {status}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-on-surface-variant">
        {description}
      </p>
      <button
        type="button"
        className="text-left text-sm font-semibold text-primary hover:text-primary-container"
      >
        View Logs
      </button>
    </AdminCard>
  );
}

export function SettingsSidebar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside className={cn("flex flex-col gap-4 lg:max-w-xs", className)}>
      {children}
    </aside>
  );
}
