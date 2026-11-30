import Link from "next/link";
import {
  CertificatesIcon,
  CircleCheckIcon,
  DownloadIcon,
  HeartIcon,
  SparkleIcon,
  StopwatchIcon,
  StreakIcon,
  TrophyIcon,
} from "@/components/icons/learner";
import { LearnerCard, ProgressBar } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import { ShareButton } from "@/components/ui/ShareButton";
import type { LearnerCertificatesData } from "@/lib/learner/certificates-data";

const badgeIconMap = {
  trophy: TrophyIcon,
  medal: CertificatesIcon,
  stopwatch: StopwatchIcon,
  heart: HeartIcon,
  streak: StreakIcon,
  check: CircleCheckIcon,
  sparkle: SparkleIcon,
} as const;

export function CertificatesPageContent({
  data,
}: {
  data: LearnerCertificatesData;
}) {
  return (
    <div className="flex flex-col gap-8">
      {data.earned.length === 0 ? (
        <LearnerCard className="flex flex-col items-center gap-4 px-6 py-12 text-center">
          <CertificatesIcon className="size-10 text-outline-variant" />
          <p className="text-lg font-semibold text-on-surface">
            No certificates yet
          </p>
          <p className="max-w-sm text-sm text-on-surface-variant">
            Complete a certificate-eligible course and your credentials will
            appear here.
          </p>
          <Link
            href="/learner/courses"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
          >
            Browse Courses
          </Link>
        </LearnerCard>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.earned.map((certificate) => (
            <LearnerCard key={certificate.id} className="overflow-hidden">
              <div className="relative flex items-center justify-between bg-primary px-5 py-4">
                <CertificatesIcon className="pointer-events-none absolute -right-3 -bottom-3 size-20 text-on-primary opacity-10" />
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-tertiary-fixed text-on-tertiary-fixed">
                    <CertificatesIcon className="size-5" />
                  </div>
                  <span className="rounded-md bg-tertiary-fixed px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-on-tertiary-fixed uppercase">
                    Certified
                  </span>
                </div>
                <span className="text-xs font-medium text-on-primary/80">
                  {certificate.issued}
                </span>
              </div>
              <div className="flex flex-col gap-4 p-5">
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold text-on-surface">
                    {certificate.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Awarded to {data.ownerName} • Credential ID{" "}
                    {certificate.credentialId}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button className="min-h-10 flex-1 gap-2 text-sm">
                    <DownloadIcon className="size-4" />
                    Download
                  </Button>
                  <ShareButton
                    title={`${certificate.title} — iProduce Certificate`}
                    text={`I earned the "${certificate.title}" certificate on iProduce (Credential ID ${certificate.credentialId}).`}
                    variant="secondary"
                    className="min-h-10 flex-1 gap-2 text-sm"
                  />
                </div>
              </div>
            </LearnerCard>
          ))}
        </section>
      )}

      {data.inProgress.length > 0 && (
        <section className="flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-semibold text-primary">
              Certifications In Progress
            </h2>
            <p className="text-sm text-on-surface-variant">
              Keep going — these credentials are within reach.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.inProgress.map((certification) => (
              <Link
                key={certification.id}
                href={`/learner/courses/${certification.id}/learn`}
                className="block"
              >
                <LearnerCard
                  interactive
                  className="flex flex-col gap-3 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-on-surface">
                      {certification.title}
                    </h3>
                    <span className="shrink-0 text-sm font-bold text-tertiary">
                      {certification.progress}%
                    </span>
                  </div>
                  <ProgressBar value={certification.progress} />
                  <p className="text-xs text-on-surface-variant">
                    {certification.remaining}
                  </p>
                </LearnerCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold text-primary">
            Badges & Achievements
          </h2>
          <p className="text-sm text-on-surface-variant">
            {data.badges.filter((badge) => badge.earned).length} earned across
            your learning journey — locked badges show what to aim for next.
          </p>
        </div>
        <LearnerCard className="p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {data.badges.map((badge) => {
              const Icon = badgeIconMap[badge.icon];
              return (
                <div
                  key={badge.id}
                  title={badge.earned ? undefined : badge.sublabel}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <div
                    className={`flex size-14 items-center justify-center rounded-full ${
                      badge.earned
                        ? badge.color
                        : "bg-surface-container text-outline"
                    }`}
                  >
                    <Icon className="size-6" />
                  </div>
                  <div className="w-full">
                    <p
                      className={`text-sm font-semibold ${
                        badge.earned
                          ? "text-on-surface"
                          : "text-on-surface-variant"
                      }`}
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
      </section>
    </div>
  );
}
