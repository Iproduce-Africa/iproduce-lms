import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import {
  CertificatesIcon,
  CheckIcon,
  CircleCheckIcon,
  DocumentIcon,
  HeartIcon,
  MapPinIcon,
  MessageIcon,
  SparkleIcon,
  StopwatchIcon,
  StreakIcon,
  TrendUpIcon,
  TrophyIcon,
} from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { ShareButton } from "@/components/ui/ShareButton";
import type {
  ProfileActivityItem,
  ProfileBadge,
  ProfileCompetency,
  ProfileMilestone,
  ProfileUser,
} from "@/lib/learner/profile-data";
import { cn } from "@/lib/cn";

const badgeIconMap = {
  trophy: TrophyIcon,
  medal: CertificatesIcon,
  stopwatch: StopwatchIcon,
  heart: HeartIcon,
  streak: StreakIcon,
  check: CircleCheckIcon,
  sparkle: SparkleIcon,
} as const;

const activityIconMap = {
  check: CheckIcon,
  medal: CertificatesIcon,
  message: MessageIcon,
  document: DocumentIcon,
} as const;

interface ProfileHeaderProps {
  user: ProfileUser;
  variant?: "desktop" | "mobile";
}

export function ProfileHeader({ user, variant = "desktop" }: ProfileHeaderProps) {
  const isMobile = variant === "mobile";

  return (
    <LearnerCard className="overflow-hidden">
      <div className={cn("bg-primary", isMobile ? "h-20" : "h-28 sm:h-32")} />
      <div
        className={cn(
          "flex flex-col",
          isMobile
            ? "gap-4 px-4 pb-4"
            : "gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pb-6",
        )}
      >
        <div
          className={cn(
            "flex flex-col",
            isMobile ? "gap-3" : "gap-4 sm:flex-row sm:items-end",
          )}
        >
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- avatar host is dynamic
            <img
              src={user.avatarUrl}
              alt=""
              className={cn(
                "shrink-0 rounded-xl border-4 border-surface-container-lowest object-cover",
                isMobile
                  ? "-mt-8 size-16"
                  : "-mt-10 size-20 sm:-mt-12 sm:size-24",
              )}
            />
          ) : (
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-xl border-4 border-surface-container-lowest bg-primary-container font-bold text-on-primary-container",
                isMobile
                  ? "-mt-8 size-16 text-lg"
                  : "-mt-10 size-20 text-xl sm:-mt-12 sm:size-24 sm:text-2xl",
              )}
            >
              {user.avatarInitials}
            </div>
          )}
          <div className="flex flex-col gap-1.5 pb-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className={cn(
                  "font-bold text-on-surface",
                  isMobile ? "text-lg" : "text-xl sm:text-2xl",
                )}
              >
                {user.name}
              </h1>
              <span className="rounded-md bg-tertiary-fixed px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-on-tertiary-fixed uppercase">
                {user.role}
              </span>
              {user.verifiedCreator && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-2 py-0.5 text-[10px] font-bold tracking-wide text-on-secondary-container uppercase">
                  <CircleCheckIcon className="size-3.5" />
                  Verified creator
                </span>
              )}
            </div>
            <p
              className={cn(
                "flex items-start gap-1.5 text-on-surface-variant",
                isMobile ? "text-xs leading-relaxed" : "text-sm",
              )}
            >
              <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
              <span>
                {user.location}
                {isMobile ? (
                  <>
                    <br />
                    Member since {user.memberSince}
                  </>
                ) : (
                  <> • Member since {user.memberSince}</>
                )}
              </span>
            </p>
          </div>
        </div>
        <div
          className={cn(
            "flex gap-2",
            isMobile ? "grid grid-cols-2" : "shrink-0",
          )}
        >
          <Link
            href="/learner/settings"
            className={cn(
              "inline-flex min-h-10 items-center justify-center rounded-lg border border-primary px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/4",
              isMobile && "w-full",
            )}
          >
            Edit Profile
          </Link>
          <ShareButton
            title={`${user.name} on iProduce`}
            text={`Check out ${user.name}'s learning journey on iProduce.`}
            variant="primary"
            fullWidth={isMobile}
            className={cn(
              "gap-2 text-sm",
              isMobile ? "min-h-10" : "min-h-10 px-4",
            )}
          />
        </div>
      </div>
    </LearnerCard>
  );
}

interface StatCardProps {
  icon: ComponentType<{ className?: string }>;
  iconClassName: string;
  label: string;
  value: string;
  trailing?: ReactNode;
  compact?: boolean;
}

export function StatCard({
  icon: Icon,
  iconClassName,
  label,
  value,
  trailing,
  compact = false,
}: StatCardProps) {
  if (compact) {
    return (
      <LearnerCard className="flex min-w-0 flex-col items-center gap-2 p-3 text-center">
        <div
          className={cn(
            "flex size-8 items-center justify-center rounded-full",
            iconClassName,
          )}
        >
          <Icon className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-on-surface">{value}</p>
          <p className="truncate text-[10px] leading-tight text-on-surface-variant">
            {label}
          </p>
          {trailing}
        </div>
      </LearnerCard>
    );
  }

  return (
    <LearnerCard className="flex flex-col gap-3 p-5">
      <div
        className={cn(
          "flex size-10 items-center justify-center rounded-full",
          iconClassName,
        )}
      >
        <Icon className="size-5" />
      </div>
      <div>
        <p className="text-sm text-on-surface-variant">{label}</p>
        <p className="text-2xl font-bold text-on-surface">{value}</p>
        {trailing}
      </div>
    </LearnerCard>
  );
}

interface BadgesSectionProps {
  badges: ProfileBadge[];
  variant?: "desktop" | "mobile";
}

export function BadgesSection({ badges, variant = "desktop" }: BadgesSectionProps) {
  const isMobile = variant === "mobile";

  return (
    <LearnerCard className={cn(isMobile ? "p-4" : "p-5 sm:p-6")}>
      <div className={cn("flex items-center justify-between", isMobile ? "mb-4" : "mb-5")}>
        <h2
          className={cn(
            "font-semibold text-primary",
            isMobile ? "text-base" : "text-lg",
          )}
        >
          Badges & Achievements
        </h2>
        <Link
          href="/learner/certificates"
          className="text-sm font-medium text-on-surface-variant hover:text-primary"
        >
          View All
        </Link>
      </div>
      <div
        className={cn(
          "grid gap-4",
          isMobile ? "grid-cols-2 gap-3" : "grid-cols-2 sm:grid-cols-4",
        )}
      >
        {/* Earned badges plus the four goals the learner is closest to. */}
        {[
          ...badges.filter((badge) => badge.earned),
          ...badges.filter((badge) => !badge.earned).slice(0, 4),
        ].map((badge) => {
          const Icon = badgeIconMap[badge.icon];
          return (
            <div
              key={badge.id}
              title={badge.earned ? undefined : badge.sublabel}
              className="flex flex-col items-center gap-2 text-center"
            >
              <div
                className={cn(
                  "flex items-center justify-center rounded-full",
                  badge.earned
                    ? badge.color
                    : "bg-surface-container text-outline",
                  isMobile ? "size-12" : "size-14",
                )}
              >
                <Icon className={isMobile ? "size-5" : "size-6"} />
              </div>
              <div className="w-full">
                <p
                  className={cn(
                    "font-semibold",
                    badge.earned ? "text-on-surface" : "text-on-surface-variant",
                    isMobile ? "text-xs" : "text-sm",
                  )}
                >
                  {badge.label}
                </p>
                <p className="text-[10px] font-medium tracking-wide text-on-surface-variant uppercase">
                  {badge.sublabel}
                </p>
                {!badge.earned && (
                  <div className="mx-auto mt-1.5 h-1 w-14 overflow-hidden rounded-full bg-surface-container">
                    <div
                      className="h-full rounded-full bg-secondary"
                      style={{ width: `${badge.progress}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </LearnerCard>
  );
}

interface CompetenciesCardProps {
  competencies: ProfileCompetency[];
  variant?: "desktop" | "mobile";
}

export function CompetenciesCard({
  competencies,
  variant = "desktop",
}: CompetenciesCardProps) {
  const isMobile = variant === "mobile";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-primary shadow-card",
        isMobile ? "p-4" : "p-5 sm:p-6",
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-10">
        <TrendUpIcon className="absolute -right-4 -bottom-4 size-32" />
        <SparkleIcon className="absolute top-4 right-4 size-8" />
      </div>
      <h2
        className={cn(
          "relative font-semibold text-on-primary",
          isMobile ? "mb-4 text-base" : "mb-5 text-lg",
        )}
      >
        Core Competencies
      </h2>
      <div className="relative flex flex-col gap-4">
        {competencies.length === 0 && (
          <p className="text-sm text-on-primary/90">
            Enroll in a course to start tracking competencies.
          </p>
        )}
        {competencies.map((item) => (
          <div key={item.label} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm text-on-primary">
              <span>{item.label}</span>
              <span className="font-semibold">{item.value}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-primary-container">
              <div
                className="h-full rounded-full bg-secondary-container"
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MilestoneCardProps {
  milestone: ProfileMilestone | null;
  variant?: "desktop" | "mobile";
}

export function MilestoneCard({
  milestone,
  variant = "desktop",
}: MilestoneCardProps) {
  const isMobile = variant === "mobile";

  return (
    <LearnerCard
      className={cn(
        "flex flex-col justify-between gap-4 bg-surface-container-low",
        isMobile ? "p-4" : "p-5 sm:p-6",
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <SparkleIcon className="size-4 text-tertiary-container" />
          <h2
            className={cn(
              "font-semibold text-primary",
              isMobile ? "text-base" : "text-lg",
            )}
          >
            {milestone?.title ?? "Next Milestone"}
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-on-surface-variant">
          {milestone?.description ??
            "Enroll in a course to set your next milestone."}
        </p>
      </div>
      <Link
        href={milestone?.href ?? "/learner/courses"}
        className={cn(
          "inline-flex min-h-10 items-center justify-center rounded-lg border border-primary px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/4",
          isMobile && "w-full",
        )}
      >
        {milestone?.buttonLabel ?? "Browse Courses"}
      </Link>
    </LearnerCard>
  );
}

interface RecentActivityProps {
  activity: ProfileActivityItem[];
  variant?: "desktop" | "mobile";
}

export function RecentActivity({
  activity,
  variant = "desktop",
}: RecentActivityProps) {
  const isMobile = variant === "mobile";

  return (
    <LearnerCard className={cn(isMobile ? "p-4" : "p-5 sm:p-6 lg:self-stretch")}>
      <h2
        className={cn(
          "font-semibold text-primary",
          isMobile ? "mb-4 text-base" : "mb-5 text-lg",
        )}
      >
        Recent Activity
      </h2>
      {activity.length === 0 && (
        <p className="text-sm text-on-surface-variant">
          Your learning activity will appear here once you get started.
        </p>
      )}
      <div className="flex flex-col">
        {activity.map((item, index) => {
          const Icon = activityIconMap[item.icon];
          const isLast = index === activity.length - 1;

          return (
            <div key={item.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    item.iconColor,
                  )}
                >
                  <Icon className="size-4" />
                </div>
                {!isLast && (
                  <div className="my-1 w-px flex-1 bg-outline-variant" />
                )}
              </div>
              <div className={cn("min-w-0 pb-5", isLast && "pb-0")}>
                {isMobile && (
                  <p className="text-[10px] font-semibold tracking-wide text-secondary uppercase">
                    {item.detail}
                  </p>
                )}
                <p className="text-sm font-semibold text-on-surface">
                  {item.title}
                </p>
                <p className="text-xs text-on-surface-variant">{item.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </LearnerCard>
  );
}
