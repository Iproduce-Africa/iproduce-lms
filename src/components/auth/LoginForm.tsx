"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthLogo } from "@/components/auth/AuthLogo";
import { AuthPrompt, SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { TurnstileField } from "@/components/auth/TurnstileField";
import { ArrowRightIcon, MailIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Divider } from "@/components/ui/Divider";
import { Input, PasswordField } from "@/components/ui/Input";
import { useAuth } from "@/lib/auth/auth-context";
import { authContinueHref, authPageHref } from "@/lib/auth/redirect";
import { getTurnstileSiteKey } from "@/lib/auth/turnstile";

const turnstileSiteKey = getTurnstileSiteKey();

function loginErrorFromQuery(value: string | null) {
  if (!value) return null;
  if (value === "suspended") {
    return "This account has been suspended. Contact an administrator for help.";
  }
  return value;
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [error, setError] = useState<string | null>(
    loginErrorFromQuery(searchParams.get("error")),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  function refreshTurnstile() {
    setTurnstileToken(null);
    setTurnstileResetKey((key) => key + 1);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (turnstileSiteKey && !turnstileToken) {
        setError("Please complete the security check.");
        return;
      }

      // Supabase Auth verifies the token server-side (captchaToken). It is
      // single-use, so refresh the widget for any retry after this attempt.
      const captchaToken = turnstileToken ?? undefined;
      if (turnstileSiteKey) refreshTurnstile();

      const result = await login({ email, password, captchaToken });
      if (!result.ok) {
        setError(result.error);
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

  return (
    <AuthCard>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <AuthLogo />
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-primary sm:text-[24px] sm:leading-8">
              Welcome Back
            </h1>
            <p className="text-sm text-on-surface-variant sm:text-base">
              <span className="sm:hidden">
                Access your learning journey at iProduce
              </span>
              <span className="hidden sm:inline">
                Continue your learning journey with iProduce
              </span>
            </p>
          </div>
        </div>

        <SocialAuthButtons />

        <Divider label="Or continue with email" />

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

          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            labelAction={
              <Link
                href="/auth/forgot-password"
                className="text-sm font-medium text-primary hover:text-primary-container"
              >
                Forgot password?
              </Link>
            }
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
            {isSubmitting ? "Signing in…" : "Log In"}
            {!isSubmitting && <ArrowRightIcon className="size-5" />}
          </Button>
        </form>

        <AuthPrompt
          message="Don't have an account?"
          linkLabel={
            <>
              <span className="sm:hidden">Sign up now</span>
              <span className="hidden sm:inline">Sign Up</span>
            </>
          }
          href={authPageHref("/auth/signup", {
            next: searchParams.get("next"),
          })}
        />
      </div>
    </AuthCard>
  );
}
