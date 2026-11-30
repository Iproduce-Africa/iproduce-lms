import type { ReactNode, SVGProps } from "react";
import type { LearnerNavIcon, MobileNavIcon } from "@/lib/learner/navigation";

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

export function DashboardIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" />
    </BaseIcon>
  );
}

export function CoursesIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 8.5V18a2 2 0 002 2h12a2 2 0 002-2V8.5" strokeLinecap="round" />
      <path d="M12 3L4 8.5h16L12 3z" strokeLinejoin="round" />
      <path d="M9 12h6M9 15h4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function CatalogIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7v13a1 1 0 001 1h6V6H5a1 1 0 00-1 1z" strokeLinejoin="round" />
      <path d="M13 6v15h6a1 1 0 001-1V7a1 1 0 00-1-1h-6z" strokeLinejoin="round" />
      <path d="M9 6h6" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function AssignmentsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 4h10a2 2 0 012 2v14l-7-3.5L5 20V6a2 2 0 012-2z" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function CertificatesIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="9" r="5" />
      <path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M12 15a3 3 0 100-6 3 3 0 000 6z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.77 1.03 1.39 1.15H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-3-3" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M18 16H6l1.5-2.5V10a4.5 4.5 0 019 0v3.5L18 16z" strokeLinejoin="round" />
      <path d="M10 19a2 2 0 004 0" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function SupportIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 014.5 1.5c0 2-2.5 1.5-2.5 4" strokeLinecap="round" />
      <circle cx="12" cy="17" r="0.75" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function LogoutIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M10 7V5a1 1 0 011-1h8v16h-8a1 1 0 01-1-1v-2" />
      <path d="M14 12H4M7 9l-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5l6 3.5-6 3.5V8.5z" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M8 5h8v3a4 4 0 01-8 0V5z" />
      <path d="M8 6H5a1 1 0 001 3M16 6h3a1 1 0 00-1 3" strokeLinecap="round" />
      <path d="M12 12v3M9 19h6M10 15h4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function StreakIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M12 22c4-3 7-6.5 7-11C19 7 16 4 12 2 8 4 5 7 5 11c0 4.5 3 8 7 11z"
        strokeLinejoin="round"
      />
      <path
        d="M12 22c2-1.5 3.5-3.5 3.5-6 0-2.5-1.5-4.5-3.5-6-2 1.5-3.5 3.5-3.5 6 0 2.5 1.5 4.5 3.5 6z"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function StopwatchIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2.5M10 3h4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M10 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="6" y="11" width="12" height="9" rx="1.5" />
      <path d="M9 11V8a3 3 0 016 0v3" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M14 7l-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 10l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12l4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function StarIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
      {...props}
    >
      <path d="M10 2l2.4 5.5L18 8.5l-4.5 4 1.2 6L10 16l-4.7 2.5 1.2-6L2 8.5l5.6-1L10 2z" />
    </svg>
  );
}

export function CartIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 6h14l-1.5 7H8L6 6z" strokeLinejoin="round" />
      <path d="M6 6L5 3H2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="18" r="1" />
      <circle cx="17" cy="18" r="1" />
    </BaseIcon>
  );
}

export function HeartIcon({
  filled = false,
  className,
  ...props
}: IconProps & { filled?: boolean }) {
  if (filled) {
    return (
      <svg
        className={className}
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden
        {...props}
      >
        <path d="M10 17s-6-4.2-6-9.2C4 5.5 6 3.5 8.2 3.5c1.2 0 2.3.6 2.8 1.5.5-.9 1.6-1.5 2.8-1.5 2.2 0 4.2 2 4.2 4.3 0 5-6 9.2-6 9.2z" />
      </svg>
    );
  }

  return (
    <BaseIcon className={className} {...props}>
      <path
        d="M10 17s-6-4.2-6-9.2C4 5.5 6 3.5 8.2 3.5c1.2 0 2.3.6 2.8 1.5.5-.9 1.6-1.5 2.8-1.5 2.2 0 4.2 2 4.2 4.3 0 5-6 9.2-6 9.2z"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5" strokeLinecap="round" />
      <circle cx="17" cy="9" r="2" />
      <path d="M21 19c0-2.2-1.8-4-4-4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function HelpIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 014.5 1.5c0 2-2.5 1.5-2.5 4" strokeLinecap="round" />
      <circle cx="12" cy="17" r="0.75" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function LeafIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        d="M12 21c-4-3-7-7-7-12 0 0 4 1 7 4 3-3 7-4 7-4 0 5-3 9-7 12z"
        strokeLinejoin="round"
      />
      <path d="M12 21V9" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ChartIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 18V8M10 18V4M16 18v-6M20 18H4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function PieIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v8l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function TractorIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="8" cy="17" r="2" />
      <circle cx="17" cy="17" r="2.5" />
      <path d="M5 17h14M10 17V9h4l3 4h-1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 9V6h3" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function BriefcaseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="8" width="16" height="11" rx="1.5" />
      <path d="M9 8V6a3 3 0 016 0v2" strokeLinecap="round" />
      <path d="M4 12h16" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ChipIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M10 7V4M14 7V4M10 17v3M14 17v3M7 10H4M7 14H4M17 10h3M17 14h3" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function ProfileIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 21s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" strokeLinejoin="round" />
      <circle cx="12" cy="11" r="2" />
    </BaseIcon>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="18" cy="5" r="2" />
      <circle cx="6" cy="12" r="2" />
      <circle cx="18" cy="19" r="2" />
      <path d="M8 11l8-5M8 13l8 5" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function MessageIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 6h14a1 1 0 011 1v8a1 1 0 01-1 1H9l-4 4V7a1 1 0 011-1z" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function DocumentIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M8 4h8l4 4v12H8V4z" strokeLinejoin="round" />
      <path d="M16 4v4h4M10 12h6M10 16h4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3l1.2 4.2L17 8l-3.8 1.2L12 13.5 10.8 9.2 7 8l3.8-0.8L12 3z" strokeLinejoin="round" />
      <path d="M19 14l0.6 2.1L21 17l-1.9 0.6L19 20l-0.6-2.4L17 17l1.9-0.6L19 14z" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function TrendUpIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 16l6-6 4 4 6-8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 6h5v5" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function CreditCardIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" strokeLinecap="round" />
      <path d="M7 15h4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function SlidersIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 8h16M4 16h16" strokeLinecap="round" />
      <circle cx="8" cy="8" r="2" />
      <circle cx="16" cy="16" r="2" />
    </BaseIcon>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 16V6" strokeLinecap="round" />
      <path d="M8 10l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 18h16" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4v10" strokeLinecap="round" />
      <path d="M8 10l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 18h16" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h16" strokeLinecap="round" />
      <path d="M10 11v6M14 11v6" strokeLinecap="round" />
      <path d="M6 7l1 12h10l1-12M9 7V5h6v2" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function MonitorIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8" strokeLinecap="round" />
      <path d="M12 16v4" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function SmartphoneIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 17h2" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function LightbulbIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M9 18h6" strokeLinecap="round" />
      <path d="M10 22h4" strokeLinecap="round" />
      <path
        d="M12 2a6 6 0 00-3 11v1h6v-1a6 6 0 00-3-11z"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function ExternalLinkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M14 5h5v5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 14L19 5" strokeLinecap="round" />
      <path d="M19 10v9H5V5h9" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </BaseIcon>
  );
}

export function CircleCheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  );
}

export function XIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
    </BaseIcon>
  );
}

const navIconMap = {
  dashboard: DashboardIcon,
  catalog: CatalogIcon,
  courses: CoursesIcon,
  assignments: AssignmentsIcon,
  certificates: CertificatesIcon,
  profile: ProfileIcon,
  settings: SettingsIcon,
  search: SearchIcon,
  awards: CertificatesIcon,
} as const;

export function LearnerNavIcon({
  name,
  className,
}: {
  name: LearnerNavIcon | MobileNavIcon | "awards";
  className?: string;
}) {
  const Icon = navIconMap[name];
  return <Icon className={className} />;
}
