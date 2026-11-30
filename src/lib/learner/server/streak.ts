/** Learner settings timezone slugs → IANA zones for day bucketing. */
export const timezoneSlugToIana: Record<string, string> = {
  "europe-madrid": "Europe/Madrid",
  "america-new-york": "America/New_York",
  "asia-tokyo": "Asia/Tokyo",
};

/**
 * YYYY-MM-DD in the learner's timezone, so late-evening study sessions
 * count toward the local day, not the UTC one.
 */
export function makeDayKey(timeZone: string): (date: Date) => string {
  try {
    // en-CA formats as YYYY-MM-DD.
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return (date) => formatter.format(date);
  } catch {
    return (date) => date.toISOString().slice(0, 10);
  }
}

/** Day-key function for a learner's stored timezone preference slug. */
export function dayKeyForTimezoneSlug(slug: string): (date: Date) => string {
  return makeDayKey(timezoneSlugToIana[slug] ?? "UTC");
}

/** Consecutive days (ending today or yesterday) with recorded activity. */
export function computeStreak(
  activityDays: Set<string>,
  dayKey: (date: Date) => string,
): number {
  let streak = 0;
  const cursor = new Date();
  if (!activityDays.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activityDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Streak from raw activity_events timestamps for a timezone slug. */
export function computeStreakFromEvents(
  occurredAts: string[],
  timezoneSlug: string,
): number {
  const dayKey = dayKeyForTimezoneSlug(timezoneSlug);
  const days = new Set(occurredAts.map((iso) => dayKey(new Date(iso))));
  return computeStreak(days, dayKey);
}

/** Timezone preference slug from a profiles.preferences jsonb value. */
export function timezoneSlugFromPreferences(preferences: unknown): string {
  if (
    preferences &&
    typeof preferences === "object" &&
    !Array.isArray(preferences) &&
    typeof (preferences as Record<string, unknown>).timezone === "string"
  ) {
    return (preferences as Record<string, string>).timezone;
  }
  return "";
}
