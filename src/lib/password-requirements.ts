export interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
}

export function getPasswordRequirements(
  password: string,
  confirmPassword: string,
): PasswordRequirement[] {
  return [
    {
      id: "length",
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      id: "complexity",
      label: "Include a number or symbol",
      met: /\d/.test(password) || /[^a-zA-Z0-9]/.test(password),
    },
    {
      id: "match",
      label: "Passwords must match",
      met: password.length > 0 && password === confirmPassword,
    },
  ];
}

export function allPasswordRequirementsMet(
  password: string,
  confirmPassword: string,
): boolean {
  return getPasswordRequirements(password, confirmPassword).every((r) => r.met);
}
