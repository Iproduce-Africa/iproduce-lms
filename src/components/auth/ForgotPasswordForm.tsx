"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthLogo } from "@/components/auth/AuthLogo";
import { TurnstileField } from "@/components/auth/TurnstileField";
import { ArrowRightIcon, MailIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/lib/auth/auth-context";
import { getTurnstileSiteKey } from "@/lib/auth/turnstile";

const turnstileSiteKey = getTurnstileSiteKey();

export function ForgotPasswordForm() {
  const { resetPasswordRequest } = useAuth();
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setIsSubmitting(true);

    try {
      if (turnstileSiteKey && !turnstileToken) {
        setError("Please complete the security check.");
        return;
      }

      // Supabase Auth verifies the token server-side (captchaToken). It is
      // single-use, so refresh the widget for any retry after this attempt.
      const captchaToken = turnstileToken ?? undefined;
      if (turnstileSiteKey) {
        setTurnstileToken(null);
        setTurnstileResetKey((key) => key + 1);
      }

      const result = await resetPasswordRequest(email, captchaToken);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (result.pending) {
        setInfo(result.message);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <AuthLogo />
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-primary sm:text-[24px] sm:leading-8">
              Forgot Password
            </h1>
            <p className="text-sm text-on-surface-variant sm:text-base">
              Enter your email and we&apos;ll send you a link to reset your
              password.
            </p>
          </div>
        </div>

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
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

          {info && (
            <p className="text-sm text-primary" role="status">
              {info}
            </p>
          )}

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? "Sending…" : "Send Reset Link"}
            {!isSubmitting && <ArrowRightIcon className="size-5" />}
          </Button>
        </form>

        <p className="text-center text-sm text-on-surface-variant">
          Remember your password?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-primary hover:text-primary-container"
          >
            Back to login
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
