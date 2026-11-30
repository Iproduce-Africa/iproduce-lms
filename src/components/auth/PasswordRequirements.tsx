import { getPasswordRequirements } from "@/lib/password-requirements";
import { cn } from "@/lib/cn";
import { CheckIcon } from "@/components/icons";

interface PasswordRequirementsProps {
  password: string;
  confirmPassword: string;
}

export function PasswordRequirements({
  password,
  confirmPassword,
}: PasswordRequirementsProps) {
  const requirements = getPasswordRequirements(password, confirmPassword);

  return (
    <div className="rounded-lg bg-surface-container-low p-4">
      <p className="mb-3 text-xs font-semibold tracking-wide text-outline uppercase">
        Security Requirements
      </p>
      <ul className="flex flex-col gap-2.5">
        {requirements.map((requirement) => (
          <li key={requirement.id} className="flex items-center gap-2.5">
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full transition-colors",
                requirement.met
                  ? "bg-secondary text-on-secondary"
                  : "border border-outline-variant bg-surface-container-lowest",
              )}
            >
              {requirement.met && <CheckIcon className="size-3" />}
            </span>
            <span
              className={cn(
                "text-sm",
                requirement.met
                  ? "text-on-surface"
                  : "text-on-surface-variant",
              )}
            >
              {requirement.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
