"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthLogo } from "@/components/auth/AuthLogo";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import { PasswordStrengthIndicator } from "@/components/auth/PasswordStrengthIndicator";
import { ArrowLeftIcon } from "@/components/icons";
import { useAuth } from "@/lib/auth/auth-context";
import { allPasswordRequirementsMet } from "@/lib/password-requirements";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/Input";
import { PageLoader } from "@/components/ui/PageLoader";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Invitees arrive here to set their first password; recovery users to reset
  // an existing one. Only the copy differs — both set a password on an
  // already-established session.
  const isInvite = searchParams.get("type") === "invite";
  const { updatePassword, user, isLoading } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canSubmit = allPasswordRequirementsMet(password, confirmPassword);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Please meet all password requirements.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await updatePassword(password);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (result.user || user) {
        window.location.assign("/auth/continue");
        return;
      }

      router.replace("/auth/login");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Wait for the recovery/invite session to be read from storage before
  // deciding whether the link is valid.
  if (isLoading) {
    return (
      <AuthCard>
        <PageLoader />
      </AuthCard>
    );
  }

  // No active session means the link was never valid, has already been used,
  // or expired (e.g. opened on a different device than it was requested from).
  // Offer a clear way to get a fresh link instead of a form that can only fail.
  if (!user) {
    return (
      <AuthCard>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col items-center gap-4 text-center">
            <AuthLogo />
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold text-primary sm:text-[24px] sm:leading-8">
                Link expired
              </h1>
              <p className="text-sm text-on-surface-variant sm:text-base">
                This password link is invalid or has already been used. Request
                a new one and open it on this device to continue.
              </p>
            </div>
          </div>

          <Link
            href="/auth/forgot-password"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
          >
            Request a new link
          </Link>

          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-container"
          >
            <ArrowLeftIcon className="size-4" />
            Back to Login
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <AuthLogo />
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-primary sm:text-[24px] sm:leading-8">
              {isInvite ? "Set Your Password" : "Reset Password"}
            </h1>
            <p className="text-sm text-on-surface-variant sm:text-base">
              {isInvite
                ? "Choose a password to finish setting up your account and sign in."
                : "Secure your account with a new password"}
            </p>
          </div>
        </div>

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3">
            <PasswordField
              label={isInvite ? "Password" : "New Password"}
              name="password"
              autoComplete="new-password"
              placeholder={
                isInvite
                  ? "Create your password"
                  : "Enter your new password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <PasswordStrengthIndicator password={password} />
          </div>

          <PasswordField
            label={isInvite ? "Confirm Password" : "Confirm New Password"}
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <PasswordRequirements
            password={password}
            confirmPassword={confirmPassword}
          />

          {error && (
            <p className="text-sm text-error" role="alert">
              {error}
            </p>
          )}

          <Button
            type="submit"
            fullWidth
            disabled={!canSubmit || isSubmitting}
          >
            {isSubmitting
              ? "Saving…"
              : isInvite
                ? "Set Password & Continue"
                : "Update Password"}
          </Button>
        </form>

        <Link
          href="/auth/login"
          className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-container"
        >
          <ArrowLeftIcon className="size-4" />
          Back to Login
        </Link>
      </div>
    </AuthCard>
  );
}
