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

export function ProfileMobile({ data }: { data: LearnerProfileData }) {
  return (
    <div className="flex flex-col gap-4 p-4 pb-2">
      <ProfileHeader user={data.user} variant="mobile" />

      <div className="grid grid-cols-3 gap-2">
        <StatCard
          compact
          icon={CoursesIcon}
          iconClassName="bg-secondary-container text-primary"
          label="Total Courses"
          value={String(data.stats.totalCourses)}
        />
        <StatCard
          compact
          icon={CertificatesIcon}
          iconClassName="bg-tertiary-fixed text-on-tertiary-fixed"
          label="Certificates"
          value={String(data.stats.earnedCertificates)}
        />
        <StatCard
          compact
          icon={TrendUpIcon}
          iconClassName="bg-secondary-container text-primary"
          label="Overall Grade"
          value={`${data.stats.overallGrade}%`}
          trailing={
            <ProgressBar
              value={data.stats.overallGrade}
              variant="lime"
              className="mx-auto mt-1.5 h-1 w-full max-w-16"
            />
          }
        />
      </div>

      <BadgesSection badges={data.badges} variant="mobile" />
      <CompetenciesCard competencies={data.competencies} variant="mobile" />
      <MilestoneCard milestone={data.milestone} variant="mobile" />
      <RecentActivity activity={data.activity} variant="mobile" />
    </div>
  );
}
