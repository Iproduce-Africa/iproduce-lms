import { getPasswordStrength } from "@/lib/password-strength";
import { cn } from "@/lib/cn";

interface PasswordStrengthIndicatorProps {
  password: string;
}

const barColors: Record<string, string> = {
  none: "bg-transparent",
  weak: "bg-error",
  fair: "bg-tertiary",
  good: "bg-tertiary-container",
  strong: "bg-secondary",
};

const labelColors: Record<string, string> = {
  none: "text-outline",
  weak: "text-error",
  fair: "text-tertiary",
  good: "text-tertiary",
  strong: "text-secondary",
};

export function PasswordStrengthIndicator({
  password,
}: PasswordStrengthIndicatorProps) {
  const strength = getPasswordStrength(password);
  const fillPercent =
    strength.score === 0 ? 0 : (strength.score / strength.maxScore) * 100;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-wide text-outline uppercase">
          Security Level
        </span>
        <span
          className={cn(
            "text-xs font-semibold",
            labelColors[strength.level],
          )}
        >
          {strength.label}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            barColors[strength.level],
          )}
          style={{ width: `${fillPercent}%` }}
        />
      </div>
      <p className="text-xs leading-relaxed text-outline">
        Use at least 8 characters with a mix of letters, numbers &amp; symbols.
      </p>
    </div>
  );
}
