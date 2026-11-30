"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthLogo } from "@/components/auth/AuthLogo";
import { PasswordStrengthIndicator } from "@/components/auth/PasswordStrengthIndicator";
import { SignupEmailConfirmation } from "@/components/auth/SignupEmailConfirmation";
import {
  AuthPrompt,
  SocialAuthButtons,
} from "@/components/auth/SocialAuthButtons";
import { TurnstileField } from "@/components/auth/TurnstileField";
import { MailIcon, UserIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Divider } from "@/components/ui/Divider";
import { Input, PasswordField } from "@/components/ui/Input";
import { useAuth } from "@/lib/auth/auth-context";
import { authContinueHref, authPageHref } from "@/lib/auth/redirect";
import { parseSignupRole, type SignupRole } from "@/lib/auth/signup-role";
import { getTurnstileSiteKey } from "@/lib/auth/turnstile";
import { cn } from "@/lib/cn";
import { allPasswordRequirementsMet } from "@/lib/password-requirements";

const turnstileSiteKey = getTurnstileSiteKey();

const roleOptions: Array<{
  value: SignupRole;
  label: string;
  description: string;
}> = [
  {
    value: "learner",
    label: "Learner",
    description: "Take courses and earn certificates",
  },
  {
    value: "creator",
    label: "Creator",
    description: "Publish and manage your own courses",
  },
];

export function SignupForm() {
  const { signup } = useAuth();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<SignupRole>(() =>
    parseSignupRole(searchParams.get("as")),
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  function refreshTurnstile() {
    setTurnstileToken(null);
    setTurnstileResetKey((key) => key + 1);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!allPasswordRequirementsMet(password, confirmPassword)) {
      setError("Please meet all password requirements.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (turnstileSiteKey && !turnstileToken) {
        setError("Please complete the security check.");
        return;
      }

      const captchaToken = turnstileToken ?? undefined;
      if (turnstileSiteKey) refreshTurnstile();

      const result = await signup({
        name,
        email,
        password,
        captchaToken,
        role,
        next: searchParams.get("next"),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (result.pending) {
        setPendingEmail(email.trim().toLowerCase());
        return;
      }

      if (result.user) {
        window.location.assign(authContinueHref(searchParams.get("next")));
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (pendingEmail) {
    return (
      <SignupEmailConfirmation
        email={pendingEmail}
        onUseDifferentEmail={() => {
          setPendingEmail(null);
          setError(null);
          setPassword("");
          setConfirmPassword("");
        }}
      />
    );
  }

  return (
    <AuthCard>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <AuthLogo />
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-primary sm:text-[24px] sm:leading-8">
              Create your account
            </h1>
            <p className="text-sm text-on-surface-variant sm:text-base">
              {role === "creator"
                ? "Share your expertise. Create and manage your own courses."
                : "Join a community of lifelong learners today."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-container-low p-1">
          {roleOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRole(option.value)}
              className={cn(
                "rounded-lg px-3 py-2.5 text-left transition-colors",
                role === option.value
                  ? "bg-surface-container-lowest text-on-surface"
                  : "text-on-surface-variant hover:text-on-surface",
              )}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-outline">
                {option.description}
              </span>
            </button>
          ))}
        </div>

        <SocialAuthButtons intendedRole={role} />

        <Divider label="Or continue with email" />

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <Input
            label="Full Name"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            leadingIcon={<UserIcon className="size-5" />}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="name@company.com"
            leadingIcon={<MailIcon className="size-5" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="flex flex-col gap-3">
            <PasswordField
              label="Password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <PasswordStrengthIndicator password={password} />
          </div>

          <PasswordField
            label="Confirm Password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {turnstileSiteKey && (
            <TurnstileField
              siteKey={turnstileSiteKey}
              onToken={setTurnstileToken}
              resetKey={turnstileResetKey}
            />
          )}

          {error && (
            <p className="text-sm text-error" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? "Creating account…" : "Create Account"}
          </Button>
        </form>

        <AuthPrompt
          message="Already have an account?"
          linkLabel="Login here"
          href={authPageHref("/auth/login", {
            next: searchParams.get("next"),
          })}
        />

        <p className="text-center text-xs leading-relaxed text-outline">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-on-surface-variant">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-on-surface-variant">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </AuthCard>
  );
}
