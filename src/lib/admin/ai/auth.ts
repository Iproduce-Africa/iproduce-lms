import { NextResponse } from "next/server";
import { hasAdminPermission } from "@/lib/admin/permissions";
import { fetchAuthUser } from "@/lib/auth/profile";
import { isStaffRole } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/server";

export type AiAuthSuccess = {
  ok: true;
  userId: string;
  /** Remaining generations in the rolling 24h window; null for staff. */
  remaining: number | null;
};

export type AiAuthFailure = {
  ok: false;
  response: NextResponse;
};

/** What the caller is generating; recorded against the quota. */
export type AiUsageKind = "curriculum" | "quiz" | "text";

/**
 * Ensures the caller can use course-builder AI: staff with `courses`, or a
 * creator. Also claims one unit of the caller's generation quota.
 *
 * The role gate is the `is_author` RPC rather than the profile read alone,
 * because `fetchAuthUser` falls back to `user_metadata` when the profile
 * row is missing, and auth metadata is client-writable.
 */
export async function requireAiCoursesAccess(
  kind: AiUsageKind,
): Promise<AiAuthSuccess | AiAuthFailure> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Not signed in." }, { status: 401 }),
    };
  }

  const { data: isAuthor, error: authorError } = await supabase.rpc("is_author");
  if (authorError || !isAuthor) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Author access required." },
        { status: 403 },
      ),
    };
  }

  const authUser = await fetchAuthUser(supabase, user.id, user);
  if (!authUser) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Author access required." },
        { status: 403 },
      ),
    };
  }

  // Staff additionally need the `courses` grant; creators are authors of
  // their own catalog and need no extra permission.
  if (
    isStaffRole(authUser.role) &&
    !hasAdminPermission(authUser.role, authUser.permissions, "courses")
  ) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Courses permission required." },
        { status: 403 },
      ),
    };
  }

  const { data: claim, error: claimError } = await supabase.rpc(
    "claim_ai_generation",
    { usage_kind: kind },
  );

  if (claimError) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "Could not check your AI usage allowance. Make sure " +
            "supabase/migrations/20260819141000_creator_role_fixes.sql has been run.",
        },
        { status: 500 },
      ),
    };
  }

  const quota = claim as { allowed: boolean; remaining: number | null } | null;

  if (quota && !quota.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "You've reached your AI generation limit for today. " +
            "Try again in a few hours.",
        },
        { status: 429 },
      ),
    };
  }

  return { ok: true, userId: user.id, remaining: quota?.remaining ?? null };
}
