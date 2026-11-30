import { format } from "date-fns";
import type { LearnerSettingsData } from "@/lib/learner/settings-data";
import { createClient } from "@/lib/supabase/server";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IP";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export interface LearnerExperienceFlags {
  /** Auto-advance to the next lesson when a video finishes. */
  autoplayNext: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
}

/**
 * Learning-experience preferences from profiles.preferences with the same
 * defaults the settings page shows (autoplay on, a11y toggles off).
 */
export async function getLearnerExperienceFlags(): Promise<LearnerExperienceFlags> {
  const defaults: LearnerExperienceFlags = {
    autoplayNext: true,
    reduceMotion: false,
    highContrast: false,
  };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return defaults;

  const { data: profile } = await supabase
    .from("profiles")
    .select("preferences")
    .eq("id", user.id)
    .maybeSingle();

  const preferences =
    profile?.preferences && typeof profile.preferences === "object"
      ? (profile.preferences as Record<string, boolean | string>)
      : {};

  const bool = (key: string, fallback: boolean) =>
    typeof preferences[key] === "boolean" ? (preferences[key] as boolean) : fallback;

  return {
    autoplayNext: bool("autoplay", defaults.autoplayNext),
    reduceMotion: bool("reduce-motion", defaults.reduceMotion),
    highContrast: bool("high-contrast", defaults.highContrast),
  };
}

export async function getLearnerSettings(): Promise<LearnerSettingsData | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [profileRes, purchasesRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email, bio, avatar_url, preferences")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("purchases")
      .select("id, amount, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  const profile = profileRes.data;
  if (!profile) return null;

  const name = profile.full_name.trim() || profile.email.split("@")[0];
  const preferences =
    profile.preferences && typeof profile.preferences === "object"
      ? (profile.preferences as Record<string, boolean | string>)
      : {};

  return {
    personal: {
      fullName: name,
      email: profile.email,
      bio: profile.bio,
      avatarInitials: getInitials(name),
      avatarUrl: profile.avatar_url,
    },
    preferences,
    invoices: (purchasesRes.data ?? []).map((purchase) => ({
      id: purchase.id,
      date: format(new Date(purchase.created_at), "MMM d, yyyy"),
      amount: `$${Number(purchase.amount).toFixed(2)}`,
      status: "Paid" as const,
    })),
  };
}
