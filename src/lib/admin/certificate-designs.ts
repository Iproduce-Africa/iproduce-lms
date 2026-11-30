import type { Json } from "@/lib/supabase/database.types";

/** The five built-in certificate layouts. */
export type CertificateDesignSlug =
  | "elegant-wave"
  | "classic-corners"
  | "royal-frame"
  | "modern-arc"
  | "geometric";

export interface CertificateColors {
  /** Dominant color (bands, frames, headings). */
  primary: string;
  /** Highlight color (ribbons, rules, badges). */
  accent: string;
}

export interface CertificateDesign {
  slug: CertificateDesignSlug;
  label: string;
  defaultColors: CertificateColors;
}

export const certificateDesigns: CertificateDesign[] = [
  {
    slug: "elegant-wave",
    label: "Elegant Wave",
    defaultColors: { primary: "#16233f", accent: "#d4a437" },
  },
  {
    slug: "classic-corners",
    label: "Classic Corners",
    defaultColors: { primary: "#1f3554", accent: "#e8a933" },
  },
  {
    slug: "royal-frame",
    label: "Royal Frame",
    defaultColors: { primary: "#7a1f3d", accent: "#c8963e" },
  },
  {
    slug: "modern-arc",
    label: "Modern Arc",
    defaultColors: { primary: "#1b2a55", accent: "#d9a437" },
  },
  {
    slug: "geometric",
    label: "Geometric",
    defaultColors: { primary: "#215577", accent: "#efb636" },
  },
];

export const defaultCertificateDesign = certificateDesigns[1];

export function getCertificateDesign(slug: string): CertificateDesign {
  return (
    certificateDesigns.find((design) => design.slug === slug) ??
    defaultCertificateDesign
  );
}

export const MIN_TITLE_SCALE = 0.7;
export const MAX_TITLE_SCALE = 1.4;

/** Parses the stored title scale (kept in the design-options jsonb). */
export function resolveCertificateTitleScale(stored: Json): number {
  if (typeof stored !== "object" || stored === null || Array.isArray(stored)) {
    return 1;
  }

  const value = (stored as Record<string, Json | undefined>).titleScale;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 1;
  }

  return Math.min(Math.max(value, MIN_TITLE_SCALE), MAX_TITLE_SCALE);
}

/** Parses stored jsonb colors, falling back to the design's defaults. */
export function resolveCertificateColors(
  designSlug: string,
  stored: Json,
): CertificateColors {
  const defaults = getCertificateDesign(designSlug).defaultColors;

  if (typeof stored !== "object" || stored === null || Array.isArray(stored)) {
    return { ...defaults };
  }

  const record = stored as Record<string, Json | undefined>;
  return {
    primary:
      typeof record.primary === "string" && record.primary
        ? record.primary
        : defaults.primary,
    accent:
      typeof record.accent === "string" && record.accent
        ? record.accent
        : defaults.accent,
  };
}
