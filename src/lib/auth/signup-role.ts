export const signupRoles = ["learner", "creator"] as const;

export type SignupRole = (typeof signupRoles)[number];

export function parseSignupRole(value: unknown): SignupRole {
  return value === "creator" ? "creator" : "learner";
}
