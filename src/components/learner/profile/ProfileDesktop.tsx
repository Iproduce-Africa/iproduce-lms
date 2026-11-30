import {
  CertificatesIcon,
  CoursesIcon,
  TrendUpIcon,
} from "@/components/icons/learner";
import { ProgressBar } from "@/components/learner/LearnerCard";
import {
  BadgesSection,
  CompetenciesCard,
  MilestoneCard,
  ProfileHeader,
  RecentActivity,
  StatCard,
} from "@/components/learner/profile/profile-sections";
import type { LearnerProfileData } from "@/lib/learner/profile-data";

export function ProfileDesktop({ data }: { data: LearnerProfileData }) {
  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-6 p-6">
      <ProfileHeader user={data.user} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={CoursesIcon}
          iconClassName="bg-secondary-container text-primary"
          label="Total Courses"
          value={String(data.stats.totalCourses)}
        />
        <StatCard
          icon={CertificatesIcon}
          iconClassName="bg-tertiary-fixed text-on-tertiary-fixed"
          label="Earned Certificates"
          value={String(data.stats.earnedCertificates)}
        />
        <StatCard
          icon={TrendUpIcon}
          iconClassName="bg-secondary-container text-primary"
          label="Overall Grade"
          value={`${data.stats.overallGrade}%`}
          trailing={
            <ProgressBar
              value={data.stats.overallGrade}
              variant="lime"
              className="mt-2 h-1.5 w-24"
            />
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <BadgesSection badges={data.badges} />
          <div className="grid gap-6 sm:grid-cols-2">
            <CompetenciesCard competencies={data.competencies} />
            <MilestoneCard milestone={data.milestone} />
          </div>
        </div>
        <RecentActivity activity={data.activity} />
      </div>
    </div>
  );
}
