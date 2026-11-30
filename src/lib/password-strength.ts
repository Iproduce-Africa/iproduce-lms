export type PasswordStrengthLevel =
  | "none"
  | "weak"
  | "fair"
  | "good"
  | "strong";

export interface PasswordStrength {
  level: PasswordStrengthLevel;
  label: string;
  score: number;
  maxScore: number;
}

const LEVELS: Record<
  PasswordStrengthLevel,
  { label: string; score: number }
> = {
  none: { label: "None", score: 0 },
  weak: { label: "Weak", score: 1 },
  fair: { label: "Fair", score: 2 },
  good: { label: "Good", score: 3 },
  strong: { label: "Strong", score: 4 },
};

export function getPasswordStrength(password: string): PasswordStrength {
  const maxScore = 4;

  if (!password) {
    return { level: "none", ...LEVELS.none, maxScore };
  }

  let points = 0;

  if (password.length >= 8) points++;
  if (password.length >= 12) points++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points++;
  if (/\d/.test(password)) points++;
  if (/[^a-zA-Z0-9]/.test(password)) points++;

  const level: PasswordStrengthLevel =
    points <= 1 ? "weak" : points === 2 ? "fair" : points === 3 ? "good" : "strong";

  return { level, ...LEVELS[level], maxScore };
}
