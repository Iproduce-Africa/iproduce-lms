"use client";

import type React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { GoogleIcon } from "@/components/icons";
import { useAuth } from "@/lib/auth/auth-context";
import type { SignupRole } from "@/lib/auth/signup-role";

export function SocialAuthButtons({
  intendedRole,
}: {
  intendedRole?: SignupRole;
}) {
  const { signInWithGoogle } = useAuth();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleGoogle() {
    setError(null);
    setIsLoading(true);
    try {
      const result = await signInWithGoogle(
        intendedRole,
        searchParams.get("next"),
      );
      if (!result.ok) {
        setError(result.error);
        setIsLoading(false);
      }
      // On success, browser redirects to Google.
    } catch {
      setError("Could not start Google sign-in.");
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        type="button"
        fullWidth
        className="text-sm font-medium"
        onClick={handleGoogle}
        disabled={isLoading}
      >
        <GoogleIcon className="size-5" />
        {isLoading ? "Redirecting…" : "Google"}
      </Button>
      {error && (
        <p className="text-center text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface AuthPromptProps {
  message: string;
  linkLabel: React.ReactNode;
  href: string;
}

export function AuthPrompt({ message, linkLabel, href }: AuthPromptProps) {
  return (
    <p className="text-center text-sm text-on-surface-variant">
      {message}{" "}
      <Link
        href={href}
        className="font-semibold text-primary hover:text-primary-container"
      >
        {linkLabel}
      </Link>
    </p>
  );
}
