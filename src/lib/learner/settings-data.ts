export const settingsNavItems = [
  { id: "personal", label: "Personal Info", icon: "profile" as const },
  { id: "security", label: "Security", icon: "shield" as const },
  { id: "notifications", label: "Notifications", icon: "bell" as const },
  { id: "billing", label: "Billing", icon: "billing" as const },
  { id: "preferences", label: "Preferences", icon: "sliders" as const },
  { id: "privacy", label: "Privacy & Cookies", icon: "shield" as const },
] as const;

export type SettingsNavId = (typeof settingsNavItems)[number]["id"];

/**
 * Notification toggle definitions. `id` doubles as the key in the
 * learner's `profiles.preferences` store; `enabled` is the default when
 * the learner hasn't set it yet.
 */
export const notificationGroups = [
  {
    id: "email",
    title: "Email Notifications",
    description: "Manage updates sent to your inbox.",
    items: [
      {
        id: "course-updates",
        label: "Course updates",
        description: "New lessons, modules, and instructor announcements.",
        enabled: true,
      },
      {
        id: "assignments",
        label: "Assignment reminders",
        description: "Due dates, submissions, and grading feedback.",
        enabled: true,
      },
      {
        id: "certificates",
        label: "Certificates & achievements",
        description: "Badges earned and certificate availability.",
        enabled: true,
      },
      {
        id: "marketing",
        label: "Product news & offers",
        description: "Platform updates and seasonal promotions.",
        enabled: false,
      },
    ],
  },
  {
    id: "push",
    title: "Push Notifications",
    description: "Alerts on your mobile and desktop devices.",
    items: [
      {
        id: "push-learning",
        label: "Learning reminders",
        description: "Stay on track with your weekly learning goals.",
        enabled: true,
      },
      {
        id: "push-forum",
        label: "Forum replies",
        description: "When someone responds to your discussion posts.",
        enabled: true,
      },
      {
        id: "push-live",
        label: "Live sessions",
        description: "Upcoming webinars and live Q&A events.",
        enabled: false,
      },
    ],
  },
] as const;

export const preferenceOptions = {
  language: [
    { value: "en", label: "English (US)" },
    { value: "es", label: "Español" },
    { value: "fr", label: "Français" },
  ],
  timezone: [
    { value: "europe-madrid", label: "Europe/Madrid (GMT+2)" },
    { value: "america-new-york", label: "America/New York (GMT-4)" },
    { value: "asia-tokyo", label: "Asia/Tokyo (GMT+9)" },
  ],
  toggles: [
    {
      id: "autoplay",
      label: "Autoplay next lesson",
      description: "Automatically start the next video when one finishes.",
      enabled: true,
    },
    {
      id: "captions",
      label: "Closed captions by default",
      description: "Show subtitles automatically when available.",
      enabled: true,
    },
    {
      id: "reduce-motion",
      label: "Reduce motion",
      description: "Minimize animations across the learning experience.",
      enabled: false,
    },
    {
      id: "high-contrast",
      label: "High contrast mode",
      description: "Increase contrast for better readability.",
      enabled: false,
    },
  ],
} as const;

export interface LearnerSettingsPersonal {
  fullName: string;
  email: string;
  bio: string;
  avatarInitials: string;
  avatarUrl: string | null;
}

export interface LearnerInvoice {
  id: string;
  date: string;
  amount: string;
  status: "Paid";
}

export interface LearnerSettingsData {
  personal: LearnerSettingsPersonal;
  /** Saved toggle/select values keyed by preference id. */
  preferences: Record<string, boolean | string>;
  invoices: LearnerInvoice[];
}
