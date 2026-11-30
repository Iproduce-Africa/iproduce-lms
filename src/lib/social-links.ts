import type { Json } from "@/lib/supabase/database.types";

/**
 * Social platforms a course creator can link on their instructor profile.
 * Only platforms with a provided URL are shown to learners.
 */
export const socialPlatforms = [
  "facebook",
  "x",
  "linkedin",
  "instagram",
  "github",
  "youtube",
  "website",
] as const;

export type SocialPlatform = (typeof socialPlatforms)[number];

/** Platform → profile URL. Empty/missing entries mean "not provided". */
export type SocialLinks = Partial<Record<SocialPlatform, string>>;

export const socialPlatformLabels: Record<SocialPlatform, string> = {
  facebook: "Facebook",
  x: "X (Twitter)",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  github: "GitHub",
  youtube: "YouTube",
  website: "Website",
};

export const emptySocialLinks: SocialLinks = {};

/**
 * Cleans user-entered links for storage: trims, prefixes https:// when the
 * scheme is missing, drops empty and non-http(s) values.
 */
export function normalizeSocialLinks(links: SocialLinks): SocialLinks {
  const normalized: SocialLinks = {};
  for (const platform of socialPlatforms) {
    const raw = links[platform]?.trim();
    if (!raw) continue;

    const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const url = new URL(withScheme);
      if (url.protocol === "http:" || url.protocol === "https:") {
        normalized[platform] = withScheme;
      }
    } catch {
      // Not a URL — drop it rather than store something unclickable.
    }
  }
  return normalized;
}

/** Parses the jsonb `instructor_socials` column back into typed links. */
export function parseSocialLinks(json: Json | null | undefined): SocialLinks {
  if (typeof json !== "object" || json === null || Array.isArray(json)) {
    return {};
  }
  const record = json as Record<string, Json | undefined>;
  const links: SocialLinks = {};
  for (const platform of socialPlatforms) {
    const value = record[platform];
    if (typeof value === "string" && value.trim()) {
      links[platform] = value.trim();
    }
  }
  return links;
}

/** Ordered [platform, url] pairs for the links that are actually set. */
export function socialLinkEntries(
  links: SocialLinks,
): Array<{ platform: SocialPlatform; url: string }> {
  return socialPlatforms.flatMap((platform) => {
    const url = links[platform];
    return url ? [{ platform, url }] : [];
  });
}
