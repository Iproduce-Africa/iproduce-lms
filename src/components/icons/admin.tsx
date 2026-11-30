import type { ReactNode, SVGProps } from "react";
import type { AdminNavIcon } from "@/lib/admin/navigation";
import {
  AssignmentsIcon,
  CatalogIcon,
  CertificatesIcon,
  CoursesIcon,
  DashboardIcon,
  SettingsIcon,
  UsersIcon,
  ProfileIcon,
} from "@/components/icons/learner";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({
  className,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function UserPlusIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19c0-3 2.7-5.5 6-5.5" strokeLinecap="round" />
      <path d="M16 11v6M13 14h6" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function GripIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="7" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="7" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="17" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="17" r="1" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function VideoIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="7" width="11" height="10" rx="2" />
      <path d="M15 10.5l5-3v9l-5-3v-3z" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function QuizIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.5 9.5a2.5 2.5 0 014.6 1.2c0 1.5-2.1 1.5-2.1 3.3" strokeLinecap="round" />
      <circle cx="12" cy="16.5" r="0.75" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function CloudCheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M8 18h8a3 3 0 000-6 3.5 3.5 0 00-6.8-1.2A2.5 2.5 0 008 18z"
        strokeLinejoin="round"
      />
      <path d="M11 15l1.5 1.5L15 13" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function FileIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M8 4h6l4 4v12a2 2 0 01-2 2H8a2 2 0 01-2-2V6a2 2 0 012-2z"
        strokeLinejoin="round"
      />
      <path d="M14 4v4h4" strokeLinejoin="round" />
      <path d="M9 13h6M9 17h4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ImageLessonIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path
        d="M4 16l4.5-4.5L12 15l3-3 5 5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function UploadFileIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M12 15V5M12 5l-3 3M12 5l3 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 19h14" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function CloudUploadIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M8 18h8a3 3 0 000-6 3.5 3.5 0 00-6.8-1.2A2.5 2.5 0 008 18z"
        strokeLinejoin="round"
      />
      <path d="M12 12V8M12 8l-2 2M12 8l2 2" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function InfoCircleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" strokeLinecap="round" />
      <circle cx="12" cy="8" r="0.75" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function EllipsisIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="6" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="18" cy="12" r="1" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M4 20h4l10.5-10.5a2.1 2.1 0 00-3-3L5 17v3z"
        strokeLinejoin="round"
      />
      <path d="M13.5 6.5l3 3" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function SendIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 12l16-8-6 16-2-7-7-2z" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 3l18 18" strokeLinecap="round" />
      <path
        d="M10.6 10.6A2 2 0 0012 15a2 2 0 001.4-.6M9.9 4.2A10.7 10.7 0 0112 4c5 0 9.3 3.1 11 7.5a11.2 11.2 0 01-2.1 3.4M6.7 6.7A11.5 11.5 0 003 11.5C4.7 15.9 9 19 14 19c1.1 0 2.1-.2 3-.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="9" y="9" width="12" height="12" rx="2" strokeLinejoin="round" />
      <path
        d="M5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function BeakerIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M9 3h6" strokeLinecap="round" />
      <path d="M10 3v6.5L6 18h12l-4-8.5V3" strokeLinejoin="round" />
      <path d="M8 14h8" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M12 3l8 3v6c0 4.5-3.2 7.4-8 9-4.8-1.6-8-4.5-8-9V6l8-3z"
        strokeLinejoin="round"
      />
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function HeadsetIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 14v-2a8 8 0 0116 0v2" strokeLinecap="round" />
      <rect x="3" y="14" width="4" height="5" rx="1.5" />
      <rect x="17" y="14" width="4" height="5" rx="1.5" />
      <path d="M7 19h10" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function WalletIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <path d="M3 11h18" strokeLinecap="round" />
      <circle cx="16" cy="15" r="1" fill="currentColor" stroke="none" />
      <path d="M7 7V6a2 2 0 012-2h6a2 2 0 012 2v1" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function BarChartPlaceholderIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 18V12M10 18V8M15 18v-4M20 18V6" strokeLinecap="round" />
      <path d="M4 20h16" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function AnalyticsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ActiveLearnerIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="10" r="3" />
      <path d="M7 20c0-2.8 2.2-5 5-5s5 2.2 5 5" strokeLinecap="round" />
      <path d="M12 3v2M8.5 4.5l1 1.7M15.5 4.5l-1 1.7" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function AdminManagementIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M12 3l8 3v6c0 4.5-3.2 7.4-8 9-4.8-1.6-8-4.5-8-9V6l8-3z"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11" r="2" />
      <path d="M9.5 16c.6-1.2 1.5-2 2.5-2s1.9.8 2.5 2" strokeLinecap="round" />
    </BaseIcon>
  );
}

const navIconMap = {
  dashboard: DashboardIcon,
  courses: CoursesIcon,
  catalog: CatalogIcon,
  assignments: AssignmentsIcon,
  certificates: CertificatesIcon,
  settings: SettingsIcon,
  analytics: AnalyticsIcon,
  adminManagement: AdminManagementIcon,
  management: UsersIcon,
  userManagement: UsersIcon,
  profile: ProfileIcon,
} as const;

export function AdminNavIcon({
  name,
  className,
}: {
  name: AdminNavIcon;
  className?: string;
}) {
  const Icon = navIconMap[name];
  return <Icon className={className} />;
}
