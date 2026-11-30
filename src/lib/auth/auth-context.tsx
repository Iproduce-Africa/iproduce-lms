"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AuthError, User } from "@supabase/supabase-js";
import { authUserFromMetadata, fetchAuthUser } from "@/lib/auth/profile";
import { authCallbackPath, getAuthRedirectUrl } from "@/lib/auth/redirect";
import { parseSignupRole, type SignupRole } from "@/lib/auth/signup-role";
import type { AuthResult, AuthUser } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/client";
import { captureProductEvent } from "@/lib/analytics/posthog-client";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  signup: (input: {
    name: string;
    email: string;
    password: string;
    captchaToken?: string;
    role?: SignupRole;
    next?: string | null;
  }) => Promise<AuthResult>;
  login: (input: {
    email: string;
    password: string;
    captchaToken?: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  resetPasswordRequest: (
    email: string,
    captchaToken?: string,
  ) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  signInWithGoogle: (
    intendedRole?: SignupRole,
    next?: string | null,
  ) => Promise<AuthResult>;
  resendSignupConfirmation: (email: string) => Promise<AuthResult>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapAuthError(error: AuthError) {
  switch (error.code) {
    case "invalid_credentials":
      return "Invalid email or password.";
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists. Try logging in.";
    case "email_not_confirmed":
      return "Please confirm your email before logging in.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Please wait a minute before requesting another email.";
    case "weak_password":
      return error.message;
  }

  // Older API errors may arrive without a code; match on message as fallback.
  const lower = error.message?.toLowerCase() ?? "";
  if (lower.includes("invalid login credentials")) {
    return "Invalid email or password.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Try logging in.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email before logging in.";
  }
  if (
    lower.includes("only request this after") ||
    lower.includes("security purposes") ||
    lower.includes("rate limit") ||
    lower.includes("too many requests")
  ) {
    return "Please wait a minute before requesting another email.";
  }
  if (lower.includes("password should") || lower.includes("password is")) {
    return error.message;
  }
  return error.message || "Something went wrong. Please try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Last user id whose profile was loaded; lets the SIGNED_IN auth event
  // skip the duplicate fetch after an explicit login()/signup().
  const loadedUserIdRef = useRef<string | null>(null);

  const loadUser = useCallback(async () => {
    // getSession() reads local storage — no network round-trip. The JWT is
    // validated server-side by the proxy on every request.
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const authUser = session?.user;

    if (!authUser) {
      loadedUserIdRef.current = null;
      setUser(null);
      return;
    }

    loadedUserIdRef.current = authUser.id;
    try {
      setUser(await fetchAuthUser(supabase, authUser.id, authUser));
    } catch {
      // Profile query failed (row may still exist). Keep the current user if
      // we have one — the metadata fallback only knows the default "learner"
      // role and would downgrade admins.
      setUser((prev) => prev ?? authUserFromMetadata(authUser));
    }
  }, [supabase]);

  /**
   * Loads the profile after an explicit sign-in, marking it loaded so the
   * SIGNED_IN auth event doesn't fetch it a second time. Falls back to
   * metadata if the profile can't be loaded — the session already exists,
   * so failing the flow here would leave inconsistent state.
   */
  const resolveSignedInUser = useCallback(
    async (authUser: User): Promise<AuthUser> => {
      loadedUserIdRef.current = authUser.id;
      try {
        const profileUser = await fetchAuthUser(
          supabase,
          authUser.id,
          authUser,
        );
        return profileUser ?? authUserFromMetadata(authUser);
      } catch {
        return authUserFromMetadata(authUser);
      }
    },
    [supabase],
  );

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        await loadUser();
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    void init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Keep this callback synchronous: awaiting Supabase calls inside it
      // can deadlock the auth client's internal lock. Async work is
      // deferred to the next macrotask instead.
      if (event === "SIGNED_OUT") {
        loadedUserIdRef.current = null;
        setUser(null);
        return;
      }

      // A refreshed token doesn't change the profile — skip the refetch.
      if (event === "TOKEN_REFRESHED") return;

      if (event === "SIGNED_IN") {
        const userId = session?.user.id ?? null;
        setTimeout(() => {
          // Checked inside the timeout so an in-flight login()/signup()
          // has marked the user as loaded by the time this runs.
          if (userId && userId === loadedUserIdRef.current) return;
          void loadUser();
        }, 0);
        return;
      }

      if (event === "USER_UPDATED" || event === "PASSWORD_RECOVERY") {
        setTimeout(() => void loadUser(), 0);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadUser]);

  const signup = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      /** Turnstile token, verified by Supabase Auth when CAPTCHA is enabled. */
      captchaToken?: string;
      role?: SignupRole;
      next?: string | null;
    }): Promise<AuthResult> => {
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const password = input.password;
      const intendedRole = parseSignupRole(input.role);

      if (!name) {
        return { ok: false, error: "Please enter your full name." };
      }
      if (!email || !email.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (password.length < 8) {
        return { ok: false, error: "Password must be at least 8 characters." };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name, intended_role: intendedRole },
          captchaToken: input.captchaToken,
          emailRedirectTo: getAuthRedirectUrl(
            authCallbackPath({ next: input.next }),
          ),
        },
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (data.session?.user) {
        const profileUser = await resolveSignedInUser(data.session.user);
        setUser(profileUser);
        captureProductEvent("auth_signup_completed", {
          role: intendedRole,
          method: "email",
        });
        return { ok: true, user: profileUser };
      }

      if (data.user && !data.session) {
        captureProductEvent("auth_signup_completed", {
          role: intendedRole,
          method: "email",
          confirmation_pending: true,
        });
        return {
          ok: true,
          user: null,
          pending: true,
          message:
            "Check your email for a confirmation link to finish creating your account.",
        };
      }

      return {
        ok: false,
        error: "Could not create your account. Please try again.",
      };
    },
    [supabase, resolveSignedInUser],
  );

  const login = useCallback(
    async (input: {
      email: string;
      password: string;
      /** Turnstile token, verified by Supabase Auth when CAPTCHA is enabled. */
      captchaToken?: string;
    }): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase();
      const password = input.password;

      if (!email || !password) {
        return { ok: false, error: "Please enter your email and password." };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: { captchaToken: input.captchaToken },
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (!data.user) {
        return { ok: false, error: "Invalid email or password." };
      }

      const profileUser = await resolveSignedInUser(data.user);
      setUser(profileUser);
      captureProductEvent("auth_login_completed", { method: "email" });
      return { ok: true, user: profileUser };
    },
    [supabase, resolveSignedInUser],
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    loadedUserIdRef.current = null;
    setUser(null);
  }, [supabase]);

  const resetPasswordRequest = useCallback(
    async (email: string, captchaToken?: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !normalized.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }

      const { error } = await supabase.auth.resetPasswordForEmail(normalized, {
        captchaToken,
        redirectTo: getAuthRedirectUrl("/auth/callback?next=/auth/reset-password"),
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      return {
        ok: true,
        user: null,
        pending: true,
        message:
          "If an account exists for that email, we sent a password reset link.",
      };
    },
    [supabase],
  );

  const updatePassword = useCallback(
    async (password: string): Promise<AuthResult> => {
      if (password.length < 8) {
        return { ok: false, error: "Password must be at least 8 characters." };
      }

      const { data, error } = await supabase.auth.updateUser({ password });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (!data.user) {
        return {
          ok: false,
          error: "Could not update password. Open the reset link again.",
        };
      }

      const profileUser = await resolveSignedInUser(data.user);
      setUser(profileUser);
      return { ok: true, user: profileUser };
    },
    [supabase, resolveSignedInUser],
  );

  const signInWithGoogle = useCallback(
    async (
      intendedRole?: SignupRole,
      next?: string | null,
    ): Promise<AuthResult> => {
    // Web-only flow (full-page redirect through /auth/callback). The Expo
    // app replaces this with expo-web-browser + skipBrowserRedirect, or
    // native Google sign-in via signInWithIdToken.
    const role = parseSignupRole(intendedRole);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: getAuthRedirectUrl(
          authCallbackPath({ as: role, next }),
        ),
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) {
      return { ok: false, error: mapAuthError(error) };
    }

    // Browser will redirect to Google; treat as pending success.
    return {
      ok: true,
      user: null,
      pending: true,
      message: "Redirecting to Google…",
    };
  }, [supabase]);

  const resendSignupConfirmation = useCallback(
    async (email: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !normalized.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }

      const { error } = await supabase.auth.resend({
        type: "signup",
        email: normalized,
        options: {
          emailRedirectTo: getAuthRedirectUrl("/auth/callback"),
        },
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      return {
        ok: true,
        user: null,
        pending: true,
        message: "Confirmation email sent again. Check your inbox.",
      };
    },
    [supabase],
  );

  const refreshUser = useCallback(async () => {
    await loadUser();
  }, [loadUser]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      signup,
      login,
      logout,
      resetPasswordRequest,
      updatePassword,
      signInWithGoogle,
      resendSignupConfirmation,
      refreshUser,
    }),
    [
      user,
      isLoading,
      signup,
      login,
      logout,
      resetPasswordRequest,
      updatePassword,
      signInWithGoogle,
      resendSignupConfirmation,
      refreshUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
