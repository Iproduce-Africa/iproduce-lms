"use client";

import type { ReactNode } from "react";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { cn } from "@/lib/cn";

export function SettingsSection({
  title,
  description,
  children,
  className,
  variant = "desktop",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  variant?: "desktop" | "mobile";
}) {
  const isMobile = variant === "mobile";

  return (
    <LearnerCard className={cn(isMobile ? "p-4" : "p-6", className)}>
      <div className={cn("mb-5", isMobile ? "mb-4" : "mb-5")}>
        <h2 className="text-lg font-semibold text-primary">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-on-surface-variant">{description}</p>
        )}
      </div>
      {children}
    </LearnerCard>
  );
}

export function SettingsToggle({
  enabled,
  onChange,
  label,
  description,
  isLast = false,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  isLast?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 py-4",
        !isLast && "border-b border-card-border",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-on-surface">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={cn(
          "relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors",
          enabled ? "bg-secondary" : "bg-outline-variant",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-6 rounded-full bg-surface-container-lowest shadow-card transition-transform",
            enabled ? "left-[22px]" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}

export function SettingsSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-2 border-b border-card-border py-4 last:border-b-0">
      <span className="text-sm font-medium text-on-surface">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg bg-input-fill px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-secondary"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export const inputClassName =
  "w-full rounded-lg bg-input-fill px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-secondary";

export function sectionGap(variant: "desktop" | "mobile") {
  return variant === "mobile" ? "flex flex-col gap-4" : "flex flex-col gap-6";
}

export function cardPadding(variant: "desktop" | "mobile") {
  return variant === "mobile" ? "p-4" : "p-6";
}

interface PaymentMethodCardProps {
  brand: string;
  last4: string;
  expiry: string;
  holderName: string;
  className?: string;
}

function CardChip() {
  return (
    <div
      className="relative h-9 w-12 overflow-hidden rounded-md border border-tertiary-fixed/50 bg-gradient-to-br from-tertiary-fixed-dim via-tertiary-fixed to-tertiary-container shadow-sm"
      aria-hidden
    >
      <div className="absolute inset-x-1.5 top-1/2 h-px -translate-y-1/2 bg-on-tertiary-fixed/25" />
      <div className="absolute inset-y-1.5 left-1/2 w-px -translate-x-1/2 bg-on-tertiary-fixed/25" />
      <div className="absolute inset-2 rounded-sm border border-on-tertiary-fixed/15" />
    </div>
  );
}

export function PaymentMethodCard({
  brand,
  last4,
  expiry,
  holderName,
  className,
}: PaymentMethodCardProps) {
  return (
    <div
      className={cn(
        "relative aspect-[1.586/1] w-full max-w-[340px] overflow-hidden rounded-2xl p-5 shadow-card",
        "bg-gradient-to-br from-primary via-[#1f5a1c] to-secondary",
        "text-on-primary",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-secondary-container/20 blur-2xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-12 -left-8 size-36 rounded-full bg-tertiary-container/25 blur-2xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, #fff 0 1px, transparent 1px 12px)",
        }}
        aria-hidden
      />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <CardChip />
          <span className="text-right text-lg font-bold italic tracking-wider text-on-primary/95">
            {brand}
          </span>
        </div>

        <p className="font-mono text-lg tracking-[0.2em] text-on-primary sm:text-xl">
          •••• •••• •••• {last4}
        </p>

        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-medium tracking-wide text-on-primary/70 uppercase">
              Card Holder
            </p>
            <p className="truncate text-sm font-semibold tracking-wide">{holderName}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-medium tracking-wide text-on-primary/70 uppercase">
              Expires
            </p>
            <p className="text-sm font-semibold tracking-wide">{expiry}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
