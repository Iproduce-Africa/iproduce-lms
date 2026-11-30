/**
 * Achievement badges, derived on the fly from real learning data — no
 * persistence, so they are always consistent with the underlying stats
 * (and self-heal if data changes). Each definition names the stat it
 * tracks and the threshold to earn it; locked badges expose progress so
 * the UI can show learners what to aim for next.
 */

export interface AchievementStats {
  lessonsCompleted: number;
  coursesCompleted: number;
  coursesEnrolled: number;
  certificatesEarned: number;
  /** Average quiz score (0–100) across attempts. */
  quizAverage: number;
  quizAttempts: number;
  streakDays: number;
}

export type AchievementIcon =
  | "trophy"
  | "medal"
  | "stopwatch"
  | "heart"
  | "streak"
  | "check"
  | "sparkle";

interface AchievementDefinition {
  id: string;
  label: string;
  /** Shown under the label once earned. */
  earnedSublabel: (stats: AchievementStats) => string;
  /** Shown for locked badges — what's left to do. */
  lockedHint: string;
  icon: AchievementIcon;
  color: string;
  threshold: number;
  value: (stats: AchievementStats) => number;
}

const definitions: AchievementDefinition[] = [
  {
    id: "first-lesson",
    label: "First Steps",
    earnedSublabel: () => "First lesson done",
    lockedHint: "Complete your first lesson",
    icon: "check",
    color: "bg-secondary-container text-primary",
    threshold: 1,
    value: (stats) => stats.lessonsCompleted,
  },
  {
    id: "lessons-10",
    label: "Dedicated Learner",
    earnedSublabel: (stats) => `${stats.lessonsCompleted} lessons`,
    lockedHint: "Complete 10 lessons",
    icon: "sparkle",
    color: "bg-secondary-container text-primary",
    threshold: 10,
    value: (stats) => stats.lessonsCompleted,
  },
  {
    id: "lessons-50",
    label: "Knowledge Builder",
    earnedSublabel: (stats) => `${stats.lessonsCompleted} lessons`,
    lockedHint: "Complete 50 lessons",
    icon: "sparkle",
    color: "bg-tertiary-fixed text-on-tertiary-fixed",
    threshold: 50,
    value: (stats) => stats.lessonsCompleted,
  },
  {
    id: "finisher",
    label: "Course Finisher",
    earnedSublabel: (stats) => `${stats.coursesCompleted} completed`,
    lockedHint: "Complete your first course",
    icon: "trophy",
    color: "bg-secondary-container text-primary",
    threshold: 1,
    value: (stats) => stats.coursesCompleted,
  },
  {
    id: "course-master",
    label: "Course Master",
    earnedSublabel: (stats) => `${stats.coursesCompleted} completed`,
    lockedHint: "Complete 5 courses",
    icon: "trophy",
    color: "bg-tertiary-fixed text-on-tertiary-fixed",
    threshold: 5,
    value: (stats) => stats.coursesCompleted,
  },
  {
    id: "explorer",
    label: "Explorer",
    earnedSublabel: (stats) => `${stats.coursesEnrolled} courses joined`,
    lockedHint: "Enroll in 5 courses",
    icon: "stopwatch",
    color: "bg-secondary-container text-primary",
    threshold: 5,
    value: (stats) => stats.coursesEnrolled,
  },
  {
    id: "certified",
    label: "Certified",
    earnedSublabel: (stats) => `${stats.certificatesEarned} earned`,
    lockedHint: "Earn your first certificate",
    icon: "medal",
    color: "bg-tertiary-fixed text-on-tertiary-fixed",
    threshold: 1,
    value: (stats) => stats.certificatesEarned,
  },
  {
    id: "quiz-ace",
    label: "Quiz Ace",
    earnedSublabel: (stats) => `${stats.quizAverage}% average`,
    lockedHint: "Average 90%+ over 3 quizzes",
    icon: "heart",
    color: "bg-secondary-container text-primary",
    threshold: 1,
    // All-or-nothing: needs a 90+ average across at least 3 attempts.
    value: (stats) =>
      stats.quizAttempts >= 3 && stats.quizAverage >= 90 ? 1 : 0,
  },
  {
    id: "streak-3",
    label: "Warming Up",
    earnedSublabel: (stats) => `${stats.streakDays}-day streak`,
    lockedHint: "Learn 3 days in a row",
    icon: "streak",
    color: "bg-secondary-container text-primary",
    threshold: 3,
    value: (stats) => stats.streakDays,
  },
  {
    id: "streak-7",
    label: "On Fire",
    earnedSublabel: (stats) => `${stats.streakDays}-day streak`,
    lockedHint: "Learn 7 days in a row",
    icon: "streak",
    color: "bg-tertiary-fixed text-on-tertiary-fixed",
    threshold: 7,
    value: (stats) => stats.streakDays,
  },
  {
    id: "streak-30",
    label: "Unstoppable",
    earnedSublabel: (stats) => `${stats.streakDays}-day streak`,
    lockedHint: "Learn 30 days in a row",
    icon: "streak",
    color: "bg-primary text-on-primary",
    threshold: 30,
    value: (stats) => stats.streakDays,
  },
];

export interface Achievement {
  id: string;
  label: string;
  sublabel: string;
  icon: AchievementIcon;
  color: string;
  earned: boolean;
  /** 0–100 toward the threshold; 100 when earned. */
  progress: number;
}

/**
 * Full badge list: earned badges first (catalog order), then locked ones
 * ordered by how close the learner is to earning them.
 */
export function deriveAchievements(stats: AchievementStats): Achievement[] {
  const all = definitions.map((definition): Achievement => {
    const value = definition.value(stats);
    const earned = value >= definition.threshold;
    return {
      id: definition.id,
      label: definition.label,
      sublabel: earned ? definition.earnedSublabel(stats) : definition.lockedHint,
      icon: definition.icon,
      color: definition.color,
      earned,
      progress: earned
        ? 100
        : Math.min(99, Math.floor((value / definition.threshold) * 100)),
    };
  });

  const earned = all.filter((badge) => badge.earned);
  const locked = all
    .filter((badge) => !badge.earned)
    .sort((a, b) => b.progress - a.progress);
  return [...earned, ...locked];
}
