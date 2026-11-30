"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthLogo } from "@/components/auth/AuthLogo";
import { MailIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/auth-context";

interface SignupEmailConfirmationProps {
  email: string;
  onUseDifferentEmail: () => void;
}

const RESEND_COOLDOWN_SECONDS = 60;

export function SignupEmailConfirmation({
  email,
  onUseDifferentEmail,
}: SignupEmailConfirmationProps) {
  const { resendSignupConfirmation } = useAuth();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  async function handleResend() {
    setError(null);
    setInfo(null);
    setIsResending(true);

    try {
      const result = await resendSignupConfirmation(email);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      setInfo(
        result.pending
          ? result.message
          : "Confirmation email sent again. Check your inbox.",
      );
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      setError("Could not resend the email. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthCard>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <AuthLogo />
          <div
            className="flex size-16 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container"
            aria-hidden
          >
            <MailIcon className="size-8" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-primary sm:text-[24px] sm:leading-8">
              Check your email
            </h1>
            <p className="text-sm text-on-surface-variant sm:text-base">
              We sent a confirmation link to{" "}
              <span className="font-semibold text-on-surface">{email}</span>.
              Open it to activate your account, then you can log in.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-card-border bg-surface-container-low/70 px-4 py-3 text-left text-sm text-on-surface-variant">
          <p>
            Didn&apos;t get it? Check spam or promotions. The link may take a
            minute to arrive.
          </p>
        </div>

        {error && (
          <p className="text-center text-sm text-error" role="alert">
            {error}
          </p>
        )}

        {info && (
          <p className="text-center text-sm text-primary" role="status">
            {info}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <Button
            type="button"
            fullWidth
            disabled={isResending || cooldown > 0}
            onClick={handleResend}
          >
            {isResending
              ? "Sending…"
              : cooldown > 0
                ? `Resend email in ${cooldown}s`
                : "Resend confirmation email"}
          </Button>

          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={onUseDifferentEmail}
          >
            Use a different email
          </Button>
        </div>

        <p className="text-center text-sm text-on-surface-variant">
          Already confirmed?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-primary hover:text-primary-container"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
